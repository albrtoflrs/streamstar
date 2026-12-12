import type { Platform } from "./platforms";

/** Lo que se puede deducir de un enlace de Twitch, YouTube o Kick sin llamar a sus API. */
export type ParsedLink = {
  platform: Platform;
  /** Canal (handle) si viene en el enlace. */
  channel?: string;
  /** Identificador del video grabado, si lo hay. */
  videoId?: string;
  /** true = enlace a un canal (su directo); false = video grabado; null = no se sabe (YouTube). */
  live: boolean | null;
  url: string;
};

const TWITCH_RESERVED = new Set(["videos", "directory", "settings", "p", "downloads", "jobs", "turbo", "search", "subscriptions", "inventory", "wallet", "drops", "friends", "messages"]);
const KICK_RESERVED = new Set(["video", "categories", "category", "browse", "following", "search", "dashboard", "terms-of-service", "privacy-policy"]);
const HANDLE = /^[A-Za-z0-9_.-]{2,40}$/;
const YT_ID = /^[A-Za-z0-9_-]{11}$/;

export function parseStreamLink(input: string): ParsedLink | { error: string } {
  let url: URL;
  try {
    url = new URL(input.trim().startsWith("http") ? input.trim() : `https://${input.trim()}`);
  } catch {
    return { error: "Pega un enlace completo, por ejemplo https://www.twitch.tv/canal" };
  }
  const host = url.hostname.replace(/^(www\.|m\.)/, "");
  const parts = url.pathname.split("/").filter(Boolean);
  const clean = `https://${url.hostname}${url.pathname}${url.search}`;

  if (host === "twitch.tv" || host === "clips.twitch.tv") {
    if (host === "clips.twitch.tv" || parts[1] === "clip") return { error: "Los clips llegarán pronto. De momento, pega el enlace del video o del canal." };
    if (parts[0] === "videos" && /^\d{5,15}$/.test(parts[1] ?? "")) {
      return { platform: "twitch", videoId: parts[1], live: false, url: `https://www.twitch.tv/videos/${parts[1]}` };
    }
    if (parts[0] && !TWITCH_RESERVED.has(parts[0].toLowerCase()) && HANDLE.test(parts[0]) && parts.length === 1) {
      return { platform: "twitch", channel: parts[0], live: true, url: `https://www.twitch.tv/${parts[0]}` };
    }
    return { error: "Ese enlace de Twitch no es de un canal ni de un video." };
  }

  if (host === "youtube.com" || host === "youtu.be" || host === "youtube-nocookie.com") {
    let id: string | null = null;
    if (host === "youtu.be") id = parts[0] ?? null;
    else if (parts[0] === "watch") id = url.searchParams.get("v");
    else if (["live", "shorts", "embed"].includes(parts[0] ?? "")) id = parts[1] ?? null;
    if (id && YT_ID.test(id)) return { platform: "youtube", videoId: id, live: null, url: `https://www.youtube.com/watch?v=${id}` };
    if (parts[0]?.startsWith("@")) return { error: "Ese es un canal de YouTube. Pega el enlace del video o del directo." };
    return { error: "Ese enlace de YouTube no es de un video." };
  }

  if (host === "kick.com") {
    const videoIndex = parts.indexOf("videos") >= 0 ? parts.indexOf("videos") : parts.indexOf("video");
    if (videoIndex >= 0 && /^[A-Za-z0-9-]{8,64}$/.test(parts[videoIndex + 1] ?? "")) {
      const channel = videoIndex > 0 ? parts[0] : undefined;
      return { platform: "kick", channel, videoId: parts[videoIndex + 1], live: false, url: clean };
    }
    if (parts[0] && !KICK_RESERVED.has(parts[0].toLowerCase()) && HANDLE.test(parts[0]) && parts.length === 1) {
      return { platform: "kick", channel: parts[0], live: true, url: `https://kick.com/${parts[0]}` };
    }
    return { error: "Ese enlace de Kick no es de un canal ni de un video." };
  }

  return { error: "Por ahora solo aceptamos enlaces de Twitch, YouTube y Kick." };
}

/** Título y canal de un video de YouTube (oEmbed público, sin clave). Si falla, se escriben a mano. */
export async function youtubeInfo(url: string): Promise<{ title: string; author: string; handle?: string } | null> {
  try {
    const res = await fetch(`https://www.youtube.com/oembed?format=json&url=${encodeURIComponent(url)}`);
    if (!res.ok) return null;
    const data = (await res.json()) as { title?: string; author_name?: string; author_url?: string };
    if (!data.title || !data.author_name) return null;
    const handle = data.author_url?.match(/youtube\.com\/@([A-Za-z0-9_.-]{2,40})/)?.[1];
    return { title: data.title, author: data.author_name, handle };
  } catch {
    return null;
  }
}

/** Handle válido a partir de un nombre (para canales de YouTube sin @handle). */
export function handleFromName(name: string): string {
  return name
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9_.-]+/g, "")
    .slice(0, 40);
}
