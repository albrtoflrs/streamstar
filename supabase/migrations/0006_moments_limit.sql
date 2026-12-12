-- Límite anti-spam: cada persona puede marcar como máximo 30 momentos al día.
create function public.check_moment_limit()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  if (select count(*) from public.moments m where m.created_by = new.created_by and m.created_at > now() - interval '1 day') >= 30 then
    raise exception 'Has llegado al límite de 30 momentos por día';
  end if;
  return new;
end;
$$;

create trigger moments_limit
  before insert on public.moments
  for each row execute function public.check_moment_limit();

revoke all on function public.check_moment_limit() from public, anon, authenticated;
