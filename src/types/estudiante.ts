/**
 * Estudiante de la universidad. Versión plana del modelo del módulo 2
 * del repositorio `typescript`, pensada para mostrarse en una tabla.
 */
export interface Estudiante {
  readonly id: string; // El identificador no cambia tras la creación.
  nombreCompleto: string;
  email: string;
  carrera: string;
  notaMedia: number;
  /** Fecha en formato ISO: "2024-09-15". */
  fechaMatricula: string;
}
