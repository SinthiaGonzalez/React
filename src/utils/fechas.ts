import { differenceInCalendarDays, isValid, parseISO } from "date-fns";

/**
 * Devuelve cuántos días de calendario hay desde `inicio` hasta `fin`.
 * El resultado es negativo si `fin` es anterior a `inicio`.
 * Lanza un RangeError si alguna fecha no es válida.
 */
export function diferenciaEnDias(inicio: Date, fin: Date): number {
  if (!isValid(inicio) || !isValid(fin)) {
    throw new RangeError("Las dos fechas deben ser válidas.");
  }
  return differenceInCalendarDays(fin, inicio);
}

/**
 * Convierte un texto ISO ("2024-09-15") en una fecha.
 * Devuelve null si el texto no es una fecha válida.
 */
export function leerFechaISO(texto: string): Date | null {
  const fecha = parseISO(texto);
  return isValid(fecha) ? fecha : null;
}
