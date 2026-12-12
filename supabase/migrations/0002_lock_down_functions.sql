-- Cierra las funciones SECURITY DEFINER que el asesor de Supabase marca como llamables por la API.

-- El disparador de alta no debe poder llamarse por la API.
revoke execute on function public.handle_new_user() from public, anon, authenticated;

-- is_moderator se usa en las políticas RLS: pasa a un esquema privado que la API no expone.
create schema if not exists private;
grant usage on schema private to anon, authenticated;

create function private.is_moderator()
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select coalesce((select p.is_moderator from public.profiles p where p.id = (select auth.uid())), false);
$$;

revoke execute on function private.is_moderator() from public;
grant execute on function private.is_moderator() to anon, authenticated;

alter policy "resenas visibles" on public.reviews using (not hidden or (select auth.uid()) = user_id or private.is_moderator());
alter policy "moderar resenas" on public.reviews using (private.is_moderator());
alter policy "comentarios visibles" on public.comments using (not hidden or (select auth.uid()) = user_id or private.is_moderator());
alter policy "moderar comentarios" on public.comments using (private.is_moderator());
alter policy "ver mis denuncias" on public.reports using ((select auth.uid()) = reporter_id or private.is_moderator());
alter policy "resolver denuncias" on public.reports using (private.is_moderator());

drop function public.is_moderator();
