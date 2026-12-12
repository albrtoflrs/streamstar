import "server-only";
import { cookies } from "next/headers";
import { createServerClient } from "@supabase/ssr";
import { supabasePublishableKey, supabaseUrl } from "./env";

/** Cliente de Supabase para componentes de servidor, acciones y rutas. */
export async function createClient() {
  const cookieStore = await cookies();

  return createServerClient(supabaseUrl, supabasePublishableKey, {
    cookies: {
      getAll() {
        return cookieStore.getAll();
      },
      setAll(cookiesToSet) {
        try {
          for (const { name, value, options } of cookiesToSet) {
            cookieStore.set(name, value, options);
          }
        } catch {
          // Desde un componente de servidor no se pueden escribir cookies;
          // el proxy (src/proxy.ts) ya renueva la sesión en cada petición.
        }
      },
    },
  });
}

export type CurrentUser = {
  id: string;
  name: string;
  avatarUrl?: string;
};

/** Usuario con sesión, o null. Devuelve solo los campos que necesita la interfaz. */
export async function getCurrentUser(): Promise<CurrentUser | null> {
  const supabase = await createClient();
  const { data } = await supabase.auth.getClaims();
  const claims = data?.claims;
  if (!claims?.sub) return null;

  const meta = (claims.user_metadata ?? {}) as Record<string, unknown>;
  const name =
    (typeof meta.full_name === "string" && meta.full_name) ||
    (typeof meta.name === "string" && meta.name) ||
    (typeof claims.email === "string" && claims.email.split("@")[0]) ||
    "Tu cuenta";
  const avatarUrl = typeof meta.avatar_url === "string" ? meta.avatar_url : undefined;

  return { id: claims.sub, name, avatarUrl };
}
