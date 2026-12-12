-- URLs legibles para los streams.
alter table public.streams add column slug extensions.citext unique check (slug ~ '^[a-z0-9-]{3,80}$');

-- Reparto de notas por valor (0,5 a 5) para el histograma.
create view public.rating_histogram
with (security_invoker = true) as
select kind, target_id, score, count(*)::int as votes
from public.ratings
group by kind, target_id, score;

-- Privacidad de perfiles: la fecha de nacimiento y el rol de moderador no son públicos.
revoke select on public.profiles from anon, authenticated;
grant select (id, username, display_name, avatar_url, bio, diary_public, created_at) on public.profiles to anon, authenticated;

-- Cada usuario solo puede cambiar estos campos de su perfil (nunca is_moderator).
revoke update on public.profiles from anon, authenticated;
grant update (username, display_name, avatar_url, bio, diary_public, birth_date) on public.profiles to authenticated;

alter policy "editar mi perfil" on public.profiles
  using ((select auth.uid()) = id)
  with check ((select auth.uid()) = id);
