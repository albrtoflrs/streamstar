import type { Metadata } from "next";
import { ProfileView } from "@/components/profile-view";

export const metadata: Metadata = {
  title: "Tu perfil",
  description: "Tus notas y reseñas en StreamStar.",
  robots: { index: false },
};

export default function MyProfilePage() {
  return (
    <div className="ss-container ss-section">
      <ProfileView />
    </div>
  );
}
