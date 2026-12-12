-- Programa el cierre automático de directos abandonados (cada 15 minutos).
-- Requiere pg_cron, disponible en Supabase.
create extension if not exists pg_cron;

select cron.schedule(
  'cerrar-directos-abandonados',
  '*/15 * * * *',
  $$select private.close_stale_live_streams()$$
);
