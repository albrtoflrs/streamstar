"use client";

import { useSearchParams } from "next/navigation";
import { ProfileView } from "@/components/profile-view";
import { EmptyState } from "@/components/ui";
import { USERNAME_RE } from "@/lib/profiles";

export function PublicProfile() {
  const username = (useSearchParams().get("u") ?? "").toLowerCase();
  if (!USERNAME_RE.test(username)) {
    return <EmptyState scene="buscando" title="Este perfil no existe" text="Revisa el enlace: falta el nombre de usuario." />;
  }
  return <ProfileView key={username} username={username} />;
}
