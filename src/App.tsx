import { useState } from "react";
import { CalculadoraDias } from "./components/CalculadoraDias";
import { DataTable, type Columna } from "./components/DataTable";
import { estudiantesIniciales } from "./datos/estudiantes";
import type { Estudiante } from "./types/estudiante";
import { diferenciaEnDias, leerFechaISO } from "./utils/fechas";
import "./App.css";

function leerTexto(minimo: number) {
  return (texto: string): string | null => (texto.trim().length >= minimo ? texto.trim() : null);
}

function leerNota(texto: string): number | null {
  const nota = Number(texto);
  return texto.trim() !== "" && Number.isFinite(nota) && nota >= 0 && nota <= 10 ? nota : null;
}

function leerEmail(texto: string): string | null {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(texto.trim()) ? texto.trim() : null;
}

function leerFecha(texto: string): string | null {
  return leerFechaISO(texto) ? texto : null;
}

function formatearMatricula(fecha: string): string {
  const fechaMatricula = leerFechaISO(fecha);
  if (!fechaMatricula) {
    return fecha;
  }
  const dias = diferenciaEnDias(fechaMatricula, new Date());
  return `${fechaMatricula.toLocaleDateString("es-ES")} (hace ${dias} días)`;
}

// Cada 'clave' debe existir en Estudiante, y cada 'parsear' debe devolver
// el tipo de esa propiedad. Un error aquí es un error de compilación.
const columnas: Columna<Estudiante>[] = [
  { clave: "id", titulo: "ID" },
  { clave: "nombreCompleto", titulo: "Nombre", parsear: leerTexto(3) },
  { clave: "email", titulo: "Email", parsear: leerEmail, tipoEntrada: "email" },
  { clave: "carrera", titulo: "Carrera", parsear: leerTexto(2) },
  {
    clave: "notaMedia",
    titulo: "Nota media",
    parsear: leerNota,
    tipoEntrada: "number",
    formatear: (nota) => nota.toFixed(2),
  },
  {
    clave: "fechaMatricula",
    titulo: "Matrícula",
    parsear: leerFecha,
    tipoEntrada: "date",
    formatear: formatearMatricula,
  },
];

function App() {
  const [estudiantes, setEstudiantes] = useState<Estudiante[]>(estudiantesIniciales);

  function guardarCambios(id: string, cambios: Partial<Estudiante>) {
    setEstudiantes((anteriores) =>
      anteriores.map((estudiante) => (estudiante.id === id ? { ...estudiante, ...cambios } : estudiante)),
    );
  }

  return (
    <main className="pagina">
      <header>
        <h1>Gestión universitaria</h1>
        <p className="subtitulo">Tabla genérica tipada con TypeScript y React</p>
      </header>

      <DataTable
        titulo="Estudiantes"
        datos={estudiantes}
        columnas={columnas}
        obtenerId={(estudiante) => estudiante.id}
        onGuardar={guardarCambios}
      />

      <CalculadoraDias />
    </main>
  );
}

export default App;
