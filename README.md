# FitTracker

Plataforma en desarrollo para el registro y análisis de entrenamientos. Este documento describe el proyecto completo tal como está hoy, resultado de cuatro entregas (Sprint 0, Sprint 1, Sprint 2 y Sprint 3).

## Funcionalidades

### Perfil de usuario

- Registro de nombre, edad y nivel de experiencia (`beginner`, `intermediate`, `advanced`) desde la UI.
- Plan de membresía (`basic`, `premium`, `elite`).

### Registro simple de ejercicios

- Registro de un ejercicio por día de la semana, con nombre, duración, calorías por minuto y distancia opcional.
- Cálculo de calorías por ejercicio, ritmo (pace) cuando hay distancia, calorías totales de la rutina y promedio de calorías por día entrenado.
- Formateo legible de duraciones (por ejemplo, "1h 30min" en vez de "90min").
- Resumen comparativo: ejercicio de mayor duración y ejercicio con más calorías quemadas, con el porcentaje que representa del total.
- Bonus: cálculo del día con más calorías quemadas (`findDayWithMostCalories`), y alias de tipo `KcalPerMinute`.

### Catálogo de ejercicios por categoría

- Tipos discriminados por categoría (`CardioExercise`, `StrengthExercise`, `FlexibilityExercise`), unidos en `CategorizedExercise` mediante el campo `category`.
- Formulario que cambia según la categoría elegida (cardio: distancia/ritmo/zona de frecuencia cardíaca; fuerza: series/repeticiones/peso; flexibilidad: número de poses).
- `describeExercise`: arma una descripción legible de cada ejercicio con un `switch` exhaustivo sobre la categoría.
- El catálogo se muestra agrupado por categoría, con el total de ejercicios, minutos y calorías de cada grupo.

### Construcción de rutina semanal

- Se elige un ejercicio del catálogo y un día de la semana, y se arma una sesión con ese ejercicio.
- Cada ejercicio dentro de una sesión tiene un estado (`pending`, `completed` o `skipped`, tipo `WorkoutStatus`), seleccionable desde la UI — no es un simple sí/no, distingue explícitamente un ejercicio saltado de uno pendiente.
- Cada día puede tener un comentario general sobre esa sesión.
- Cálculo de carga semanal (minutos y calorías totales, desglosados por categoría) y recomendación automática de descanso o de agregar más entrenamiento.
- Bonus: día de mayor gasto calórico y lista de ejercicios pendientes (`status: "pending"`).

### Vista del instructor

- Un instructor tiene una lista de usuarios asignados, y por cada uno se muestra su nivel, la rutina asignada y el resumen de su semana.

### Búsqueda de ejercicios en una API externa (Sprint 3)

- Componente independiente (`ExerciseSearch`) con su propio estado y flujo de carga/éxito/error, separado del resto de la lógica de `App`.
- Se puede buscar ejercicios por grupo muscular contra la API de [api-ninjas.com](https://api-ninjas.com/) (endpoint `/v1/exercises`, hasta 5 resultados por búsqueda).
- La búsqueda refleja su estado en pantalla: "Buscando...", resultados, o un aviso de error si la fuente externa no responde — sin interrumpir el resto de la app ni perder el catálogo ya cargado.
- Cada resultado de la API pasa por una validación antes de mostrarse como agregable. Los que no tienen los campos mínimos (nombre, tipo, músculo) se listan aparte como "datos incompletos", nunca se agregan en silencio.
- Los resultados válidos no se agregan al catálogo automáticamente en cero: cada uno abre un formulario propio, según su categoría, para que el usuario complete los datos reales (duración, calorías, peso/series/poses) antes de confirmarlo. Recién ahí pasa a formar parte del catálogo local (Sprint 1), disponible para construir rutinas y aparecer en los reportes.

### Reporte unificado (Sprint 3)

- `generateUnifiedReport` agrupa todo el catálogo (ejercicios cargados a mano o traídos de la API) por categoría, mostrando cuántos hay de cada una y el total de ejercicios y minutos.

## Modelo de datos

El dominio está modelado con `interface` para todas las entidades, y `type` solo para uniones de literales y firmas de función:

- `Person` es la base compartida por cualquier persona del sistema (nombre, edad, email). `FitTrackerUser` e `Instructor` la extienden con `extends`.
- Los ejercicios dentro de una sesión (`SessionExercise`) son una unión discriminada por categoría: cardio, fuerza y flexibilidad guardan sus propios datos, y todos comparten nombre, duración, `status` (`WorkoutStatus`) y calorías quemadas.
- Una `DaySession` agrupa los ejercicios de un día y puede tener un comentario general. Una `Routine` agrupa las sesiones bajo un nombre y una fecha de inicio.
- `WorkoutStatus` (`pending` | `completed` | `skipped`) y `SearchStatus` (`idle` | `loading` | `success` | `error`) son uniones de literales, no texto libre.
- Las funciones de cálculo y validación tienen su firma definida como `type` en `domain/types.ts` antes de implementarse.
- Las funciones que modifican una rutina son inmutables: construyen copias nuevas con `map()` y spread, nunca modifican el objeto original.
- Ningún resultado de la API se trata como confiable por defecto: llega tipado como `unknown` y solo se convierte en `CategorizedExercise` después de pasar por un type guard (`isRawApiExercise`) que comprueba exactamente los campos que la interfaz `RawApiExercise` declara como obligatorios (`name`, `type`, `muscle`) — el resto son opcionales porque el resto del código no los usa. No se usa `as` en ningún punto del código para forzar un tipo.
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

El proyecto usa `strict: true` y `tsconfig.json` con project references (`tsconfig.app.json` / `tsconfig.node.json`). Por eso, para compilar de verdad el proyecto completo, el comando correcto es:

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
│   └── types.ts          # Todo el modelo de dominio: catálogo, registro simple, contratos de rutina/usuario/instructor, y los tipos del Sprint 3
├── api/
│   └── exerciseApi.ts     # Llamada a la API externa de api-ninjas.com
├── validation/
│   └── exerciseValidation.ts  # Type guards y validación de ejercicios provenientes de la API
├── components/
│   └── ExerciseSearch.tsx # Búsqueda en la API, formulario de completado de datos, y confirmación al catálogo
├── stats/
│   ├── calculations.ts   # Cálculo de calorías, ritmo y duración
│   ├── catalog.ts        # describeExercise, descripción según categoría
│   ├── summary.ts        # Resumen comparativo del registro simple
│   ├── routine.ts        # Carga semanal, recomendación de descanso y actualizaciones inmutables de la rutina
│   └── report.ts         # Reporte unificado por categoría
└── App.tsx                # Perfil, catálogo, registro simple, construcción de rutina, reporte y vista de instructor
```

## Notas

- No hay backend propio: todos los datos se manejan en memoria en el frontend, salvo la búsqueda de ejercicios, que sí llama a un servicio externo. Al recargar la página, el estado se reinicia.
- El instructor y su usuario supervisado se muestran con datos de ejemplo fijos en el código, ya que todavía no hay un sistema de login o registro multiusuario.
- No se usa `any` ni `as` en ningún punto del código; todos los parámetros de función están tipados explícitamente, y el tipado de datos externos se resuelve con type guards.

## Historial de entregas

- **Sprint 0**: modelo de dominio base, registro de perfil y de ejercicios desde la UI, cálculo de calorías/ritmo/promedios, formateo de duraciones, resumen comparativo, día con más calorías quemadas.
- **Sprint 1**: catálogo de ejercicios por categoría con tipos discriminados, formulario dinámico por categoría, catálogo agrupado con totales, perfil de usuario con membresía.
- **Sprint 2**: contratos de comportamiento con interfaces (`Person`, `FitTrackerUser`, `Instructor`), construcción de rutina semanal por sesiones, comentarios por día, carga semanal, recomendación de descanso, vista del instructor, día de mayor gasto calórico y lista de pendientes.
- **Sprint 3**: identificación de tipo de ejercicio en tiempo de ejecución sin `as`, búsqueda de ejercicios en la API de api-ninjas.com en su propio componente, validación de datos externos antes de integrarlos al catálogo (con formulario de datos reales, nunca en cero), estado de ejercicio de 3 valores (`WorkoutStatus`) en vez de booleano, y reporte unificado combinando ejercicios locales y externos.