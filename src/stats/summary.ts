import type { WeeklyRoutine, RoutineEntry, Exercise, DaysOfWeek } from "../domain/types";
import { calculateCalories, calculateTotalCalories } from "./calculations";

export interface ComparisonSummary {
  longestExerciseName: string;
  longestDurationMinutes: number;
  mostCaloriesExerciseName: string;
  mostCalories: number;
  mostCaloriesPercent: number;
}

export function calculateComparisonSummary(routine: WeeklyRoutine): ComparisonSummary | undefined {
  const exercises: Exercise[] = routine.entries
    .filter((entry: RoutineEntry): boolean => entry.exercise !== undefined)
    .map((entry: RoutineEntry): Exercise => entry.exercise!);

  if (exercises.length === 0) {
    return undefined;
  }

  const totalCalories = calculateTotalCalories(routine);

  let longest = exercises[0];
  let mostCaloriesExercise = exercises[0];
  let mostCaloriesValue = calculateCalories(mostCaloriesExercise.duration, mostCaloriesExercise.caloriesPerMinute);

  for (const exercise of exercises) {
    if (exercise.duration > longest.duration) {
      longest = exercise;
    }
    const calories = calculateCalories(exercise.duration, exercise.caloriesPerMinute);
    if (calories > mostCaloriesValue) {
      mostCaloriesValue = calories;
      mostCaloriesExercise = exercise;
    }
  }

  return {
    longestExerciseName: longest.name,
    longestDurationMinutes: longest.duration,
    mostCaloriesExerciseName: mostCaloriesExercise.name,
    mostCalories: mostCaloriesValue,
    mostCaloriesPercent: Math.round((mostCaloriesValue / totalCalories) * 100),
  };
}



export function findDayWithMostCalories(routine: WeeklyRoutine): DaysOfWeek | undefined {
  const trainedEntries = routine.entries.filter(
    (entry: RoutineEntry): boolean => entry.exercise !== undefined
  );

  if (trainedEntries.length === 0) {
    return undefined;
  }

  let bestEntry = trainedEntries[0];
  let bestCalories = calculateCalories(bestEntry.exercise!.duration, bestEntry.exercise!.caloriesPerMinute);

  for (const entry of trainedEntries) {
    const calories = calculateCalories(entry.exercise!.duration, entry.exercise!.caloriesPerMinute);
    if (calories > bestCalories) {
      bestCalories = calories;
      bestEntry = entry;
    }
  }

  return bestEntry.day;
}