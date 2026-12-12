-- Borrar mi cuenta: elimina el usuario de Auth y, en cascada, su perfil, notas,
-- reseñas, comentarios, likes, seguimientos y denuncias. Los streams y momentos
-- que añadió se conservan sin autor (added_by / created_by quedan en null).
create function public.delete_my_account()
returns void
language plpgsql
security definer
set search_path = ''
as $$
declare
  uid uuid := auth.uid();
begin
  if uid is null then
    raise exception 'Necesitas iniciar sesión';
  end if;
  delete from auth.users where id = uid;
end;
$$;

revoke all on function public.delete_my_account() from public, anon;
grant execute on function public.delete_my_account() to authenticated;
