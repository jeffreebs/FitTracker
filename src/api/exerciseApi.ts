import type { FetchExercisesByMuscleFn } from "../domain/types";

const API_URL = "https://api.api-ninjas.com/v1/exercises";



export const fetchExercisesByMuscle: FetchExercisesByMuscleFn = async (
  muscle
) => {
  const apiKey = import.meta.env.VITE_API_NINJAS_KEY;

  const response = await fetch(`${API_URL}?muscle=${encodeURIComponent(muscle)}`, {
    headers: {
      "X-Api-Key": apiKey,
    },
  });

  if (!response.ok) {
    throw new Error(`La API respondió con estado ${response.status}`);
  }


  const data: unknown = await response.json();

  if (!Array.isArray(data)) {
    throw new Error("La API no devolvió una lista de ejercicios");
  }

  return data;
};