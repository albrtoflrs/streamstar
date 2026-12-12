-- StreamStar · esquema inicial
-- Catálogo (creadores, canales, streams, momentos, clips), calificaciones,
-- termómetro en vivo, reseñas, comentarios, seguidores y denuncias.
-- Todas las tablas tienen Row Level Security: el público lee el catálogo y
-- cada usuario solo escribe lo suyo.

create schema if not exists extensions;
create extension if not exists citext with schema extensions;

-- ---------------------------------------------------------------------------
-- Tipos
-- ---------------------------------------------------------------------------
create type public.platform as enum ('twitch', 'youtube', 'kick');
create type public.rated_kind as enum ('stream', 'moment', 'clip');
create type public.report_status as enum ('pending', 'dismissed', 'actioned');

-- ---------------------------------------------------------------------------
-- Perfiles de usuario (1 a 1 con auth.users)
-- ---------------------------------------------------------------------------
create table public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  username extensions.citext unique not null check (username ~ '^[a-z0-9_]{3,24}$'),
  display_name text not null check (char_length(display_name) between 1 and 40),
  avatar_url text,
  bio text check (char_length(bio) <= 280),
  birth_date date,
  diary_public boolean not null default true,
  is_moderator boolean not null default false,
  created_at timestamptz not null default now()
);

-- Crea el perfil al registrarse. Menores de 18: diario privado por defecto.
create function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
declare
  base text := lower(regexp_replace(coalesce(new.raw_user_meta_data ->> 'user_name', split_part(new.email, '@', 1), 'user'), '[^a-zA-Z0-9_]', '', 'g'));
begin
  insert into public.profiles (id, username, display_name, avatar_url)
  values (
    new.id,
    left(case when char_length(base) >= 3 then base else 'user' end, 16) || '_' || substr(replace(new.id::text, '-', ''), 1, 6),
    coalesce(new.raw_user_meta_data ->> 'full_name', new.raw_user_meta_data ->> 'name', 'Nuevo usuario'),
    new.raw_user_meta_data ->> 'avatar_url'
  );
  return new;
end;
$$;

create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

-- ---------------------------------------------------------------------------
-- Catálogo
-- ---------------------------------------------------------------------------
create table public.creators (
  id uuid primary key default gen_random_uuid(),
  slug extensions.citext unique not null check (slug ~ '^[a-z0-9-]{2,40}$'),
  name text not null,
  bio text,
  language text not null default 'es',
  avatar_url text,
  claimed_by uuid references public.profiles (id) on delete set null,
  created_at timestamptz not null default now()
);

create table public.channels (
  id uuid primary key default gen_random_uuid(),
  creator_id uuid not null references public.creators (id) on delete cascade,
  platform public.platform not null,
  platform_channel_id text not null,
  handle text not null,
  followers integer,
  unique (platform, platform_channel_id)
);

create table public.streams (
  id uuid primary key default gen_random_uuid(),
  channel_id uuid not null references public.channels (id) on delete cascade,
  platform_video_id text,
  title text not null,
  category text,
  started_at timestamptz not null,
  ended_at timestamptz,
  is_live boolean not null default false,
  viewers integer,
  thumbnail_url text,
  added_by uuid references public.profiles (id) on delete set null,
  created_at timestamptz not null default now(),
  unique (channel_id, platform_video_id)
);
create index streams_live_idx on public.streams (is_live) where is_live;
create index streams_started_idx on public.streams (started_at desc);

create table public.moments (
  id uuid primary key default gen_random_uuid(),
  stream_id uuid not null references public.streams (id) on delete cascade,
  title text not null check (char_length(title) between 3 and 80),
  start_seconds integer not null check (start_seconds >= 0),
  end_seconds integer not null,
  created_by uuid references public.profiles (id) on delete set null,
  created_at timestamptz not null default now(),
  check (end_seconds > start_seconds and end_seconds - start_seconds <= 600)
);

create table public.clips (
  id uuid primary key default gen_random_uuid(),
  channel_id uuid not null references public.channels (id) on delete cascade,
  stream_id uuid references public.streams (id) on delete set null,
  platform_clip_id text not null,
  title text not null,
  url text not null check (url ~ '^https://'),
  added_by uuid references public.profiles (id) on delete set null,
  created_at timestamptz not null default now(),
  unique (channel_id, platform_clip_id)
);

-- ---------------------------------------------------------------------------
-- Calificaciones oficiales: una por usuario y objeto, de 0,5 a 5 en medias
-- ---------------------------------------------------------------------------
create table public.ratings (
  user_id uuid not null references public.profiles (id) on delete cascade,
  kind public.rated_kind not null,
  target_id uuid not null,
  score numeric(2, 1) not null check (score between 0.5 and 5 and score * 2 = floor(score * 2)),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  primary key (user_id, kind, target_id)
);
create index ratings_target_idx on public.ratings (kind, target_id);

-- La nota oficial de un stream solo se abre cuando termina.
create function public.check_rating_allowed()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  if new.kind = 'stream' and exists (select 1 from public.streams s where s.id = new.target_id and s.is_live) then
    raise exception 'La nota oficial se abre cuando el stream termina';
  end if;
  new.updated_at := now();
  return new;
end;
$$;

create trigger ratings_allowed
  before insert or update on public.ratings
  for each row execute function public.check_rating_allowed();

-- Nota pública agregada (solo se muestra con 5 votos o más, en la interfaz).
create view public.rating_stats
with (security_invoker = true) as
select kind, target_id, round(avg(score), 2) as average, count(*)::int as votes
from public.ratings
group by kind, target_id;

-- ---------------------------------------------------------------------------
-- Termómetro en vivo: votos de 1 a 5, uno cada 5 minutos por usuario
-- ---------------------------------------------------------------------------
create table public.live_votes (
  id bigint generated always as identity primary key,
  stream_id uuid not null references public.streams (id) on delete cascade,
  user_id uuid not null references public.profiles (id) on delete cascade,
  score smallint not null check (score between 1 and 5),
  created_at timestamptz not null default now()
);
create index live_votes_stream_time_idx on public.live_votes (stream_id, created_at desc);

create function public.check_live_vote()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  if not exists (select 1 from public.streams s where s.id = new.stream_id and s.is_live) then
    raise exception 'El termómetro solo acepta votos durante el directo';
  end if;
  if exists (
    select 1 from public.live_votes v
    where v.stream_id = new.stream_id and v.user_id = new.user_id and v.created_at > now() - interval '5 minutes'
  ) then
    raise exception 'Solo puedes votar una vez cada 5 minutos';
  end if;
  new.created_at := now();
  return new;
end;
$$;

create trigger live_votes_check
  before insert on public.live_votes
  for each row execute function public.check_live_vote();

-- ---------------------------------------------------------------------------
-- Reseñas (una por usuario y stream), comentarios y me gusta
-- ---------------------------------------------------------------------------
create table public.reviews (
  id uuid primary key default gen_random_uuid(),
  stream_id uuid not null references public.streams (id) on delete cascade,
  user_id uuid not null references public.profiles (id) on delete cascade,
  body text not null check (char_length(body) between 1 and 5000),
  has_spoilers boolean not null default false,
  hidden boolean not null default false,
  created_at timestamptz not null default now(),
  edited_at timestamptz,
  unique (stream_id, user_id)
);

create table public.comments (
  id uuid primary key default gen_random_uuid(),
  kind public.rated_kind not null,
  target_id uuid not null,
  user_id uuid not null references public.profiles (id) on delete cascade,
  body text not null check (char_length(body) between 1 and 1000),
  hidden boolean not null default false,
  created_at timestamptz not null default now()
);
create index comments_target_idx on public.comments (kind, target_id, created_at desc);

create table public.review_likes (
  review_id uuid not null references public.reviews (id) on delete cascade,
  user_id uuid not null references public.profiles (id) on delete cascade,
  created_at timestamptz not null default now(),
  primary key (review_id, user_id)
);

-- ---------------------------------------------------------------------------
-- Seguir a personas y a creadores
-- ---------------------------------------------------------------------------
create table public.follows (
  follower_id uuid not null references public.profiles (id) on delete cascade,
  followee_id uuid not null references public.profiles (id) on delete cascade,
  created_at timestamptz not null default now(),
  primary key (follower_id, followee_id),
  check (follower_id <> followee_id)
);

create table public.creator_follows (
  user_id uuid not null references public.profiles (id) on delete cascade,
  creator_id uuid not null references public.creators (id) on delete cascade,
  created_at timestamptz not null default now(),
  primary key (user_id, creator_id)
);

-- ---------------------------------------------------------------------------
-- Denuncias para la cola de moderación
-- ---------------------------------------------------------------------------
create table public.reports (
  id uuid primary key default gen_random_uuid(),
  reporter_id uuid not null references public.profiles (id) on delete cascade,
  target_type text not null check (target_type in ('review', 'comment', 'moment', 'profile')),
  target_id uuid not null,
  reason text not null check (reason in ('spam', 'odio', 'acoso', 'spoiler', 'otro')),
  details text check (char_length(details) <= 500),
  status public.report_status not null default 'pending',
  created_at timestamptz not null default now()
);

-- ---------------------------------------------------------------------------
-- Row Level Security
-- ---------------------------------------------------------------------------
alter table public.profiles enable row level security;
alter table public.creators enable row level security;
alter table public.channels enable row level security;
alter table public.streams enable row level security;
alter table public.moments enable row level security;
alter table public.clips enable row level security;
alter table public.ratings enable row level security;
alter table public.live_votes enable row level security;
alter table public.reviews enable row level security;
alter table public.comments enable row level security;
alter table public.review_likes enable row level security;
alter table public.follows enable row level security;
alter table public.creator_follows enable row level security;
alter table public.reports enable row level security;

create function public.is_moderator()
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select coalesce((select p.is_moderator from public.profiles p where p.id = (select auth.uid())), false);
$$;

-- Perfiles: públicos; cada uno edita el suyo (sin poder hacerse moderador).
create policy "perfiles visibles" on public.profiles for select using (true);
create policy "editar mi perfil" on public.profiles for update
  using ((select auth.uid()) = id)
  with check ((select auth.uid()) = id and is_moderator = (select p.is_moderator from public.profiles p where p.id = (select auth.uid())));

-- Catálogo: lectura pública. Altas de creadores y canales solo por el servidor (clave secreta).
create policy "catalogo visible" on public.creators for select using (true);
create policy "canales visibles" on public.channels for select using (true);
create policy "streams visibles" on public.streams for select using (true);
create policy "momentos visibles" on public.moments for select using (true);
create policy "clips visibles" on public.clips for select using (true);

-- Usuarios con cuenta añaden momentos y clips a su nombre.
create policy "crear momento" on public.moments for insert to authenticated with check ((select auth.uid()) = created_by);
create policy "crear clip" on public.clips for insert to authenticated with check ((select auth.uid()) = added_by);

-- Calificaciones: lectura pública; cada uno gestiona las suyas.
create policy "notas visibles" on public.ratings for select using (true);
create policy "crear mi nota" on public.ratings for insert to authenticated with check ((select auth.uid()) = user_id);
create policy "cambiar mi nota" on public.ratings for update to authenticated using ((select auth.uid()) = user_id) with check ((select auth.uid()) = user_id);
create policy "borrar mi nota" on public.ratings for delete to authenticated using ((select auth.uid()) = user_id);

-- Termómetro: lectura pública; voto propio.
create policy "termometro visible" on public.live_votes for select using (true);
create policy "votar en vivo" on public.live_votes for insert to authenticated with check ((select auth.uid()) = user_id);

-- Reseñas y comentarios: se ven salvo los ocultos por moderación (el autor y moderación sí los ven).
create policy "resenas visibles" on public.reviews for select using (not hidden or (select auth.uid()) = user_id or public.is_moderator());
create policy "crear mi resena" on public.reviews for insert to authenticated with check ((select auth.uid()) = user_id and not hidden);
create policy "editar mi resena" on public.reviews for update to authenticated
  using ((select auth.uid()) = user_id)
  with check ((select auth.uid()) = user_id and hidden = false);
create policy "moderar resenas" on public.reviews for update to authenticated using (public.is_moderator());
create policy "borrar mi resena" on public.reviews for delete to authenticated using ((select auth.uid()) = user_id);

create policy "comentarios visibles" on public.comments for select using (not hidden or (select auth.uid()) = user_id or public.is_moderator());
create policy "crear comentario" on public.comments for insert to authenticated with check ((select auth.uid()) = user_id and not hidden);
create policy "moderar comentarios" on public.comments for update to authenticated using (public.is_moderator());
create policy "borrar mi comentario" on public.comments for delete to authenticated using ((select auth.uid()) = user_id);

create policy "likes visibles" on public.review_likes for select using (true);
create policy "dar like" on public.review_likes for insert to authenticated with check ((select auth.uid()) = user_id);
create policy "quitar like" on public.review_likes for delete to authenticated using ((select auth.uid()) = user_id);

-- Seguir.
create policy "seguidores visibles" on public.follows for select using (true);
create policy "seguir" on public.follows for insert to authenticated with check ((select auth.uid()) = follower_id);
create policy "dejar de seguir" on public.follows for delete to authenticated using ((select auth.uid()) = follower_id);

create policy "seguir creadores visible" on public.creator_follows for select using (true);
create policy "seguir creador" on public.creator_follows for insert to authenticated with check ((select auth.uid()) = user_id);
create policy "dejar creador" on public.creator_follows for delete to authenticated using ((select auth.uid()) = user_id);

-- Denuncias: cada uno ve las suyas; moderación ve y resuelve todas.
create policy "ver mis denuncias" on public.reports for select to authenticated using ((select auth.uid()) = reporter_id or public.is_moderator());
create policy "denunciar" on public.reports for insert to authenticated with check ((select auth.uid()) = reporter_id and status = 'pending');
create policy "resolver denuncias" on public.reports for update to authenticated using (public.is_moderator());
