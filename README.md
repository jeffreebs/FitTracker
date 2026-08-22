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