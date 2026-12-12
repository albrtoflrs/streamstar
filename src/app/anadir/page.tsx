import type { Metadata } from "next";
import { AddStreamForm } from "./add-stream-form";

export const metadata: Metadata = {
  title: "Añadir un stream",
  description: "Pega un enlace de Twitch, YouTube o Kick para que la comunidad pueda calificarlo.",
  robots: { index: false },
};

export default function AddStreamPage() {
  return (
    <div className="ss-container ss-section" style={{ maxWidth: 640 }}>
      <h1 className="ss-h1">Añadir un stream</h1>
      <p className="ss-muted" style={{ margin: 0 }}>
        Pega el enlace de un directo o de un video de Twitch, YouTube o Kick. Comprueba los datos y publícalo para que la comunidad pueda
        calificarlo.
      </p>
      <AddStreamForm />
    </div>
  );
}
