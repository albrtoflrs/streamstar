/**
 * Catálogo de StreamStar.
 *
 * Con Supabase configurado, lee creadores, canales, streams, momentos y notas
 * de la base de datos al compilar (las páginas se generan estáticas).
 * Sin variables de Supabase usa datos de demostración, para poder desarrollar
 * sin conexión. Lo que cambia a menudo (notas al día, termómetro, reseñas) lo
 * cargan los componentes del navegador.
 */
import { loadCatalogFromSupabase } from "./supabase/catalog";
import { isSupabaseConfigured } from "./supabase/env";

import type { Platform } from "./platforms";

export { platformLabel, type Platform } from "./platforms";

export type Channel = {
  platform: Platform;
  handle: string;
};

export type Creator = {
  /** UUID en la base de datos; vacío en la demostración. */
  uuid?: string;
  slug: string;
  name: string;
  initials: string;
  bio: string;
  language: "es" | "en";
  channels: Channel[];
  followers: number;
};

export type Moment = {
  id: string;
  uuid?: string;
  title: string;
  /** Segundos desde el inicio del stream. */
  start: number;
  end: number;
  rating: number;
};

export type Stream = {
  /** Identificador de la URL (slug). */
  id: string;
  /** UUID en la base de datos; vacío en la demostración. */
  uuid?: string;
  creatorSlug: string;
  creatorName: string;
  creatorInitials: string;
  title: string;
  platform: Platform;
  category: string;
  /** Fecha ISO del inicio de la emisión. */
  startedAt: string;
  durationMin: number;
  live: boolean;
  viewers?: number;
  /** Media de 0,5 a 5. */
  rating: number;
  votes: number;
  /** Votos por nota, de 0,5 a 5 en pasos de 0,5 (10 valores). */
  histogram: number[];
  /** Medias del termómetro en vivo, una cada 15 minutos. */
  thermometer: number[];
  moments: Moment[];
  /** Identificador para el reproductor oficial; vacío en la demostración. */
  embedId?: string;
  /** Enlace original en la plataforma (streams añadidos por la comunidad). */
  sourceUrl?: string;
  /** Quién lo añadió (id de perfil); puede cerrar el directo. */
  addedBy?: string;
};

export type Review = {
  id: string;
  streamId: string;
  author: string;
  /** Nombre de usuario para enlazar al perfil; vacío en la demostración. */
  authorUsername?: string;
  authorInitials: string;
  rating: number;
  text: string;
  spoiler: boolean;
  likes: number;
  /** Datos en vivo (solo con Supabase). */
  liked?: boolean;
  comments?: number;
  createdAt: string;
};

export { MIN_VOTES } from "./rules";
import { MIN_VOTES } from "./rules";

const demoCreators: Creator[] = [
  {
    slug: "lunaplays",
    name: "LunaPlays",
    initials: "LP",
    bio: "Terror indie de madrugada y charlas largas con el chat.",
    language: "es",
    channels: [
      { platform: "twitch", handle: "lunaplays" },
      { platform: "youtube", handle: "@lunaplays" },
    ],
    followers: 182400,
  },
  {
    slug: "retrorafa",
    name: "RetroRafa",
    initials: "RR",
    bio: "Clásicos de 16 bits, maratones y speedruns por diversión.",
    language: "es",
    channels: [{ platform: "kick", handle: "retrorafa" }],
    followers: 64100,
  },
  {
    slug: "valkiria",
    name: "Valkiria",
    initials: "VK",
    bio: "Shooters competitivos y análisis de partidas profesionales.",
    language: "es",
    channels: [{ platform: "youtube", handle: "@valkiria" }],
    followers: 241900,
  },
  {
    slug: "eltiopixel",
    name: "ElTioPixel",
    initials: "TP",
    bio: "Reacciones, noticias de la semana y retos con invitados.",
    language: "es",
    channels: [
      { platform: "kick", handle: "eltiopixel" },
      { platform: "twitch", handle: "eltiopixel" },
    ],
    followers: 310500,
  },
  {
    slug: "nightowlnate",
    name: "NightOwlNate",
    initials: "NN",
    bio: "Late night strategy games and slow, cozy builds.",
    language: "en",
    channels: [{ platform: "twitch", handle: "nightowlnate" }],
    followers: 97300,
  },
  {
    slug: "marasound",
    name: "MaraSound",
    initials: "MS",
    bio: "Música en directo, producción y sesiones a petición del chat.",
    language: "es",
    channels: [{ platform: "youtube", handle: "@marasound" }],
    followers: 51800,
  },
];

const demoStreamRows: Array<Omit<Stream, "creatorName" | "creatorInitials">> = [
  {
    id: "luna-noche-de-terror",
    creatorSlug: "lunaplays",
    title: "Noche de terror: tres juegos indie sin luces",
    platform: "twitch",
    category: "Terror",
    startedAt: "2026-12-11T23:00:00Z",
    durationMin: 312,
    live: false,
    rating: 4.6,
    votes: 1284,
    histogram: [4, 6, 9, 14, 22, 48, 96, 210, 388, 487],
    thermometer: [3.6, 3.9, 4.1, 4.4, 4.8, 4.7, 4.5, 4.9, 4.6, 4.3, 4.4, 4.7, 4.8, 4.6, 4.5, 4.4, 4.6, 4.7, 4.5, 4.4, 4.6],
    moments: [
      { id: "m1", title: "El susto del armario", start: 4920, end: 4985, rating: 4.9 },
      { id: "m2", title: "El chat resuelve el acertijo", start: 9310, end: 9440, rating: 4.5 },
    ],
  },
  {
    id: "rafa-maraton-16-bits",
    creatorSlug: "retrorafa",
    title: "Maratón de 16 bits: 12 horas de plataformas",
    platform: "kick",
    category: "Retro",
    startedAt: "2026-12-12T02:00:00Z",
    durationMin: 0,
    live: true,
    viewers: 8420,
    rating: 4.3,
    votes: 642,
    histogram: [3, 4, 6, 10, 21, 42, 88, 140, 186, 142],
    thermometer: [3.8, 4.0, 4.2, 4.1, 4.4, 4.6, 4.3, 4.5],
    moments: [{ id: "m3", title: "Récord personal en el nivel 3", start: 3605, end: 3690, rating: 4.7 }],
  },
  {
    id: "valkiria-final-regional",
    creatorSlug: "valkiria",
    title: "Analizando la final regional ronda por ronda",
    platform: "youtube",
    category: "Shooters",
    startedAt: "2026-12-10T19:00:00Z",
    durationMin: 188,
    live: false,
    rating: 4.4,
    votes: 903,
    histogram: [2, 5, 8, 12, 25, 51, 109, 198, 276, 217],
    thermometer: [4.0, 4.2, 4.3, 4.5, 4.4, 4.6, 4.5, 4.3, 4.4, 4.5, 4.6, 4.4, 4.3],
    moments: [{ id: "m4", title: "La jugada que cambió la serie", start: 2710, end: 2790, rating: 4.8 }],
  },
  {
    id: "pixel-reacciones-semana",
    creatorSlug: "eltiopixel",
    title: "Reaccionando a lo más loco de la semana con invitados",
    platform: "kick",
    category: "Charlas",
    startedAt: "2026-12-12T03:30:00Z",
    durationMin: 0,
    live: true,
    viewers: 21300,
    rating: 3.9,
    votes: 1510,
    histogram: [18, 22, 40, 61, 120, 210, 330, 352, 220, 137],
    thermometer: [3.4, 3.7, 4.1, 3.9, 4.2],
    moments: [],
  },
  {
    id: "nate-cozy-city",
    creatorSlug: "nightowlnate",
    title: "Cozy city builder until sunrise",
    platform: "twitch",
    category: "Strategy",
    startedAt: "2026-12-09T04:00:00Z",
    durationMin: 365,
    live: false,
    rating: 4.1,
    votes: 377,
    histogram: [2, 3, 5, 9, 14, 30, 61, 102, 92, 59],
    thermometer: [3.9, 4.0, 4.1, 4.2, 4.1, 4.0, 4.2, 4.3, 4.1, 4.0, 4.1, 4.2],
    moments: [{ id: "m5", title: "The bridge finally connects", start: 14400, end: 14460, rating: 4.4 }],
  },
  {
    id: "mara-sesion-peticiones",
    creatorSlug: "marasound",
    title: "Sesión a petición del chat: de boleros a synthwave",
    platform: "youtube",
    category: "Música",
    startedAt: "2026-12-08T22:00:00Z",
    durationMin: 145,
    live: false,
    rating: 4.7,
    votes: 288,
    histogram: [0, 1, 1, 2, 4, 9, 18, 40, 92, 121],
    thermometer: [4.4, 4.6, 4.7, 4.8, 4.7, 4.9, 4.8, 4.7, 4.6, 4.8],
    moments: [{ id: "m6", title: "Bolero en clave synthwave", start: 3120, end: 3300, rating: 4.9 }],
  },
  {
    id: "luna-directo-charla",
    creatorSlug: "lunaplays",
    title: "Charla de madrugada y juego sorpresa",
    platform: "twitch",
    category: "Charlas",
    startedAt: "2026-12-12T04:10:00Z",
    durationMin: 0,
    live: true,
    viewers: 5230,
    rating: 0,
    votes: 3,
    histogram: [0, 0, 0, 0, 0, 0, 1, 1, 1, 0],
    thermometer: [4.2, 4.4],
    moments: [],
  },
];

const demoReviews: Review[] = [
  {
    id: "r1",
    streamId: "luna-noche-de-terror",
    author: "cineclubdenoche",
    authorInitials: "CN",
    rating: 5,
    text: "El ritmo entre juego y juego es perfecto. La segunda hora es de lo mejor que he visto este año en directo.",
    spoiler: false,
    likes: 214,
    createdAt: "2026-12-12T05:10:00Z",
  },
  {
    id: "r2",
    streamId: "luna-noche-de-terror",
    author: "mel_reviews",
    authorInitials: "MR",
    rating: 4,
    text: "El final del tercer juego no está a la altura, pero la reacción en el armario lo compensa todo.",
    spoiler: true,
    likes: 87,
    createdAt: "2026-12-12T06:02:00Z",
  },
  {
    id: "r3",
    streamId: "valkiria-final-regional",
    author: "tacticopablo",
    authorInitials: "TP",
    rating: 4.5,
    text: "Explica cada rotación sin perder al público nuevo. Ojalá más análisis así.",
    spoiler: false,
    likes: 133,
    createdAt: "2026-12-11T01:30:00Z",
  },
  {
    id: "r4",
    streamId: "mara-sesion-peticiones",
    author: "vinilosyvhs",
    authorInitials: "VV",
    rating: 5,
    text: "Nunca pensé que un bolero funcionara con sintetizadores. Sesión para guardar.",
    spoiler: false,
    likes: 58,
    createdAt: "2026-12-09T02:15:00Z",
  },
];

const demoStreams: Stream[] = demoStreamRows.map((s) => {
  const c = demoCreators.find((x) => x.slug === s.creatorSlug);
  return { ...s, creatorName: c?.name ?? "", creatorInitials: c?.initials ?? "SS" };
});

export type Catalog = { creators: Creator[]; streams: Stream[] };

let catalogPromise: Promise<Catalog> | undefined;

/** Carga el catálogo una vez por compilación. */
function catalog(): Promise<Catalog> {
  catalogPromise ??= isSupabaseConfigured
    ? loadCatalogFromSupabase()
    : Promise.resolve({ creators: demoCreators, streams: demoStreams });
  return catalogPromise;
}

export async function getCreators(): Promise<Creator[]> {
  return (await catalog()).creators;
}

export async function getCreator(slug: string): Promise<Creator | undefined> {
  return (await catalog()).creators.find((c) => c.slug === slug);
}

export async function getStream(id: string): Promise<Stream | undefined> {
  return (await catalog()).streams.find((s) => s.id === id);
}

export async function getAllStreamIds(): Promise<string[]> {
  return (await catalog()).streams.map((s) => s.id);
}

export async function getLiveStreams(): Promise<Stream[]> {
  const { streams } = await catalog();
  return streams.filter((s) => s.live).sort((a, b) => (b.viewers ?? 0) - (a.viewers ?? 0));
}

export async function getTopStreams(limit = 10): Promise<Stream[]> {
  const { streams } = await catalog();
  return streams
    .filter((s) => !s.live && s.votes >= MIN_VOTES)
    .sort((a, b) => b.rating - a.rating || b.votes - a.votes)
    .slice(0, limit);
}

/** Streams terminados más recientes: rellena el inicio mientras no haya votos suficientes. */
export async function getRecentStreams(limit = 10): Promise<Stream[]> {
  const { streams } = await catalog();
  return streams
    .filter((s) => !s.live)
    .sort((a, b) => b.startedAt.localeCompare(a.startedAt))
    .slice(0, limit);
}

export async function getStreamsByCreator(slug: string): Promise<Stream[]> {
  const { streams } = await catalog();
  return streams
    .filter((s) => s.creatorSlug === slug)
    .sort((a, b) => Number(b.live) - Number(a.live) || b.startedAt.localeCompare(a.startedAt));
}

export async function getTopMoments(limit = 6): Promise<Array<Moment & { stream: Stream }>> {
  const { streams } = await catalog();
  return streams
    .flatMap((stream) => stream.moments.map((m) => ({ ...m, stream })))
    .sort((a, b) => b.rating - a.rating || b.stream.startedAt.localeCompare(a.stream.startedAt))
    .slice(0, limit);
}

/** Reseñas de demostración; con Supabase las carga el navegador. */
export async function getDemoReviews(streamId: string): Promise<Review[]> {
  if (isSupabaseConfigured) return [];
  return demoReviews.filter((r) => r.streamId === streamId).sort((a, b) => b.likes - a.likes);
}

export async function getTopCreators(): Promise<Array<Creator & { rating: number; votes: number }>> {
  const { creators, streams } = await catalog();
  return creators
    .map((c) => {
      const rated = streams.filter((s) => s.creatorSlug === c.slug && s.votes >= MIN_VOTES);
      const votes = rated.reduce((n, s) => n + s.votes, 0);
      const rating = votes ? rated.reduce((n, s) => n + s.rating * s.votes, 0) / votes : 0;
      return { ...c, rating, votes };
    })
    .filter((c) => c.votes >= MIN_VOTES)
    .sort((a, b) => b.rating - a.rating);
}

export async function getCreatorOf(stream: Stream): Promise<Creator | undefined> {
  return (await catalog()).creators.find((c) => c.slug === stream.creatorSlug);
}

