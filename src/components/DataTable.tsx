import { useState, type ReactNode } from "react";

/**
 * Definición de una columna para la clave K de T.
 * `formatear` recibe exactamente el tipo de esa propiedad (T[K]),
 * y `parsear` debe devolver ese mismo tipo.
 */
export interface ColumnaDe<T, K extends keyof T> {
  clave: K;
  titulo: string;
  /** Cómo se muestra el valor. Por defecto, como texto. */
  formatear?(valor: T[K], fila: T): ReactNode;
  /**
   * Si existe, la columna es editable. Convierte el texto del input en un
   * valor del tipo correcto, o devuelve null si el texto no es válido.
   */
  parsear?(texto: string): T[K] | null;
  tipoEntrada?: "text" | "number" | "email" | "date";
}

/**
 * Una columna de cualquier clave de T: unión de ColumnaDe<T, K> para cada K.
 * Para Estudiante, una columna "notaMedia" debe parsear a number,
 * y una columna "email", a string.
 */
export type Columna<T> = { [K in keyof T]-?: ColumnaDe<T, K> }[keyof T];

interface DataTableProps<T> {
  titulo: string;
  datos: T[];
  columnas: Columna<T>[];
  /** Devuelve un identificador único de cada fila (se usa como key de React). */
  obtenerId: (fila: T) => string;
  /** Se llama al guardar una edición, solo con los campos modificados. */
  onGuardar?: (id: string, cambios: Partial<T>) => void;
}

/** Copia del borrador con un campo actualizado. */
function conCampo<T, K extends keyof T>(borrador: Partial<T>, clave: K, valor: T[K]): Partial<T> {
  return { ...borrador, [clave]: valor };
}

/** Copia del borrador sin un campo. */
function sinCampo<T>(borrador: Partial<T>, clave: keyof T): Partial<T> {
  const copia = { ...borrador };
  delete copia[clave];
  return copia;
}

function renderizarCelda<T, K extends keyof T>(columna: ColumnaDe<T, K>, fila: T): ReactNode {
  const valor = fila[columna.clave];
  return columna.formatear ? columna.formatear(valor, fila) : String(valor);
}

/**
 * Tabla genérica: funciona con cualquier tipo de fila T.
 * TypeScript comprueba que cada columna use una clave que exista en T.
 */
export function DataTable<T>({ titulo, datos, columnas, obtenerId, onGuardar }: DataTableProps<T>) {
  const [idEditando, setIdEditando] = useState<string | null>(null);
  // Edición en curso: solo los campos que el usuario ha cambiado, por eso Partial<T>.
  const [borrador, setBorrador] = useState<Partial<T>>({});
  const [camposInvalidos, setCamposInvalidos] = useState<ReadonlySet<keyof T>>(new Set());

  const editable = onGuardar !== undefined && columnas.some((columna) => columna.parsear);

  function empezarEdicion(fila: T) {
    setIdEditando(obtenerId(fila));
    setBorrador({});
    setCamposInvalidos(new Set());
  }

  function cancelarEdicion() {
    setIdEditando(null);
    setBorrador({});
    setCamposInvalidos(new Set());
  }

  function cambiarCampo(columna: Columna<T>, texto: string) {
    if (!columna.parsear) {
      return;
    }
    const valor = columna.parsear(texto);
    const invalidos = new Set(camposInvalidos);

    if (valor === null) {
      invalidos.add(columna.clave);
      setBorrador((anterior) => sinCampo(anterior, columna.clave));
    } else {
      invalidos.delete(columna.clave);
      setBorrador((anterior) => conCampo(anterior, columna.clave, valor));
    }
    setCamposInvalidos(invalidos);
  }

  function guardar() {
    if (idEditando === null || camposInvalidos.size > 0) {
      return;
    }
    if (Object.keys(borrador).length > 0) {
      onGuardar?.(idEditando, borrador);
    }
    cancelarEdicion();
  }

  if (datos.length === 0) {
    return <p className="tabla-vacia">No hay datos que mostrar.</p>;
  }

  const numeroCambios = Object.keys(borrador).length;

  return (
    <div className="tabla-contenedor">
      <table className="tabla">
        <caption>{titulo}</caption>
        <thead>
          <tr>
            {columnas.map((columna) => (
              <th key={String(columna.clave)} scope="col">
                {columna.titulo}
              </th>
            ))}
            {editable && <th scope="col">Acciones</th>}
          </tr>
        </thead>
        <tbody>
          {datos.map((fila) => {
            const id = obtenerId(fila);
            const enEdicion = id === idEditando;

            return (
              <tr key={id} className={enEdicion ? "fila-editando" : undefined}>
                {columnas.map((columna) => {
                  const clave = String(columna.clave);
                  const invalido = camposInvalidos.has(columna.clave);

                  return (
                    <td key={clave}>
                      {enEdicion && columna.parsear ? (
                        <input
                          className={invalido ? "entrada entrada-invalida" : "entrada"}
                          type={columna.tipoEntrada ?? "text"}
                          defaultValue={String(fila[columna.clave])}
                          aria-label={`${columna.titulo} de la fila ${id}`}
                          aria-invalid={invalido}
                          step={columna.tipoEntrada === "number" ? "any" : undefined}
                          onChange={(evento) => cambiarCampo(columna, evento.target.value)}
                        />
                      ) : (
                        renderizarCelda(columna, fila)
                      )}
                    </td>
                  );
                })}
                {editable && (
                  <td className="acciones">
                    {enEdicion ? (
                      <>
                        <button
                          type="button"
                          className="boton boton-principal"
                          onClick={guardar}
                          disabled={camposInvalidos.size > 0}
                        >
                          Guardar{numeroCambios > 0 ? ` (${numeroCambios})` : ""}
                        </button>
                        <button type="button" className="boton" onClick={cancelarEdicion}>
                          Cancelar
                        </button>
                      </>
                    ) : (
                      <button
                        type="button"
                        className="boton"
                        onClick={() => empezarEdicion(fila)}
                        disabled={idEditando !== null}
                      >
                        Editar
                      </button>
                    )}
                  </td>
                )}
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}
