import type { Metadata } from "next";
import { ModerationPanel } from "./moderation-panel";

export const metadata: Metadata = {
  title: "Moderación",
  robots: { index: false },
};

export default function ModerationPage() {
  return (
    <div className="ss-container ss-section" style={{ maxWidth: 820 }}>
      <h1 className="ss-h1">Moderación</h1>
      <ModerationPanel />
    </div>
  );
}
