# FitTracker

Plataforma en desarrollo para el registro y análisis de entrenamientos. Este documento describe el proyecto completo tal como está hoy, resultado de tres entregas (Sprint 0, Sprint 1 y Sprint 2).

## Funcionalidades

### Perfil de usuario

- Registro de nombre, edad y nivel de experiencia (`beginner`, `intermediate`, `advanced`) desde la UI.
- Plan de membresía (`basic`, `premium`, `elite`).

### Registro simple de ejercicios

- Registro de un ejercicio por día de la semana, con nombre, duración, calorías por minuto y distancia opcional.
- Cálculo de calorías por ejercicio, ritmo (pace) cuando hay distancia, calorías totales de la rutina y promedio de calorías por día entrenado.
- Formateo legible de duraciones (por ejemplo, "1h 30min" en vez de "90min").
- Resumen comparativo: ejercicio de mayor duración y ejercicio con más calorías quemadas, con el porcentaje que representa del total.
- Bonus: cálculo del día con más calorías quemadas (`findDayWithMostCalories`), y alias de tipo `KcalPerMinute` para no repetir `number` en cada campo de calorías.

### Catálogo de ejercicios por categoría

- Tipos discriminados por categoría (`CardioExercise`, `StrengthExercise`, `FlexibilityExercise`), unidos en `CategorizedExercise` mediante el campo `category`.
- Formulario que cambia según la categoría elegida:
  - **Cardio**: duración, calorías por minuto, distancia (km), ritmo (calculado automáticamente) y zona de frecuencia cardíaca (baja, moderada, alta).
  - **Fuerza**: duración, calorías por minuto, series, repeticiones por serie y peso levantado (kg).
  - **Flexibilidad**: duración, calorías por minuto y número de poses.
- `describeExercise`: arma una descripción legible de cada ejercicio del catálogo con un `switch` exhaustivo sobre la categoría.
- El catálogo se muestra agrupado por categoría, con el total de ejercicios, minutos y calorías de cada grupo.

### Construcción de rutina semanal (Sprint 2)

- Se elige un ejercicio del catálogo y un día de la semana, y se arma una sesión con ese ejercicio.
- Cada ejercicio dentro de una sesión tiene un estado `completed`, que se puede alternar desde la UI.
- Cada día puede tener un comentario general sobre esa sesión.
- No todos los días de la semana necesitan tener sesión.

### Carga semanal y recomendaciones

- `calculateWeeklyLoad`: minutos y calorías totales de la rutina semanal, desglosados por categoría (cardio, fuerza, flexibilidad).
- `getRestRecommendation`: recomendación automática según la carga — avisa si se entrena más de 5 días o más de 300 minutos por semana, y también si se entrena menos de 3 días o menos de 150 minutos.
- Bonus: `findHighestCalorieDay` (día de mayor gasto calórico de la semana) y `getPendingExercises` (lista de todos los ejercicios no completados de la rutina).

### Vista del instructor

- Un instructor tiene una lista de usuarios asignados.
- Por cada usuario se muestra su nombre, nivel, la rutina asignada y el resumen de su semana (días entrenados, minutos totales, calorías totales), calculado con la misma función `calculateWeeklyLoad`.

## Modelo de datos

El dominio está modelado con `interface` para todas las entidades, y `type` solo para uniones de literales y firmas de función:

- `Person` es la base compartida por cualquier persona del sistema (nombre, edad, email). `FitTrackerUser` e `Instructor` la extienden con `extends`: el usuario suma nivel de experiencia y rutina asignada (opcional); el instructor suma la lista de usuarios que supervisa.
- Los ejercicios dentro de una sesión (`SessionExercise`) son una unión discriminada por categoría, igual patrón que `CategorizedExercise` del catálogo: cardio guarda calorías quemadas, fuerza guarda peso levantado, flexibilidad guarda un comentario opcional. Todos comparten nombre, duración y estado `completed`.
- Una `DaySession` agrupa los ejercicios de un día y puede tener un comentario general. Una `Routine` agrupa las sesiones bajo un nombre y una fecha de inicio.
- Las funciones de cálculo (`calculateWeeklyLoad`, `getRestRecommendation`, `findHighestCalorieDay`, `getPendingExercises`) tienen su firma definida como `type` en `domain/types.ts` antes de implementarse en `stats/routine.ts`.
- Las funciones que modifican una rutina (`markExerciseCompleted`, `addCommentToSession`, `addExerciseToRoutine`) son inmutables: construyen copias nuevas con `map()` y spread, nunca modifican el objeto original.
- No se usa `any` en ningún punto del código; todos los parámetros de función están tipados explícitamente.

## Requisitos previos

- Node.js (v18 o superior).
- npm (viene con Node.js).

## Instalación

```bash
git clone <URL-del-repositorio>
cd FitTracker
npm install
```

## Ejecución en desarrollo

```bash
npm run dev
```

Por defecto queda en `http://localhost:5173/` (o el puerto que muestre la terminal).

## Verificación de tipos

El proyecto usa `strict: true`. Para chequear que no haya errores de tipos:

```bash
npx tsc --noEmit
```

## Estructura del proyecto

```
src/
├── domain/
│   └── types.ts          # Todo el modelo de dominio: catálogo, registro simple, y los contratos de rutina/usuario/instructor
├── stats/
│   ├── calculations.ts   # Cálculo de calorías, ritmo y duración
│   ├── catalog.ts        # describeExercise, descripción según categoría
│   ├── summary.ts        # Resumen comparativo del registro simple
│   └── routine.ts        # Carga semanal, recomendación de descanso y actualizaciones inmutables de la rutina
└── App.tsx                # Perfil, catálogo, registro simple, construcción de rutina, carga semanal y vista de instructor
```

## Notas

- No hay backend: todos los datos se manejan en memoria en el frontend. Al recargar la página, el estado se reinicia.
- El instructor y su usuario supervisado se muestran con datos de ejemplo fijos en el código, ya que todavía no hay un sistema de login o registro multiusuario (queda para una entrega futura).
- No se usa `any` en ningún punto del código; todos los parámetros de función están tipados explícitamente.

## Historial de entregas

- **Sprint 0**: modelo de dominio base, registro de perfil y de ejercicios desde la UI, cálculo de calorías/ritmo/promedios, formateo de duraciones, resumen comparativo, día con más calorías quemadas.
- **Sprint 1**: catálogo de ejercicios por categoría con tipos discriminados, formulario dinámico por categoría, catálogo agrupado con totales, perfil de usuario con membresía.
- **Sprint 2**: contratos de comportamiento con interfaces (`Person`, `FitTrackerUser`, `Instructor`), construcción de rutina semanal por sesiones, ejercicios completados/pendientes, comentarios por día, carga semanal, recomendación de descanso, vista del instructor, día de mayor gasto calórico y lista de pendientes.