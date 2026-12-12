-- Moderación: denuncias de streams, límite de denuncias, acciones de moderador
-- y protección de la marca "oculto" frente a los autores.

-- Las denuncias también pueden ser de un stream añadido por la comunidad.
alter table public.reports drop constraint reports_target_type_check;
alter table public.reports add constraint reports_target_type_check
  check (target_type in ('review', 'comment', 'moment', 'profile', 'stream'));

-- Una denuncia pendiente por persona y contenido.
create unique index reports_one_pending_idx on public.reports (reporter_id, target_type, target_id) where status = 'pending';
create index reports_pending_idx on public.reports (created_at) where status = 'pending';

-- Máximo 20 denuncias por persona y día.
create function public.check_report_limit()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  if (select count(*) from public.reports r where r.reporter_id = new.reporter_id and r.created_at > now() - interval '1 day') >= 20 then
    raise exception 'Has llegado al límite de 20 denuncias por día';
  end if;
  return new;
end;
$$;
create trigger reports_limit
  before insert on public.reports
  for each row execute function public.check_report_limit();
revoke all on function public.check_report_limit() from public, anon, authenticated;

-- Solo moderación puede cambiar la marca "oculto" (el autor no puede volver a mostrar lo ocultado).
create function public.protect_hidden_flag()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  if new.hidden is distinct from old.hidden and not private.is_moderator() then
    raise exception 'Solo moderación puede ocultar o mostrar contenido';
  end if;
  return new;
end;
$$;
create trigger reviews_protect_hidden before update on public.reviews
  for each row execute function public.protect_hidden_flag();
create trigger review_comments_protect_hidden before update on public.review_comments
  for each row execute function public.protect_hidden_flag();
revoke all on function public.protect_hidden_flag() from public, anon, authenticated;

-- El autor puede editar su reseña aunque esté oculta (sigue oculta).
alter policy "editar mi resena" on public.reviews
  using ((select auth.uid()) = user_id)
  with check ((select auth.uid()) = user_id);

-- Moderación puede borrar momentos y streams (spam, enlaces falsos).
create policy "moderar momentos" on public.moments for delete to authenticated using (private.is_moderator());
create policy "moderar streams" on public.streams for delete to authenticated using (private.is_moderator());
grant delete on public.moments, public.streams to authenticated;

-- La web pregunta si quien navega es moderador para mostrar el panel.
create function public.am_i_moderator()
returns boolean
language sql
stable
security invoker
set search_path = ''
as $$
  select private.is_moderator();
$$;
revoke all on function public.am_i_moderator() from public, anon;
grant execute on function public.am_i_moderator() to authenticated;
