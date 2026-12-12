-- Añadir streams pegando un enlace de Twitch, YouTube o Kick.
-- La web interpreta el enlace y llama a public.submit_stream(); la función crea,
-- si hace falta, el creador y el canal, y devuelve el slug del stream nuevo.

alter table public.streams add column source_url text check (source_url is null or source_url ~ '^https://');

-- Slug legible a partir de un texto: minúsculas, sin acentos, guiones.
create function private.slugify(input text, max_len int)
returns text
language sql
immutable
set search_path = ''
as $$
  select trim(both '-' from left(
    regexp_replace(
      lower(translate(coalesce(input, ''), 'ÁÀÄÂÉÈËÊÍÌÏÎÓÒÖÔÚÙÜÛÑÇáàäâéèëêíìïîóòöôúùüûñç', 'AAAAEEEEIIIIOOOOUUUUNCaaaaeeeeiiiioooouuuunc')),
      '[^a-z0-9]+', '-', 'g'),
    max_len));
$$;

create function public.submit_stream(
  p_platform public.platform,
  p_channel text,
  p_video_id text,
  p_title text,
  p_category text,
  p_started_at timestamptz,
  p_is_live boolean,
  p_source_url text,
  p_creator_name text
)
returns text
language plpgsql
security definer
set search_path = ''
as $$
declare
  uid uuid := auth.uid();
  v_handle text := lower(trim(p_channel));
  v_title text := trim(p_title);
  v_creator_name text := coalesce(nullif(trim(p_creator_name), ''), trim(p_channel));
  ch_id uuid;
  cr_id uuid;
  base text;
  candidate text;
  new_slug text;
  existing text;
begin
  if uid is null then
    raise exception 'Necesitas iniciar sesión para añadir streams';
  end if;
  if v_handle is null or v_handle !~ '^[a-z0-9_.-]{2,40}$' then
    raise exception 'El canal no es válido';
  end if;
  if v_title is null or char_length(v_title) not between 3 and 140 then
    raise exception 'El título debe tener entre 3 y 140 caracteres';
  end if;
  if char_length(v_creator_name) not between 2 and 60 then
    raise exception 'El nombre del creador debe tener entre 2 y 60 caracteres';
  end if;
  if p_video_id is not null and p_video_id !~ '^[A-Za-z0-9_-]{4,64}$' then
    raise exception 'El identificador del video no es válido';
  end if;
  if not p_is_live and p_video_id is null then
    raise exception 'Para un stream terminado, pega el enlace del video';
  end if;
  if p_started_at is null or p_started_at > now() + interval '1 hour' or p_started_at < timestamptz '2011-01-01' then
    raise exception 'La fecha no es válida';
  end if;
  if p_source_url is null or p_source_url !~ '^https://([a-z0-9-]+\.)*(twitch\.tv|youtube\.com|youtu\.be|kick\.com)/' then
    raise exception 'El enlace debe ser de Twitch, YouTube o Kick';
  end if;
  if (select count(*) from public.streams s where s.added_by = uid and s.created_at > now() - interval '1 day') >= 20 then
    raise exception 'Has llegado al límite de 20 streams por día';
  end if;

  -- Canal: se reutiliza si ya existe en la misma plataforma.
  select c.id, c.creator_id into ch_id, cr_id
  from public.channels c
  where c.platform = p_platform and lower(c.platform_channel_id) = v_handle;

  if ch_id is null then
    base := coalesce(nullif(private.slugify(v_creator_name, 32), ''), private.slugify(v_handle, 32));
    if char_length(base) < 2 then base := 'creador'; end if;
    candidate := base;
    while exists (select 1 from public.creators x where x.slug = candidate) loop
      candidate := left(base, 32) || '-' || substr(md5(random()::text), 1, 4);
    end loop;
    insert into public.creators (slug, name) values (candidate, v_creator_name) returning id into cr_id;
    insert into public.channels (creator_id, platform, platform_channel_id, handle)
    values (cr_id, p_platform, v_handle, trim(p_channel))
    returning id into ch_id;
  end if;

  -- Si el video ya estaba, devolvemos el existente en vez de duplicarlo.
  if p_video_id is not null then
    select s.slug into existing from public.streams s where s.channel_id = ch_id and s.platform_video_id = p_video_id;
    if existing is not null then
      return existing;
    end if;
  end if;

  -- Un canal solo puede tener un directo abierto a la vez.
  if p_is_live then
    select s.slug into existing from public.streams s where s.channel_id = ch_id and s.is_live;
    if existing is not null then
      return existing;
    end if;
  end if;

  base := private.slugify(v_handle || '-' || v_title, 70);
  if char_length(base) < 3 then base := 'stream'; end if;
  new_slug := base || '-' || substr(md5(random()::text), 1, 5);

  insert into public.streams (channel_id, platform_video_id, title, category, started_at, is_live, added_by, slug, source_url)
  values (
    ch_id,
    p_video_id,
    v_title,
    nullif(left(trim(coalesce(p_category, '')), 60), ''),
    case when p_is_live then least(p_started_at, now()) else p_started_at end,
    p_is_live,
    uid,
    new_slug,
    p_source_url
  );
  return new_slug;
end;
$$;

-- Cerrar un directo: quien lo añadió o un moderador.
create function public.end_live_stream(p_slug text)
returns void
language plpgsql
security definer
set search_path = ''
as $$
begin
  update public.streams s
  set is_live = false, ended_at = now()
  where s.slug = p_slug
    and s.is_live
    and (s.added_by = auth.uid() or private.is_moderator());
  if not found then
    raise exception 'No puedes cerrar este directo';
  end if;
end;
$$;

-- Red de seguridad: los directos añadidos por la comunidad se cierran solos a las 12 horas.
create function private.close_stale_live_streams()
returns void
language sql
security definer
set search_path = ''
as $$
  update public.streams
  set is_live = false, ended_at = started_at + interval '12 hours'
  where is_live and added_by is not null and started_at < now() - interval '12 hours';
$$;

revoke all on function private.slugify(text, int) from public;
revoke all on function private.close_stale_live_streams() from public;
revoke all on function public.submit_stream(public.platform, text, text, text, text, timestamptz, boolean, text, text) from public, anon;
revoke all on function public.end_live_stream(text) from public, anon;
grant execute on function public.submit_stream(public.platform, text, text, text, text, timestamptz, boolean, text, text) to authenticated;
grant execute on function public.end_live_stream(text) to authenticated;
