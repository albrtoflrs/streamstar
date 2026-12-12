-- Comentarios en reseñas (conversación bajo cada reseña, al estilo Letterboxd).
create table public.review_comments (
  id uuid primary key default gen_random_uuid(),
  review_id uuid not null references public.reviews (id) on delete cascade,
  user_id uuid not null references public.profiles (id) on delete cascade,
  body text not null check (char_length(body) between 1 and 1000),
  hidden boolean not null default false,
  created_at timestamptz not null default now()
);
create index review_comments_review_idx on public.review_comments (review_id, created_at);
create index review_comments_user_idx on public.review_comments (user_id, created_at desc);
create index review_likes_user_idx on public.review_likes (user_id);

alter table public.review_comments enable row level security;

create policy "comentarios de resena visibles" on public.review_comments for select
  using (not hidden or (select auth.uid()) = user_id or private.is_moderator());
create policy "comentar resena" on public.review_comments for insert to authenticated
  with check ((select auth.uid()) = user_id and not hidden);
create policy "moderar comentarios de resena" on public.review_comments for update to authenticated
  using (private.is_moderator());
create policy "borrar mi comentario de resena" on public.review_comments for delete to authenticated
  using ((select auth.uid()) = user_id or private.is_moderator());

revoke all on public.review_comments from anon, authenticated;
grant select on public.review_comments to anon, authenticated;
grant insert (review_id, user_id, body) on public.review_comments to authenticated;
grant update (hidden) on public.review_comments to authenticated;
grant delete on public.review_comments to authenticated;

-- Límite anti-spam: 100 comentarios por persona y día.
create function public.check_review_comment_limit()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  if (select count(*) from public.review_comments c where c.user_id = new.user_id and c.created_at > now() - interval '1 day') >= 100 then
    raise exception 'Has llegado al límite de 100 comentarios por día';
  end if;
  return new;
end;
$$;
create trigger review_comments_limit
  before insert on public.review_comments
  for each row execute function public.check_review_comment_limit();
revoke all on function public.check_review_comment_limit() from public, anon, authenticated;
