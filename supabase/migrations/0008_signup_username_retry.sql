-- Alta de usuario: si el nombre generado ya existe, prueba con otro sufijo
-- en vez de fallar el registro.
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
declare
  base text := lower(regexp_replace(coalesce(new.raw_user_meta_data ->> 'user_name', split_part(new.email, '@', 1), 'user'), '[^a-zA-Z0-9_]', '', 'g'));
  candidate text;
  attempt int := 0;
begin
  base := left(case when char_length(base) >= 3 then base else 'user' end, 16);
  candidate := base || '_' || substr(replace(new.id::text, '-', ''), 1, 6);
  loop
    begin
      insert into public.profiles (id, username, display_name, avatar_url)
      values (
        new.id,
        candidate,
        left(coalesce(nullif(trim(coalesce(new.raw_user_meta_data ->> 'full_name', new.raw_user_meta_data ->> 'name', '')), ''), 'Nuevo usuario'), 40),
        new.raw_user_meta_data ->> 'avatar_url'
      );
      return new;
    exception when unique_violation then
      attempt := attempt + 1;
      if attempt > 5 then
        raise;
      end if;
      candidate := base || '_' || substr(md5(random()::text), 1, 7);
    end;
  end loop;
end;
$$;

revoke execute on function public.handle_new_user() from public, anon, authenticated;
