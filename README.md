# FitTracker

Plataforma en desarrollo para el registro y análisis de entrenamientos. Este documento describe el proyecto completo tal como está hoy, resultado de cinco entregas (Sprint 0, Sprint 1, Sprint 2, Sprint 3 y Sprint 4).

## Funcionalidades

### Dashboard de cierre (Sprint 4)

- Punto de entrada de la aplicación: se renderiza arriba de todo, con un menú de navegación (anchors internos) que lleva directo a cualquier otra sección — catálogo, búsqueda en la API, construcción de rutina, carga semanal, reporte, e instructor.
- Estado global del sistema: usuarios registrados, ejercicios en catálogo (desglosados en locales vs. desde la API), y rutinas activas.
- Resumen por usuario: rutina asignada, días entrenados, minutos y calorías totales, y la recomendación de descanso (✅ o ⚠️).
- Catálogo agrupado por categoría, con acciones directas desde el propio dashboard: actualizar el peso de un ejercicio de fuerza, o eliminarlo del catálogo.
- Búsqueda de un ejercicio por ID, con manejo explícito de "no encontrado" (nunca revienta la app).
- Actividad reciente: registro de las últimas acciones (ejercicio agregado, actualizado, eliminado, búsquedas fallidas).
- Bonus: exportar el estado completo (usuarios + catálogo) como archivo `.json` descargable.

### Almacén genérico (Sprint 4)

- Una sola estructura de almacenamiento (`Store<T>` + `createStore<T>()`) reutilizada para usuarios y ejercicios — no hay una implementación separada por entidad.
- Cualquier entidad que se guarda debe cumplir el contrato `Entity` (`id: number`), impuesto en tiempo de compilación con `T extends Entity`. `CardioExercise`, `StrengthExercise`, `FlexibilityExercise` y `FitTrackerUser` extienden `Entity` directamente, dejando explícito en el propio tipo que cumplen lo que el almacén necesita.
- Operaciones soportadas: agregar, obtener todas (siempre una copia, nunca la referencia interna), buscar por ID (`undefined` si no existe, nunca un error), eliminar por ID, actualizar parcialmente (`Partial<T>`, sin reenviar la entidad completa), y buscar con un criterio personalizado.
- `useEntityStore`, un hook que envuelve el almacén para usarlo dentro de componentes de React, manteniendo el almacén como única fuente de verdad y usando `useState` solo como espejo para disparar el re-render.
- Cada ejercicio del catálogo indica su origen (`source: "local" | "api"`), calculado siempre a partir del almacén (con un único recorrido agregado, no una consulta separada por cada conteo), nunca con un contador aparte que se pueda desincronizar.
- Los ids se generan con un contador numérico simple (`generateId`), sin depender del reloj del sistema — predecible y fácil de testear.

### Búsqueda de ejercicios en una API externa (Sprint 3)

- Componente independiente (`ExerciseSearch`) con su propio estado y flujo de carga/éxito/error.
- Búsqueda por grupo muscular contra la API de [api-ninjas.com](https://api-ninjas.com/) (endpoint `/v1/exercises`, hasta 5 resultados por consulta).
- Cada resultado pasa por una validación antes de mostrarse como agregable; los que no cumplen los campos mínimos (nombre, tipo, músculo) se listan aparte como "datos incompletos".
- Los resultados válidos no se agregan al catálogo en cero: cada uno abre un formulario propio, según su categoría, para que el usuario complete los datos reales antes de confirmarlo.

### Reporte unificado (Sprint 3)

- `generateUnifiedReport` agrupa todo el catálogo (local + API) por categoría, con el total de ejercicios y minutos.

### Construcción de rutina semanal (Sprint 2)

- Se elige un ejercicio del catálogo y un día de la semana, y se arma una sesión con ese ejercicio.
- Cada ejercicio de una sesión tiene un estado de tres valores (`pending`, `completed` o `skipped`, tipo `WorkoutStatus`), seleccionable desde la UI.
- Cada día puede tener un comentario general sobre esa sesión.
- Cálculo de carga semanal (minutos y calorías totales, desglosados por categoría) y recomendación automática de descanso o de agregar más entrenamiento.
- Bonus: día de mayor gasto calórico y lista de ejercicios pendientes.

### Catálogo de ejercicios por categoría (Sprint 1)

- Tipos discriminados por categoría (`CardioExercise`, `StrengthExercise`, `FlexibilityExercise`), unidos en `CategorizedExercise`.
- Formulario dinámico según la categoría elegida.
- `describeExercise`: descripción legible de cada ejercicio según su categoría.
- Catálogo agrupado por categoría, con totales de minutos y calorías.

## Modelo de datos

El dominio está modelado con `interface` para todas las entidades, y `type` solo para uniones de literales y firmas de función:

- `Entity` es el contrato mínimo para vivir en el almacén (`id: number`). `Store<T extends Entity>` es la interfaz genérica del almacén, reutilizable para cualquier tipo que cumpla ese contrato.
- `Person` es la base compartida por usuario e instructor (`FitTrackerUser extends Person, Entity`, `Instructor extends Person`).
- Los ejercicios dentro de una sesión (`SessionExercise`) son una unión discriminada por categoría, con `status` (`WorkoutStatus`) y `caloriesBurned` comunes a las tres.
- `WorkoutStatus` (`pending` | `completed` | `skipped`) y `SearchStatus` (`idle` | `loading` | `success` | `error`) son uniones de literales, no texto libre.
- Ningún resultado de la API se trata como confiable por defecto: llega tipado como `unknown` y solo se convierte en `CategorizedExercise` después de pasar por un type guard (`isRawApiExercise`). No se usa `as` en ningún punto del código para forzar un tipo de dato no confiable.
- No se usa `any` en ningún punto del código.

## Requisitos previos

- Node.js (v18 o superior).
- npm (viene con Node.js).
- Una cuenta gratuita en [api-ninjas.com](https://api-ninjas.com/) para obtener una API key (necesaria para la búsqueda de ejercicios del Sprint 3).

## Instalación

```bash
git clone <URL-del-repositorio>
cd FitTracker
npm install
```

## Configuración de variables de entorno

La búsqueda de ejercicios usa la API de api-ninjas.com, y la clave de acceso nunca está escrita en el código: se lee desde una variable de entorno.

1. Crea una cuenta gratuita en [api-ninjas.com](https://api-ninjas.com/) y copia tu API key desde el dashboard.
2. En la raíz del proyecto, crea un archivo llamado `.env` (no se sube al repositorio) con esta línea:

```
VITE_API_NINJAS_KEY=tu_clave_aqui
```

3. Si el servidor de desarrollo ya estaba corriendo, reinícialo (`Ctrl+C` y `npm run dev` de nuevo) para que tome la variable nueva.

Sin esta clave configurada, el resto de la aplicación funciona con normalidad; solo la búsqueda de ejercicios en la API externa no va a poder conectarse.

## Ejecución en desarrollo

```bash
npm run dev
```

Por defecto queda en `http://localhost:5173/` (o el puerto que muestre la terminal).

## Verificación de tipos y build

El proyecto usa `strict: true` y `tsconfig.json` con project references (`tsconfig.app.json` / `tsconfig.node.json`). Para compilar de verdad el proyecto completo, el comando correcto es:

```bash
npx tsc -b
```

`npx tsc --noEmit` sin la bandera `-b` no revisa ningún archivo en este proyecto porque el `tsconfig.json` raíz solo declara referencias, no `include`. El script `npm run build` (que corre `tsc -b && vite build`) es el que se usa como validación real antes de cualquier entrega.

```bash
npm run build
```

## Estructura del proyecto

```
src/
├── domain/
│   └── types.ts          # Todo el modelo de dominio: catálogo, contratos de rutina/usuario/instructor, y el almacén genérico
├── api/
│   └── exerciseApi.ts     # Llamada a la API externa de api-ninjas.com
├── validation/
│   └── exerciseValidation.ts  # Type guards y validación de ejercicios provenientes de la API
├── store/
│   ├── createStore.ts     # El almacén genérico (Store<T>)
│   ├── useEntityStore.ts  # Hook de React que envuelve el almacén
│   └── generateId.ts      # Generador de ids numéricos (contador simple)
├── components/
│   ├── ExerciseSearch.tsx # Búsqueda en la API, formulario de completado de datos, y confirmación al catálogo
│   └── Dashboard.tsx      # Punto de entrada: navegación, estado del sistema, usuarios, catálogo, actividad reciente y exportación
├── stats/
│   ├── catalog.ts        # describeExercise, descripción según categoría
│   ├── routine.ts        # Carga semanal, recomendación de descanso y actualizaciones inmutables de la rutina
│   └── report.ts         # Reporte unificado por categoría
└── App.tsx                # Catálogo, construcción de rutina, y ensamblaje del Dashboard
```

## Notas

- No hay backend propio: los datos viven en el almacén genérico en memoria, salvo la búsqueda de ejercicios, que sí llama a un servicio externo. Al recargar la página, el estado se reinicia.
- Los usuarios (Carlos Mendoza, Ana García) y el instructor se cargan con datos de ejemplo al iniciar la app, ya que el proyecto todavía no incluye un sistema de login o registro multiusuario.
- El registro simple de ejercicios y el perfil de usuario suelto del Sprint 0/1 se retiraron en el Sprint 4: esa información quedó duplicada una vez que el Dashboard y el almacén de usuarios se volvieron la fuente de verdad real del sistema.
- No se usa `any` ni `as` en ningún punto del código.

## Historial de entregas

- **Sprint 0**: modelo de dominio base, registro de perfil y de ejercicios desde la UI, cálculo de calorías/ritmo/promedios, resumen comparativo. (Consolidado y retirado en Sprint 4, ver Notas.)
- **Sprint 1**: catálogo de ejercicios por categoría con tipos discriminados, formulario dinámico por categoría, catálogo agrupado con totales.
- **Sprint 2**: contratos de comportamiento con interfaces (`Person`, `FitTrackerUser`, `Instructor`), construcción de rutina semanal por sesiones, carga semanal, recomendación de descanso, vista del instructor, día de mayor gasto calórico y lista de pendientes.
- **Sprint 3**: identificación de tipo de ejercicio en tiempo de ejecución sin `as`, búsqueda de ejercicios en la API de api-ninjas.com, validación de datos externos, estado de ejercicio de 3 valores (`WorkoutStatus`), y reporte unificado.
- **Sprint 4**: almacén genérico (`Store<T>`) reutilizado para usuarios y ejercicios, hook `useEntityStore`, dashboard de cierre con navegación a todas las secciones y actividad reciente, exportación del estado como JSON, y consolidación de la fuente de verdad (retirando el estado suelto y los tipos que quedaron sin uso).