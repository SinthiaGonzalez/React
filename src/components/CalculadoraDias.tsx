import { useState } from "react";
import { diferenciaEnDias, leerFechaISO } from "../utils/fechas";

/** Calcula los días entre dos fechas elegidas por el usuario. */
export function CalculadoraDias() {
  const [inicio, setInicio] = useState("2024-09-15");
  const [fin, setFin] = useState("2025-06-30");

  const fechaInicio = leerFechaISO(inicio);
  const fechaFin = leerFechaISO(fin);
  const dias = fechaInicio && fechaFin ? diferenciaEnDias(fechaInicio, fechaFin) : null;

  return (
    <section className="tarjeta" aria-labelledby="titulo-calculadora">
      <h2 id="titulo-calculadora">Días entre dos fechas</h2>
      <div className="campos-fecha">
        <label>
          Desde
          <input className="entrada" type="date" value={inicio} onChange={(e) => setInicio(e.target.value)} />
        </label>
        <label>
          Hasta
          <input className="entrada" type="date" value={fin} onChange={(e) => setFin(e.target.value)} />
        </label>
      </div>
      <p className="resultado" aria-live="polite">
        {dias === null ? "Elige dos fechas válidas." : `${dias} ${Math.abs(dias) === 1 ? "día" : "días"}`}
      </p>
    </section>
  );
}
