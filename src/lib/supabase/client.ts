"use client";

import { createBrowserClient } from "@supabase/ssr";
import { supabasePublishableKey, supabaseUrl } from "./env";

/** Cliente de Supabase para componentes de cliente (login, votos en vivo). */
export function createClient() {
  return createBrowserClient(supabaseUrl, supabasePublishableKey);
}
