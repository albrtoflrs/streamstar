/**
 * Claves públicas de Supabase. Son seguras en el navegador porque las tablas
 * están protegidas con Row Level Security (ver supabase/migrations).
 * La clave secreta de servicio nunca va en el código ni en NEXT_PUBLIC_*.
 */
export const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL ?? "";
export const supabasePublishableKey = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY ?? "";

export const isSupabaseConfigured = Boolean(supabaseUrl && supabasePublishableKey);
