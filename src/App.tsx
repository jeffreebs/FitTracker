import { useState } from 'react'
import './App.css'
import type { ExperienceLevel, User, Exercise, DaysOfWeek, RoutineEntry, WeeklyRoutine, CategorizedExercise, ExerciseCategory, CardioExercise, StrengthExercise, FlexibilityExercise, Membership, Routine, SessionExercise, Instructor } from './domain/types'
import { calculateTotalCalories, calculateAverageCaloriesPerTrainedDay, formatDuration, calculatePace } from './stats/calculations'
import { calculateComparisonSummary } from './stats/summary'
import { describeExercise } from './stats/catalog'
import {calculateWeeklyLoad,getRestRecommendation,findHighestCalorieDay,getPendingExercises,markExerciseCompleted,addCommentToSession,addExerciseToRoutine,
} from './stats/routine'

import type { SearchStatus } from './domain/types'
import { fetchExercisesByMuscle } from './api/exerciseApi'
import { validateApiExercise } from './validation/exerciseValidation'
import { generateUnifiedReport } from './stats/report'

function App() {

  const [selectedCategory, setSelectedCategory] = useState<ExerciseCategory>("cardio");

  const [draftCardio, setDraftCardio] = useState<CardioExercise>({
    category: "cardio",
    id: "",
    name: "",
    duration: 0,
    caloriesPerMinute: 0,
    distanceKm: 0,
    pace: 0,
    heartRateZone: "moderate",
  });

  const [draftStrength, setDraftStrength] = useState<StrengthExercise>({
    category: "strength",
    id: "",
    name: "",
    duration: 0,
    caloriesPerMinute: 0,
    sets: 0,
    repsPerSet: 0,
    weightKg: 0,
  });

  const [draftFlexibility, setDraftFlexibility] = useState<FlexibilityExercise>({
    category: "flexibility",
    id: "",
    name: "",
    duration: 0,
    caloriesPerMinute: 0,
    poses: 0,
  });

  const [catalogExercises, setCatalogExercises] = useState<CategorizedExercise[]>([]);

  const [userProfile, setUserProfile] = useState<User>({
    name: "",
    age: 0,
    level: "beginner",
  });

  const [membership, setMembership] = useState<Membership>({
    plan: "basic",
    startDate: "",
    isActive: true,
  });

  const [draftExercise, setDraftExercise] = useState<Exercise>({
    name: "",
    duration: 0,
    caloriesPerMinute: 0,
  });
  const [draftDay, setDraftDay] = useState<DaysOfWeek>("monday");
  const [routineEntries, setRoutineEntries] = useState<RoutineEntry[]>([]);

    // ---- Sprint 2: mi rutina semanal ----
  const [myRoutine, setMyRoutine] = useState<Routine>({
    name: "Mi rutina semanal",
    startDate: new Date().toISOString().slice(0, 10),
    sessions: [],
  });

  const [routineDay, setRoutineDay] = useState<DaysOfWeek>("monday");
  const [selectedCatalogExerciseId, setSelectedCatalogExerciseId] = useState<string>("");
  const [sessionComment, setSessionComment] = useState<string>("");
  const [commentDay, setCommentDay] = useState<DaysOfWeek>("monday");

  const exampleInstructor: Instructor = {
    name: "Sofía Ramírez",
    age: 35,
    email: "sofia.ramirez@fittracker.com",
    assignedUsers: [
      {
        name: "Ana García",
        age: 27,
        email: "ana.garcia@example.com",
        level: "intermediate",
        routine: {
          name: "Full Body Plan",
          startDate: "2026-08-24",
          sessions: [
            {
              day: "monday",
              exercises: [
                { category: "cardio", name: "Cycling", duration: 40, completed: true, caloriesBurned: 350 },
                { category: "strength", name: "Squats", duration: 30, completed: true, weightLifted: 60, caloriesBurned: 210 },
              ],
            },
            {
              day: "wednesday",
              exercises: [
                { category: "flexibility", name: "Stretching", duration: 20, completed: true, comments: "Relajante", caloriesBurned: 60 },
                { category: "strength", name: "Deadlift", duration: 40, completed: true, weightLifted: 70, caloriesBurned: 320 },
              ],
            },
            {
              day: "friday",
              exercises: [
                { category: "cardio", name: "Running", duration: 50, completed: true, caloriesBurned: 500 },
              ],
              comment: "Buena semana en general",
            },
          ],
        },
      },
    ],
  };

    // ---- Sprint 3: búsqueda en la API externa ----
  const [muscleQuery, setMuscleQuery] = useState<string>("");
  const [searchStatus, setSearchStatus] = useState<SearchStatus>("idle");
  const [searchError, setSearchError] = useState<string | null>(null);
  const [addedFromApi, setAddedFromApi] = useState<CategorizedExercise[]>([]);
  const [invalidFromApi, setInvalidFromApi] = useState<{ name: string; reason: string }[]>([]);
  const [apiAddedCount, setApiAddedCount] = useState<number>(0);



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

  const handleAddToCatalog = (): void => {
    if (selectedCategory === "cardio") {
      const pace = calculatePace(draftCardio.duration, draftCardio.distanceKm) ?? 0;
      const newCardio: CardioExercise = { ...draftCardio, id: crypto.randomUUID(), pace };
      setCatalogExercises([...catalogExercises, newCardio]);
      setDraftCardio({ category: "cardio", id: "", name: "", duration: 0, caloriesPerMinute: 0, distanceKm: 0, pace: 0, heartRateZone: "moderate" });
    }

    if (selectedCategory === "strength") {
      const newStrength: StrengthExercise = { ...draftStrength, id: crypto.randomUUID() };
      setCatalogExercises([...catalogExercises, newStrength]);
      setDraftStrength({ category: "strength", id: "", name: "", duration: 0, caloriesPerMinute: 0, sets: 0, repsPerSet: 0, weightKg: 0 });
    }

    if (selectedCategory === "flexibility") {
      const newFlexibility: FlexibilityExercise = { ...draftFlexibility, id: crypto.randomUUID() };
      setCatalogExercises([...catalogExercises, newFlexibility]);
      setDraftFlexibility({ category: "flexibility", id: "", name: "", duration: 0, caloriesPerMinute: 0, poses: 0 });
    }
  };

  const handleAddToMyRoutine = (): void => {
    const source = catalogExercises.find((ex) => ex.id === selectedCatalogExerciseId);
    if (!source) return;

    let sessionExercise: SessionExercise;

    if (source.category === "cardio") {
      sessionExercise = {
        category: "cardio",
        name: source.name,
        duration: source.duration,
        completed: false,
        caloriesBurned: source.duration * source.caloriesPerMinute,
      };
        } else if (source.category === "strength") {
      sessionExercise = {
        category: "strength",
        name: source.name,
        duration: source.duration,
        completed: false,
        caloriesBurned: source.duration * source.caloriesPerMinute,
        weightLifted: source.weightKg,
      };
    } else {
      sessionExercise = {
        category: "flexibility",
        name: source.name,
        duration: source.duration,
        completed: false,
        caloriesBurned: source.duration * source.caloriesPerMinute,
      };
    }


    setMyRoutine((prev) => addExerciseToRoutine(prev, routineDay, sessionExercise));
  };

  const handleToggleCompleted = (day: DaysOfWeek, index: number): void => {
    setMyRoutine((prev) => markExerciseCompleted(prev, day, index));
  };

  const handleAddSessionComment = (): void => {
    if (!sessionComment.trim()) return;
    setMyRoutine((prev) => addCommentToSession(prev, commentDay, sessionComment));
    setSessionComment("");
  };

    // ---- Sprint 3: handler de búsqueda en la API ----
  const handleSearchExercises = async (): Promise<void> => {
    if (!muscleQuery.trim()) return;

    setSearchStatus("loading");
    setSearchError(null);
    setAddedFromApi([]);
    setInvalidFromApi([]);

    try {
      const rawResults = await fetchExercisesByMuscle(muscleQuery);

      const validExercises: CategorizedExercise[] = [];
      const invalidExercises: { name: string; reason: string }[] = [];

      for (const raw of rawResults) {
        const result = validateApiExercise(raw);

        if (result.valid && result.exercise) {
          validExercises.push(result.exercise);
        } else {
          invalidExercises.push({
            name: result.invalidName ?? "Ejercicio sin nombre",
            reason: result.invalidReason ?? "Datos incompletos",
          });
        }
      }

      // Los válidos se agregan directo al catálogo local (Sprint 1).
      // El catálogo no distingue "de dónde vino" un ejercicio, así que
      // al agregarlos acá, automáticamente quedan disponibles para
      // construir rutinas, verse en el catálogo agrupado, etc.
      setCatalogExercises((prev) => [...prev, ...validExercises]);
      setApiAddedCount((prev) => prev + validExercises.length);

      setAddedFromApi(validExercises);
      setInvalidFromApi(invalidExercises);
      setSearchStatus("success");
    } catch (error) {
      setSearchStatus("error");
      setSearchError(
        error instanceof Error
          ? error.message
          : "No se pudo conectar con la fuente externa."
      );
    }
  };

 
  const myWeeklyLoad = calculateWeeklyLoad(myRoutine);
  const myRecommendation = getRestRecommendation(myWeeklyLoad);
  const highestCalorieDay = findHighestCalorieDay(myRoutine);
  const pendingExercises = getPendingExercises(myRoutine);

  const totalCalories = calculateTotalCalories(currentRoutine);
  const averageCalories = calculateAverageCaloriesPerTrainedDay(currentRoutine);
  const comparisonSummary = calculateComparisonSummary(currentRoutine);
  const cardioExercises = catalogExercises.filter((ex): ex is CardioExercise => ex.category === "cardio");
  const strengthExercises = catalogExercises.filter((ex): ex is StrengthExercise => ex.category === "strength");
  const flexibilityExercises = catalogExercises.filter((ex): ex is FlexibilityExercise => ex.category === "flexibility");

  const cardioMinutes = cardioExercises.reduce((sum, ex) => sum + ex.duration, 0);
  const cardioCalories = cardioExercises.reduce((sum, ex) => sum + ex.duration * ex.caloriesPerMinute, 0);

  const strengthMinutes = strengthExercises.reduce((sum, ex) => sum + ex.duration, 0);
  const strengthCalories = strengthExercises.reduce((sum, ex) => sum + ex.duration * ex.caloriesPerMinute, 0);

  const flexibilityMinutes = flexibilityExercises.reduce((sum, ex) => sum + ex.duration, 0);
  const flexibilityCalories = flexibilityExercises.reduce((sum, ex) => sum + ex.duration * ex.caloriesPerMinute, 0);
  const unifiedReport = generateUnifiedReport(catalogExercises);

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
        <div>
          <label>Plan de membresía</label>
          <select
            value={membership.plan}
            onChange={(e) => setMembership({ ...membership, plan: e.target.value as "basic" | "premium" | "elite" })}
          >
            <option value="basic">Basic</option>
            <option value="premium">Premium</option>
            <option value="elite">Elite</option>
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
        <h2>Catálogo de ejercicios (Sprint 1)</h2>

        <div>
          <label>Categoría</label>
          <select
            value={selectedCategory}
            onChange={(e) => setSelectedCategory(e.target.value as ExerciseCategory)}
          >
            <option value="cardio">Cardio</option>
            <option value="strength">Fuerza</option>
            <option value="flexibility">Flexibilidad</option>
          </select>
        </div>

        {selectedCategory === "cardio" && (
          <div>
            <div>
              <label>Nombre</label>
              <input
                type="text"
                value={draftCardio.name}
                onChange={(e) => setDraftCardio({ ...draftCardio, name: e.target.value })}
              />
            </div>
            <div>
              <label>Duración (min)</label>
              <input
                type="number"
                value={draftCardio.duration === 0 ? "" : draftCardio.duration}
                onChange={(e) => setDraftCardio({ ...draftCardio, duration: Number(e.target.value) })}
              />
            </div>
            <div>
              <label>Calorías por minuto</label>
              <input
                type="number"
                value={draftCardio.caloriesPerMinute === 0 ? "" : draftCardio.caloriesPerMinute}
                onChange={(e) => setDraftCardio({ ...draftCardio, caloriesPerMinute: Number(e.target.value) })}
              />
            </div>
            <div>
              <label>Distancia (km)</label>
              <input
                type="number"
                value={draftCardio.distanceKm === 0 ? "" : draftCardio.distanceKm}
                onChange={(e) => setDraftCardio({ ...draftCardio, distanceKm: Number(e.target.value) })}
              />
            </div>
            <div>
              <label>Zona de frecuencia cardíaca</label>
              <select
                value={draftCardio.heartRateZone}
                onChange={(e) => setDraftCardio({ ...draftCardio, heartRateZone: e.target.value as "low" | "moderate" | "high" })}
              >
                <option value="low">Baja</option>
                <option value="moderate">Moderada</option>
                <option value="high">Alta</option>
              </select>
            </div>
          </div>
        )}

        {selectedCategory === "strength" && (
          <div>
            <div>
              <label>Nombre</label>
              <input
                type="text"
                value={draftStrength.name}
                onChange={(e) => setDraftStrength({ ...draftStrength, name: e.target.value })}
              />
            </div>
            <div>
              <label>Duración (min)</label>
              <input
                type="number"
                value={draftStrength.duration === 0 ? "" : draftStrength.duration}
                onChange={(e) => setDraftStrength({ ...draftStrength, duration: Number(e.target.value) })}
              />
            </div>
            <div>
              <label>Calorías por minuto</label>
              <input
                type="number"
                value={draftStrength.caloriesPerMinute === 0 ? "" : draftStrength.caloriesPerMinute}
                onChange={(e) => setDraftStrength({ ...draftStrength, caloriesPerMinute: Number(e.target.value) })}
              />
            </div>
            <div>
              <label>Series</label>
              <input
                type="number"
                value={draftStrength.sets === 0 ? "" : draftStrength.sets}
                onChange={(e) => setDraftStrength({ ...draftStrength, sets: Number(e.target.value) })}
              />
            </div>
            <div>
              <label>Repeticiones por serie</label>
              <input
                type="number"
                value={draftStrength.repsPerSet === 0 ? "" : draftStrength.repsPerSet}
                onChange={(e) => setDraftStrength({ ...draftStrength, repsPerSet: Number(e.target.value) })}
              />
            </div>
            <div>
              <label>Peso (kg)</label>
              <input
                type="number"
                value={draftStrength.weightKg === 0 ? "" : draftStrength.weightKg}
                onChange={(e) => setDraftStrength({ ...draftStrength, weightKg: Number(e.target.value) })}
              />
            </div>
          </div>
        )}

        {selectedCategory === "flexibility" && (
          <div>
            <div>
              <label>Nombre</label>
              <input
                type="text"
                value={draftFlexibility.name}
                onChange={(e) => setDraftFlexibility({ ...draftFlexibility, name: e.target.value })}
              />
            </div>
            <div>
              <label>Duración (min)</label>
              <input
                type="number"
                value={draftFlexibility.duration === 0 ? "" : draftFlexibility.duration}
                onChange={(e) => setDraftFlexibility({ ...draftFlexibility, duration: Number(e.target.value) })}
              />
            </div>
            <div>
              <label>Calorías por minuto</label>
              <input
                type="number"
                value={draftFlexibility.caloriesPerMinute === 0 ? "" : draftFlexibility.caloriesPerMinute}
                onChange={(e) => setDraftFlexibility({ ...draftFlexibility, caloriesPerMinute: Number(e.target.value) })}
              />
            </div>
            <div>
              <label>Número de poses</label>
              <input
                type="number"
                value={draftFlexibility.poses === 0 ? "" : draftFlexibility.poses}
                onChange={(e) => setDraftFlexibility({ ...draftFlexibility, poses: Number(e.target.value) })}
              />
            </div>
          </div>
        )}

        <button type="button" onClick={handleAddToCatalog}>
          Agregar al catálogo
        </button>
      </section>

      <section>
        <h2>Catálogo agrupado por categoría</h2>

        <p>👤 Usuario: {userProfile.name || "Sin nombre"}, Nivel: {userProfile.level} | Membresía: {membership.plan}</p>

        <div>
          <h3>🏃 Cardio ({cardioExercises.length} ejercicios, {cardioMinutes} min, {cardioCalories} kcal)</h3>
          <ul>
            {cardioExercises.map((ex) => (
              <li key={ex.id}>{describeExercise(ex)}</li>
            ))}
          </ul>
        </div>

        <div>
          <h3>💪 Fuerza ({strengthExercises.length} ejercicios, {strengthMinutes} min, {strengthCalories} kcal)</h3>
          <ul>
            {strengthExercises.map((ex) => (
              <li key={ex.id}>{describeExercise(ex)}</li>
            ))}
          </ul>
        </div>

        <div>
          <h3>🧘 Flexibilidad ({flexibilityExercises.length} ejercicios, {flexibilityMinutes} min, {flexibilityCalories} kcal)</h3>
          <ul>
            {flexibilityExercises.map((ex) => (
              <li key={ex.id}>{describeExercise(ex)}</li>
            ))}
          </ul>
        </div>

        <p>Total: {catalogExercises.length} ejercicios</p>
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
            <section>
        <h2>🔍 Buscar ejercicios (Sprint 3)</h2>
        <div>
          <label>Grupo muscular</label>
          <input
            type="text"
            placeholder="ej. back, chest, biceps"
            value={muscleQuery}
            onChange={(e) => setMuscleQuery(e.target.value)}
          />
          <button type="button" onClick={handleSearchExercises} disabled={searchStatus === "loading"}>
            {searchStatus === "loading" ? "Buscando..." : "Buscar"}
          </button>
        </div>

        {searchStatus === "error" && (
          <p>⚠️ No se pudo conectar con la fuente externa: {searchError}. El catálogo local sigue funcionando normalmente.</p>
        )}

        {searchStatus === "success" && (
          <div>
            <h3>📊 Resultados de búsqueda, muscle: {muscleQuery}</h3>

            <h4>✅ Agregados al catálogo ({addedFromApi.length})</h4>
            <ul>
              {addedFromApi.map((ex) => (
                <li key={ex.id}>
                  {ex.name}, {ex.category} | validado
                </li>
              ))}
            </ul>

            {invalidFromApi.length > 0 && (
              <>
                <h4>⚠️ Datos incompletos ({invalidFromApi.length})</h4>
                <ul>
                  {invalidFromApi.map((invalid, i) => (
                    <li key={i}>
                      {invalid.name}, {invalid.reason}
                    </li>
                  ))}
                </ul>
              </>
            )}

            <p>
              Catálogo local: {catalogExercises.length - apiAddedCount} ejercicios | Desde API: {apiAddedCount} ejercicios
            </p>
          </div>
        )}
      </section>
            <section>
        <h2>Construir rutina semanal (Sprint 2)</h2>
        <div>
          <label>Ejercicio del catálogo</label>
          <select
            value={selectedCatalogExerciseId}
            onChange={(e) => setSelectedCatalogExerciseId(e.target.value)}
          >
            <option value="">-- Elegí un ejercicio --</option>
            {catalogExercises.map((ex) => (
              <option key={ex.id} value={ex.id}>
                {ex.name} ({ex.category})
              </option>
            ))}
          </select>
        </div>
        <div>
          <label>Día</label>
          <select value={routineDay} onChange={(e) => setRoutineDay(e.target.value as DaysOfWeek)}>
            <option value="monday">Lunes</option>
            <option value="tuesday">Martes</option>
            <option value="wednesday">Miércoles</option>
            <option value="thursday">Jueves</option>
            <option value="friday">Viernes</option>
            <option value="saturday">Sábado</option>
            <option value="sunday">Domingo</option>
          </select>
        </div>
        <button type="button" onClick={handleAddToMyRoutine}>
          Agregar a mi rutina
        </button>

        <div>
          <label>Comentario para un día</label>
          <select value={commentDay} onChange={(e) => setCommentDay(e.target.value as DaysOfWeek)}>
            <option value="monday">Lunes</option>
            <option value="tuesday">Martes</option>
            <option value="wednesday">Miércoles</option>
            <option value="thursday">Jueves</option>
            <option value="friday">Viernes</option>
            <option value="saturday">Sábado</option>
            <option value="sunday">Domingo</option>
          </select>
          <input
            type="text"
            placeholder="Comentario del día"
            value={sessionComment}
            onChange={(e) => setSessionComment(e.target.value)}
          />
          <button type="button" onClick={handleAddSessionComment}>
            Guardar comentario
          </button>
        </div>
      </section>

      <section>
        <h2>👤 Mi rutina: {myRoutine.name}</h2>
        {myRoutine.sessions.length === 0 && <p>Todavía no agregaste ejercicios.</p>}
        {myRoutine.sessions.map((session) => (
          <div key={session.day}>
            <h3>{session.day}</h3>
            <ul>
              {session.exercises.map((exercise, index) => (
                <li key={index}>
                  <label>
                    <input
                      type="checkbox"
                      checked={exercise.completed}
                      onChange={() => handleToggleCompleted(session.day, index)}
                    />
                    {exercise.completed ? "✅" : "❌"} {exercise.name} [{exercise.category}], {exercise.duration} min
                    {exercise.category === "cardio" && ` | ${exercise.caloriesBurned} kcal quemadas`}
                    {exercise.category === "strength" && ` | ${exercise.weightLifted}kg levantados`}
                    {exercise.category === "flexibility" && exercise.comments && ` | "${exercise.comments}"`}
                  </label>
                </li>
              ))}
            </ul>
            {session.comment && <p>💬 "{session.comment}"</p>}
          </div>
        ))}
      </section>

      <section>
        <h2>📊 Carga semanal</h2>
        <p>{myWeeklyLoad.totalMinutes} min | {myWeeklyLoad.totalCalories} kcal</p>
        <p>
          🏃 Cardio: {myWeeklyLoad.cardioMinutes} min &nbsp;
          💪 Fuerza: {myWeeklyLoad.strengthMinutes} min &nbsp;
          🧘 Flexibilidad: {myWeeklyLoad.flexibilityMinutes} min
        </p>
        <p>⚠️ {myRecommendation}</p>

        {highestCalorieDay && (
          <p>Día de mayor gasto calórico: {highestCalorieDay.day}</p>
        )}

        <h3>Ejercicios pendientes ({pendingExercises.length})</h3>
        <ul>
          {pendingExercises.map((ex, i) => (
            <li key={i}>{ex.name} [{ex.category}]</li>
          ))}
        </ul>
      </section>
            <section>
        <h2>📊 Reporte por Tipo de Ejercicio</h2>
        {unifiedReport.categories.map((catReport) => (
          <div key={catReport.category}>
            <h3>
              {catReport.category === "cardio" && "🏃 Cardio"}
              {catReport.category === "strength" && "💪 Fuerza"}
              {catReport.category === "flexibility" && "🧘 Flexibilidad"}
              {" "}({catReport.count} {catReport.count === 1 ? "ejercicio" : "ejercicios"})
            </h3>
            <ul>
              {catReport.exercises.map((ex) => (
                <li key={ex.id}>{describeExercise(ex)}</li>
              ))}
            </ul>
          </div>
        ))}
        <p>
          Total: {unifiedReport.totalExercises} ejercicios, {unifiedReport.totalMinutes} min
        </p>
      </section>

      <section>
        <h2>👨‍🏫 Instructor: {exampleInstructor.name}</h2>
        {exampleInstructor.assignedUsers.map((user) => {
          const userLoad = user.routine
            ? calculateWeeklyLoad(user.routine)
            : { totalMinutes: 0, totalCalories: 0, trainedDays: 0, cardioMinutes: 0, strengthMinutes: 0, flexibilityMinutes: 0 };

          return (
            <div key={user.email}>
              <p>{user.name} ({user.level})</p>
              <p>Rutina: {user.routine?.name ?? "Sin rutina asignada"}</p>
              <p>
                Semana: {userLoad.trainedDays} días | {userLoad.totalMinutes} min | {userLoad.totalCalories} kcal
              </p>
            </div>
          );
        })}
      </section>
    </div>
  )
}

export default App