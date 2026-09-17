import { useState } from 'react';
import type { CategorizedExercise, SearchStatus } from '../domain/types';
import { fetchExercisesByMuscle } from '../api/exerciseApi';
import { validateApiExercise } from '../validation/exerciseValidation';

interface ExerciseSearchProps {
  totalCatalogCount: number;
  onAddExercise: (exercise: CategorizedExercise) => void;
}

interface InvalidResult {
  name: string;
  reason: string;
}

function ExerciseSearch({ totalCatalogCount, onAddExercise }: ExerciseSearchProps) {
  const [muscleQuery, setMuscleQuery] = useState<string>("");
  const [searchStatus, setSearchStatus] = useState<SearchStatus>("idle");
  const [searchError, setSearchError] = useState<string | null>(null);
  const [pendingResults, setPendingResults] = useState<CategorizedExercise[]>([]);
  const [invalidResults, setInvalidResults] = useState<InvalidResult[]>([]);

    const [addedIds, setAddedIds] = useState<number[]>([]);

  const handleSearch = async (): Promise<void> => {
    if (!muscleQuery.trim()) return;

    setSearchStatus("loading");
    setSearchError(null);
    setPendingResults([]);
    setInvalidResults([]);

    try {
      const rawResults = await fetchExercisesByMuscle(muscleQuery);

      const valid: CategorizedExercise[] = [];
      const invalid: InvalidResult[] = [];

      for (const raw of rawResults) {
        const result = validateApiExercise(raw);
        if (result.valid && result.exercise) {
          valid.push(result.exercise);
        } else {
          invalid.push({
            name: result.invalidName ?? "Ejercicio sin nombre",
            reason: result.invalidReason ?? "Datos incompletos",
          });
        }
      }

      setPendingResults(valid);
      setInvalidResults(invalid);
      setSearchStatus("success");
    } catch (error) {
      setSearchStatus("error");
      setSearchError(
        error instanceof Error ? error.message : "No se pudo conectar con la fuente externa."
      );
    }
  };


    const updatePendingResult = (id: number, updated: CategorizedExercise): void => {
    setPendingResults((prev) => prev.map((ex) => (ex.id === id ? updated : ex)));
  };


  const handleConfirmAdd = (exercise: CategorizedExercise): void => {
    onAddExercise(exercise);
    setAddedIds((prev) => [...prev, exercise.id]);
  };

  return (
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
        <button type="button" onClick={handleSearch} disabled={searchStatus === "loading"}>
          {searchStatus === "loading" ? "Buscando..." : "Buscar"}
        </button>
      </div>

      {searchStatus === "error" && (
        <p>⚠️ No se pudo conectar con la fuente externa: {searchError}. El catálogo local sigue funcionando normalmente.</p>
      )}

      {searchStatus === "success" && (
        <div>
          <h3>📊 Resultados de búsqueda, muscle: {muscleQuery}</h3>

          <h4>✅ Resultados válidos ({pendingResults.length})</h4>
          {pendingResults.map((ex) => (
            <div key={ex.id}>
              <p>{ex.name} — {ex.category}</p>

              {ex.category === "cardio" && (
                <div>
                  <input
                    type="number" placeholder="Duración (min)"
                    value={ex.duration === 0 ? "" : ex.duration}
                    onChange={(e) => updatePendingResult(ex.id, { ...ex, duration: Number(e.target.value) })}
                  />
                  <input
                    type="number" placeholder="Calorías/min"
                    value={ex.caloriesPerMinute === 0 ? "" : ex.caloriesPerMinute}
                    onChange={(e) => updatePendingResult(ex.id, { ...ex, caloriesPerMinute: Number(e.target.value) })}
                  />
                  <input
                    type="number" placeholder="Distancia (km)"
                    value={ex.distanceKm === 0 ? "" : ex.distanceKm}
                    onChange={(e) => updatePendingResult(ex.id, { ...ex, distanceKm: Number(e.target.value) })}
                  />
                </div>
              )}

              {ex.category === "strength" && (
                <div>
                  <input
                    type="number" placeholder="Duración (min)"
                    value={ex.duration === 0 ? "" : ex.duration}
                    onChange={(e) => updatePendingResult(ex.id, { ...ex, duration: Number(e.target.value) })}
                  />
                  <input
                    type="number" placeholder="Calorías/min"
                    value={ex.caloriesPerMinute === 0 ? "" : ex.caloriesPerMinute}
                    onChange={(e) => updatePendingResult(ex.id, { ...ex, caloriesPerMinute: Number(e.target.value) })}
                  />
                  <input
                    type="number" placeholder="Series"
                    value={ex.sets === 0 ? "" : ex.sets}
                    onChange={(e) => updatePendingResult(ex.id, { ...ex, sets: Number(e.target.value) })}
                  />
                  <input
                    type="number" placeholder="Repeticiones"
                    value={ex.repsPerSet === 0 ? "" : ex.repsPerSet}
                    onChange={(e) => updatePendingResult(ex.id, { ...ex, repsPerSet: Number(e.target.value) })}
                  />
                  <input
                    type="number" placeholder="Peso (kg)"
                    value={ex.weightKg === 0 ? "" : ex.weightKg}
                    onChange={(e) => updatePendingResult(ex.id, { ...ex, weightKg: Number(e.target.value) })}
                  />
                </div>
              )}

              {ex.category === "flexibility" && (
                <div>
                  <input
                    type="number" placeholder="Duración (min)"
                    value={ex.duration === 0 ? "" : ex.duration}
                    onChange={(e) => updatePendingResult(ex.id, { ...ex, duration: Number(e.target.value) })}
                  />
                  <input
                    type="number" placeholder="Calorías/min"
                    value={ex.caloriesPerMinute === 0 ? "" : ex.caloriesPerMinute}
                    onChange={(e) => updatePendingResult(ex.id, { ...ex, caloriesPerMinute: Number(e.target.value) })}
                  />
                  <input
                    type="number" placeholder="Poses"
                    value={ex.poses === 0 ? "" : ex.poses}
                    onChange={(e) => updatePendingResult(ex.id, { ...ex, poses: Number(e.target.value) })}
                  />
                </div>
              )}

              <button type="button" onClick={() => handleConfirmAdd(ex)} disabled={addedIds.includes(ex.id)}>
                {addedIds.includes(ex.id) ? "Agregado ✅" : "Agregar al catálogo"}
              </button>
            </div>
          ))}

          {invalidResults.length > 0 && (
            <>
              <h4>⚠️ Datos incompletos ({invalidResults.length})</h4>
              <ul>
                {invalidResults.map((invalid, i) => (
                  <li key={i}>{invalid.name}, {invalid.reason}</li>
                ))}
              </ul>
            </>
          )}

          <p>
            Catálogo local: {totalCatalogCount - addedIds.length} ejercicios | Desde API: {addedIds.length} ejercicios
          </p>
        </div>
      )}
    </section>
  );
}

export default ExerciseSearch;