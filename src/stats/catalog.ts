import type { CategorizedExercise } from '../domain/types';

export function describeExercise(exercise: CategorizedExercise): string {
  switch (exercise.category) {
    case "cardio":
      return `${exercise.name}, ${exercise.duration} min | ${exercise.distanceKm} km | Ritmo: ${exercise.pace} min/km | ${exercise.duration * exercise.caloriesPerMinute} kcal`;

    case "strength":
      return `${exercise.name}, ${exercise.sets} series x ${exercise.repsPerSet} reps | ${exercise.weightKg} kg | ${exercise.duration * exercise.caloriesPerMinute} kcal`;

    case "flexibility":
      return `${exercise.name}, ${exercise.poses} poses | ${exercise.duration * exercise.caloriesPerMinute} kcal`;
  }
}