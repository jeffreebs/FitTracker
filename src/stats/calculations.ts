import type { KcalPerMinute, WeeklyRoutine, RoutineEntry } from "../domain/types";


export function calculateCalories(  
    durationMinutes: number,
    caloriesPerMinute: KcalPerMinute
): number {
    return durationMinutes * caloriesPerMinute; 

}

export function calculatePace(
    durationMinutes: number ,
    distanceKm: number  | undefined
): number |  undefined {
    if (distanceKm === undefined) {
        return undefined;
    }

    const pace = durationMinutes / distanceKm;
    return Math.round (pace * 100 ) / 100;
}

export function calculateTotalCalories(routine: WeeklyRoutine): number {
  let total = 0;

  for (const entry of routine.entries) {
    if (entry.exercise !== undefined) {
      total += calculateCalories(entry.exercise.duration, entry.exercise.caloriesPerMinute);
    }
  }

  return total;
}

export function calculateAverageCaloriesPerTrainedDay(routine: WeeklyRoutine): number {
  const trainedDays = routine.entries.filter(
    (entry: RoutineEntry): boolean => entry.exercise !== undefined
  );

  if (trainedDays.length === 0) {
    return 0;
  }

  const totalCalories = calculateTotalCalories(routine);
  return totalCalories / trainedDays.length;
}

export function formatDuration(totalMinutes: number): string {
  const hours = Math.floor(totalMinutes / 60);
  const minutes = totalMinutes % 60;

  if (hours === 0) {
    return `${minutes}min`;
  }

  if (minutes === 0) {
    return `${hours}h`;
  }

  return `${hours}h ${minutes}min`;
}