# Arquitectura final: cómo TypeScript reduce los errores en tiempo de ejecución

Este documento cierra la fase 4. Explica cómo cuatro herramientas de TypeScript (genéricos, uniones discriminadas, el tipo `never` y los tipos de utilidad) convierten errores que en JavaScript aparecerían **al ejecutar** en errores que aparecen **al escribir el código**.

Los ejemplos vienen de dos repositorios:
- **`typescript`**: módulos 1 y 2 (funciones estadísticas, modelo universitario y cliente de API).
- **`react`** (este): tabla genérica `DataTable<T>` y utilidad de fechas.

## La idea de fondo
En JavaScript, un error de tipo solo se descubre cuando esa línea se ejecuta con los datos que la rompen: en una prueba, en una demo o en producción. TypeScript analiza el código antes de ejecutarlo. Cada contrato que se escribe como tipo es una comprobación que el compilador repite en **todo** el proyecto, cada vez que se guarda un archivo.

## 1. Genéricos

### En `DataTable<T>`
La tabla no sabe qué va a mostrar: estudiantes, asignaturas o cualquier otra cosa. En vez de usar `any`, recibe el tipo de fila como parámetro `T`:

```tsx
<DataTable<Estudiante>
  datos={estudiantes}
  columnas={columnas}
  obtenerId={(estudiante) => estudiante.id}
/>
```

El tipo de las columnas, `Columna<T>`, se construye a partir de las claves de `T`:

```typescript
type Columna<T> = { [K in keyof T]-?: ColumnaDe<T, K> }[keyof T];
```

Es una unión con una variante por propiedad. Para `Estudiante`, la columna `"notaMedia"` exige un `parsear` que devuelva `number`, y la columna `"email"`, uno que devuelva `string`.

| Error | JavaScript | TypeScript |
|---|---|---|
| Columna con una clave mal escrita (`"notamedia"`) | La celda muestra `undefined` en pantalla | Error de compilación: la clave no existe en `Estudiante` |
| `parsear` de la nota devuelve texto | La nota se guarda como `"9.5"` y `nota.toFixed(2)` rompe la tabla | Error: `string` no es asignable a `number` |
| Se renombra una propiedad de `Estudiante` | Hay que buscar a mano dónde se usaba | El compilador señala cada columna afectada |

### En `obtenerRecurso<T>` y `RespuestaAPI<T>` (módulo 2)
Una sola función sirve para cualquier recurso, y el tipo del resultado se conserva: pedir `/estudiantes` devuelve `RespuestaAPI<Estudiante[]>`. Además, el cliente recibe un **validador** (una guarda de tipo) que comprueba los datos al llegar. Así, el tipo `T` del resultado es verdad comprobada y no una suposición escrita con `as`.

En JavaScript, un registro dañado en la base de datos viaja por toda la aplicación hasta que algo falla lejos de su origen. Aquí, el cliente lo detiene en la puerta con un error 500 claro.

## 2. Uniones discriminadas
`EstadoMatricula` (módulo 2) solo permite tres estados válidos, distinguidos por la propiedad `tipo`:

```typescript
type EstadoMatricula =
  | { tipo: "ACTIVA"; asignaturas: Asignatura[] }
  | { tipo: "SUSPENDIDA"; motivo: string }
  | { tipo: "FINALIZADA"; notaMedia: number };
```

En JavaScript, lo habitual sería un objeto con todas las propiedades opcionales. Eso permite estados imposibles, como una matrícula suspendida con nota media, y obliga a comprobar que cada propiedad existe antes de usarla. Con la unión discriminada:
- Los estados imposibles **no se pueden escribir**.
- Dentro de `case "SUSPENDIDA"`, TypeScript sabe que `motivo` existe, y acceder a `asignaturas` es un error de compilación.

El clásico `Cannot read properties of undefined` desaparece en ese código, porque el compilador no deja leer una propiedad sin comprobar antes en qué estado se está.

## 3. El tipo `never`
`generarReporte` termina con:

```typescript
default: {
  const comprobacionExhaustiva: never = estado;
  throw new Error(`Estado de matrícula no contemplado: ${JSON.stringify(comprobacionExhaustiva)}`);
}
```

Si los tres estados tienen su `case`, al `default` no llega ningún tipo y la asignación es válida. Si alguien añade un cuarto estado, por ejemplo `"ANULADA"`, y olvida tratarlo, la compilación falla en esa línea:

```text
error TS2322: Type 'MatriculaAnulada' is not assignable to type 'never'.
```

En JavaScript, el estado nuevo caería en silencio por el `switch`, la función devolvería `undefined` y la interfaz mostraría un hueco o un texto roto, solo cuando un usuario tuviera una matrícula anulada. Con `never`, ampliar el modelo convierte cada sitio pendiente de actualizar en una lista de errores de compilación.

## 4. Tipos de utilidad

### `Partial<T>` en la edición de filas
Mientras se edita una fila, el usuario puede haber cambiado solo algunos campos. El estado de edición lo refleja:

```typescript
const [borrador, setBorrador] = useState<Partial<T>>({});
```

Al guardar, `onGuardar(id, cambios: Partial<T>)` recibe **solo los campos modificados**, como un `PATCH` HTTP, y `App` los aplica con `{ ...estudiante, ...cambios }`. Usar `Partial<T>` en lugar de `T` es honesto: no promete campos que todavía no existen. Y como sigue derivando de `T`, una clave inventada (`{ telefono: "..." }`) es un error de compilación.

El borrador solo guarda valores ya validados por `parsear`. Si el texto no es válido (por ejemplo, una nota de 11), el campo se marca en rojo y "Guardar" se desactiva, así que nunca llega a los datos un valor del tipo equivocado.

### Otros tipos de utilidad usados
- **`ReadonlySet<keyof T>`**: el conjunto de campos inválidos no se modifica directamente. Cada cambio crea un conjunto nuevo, como espera React para detectar cambios de estado.
- **`readonly id`** en las entidades: reasignar un identificador es un error de compilación.

## 5. Librerías externas y archivos `.d.ts`
La utilidad `diferenciaEnDias(inicio: Date, fin: Date): number` usa `differenceInCalendarDays` de **date-fns**. Esta librería está escrita en TypeScript y **publica sus propios tipos** (`index.d.ts` dentro del paquete), así que no hace falta instalar `@types/date-fns`. Ese paquete existió para versiones antiguas y hoy está obsoleto. Con librerías escritas en JavaScript puro, como `luxon`, sí habría que instalar `@types/luxon`.

Gracias a esos tipos:
- Llamar a `diferenciaEnDias("2024-01-01", new Date())` con un texto en vez de una fecha es un error de compilación.
- Para lo que el compilador no puede ver, como una fecha inválida escrita por el usuario, la función comprueba `isValid` y lanza un `RangeError`. `leerFechaISO` devuelve `Date | null`, lo que obliga a tratar el caso inválido antes de calcular.

## 6. Verificación

```bash
npm run typecheck   # tsc --noEmit sobre el código de la app y la configuración de Vite
npm run lint        # oxlint
npm run build       # compila y genera dist/
```

Resultado: **0 errores de tipos**.

**Sobre `npx tsc --noEmit` en la raíz.** Vite organiza la configuración en tres archivos. El `tsconfig.json` raíz no contiene código (`"files": []`), solo referencias a `tsconfig.app.json` (la app) y `tsconfig.node.json` (`vite.config.ts`). Por eso `npx tsc --noEmit` en la raíz termina con 0 errores, pero **sin revisar nada**. La comprobación real del proyecto es `npm run typecheck`, que ejecuta `tsc --noEmit` sobre cada uno de esos dos archivos, o `npx tsc -b`, que sigue las referencias.

Para comprobar que la verificación funciona, se introdujeron a propósito cuatro errores: una columna `"telefono"`, un `parsear` de la nota que devolvía texto, un texto pasado a `diferenciaEnDias` y un parámetro sin tipo. El compilador detectó los cuatro (TS2322, TS2322, TS2345 y TS7006).

## Conclusión
| Herramienta | Error que evita en tiempo de ejecución |
|---|---|
| Genéricos | Datos de un tipo usados como si fueran de otro; columnas que apuntan a propiedades inexistentes |
| Uniones discriminadas | Leer propiedades que no existen en el estado actual; estados imposibles |
| `never` | Casos nuevos sin tratar que fallan en silencio |
| `Partial<T>` y `readonly` | Ediciones incompletas tratadas como completas; identificadores modificados por error |
| Tipos de librerías (`.d.ts`) | Llamadas a funciones externas con argumentos incorrectos |
| Guardas de tipo | Datos externos con una forma distinta a la esperada |

TypeScript no elimina todos los errores, porque los tipos desaparecen al compilar. Por eso, en las fronteras con el exterior (datos de la API, texto que escribe el usuario, fechas), el proyecto valida en tiempo de ejecución, y dentro del código confía en el compilador.
