# React: Fase 4 del bootcamp de Corner Studio

Laboratorio 3 de la fase 4: una aplicación React + TypeScript creada con Vite, con una tabla de datos genérica y editable, y una utilidad de fechas con date-fns. Los laboratorios 1 y 2 están en el repositorio `typescript`.

## Qué incluye
- **`DataTable<T>`** (`src/components/DataTable.tsx`): tabla genérica para cualquier tipo de fila. Las columnas se definen con claves de `T`, y TypeScript comprueba que existan y que su formato y su edición usen el tipo correcto.
- **Edición de filas** con un estado `Partial<T>`, validación de cada campo y guardado de solo los campos modificados.
- **`diferenciaEnDias(inicio, fin)`** (`src/utils/fechas.ts`): días de calendario entre dos fechas, con date-fns.
- **Calculadora de días** (`src/components/CalculadoraDias.tsx`).

## Estructura

```text
src/
  components/   DataTable, CalculadoraDias
  datos/        datos de ejemplo
  types/        interfaces del dominio
  utils/        funciones utilitarias (fechas)
  App.tsx
docs/
  arquitectura-final.md
```

## Comandos

```bash
npm install
npm run dev        # servidor de desarrollo en http://localhost:5173
npm run typecheck  # revisa los tipos (0 errores)
npm run lint       # oxlint
npm run build      # compila a dist/
```

## Tecnologías
React 19, TypeScript 7 en modo estricto, Vite 8 y date-fns 4.

La documentación de arquitectura está en [`docs/arquitectura-final.md`](docs/arquitectura-final.md).
