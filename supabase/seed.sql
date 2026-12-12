-- Catálogo de demostración (creadores ficticios). Sin notas ni reseñas: esas las crean los usuarios.

insert into public.creators (slug, name, bio, language) values ('lunaplays', 'LunaPlays', 'Terror indie de madrugada y charlas largas con el chat.', 'es');
insert into public.channels (creator_id, platform, platform_channel_id, handle, followers) select id, 'twitch', 'demo-lunaplays-twitch', 'lunaplays', 182400 from public.creators where slug = 'lunaplays';
insert into public.channels (creator_id, platform, platform_channel_id, handle, followers) select id, 'youtube', 'demo-lunaplays-youtube', '@lunaplays', 182400 from public.creators where slug = 'lunaplays';
insert into public.creators (slug, name, bio, language) values ('retrorafa', 'RetroRafa', 'Clásicos de 16 bits, maratones y speedruns por diversión.', 'es');
insert into public.channels (creator_id, platform, platform_channel_id, handle, followers) select id, 'kick', 'demo-retrorafa-kick', 'retrorafa', 64100 from public.creators where slug = 'retrorafa';
insert into public.creators (slug, name, bio, language) values ('valkiria', 'Valkiria', 'Shooters competitivos y análisis de partidas profesionales.', 'es');
insert into public.channels (creator_id, platform, platform_channel_id, handle, followers) select id, 'youtube', 'demo-valkiria-youtube', '@valkiria', 241900 from public.creators where slug = 'valkiria';
insert into public.creators (slug, name, bio, language) values ('eltiopixel', 'ElTioPixel', 'Reacciones, noticias de la semana y retos con invitados.', 'es');
insert into public.channels (creator_id, platform, platform_channel_id, handle, followers) select id, 'kick', 'demo-eltiopixel-kick', 'eltiopixel', 310500 from public.creators where slug = 'eltiopixel';
insert into public.channels (creator_id, platform, platform_channel_id, handle, followers) select id, 'twitch', 'demo-eltiopixel-twitch', 'eltiopixel', 310500 from public.creators where slug = 'eltiopixel';
insert into public.creators (slug, name, bio, language) values ('nightowlnate', 'NightOwlNate', 'Late night strategy games and slow, cozy builds.', 'en');
insert into public.channels (creator_id, platform, platform_channel_id, handle, followers) select id, 'twitch', 'demo-nightowlnate-twitch', 'nightowlnate', 97300 from public.creators where slug = 'nightowlnate';
insert into public.creators (slug, name, bio, language) values ('marasound', 'MaraSound', 'Música en directo, producción y sesiones a petición del chat.', 'es');
insert into public.channels (creator_id, platform, platform_channel_id, handle, followers) select id, 'youtube', 'demo-marasound-youtube', '@marasound', 51800 from public.creators where slug = 'marasound';

insert into public.streams (channel_id, slug, platform_video_id, title, category, started_at, ended_at, is_live, viewers)
  select ch.id, 'luna-noche-de-terror', 'demo-luna-noche-de-terror', 'Noche de terror: tres juegos indie sin luces', 'Terror', '2026-12-11T23:00:00Z', timestamptz '2026-12-11T23:00:00Z' + interval '312 minutes', false, null
  from public.channels ch join public.creators c on c.id = ch.creator_id where c.slug = 'lunaplays' and ch.platform = 'twitch';
insert into public.moments (stream_id, title, start_seconds, end_seconds) select id, 'El susto del armario', 4920, 4985 from public.streams where slug = 'luna-noche-de-terror';
insert into public.moments (stream_id, title, start_seconds, end_seconds) select id, 'El chat resuelve el acertijo', 9310, 9440 from public.streams where slug = 'luna-noche-de-terror';
insert into public.streams (channel_id, slug, platform_video_id, title, category, started_at, ended_at, is_live, viewers)
  select ch.id, 'rafa-maraton-16-bits', 'demo-rafa-maraton-16-bits', 'Maratón de 16 bits: 12 horas de plataformas', 'Retro', '2026-12-12T02:00:00Z', null, true, 8420
  from public.channels ch join public.creators c on c.id = ch.creator_id where c.slug = 'retrorafa' and ch.platform = 'kick';
insert into public.moments (stream_id, title, start_seconds, end_seconds) select id, 'Récord personal en el nivel 3', 3605, 3690 from public.streams where slug = 'rafa-maraton-16-bits';
insert into public.streams (channel_id, slug, platform_video_id, title, category, started_at, ended_at, is_live, viewers)
  select ch.id, 'valkiria-final-regional', 'demo-valkiria-final-regional', 'Analizando la final regional ronda por ronda', 'Shooters', '2026-12-10T19:00:00Z', timestamptz '2026-12-10T19:00:00Z' + interval '188 minutes', false, null
  from public.channels ch join public.creators c on c.id = ch.creator_id where c.slug = 'valkiria' and ch.platform = 'youtube';
insert into public.moments (stream_id, title, start_seconds, end_seconds) select id, 'La jugada que cambió la serie', 2710, 2790 from public.streams where slug = 'valkiria-final-regional';
insert into public.streams (channel_id, slug, platform_video_id, title, category, started_at, ended_at, is_live, viewers)
  select ch.id, 'pixel-reacciones-semana', 'demo-pixel-reacciones-semana', 'Reaccionando a lo más loco de la semana con invitados', 'Charlas', '2026-12-12T03:30:00Z', null, true, 21300
  from public.channels ch join public.creators c on c.id = ch.creator_id where c.slug = 'eltiopixel' and ch.platform = 'kick';
insert into public.streams (channel_id, slug, platform_video_id, title, category, started_at, ended_at, is_live, viewers)
  select ch.id, 'nate-cozy-city', 'demo-nate-cozy-city', 'Cozy city builder until sunrise', 'Strategy', '2026-12-09T04:00:00Z', timestamptz '2026-12-09T04:00:00Z' + interval '365 minutes', false, null
  from public.channels ch join public.creators c on c.id = ch.creator_id where c.slug = 'nightowlnate' and ch.platform = 'twitch';
insert into public.moments (stream_id, title, start_seconds, end_seconds) select id, 'The bridge finally connects', 14400, 14460 from public.streams where slug = 'nate-cozy-city';
insert into public.streams (channel_id, slug, platform_video_id, title, category, started_at, ended_at, is_live, viewers)
  select ch.id, 'mara-sesion-peticiones', 'demo-mara-sesion-peticiones', 'Sesión a petición del chat: de boleros a synthwave', 'Música', '2026-12-08T22:00:00Z', timestamptz '2026-12-08T22:00:00Z' + interval '145 minutes', false, null
  from public.channels ch join public.creators c on c.id = ch.creator_id where c.slug = 'marasound' and ch.platform = 'youtube';
insert into public.moments (stream_id, title, start_seconds, end_seconds) select id, 'Bolero en clave synthwave', 3120, 3300 from public.streams where slug = 'mara-sesion-peticiones';
insert into public.streams (channel_id, slug, platform_video_id, title, category, started_at, ended_at, is_live, viewers)
  select ch.id, 'luna-directo-charla', 'demo-luna-directo-charla', 'Charla de madrugada y juego sorpresa', 'Charlas', '2026-12-12T04:10:00Z', null, true, 5230
  from public.channels ch join public.creators c on c.id = ch.creator_id where c.slug = 'lunaplays' and ch.platform = 'twitch';
