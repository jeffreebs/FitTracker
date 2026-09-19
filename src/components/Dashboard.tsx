import { useState } from 'react';
import type { FitTrackerUser, CategorizedExercise, StrengthExercise, ExerciseSource, ExerciseCategory } from '../domain/types';
import { calculateWeeklyLoad, getRestRecommendation } from '../stats/routine';
import { useEntityStore } from '../store/useEntityStore';

interface DashboardProps {
  users: FitTrackerUser[];
  catalogStore: ReturnType<typeof useEntityStore<CategorizedExercise>>;
  recentActivity: string[];
  onLogActivity: (message: string) => void;
}

function Dashboard({ users, catalogStore, recentActivity, onLogActivity }: DashboardProps) {
  const [lookupId, setLookupId] = useState<string>("");
  const [weightEditId, setWeightEditId] = useState<number | null>(null);
  const [newWeight, setNewWeight] = useState<string>("");

  const catalogExercises = catalogStore.items;


  
  const counts = catalogExercises.reduce(
    (acc, ex) => {
      acc.bySource[ex.source] += 1;
      acc.byCategory[ex.category] += 1;
      return acc;
    },
    {
      bySource: { local: 0, api: 0 } as Record<ExerciseSource, number>,
      byCategory: { cardio: 0, strength: 0, flexibility: 0 } as Record<ExerciseCategory, number>,
    }
  );

  const activeRoutines = users.filter((u) => u.routine !== undefined).length;


  const handleExport = (): void => {
    const snapshot = {
      exportedAt: new Date().toISOString(),
      users: users,
            catalogExercises: catalogStore.items,
    };

    const json = JSON.stringify(snapshot, null, 2);
    const blob = new Blob([json], { type: "application/json" });
    const url = URL.createObjectURL(blob);

    const link = document.createElement("a");
    link.href = url;
    link.download = `fittracker-export-${Date.now()}.json`;
    link.click();

    URL.revokeObjectURL(url);
    onLogActivity("📤 Estado exportado como archivo JSON");
  };

 
  const handleLookup = (): void => {
    const id = Number(lookupId);
    if (!id) return;

    const found = catalogStore.findById(id);
    if (found) {
      onLogActivity(`✅ Encontrado: ${found.name} (id ${id})`);
    } else {
      onLogActivity(`❌ Ejercicio ID ${id} no encontrado`);
    }
    setLookupId("");
  };


  const handleRemove = (id: number, name: string): void => {
    const removed = catalogStore.removeById(id);
    onLogActivity(removed ? `🗑️ ${name} eliminado del catálogo` : `❌ No se pudo eliminar (id ${id} no encontrado)`);
  };


  const handleUpdateWeight = (exercise: StrengthExercise): void => {
    const weight = Number(newWeight);
    if (!weight) return;

    const previousWeight = exercise.weightKg;
    catalogStore.updatePartial(exercise.id, { weightKg: weight });
    onLogActivity(`✅ ${exercise.name} actualizado (${previousWeight} → ${weight} kg)`);
    setWeightEditId(null);
    setNewWeight("");
  };

  return (
    <section>
      <h2>🏋️ FitTracker, Dashboard</h2>

      <nav aria-label="Navegación de secciones">
        <a href="#catalogo">Catálogo</a> {" | "}
        <a href="#catalogo-agrupado">Catálogo agrupado</a> {" | "}
        <a href="#buscar-api">Buscar en API</a> {" | "}
        <a href="#construir-rutina">Construir rutina</a> {" | "}
        <a href="#mi-rutina">Mi rutina</a> {" | "}
        <a href="#carga-semanal">Carga semanal</a> {" | "}
        <a href="#reporte">Reporte</a> {" | "}
        <a href="#instructor">Instructor</a>
      </nav>

            <div>
                <h3>📦 Estado del sistema</h3>
                <p>Usuarios: {users.length}</p>
                <p>
                Ejercicios en catálogo: {catalogExercises.length} ({counts.bySource.local} locales + {counts.bySource.api} desde API)
                </p>
                <p>Rutinas activas: {activeRoutines}</p>
                <button type="button" onClick={handleExport}>📤 Exportar estado (JSON)</button>
            </div>

      <div>
        {users.map((user) => {
          if (!user.routine) {
            return (
              <div key={user.id}>
                <p>👤 {user.name} ({user.level}) — sin rutina asignada</p>
              </div>
            );
          }

          const load = calculateWeeklyLoad(user.routine);
          const recommendation = getRestRecommendation(load);
          const isGood = recommendation.includes("buen rango");

          return (
            <div key={user.id}>
              <p>👤 {user.name} ({user.level})</p>
              <p>
                {user.routine.name}, {load.trainedDays} días | {load.totalMinutes} min | {load.totalCalories} kcal
              </p>
              <p>Carga: {isGood ? "✅" : "⚠️"} {recommendation}</p>
            </div>
          );
        })}
      </div>

      <div>
        <h3>📊 Catálogo</h3>
        <p>
          🏃 Cardio: {counts.byCategory.cardio} &nbsp; 💪 Fuerza: {counts.byCategory.strength} &nbsp; 🧘 Flexibilidad: {counts.byCategory.flexibility}
        </p>
        <ul>
          {catalogExercises.map((ex) => (
            <li key={ex.id}>
              {ex.name} [{ex.category}, {ex.source}]
              {ex.category === "strength" && (
                weightEditId === ex.id ? (
                  <>
                    <input
                      type="number"
                      placeholder="Nuevo peso (kg)"
                      value={newWeight}
                      onChange={(e) => setNewWeight(e.target.value)}
                    />
                    <button type="button" onClick={() => handleUpdateWeight(ex)}>Guardar</button>
                  </>
                ) : (
                  <button type="button" onClick={() => setWeightEditId(ex.id)}>Actualizar peso</button>
                )
              )}
              <button type="button" onClick={() => handleRemove(ex.id, ex.name)}>Eliminar</button>
            </li>
          ))}
        </ul>
      </div>

      <div>
        <h3>🗄️ Actividad reciente</h3>
        <div>
          <input
            type="number"
            placeholder="Buscar ejercicio por ID"
            value={lookupId}
            onChange={(e) => setLookupId(e.target.value)}
          />
          <button type="button" onClick={handleLookup}>Buscar</button>
        </div>
        <ul>
          {recentActivity.map((entry, i) => (
            <li key={i}>{entry}</li>
          ))}
        </ul>
      </div>
    </section>
  );
}

export default Dashboard;