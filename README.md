
# FitTracker — Sprint 0

Plataforma en desarrollo para el registro y análisis de entrenamientos. Este Sprint 0 implementa la base del modelo de dominio, el cálculo de estadísticas y una primera versión funcional de la interfaz en React.

## Funcionalidades implementadas

- Modelado de datos del dominio: `Exercise`, `RoutineEntry`, `WeeklyRoutine`, `User`.
- Registro de perfil de usuario desde la UI (nombre, edad, nivel de experiencia).
- Registro de ejercicios desde la UI, con día de la semana y distancia opcional.
- Cálculo de calorías por ejercicio, ritmo (pace), calorías totales y promedio por día entrenado.
- Formateo legible de duraciones.
- Resumen comparativo (mayor duración, más calorías quemadas, porcentaje del total).
- Bonus: cálculo del día con más calorías quemadas y alias de tipo `KcalPerMinute`.

## Requisitos previos

- Node.js instalado (v18 o superior recomendado).
- npm (viene incluido con Node.js).

## Instalación

Cloná el repositorio y entrá a la carpeta del proyecto:

```bash
git clone <URL-del-repositorio>
cd FitTracker
```

Instalá las dependencias:

```bash
npm install
```

## Ejecución en desarrollo

```bash
npm run dev
```

Esto levanta la aplicación en modo desarrollo. Por defecto queda disponible en `http://localhost:5173/` (o el puerto que indique la terminal).

## Verificación de tipos

El proyecto está configurado con `strict: true`. Para comprobar que compila sin errores de tipos:

```bash
npx tsc --noEmit
```

## Estructura del proyecto

```
src/
├── domain/
│   └── types.ts          # Tipos y modelo de dominio
├── stats/
│   ├── calculations.ts   # Funciones de cálculo (calorías, ritmo, duración)
│   └── summary.ts        # Resumen comparativo y estadísticas agregadas
└── App.tsx                # Interfaz principal (formulario y visualización)
```

## Notas

- No hay backend: todos los datos se manejan en memoria en el frontend. Al recargar la página, el estado se reinicia.
- No se usa `any` en ningún punto del código; todos los parámetros de función están tipados explícitamente.

Sprint 0 completo - Pull Request para revisión.
```

---

## 2. README NUEVO (Sprint 1 — este es el que va en el repo)

```markdown
# FitTracker — Sprint 1

Plataforma en desarrollo para el registro y análisis de entrenamientos. En este Sprint 1 se agregó un modelo de ejercicios por categoría (cardio, fuerza, flexibilidad) usando tipos discriminados, un catálogo para verlos agrupados, y se completó el perfil de usuario con datos de membresía.

## Funcionalidades del Sprint 1

- Tipos discriminados por categoría: `CardioExercise`, `StrengthExercise`, `FlexibilityExercise`, unidos en `CategorizedExercise` mediante el campo `category`.
- Formulario para agregar ejercicios al catálogo, que cambia según la categoría elegida:
  - Cardio: duración, cal/min, distancia, ritmo y zona de frecuencia cardíaca.
  - Fuerza: duración, cal/min, series, repeticiones y peso.
  - Flexibilidad: duración, cal/min y cantidad de poses.
- `describeExercise` en `stats/catalog.ts`: arma la descripción de cada ejercicio con un `switch` sobre la categoría.
- El catálogo se muestra agrupado por categoría, con el total de ejercicios, minutos y calorías de cada grupo.
- Perfil de usuario con membresía: se agregó el plan (`basic`, `premium`, `elite`) además de nombre, edad y nivel.

## Lo que ya venía del Sprint 0

- Rutina semanal (`WeeklyRoutine`) con ejercicios por día.
- Cálculo de calorías, ritmo (pace), calorías totales y promedio por día entrenado.
- Formato legible de duraciones.
- Resumen comparativo: ejercicio de mayor duración y el que más calorías quemó, con porcentaje del total.
- Bonus: día con más calorías quemadas (`findDayWithMostCalories`) y el alias `KcalPerMinute`.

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
│   └── types.ts          # Modelo de dominio, incluye los tipos discriminados por categoría
├── stats/
│   ├── calculations.ts   # Cálculo de calorías, ritmo y duración
│   ├── catalog.ts        # describeExercise, descripción según categoría
│   └── summary.ts        # Resumen comparativo
└── App.tsx                # Perfil, registro de ejercicios, catálogo y estadísticas
```

## Notas

- No hay backend, todo se maneja en memoria en el frontend. Al recargar la página se pierde el estado.
- No hay ningún `any` en el código, todos los parámetros están tipados.

Sprint 1 completo - Pull Request para revisión.
```