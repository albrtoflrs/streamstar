"use client";

import Link from "next/link";
import { useId, useState } from "react";

const labels: Record<number, string> = {
  0.5: "Muy malo",
  1: "Malo",
  1.5: "Flojo",
  2: "Regular",
  2.5: "Pasable",
  3: "Bien",
  3.5: "Muy bien",
  4: "Genial",
  4.5: "Brillante",
  5: "Obra maestra",
};

/**
 * Entrada de calificación con 5 estrellas en medias.
 * - final: nota oficial de un stream terminado (de 0,5 a 5).
 * - live: voto del termómetro (de 1 a 5, una vez cada 5 minutos).
 * Guardar el voto exige cuenta; sin sesión, el botón lleva a Entrar.
 */
export function RateInput({ mode }: { mode: "final" | "live" }) {
  const id = useId();
  const min = mode === "live" ? 1 : 0.5;
  const step = mode === "live" ? 1 : 0.5;
  const [value, setValue] = useState(0);
  const [bump, setBump] = useState(0);

  return (
    <div style={{ display: "grid", gap: "var(--space-2)" }}>
      <label htmlFor={id} style={{ fontWeight: 700, fontSize: 14 }}>
        {mode === "live" ? "¿Cómo va el directo ahora?" : "Tu nota"}
      </label>
      <div className="ss-rate">
        <div className="ss-rate__track">
          <input
            id={id}
            type="range"
            min={min}
            max={5}
            step={step}
            value={value || min}
            aria-valuetext={value ? `${String(value).replace(".", ",")} estrellas, ${labels[value] ?? ""}` : "Sin calificar"}
            onChange={(e) => {
              setValue(Number(e.target.value));
              setBump((n) => n + 1);
            }}
          />
          <span
            key={bump}
            className={bump ? "ss-stars ss-pop" : "ss-stars"}
            style={{ ["--val" as string]: value, ["--size" as string]: "40px" }}
            aria-hidden="true"
          />
        </div>
        <output htmlFor={id} className="ss-rate__out">
          {value ? String(value).replace(".", ",") : "–"}
        </output>
      </div>
      <span className="ss-muted" style={{ fontSize: 13, minHeight: 18 }}>
        {value ? labels[value] : mode === "live" ? "Puedes votar una vez cada 5 minutos." : "Toca o arrastra sobre las estrellas."}
      </span>
      <Link href="/entrar" className="ss-btn ss-btn--secondary" aria-disabled={!value} tabIndex={value ? undefined : -1} style={value ? undefined : { pointerEvents: "none" }}>
        Entra para guardar tu voto
      </Link>
    </div>
  );
}
