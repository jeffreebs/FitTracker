import { useState } from 'react'
import './App.css'
import type { ExperienceLevel, User, Exercise, DaysOfWeek, RoutineEntry, WeeklyRoutine } from './domain/types'
import { calculateTotalCalories, calculateAverageCaloriesPerTrainedDay, formatDuration, calculatePace } from './stats/calculations'
import { calculateComparisonSummary } from './stats/summary'

function App() {
  const [userProfile, setUserProfile] = useState<User>({
    name: "",
    age: 0,
    level: "beginner",
  });
  const [draftExercise, setDraftExercise] = useState<Exercise>({
    name: "",
    duration: 0,
    caloriesPerMinute: 0,
  });
  const [draftDay, setDraftDay] = useState<DaysOfWeek>("monday");
  const [routineEntries, setRoutineEntries] = useState<RoutineEntry[]>([]);

  const currentRoutine: WeeklyRoutine = {
    name: "Mi rutina semanal",
    entries: routineEntries,
  };

  const handleAddExercise = (): void => {
    const newEntry: RoutineEntry = {
      day: draftDay,
      exercise: draftExercise,
    };
    setRoutineEntries([...routineEntries, newEntry]);
    setDraftExercise({ name: "", duration: 0, caloriesPerMinute: 0 });
  };

  const totalCalories = calculateTotalCalories(currentRoutine);
  const averageCalories = calculateAverageCaloriesPerTrainedDay(currentRoutine);
  const comparisonSummary = calculateComparisonSummary(currentRoutine);

  return (
    <div id="app-container">
      <h1>FitTracker</h1>

      <section>
        <h2>Perfil de usuario</h2>
        <div>
          <label>Nombre</label>
          <input
            type="text"
            placeholder="Nombre"
            value={userProfile.name}
            onChange={(e) => setUserProfile({ ...userProfile, name: e.target.value })}
          />
        </div>
        <div>
          <label>Edad</label>
          <input
            type="number"
            placeholder="Edad"
            value={userProfile.age === 0 ? "" : userProfile.age}
            onChange={(e) => setUserProfile({ ...userProfile, age: Number(e.target.value) })}
          />
        </div>
        <div>
          <label>Nivel de experiencia</label>
          <select
            value={userProfile.level}
            onChange={(e) => setUserProfile({ ...userProfile, level: e.target.value as ExperienceLevel })}
          >
            <option value="beginner">Beginner</option>
            <option value="intermediate">Intermediate</option>
            <option value="advanced">Advanced</option>
          </select>
        </div>
      </section>

      <section>
        <h2>Registrar ejercicio</h2>
        <div>
          <label>Nombre del ejercicio</label>
          <input
            type="text"
            placeholder="Nombre del ejercicio"
            value={draftExercise.name}
            onChange={(e) => setDraftExercise({ ...draftExercise, name: e.target.value })}
          />
        </div>
        <div>
          <label>Duración (min)</label>
          <input
            type="number"
            placeholder="Duracion (min)"
            value={draftExercise.duration === 0 ? "" : draftExercise.duration}
            onChange={(e) => setDraftExercise({ ...draftExercise, duration: Number(e.target.value) })}
          />
        </div>
        <div>
          <label>Calorías por minuto</label>
          <input
            type="number"
            placeholder="Calorías por minuto"
            value={draftExercise.caloriesPerMinute === 0 ? "" : draftExercise.caloriesPerMinute}
            onChange={(e) => setDraftExercise({ ...draftExercise, caloriesPerMinute: Number(e.target.value) })}
          />
        </div>
        <div>
          <label>Día de la semana</label>
          <select
            value={draftDay}
            onChange={(e) => setDraftDay(e.target.value as DaysOfWeek)}
          >
            <option value="monday">Lunes</option>
            <option value="tuesday">Martes</option>
            <option value="wednesday">Miércoles</option>
            <option value="thursday">Jueves</option>
            <option value="friday">Viernes</option>
            <option value="saturday">Sábado</option>
            <option value="sunday">Domingo</option>
          </select>
        </div>
        <div>
          <label>Distancia en km (opcional)</label>
          <input
            type="number"
            placeholder="Distancia en km (opcional)"
            value={draftExercise.distanceKm ?? ""}
            onChange={(e) =>
              setDraftExercise({
                ...draftExercise,
                distanceKm: e.target.value === "" ? undefined : Number(e.target.value),
              })
            }
          />
        </div>
        <button type="button" onClick={handleAddExercise}>
          Agregar ejercicio
        </button>
      </section>

      <section>
        <h2>Ejercicios registrados</h2>
        <ul>
          {routineEntries.map((entry, index) => {
            const pace = entry.exercise
              ? calculatePace(entry.exercise.duration, entry.exercise.distanceKm)
              : undefined;

            return (
              <li key={index}>
                {entry.day}: {entry.exercise?.name} — {entry.exercise?.duration} min
                {pace !== undefined && ` — Ritmo: ${pace} min/km`}
                {' '}— {entry.exercise?.caloriesPerMinute} cal/min
                {entry.exercise?.distanceKm !== undefined && ` — ${entry.exercise.distanceKm} km`}
              </li>
            );
          })}
        </ul>
      </section>

      <section>
        <h2>Estadísticas</h2>
        <p>Calorías totales: {totalCalories}</p>
        <p>Promedio de calorías por día entrenado: {averageCalories.toFixed(2)}</p>

        {comparisonSummary && (
          <div>
            <p>
              Ejercicio de mayor duración: {comparisonSummary.longestExerciseName} (
              {formatDuration(comparisonSummary.longestDurationMinutes)})
            </p>
            <p>
              Ejercicio con más calorías: {comparisonSummary.mostCaloriesExerciseName} (
              {comparisonSummary.mostCalories} cal, {comparisonSummary.mostCaloriesPercent}% del total)
            </p>
          </div>
        )}
      </section>
    </div>
  )
}

export default App