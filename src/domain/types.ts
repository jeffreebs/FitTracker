export type ExerciseId = string;
export type UserId = string;
export type RoutineId = string;

export type KcalPerMinute = number;

export  type ExperienceLevel = "beginner" | "intermediate" | "advanced";

export type DaysOfWeek =
| "monday"
| "thursday"
|"wednesday"
|"tuesday"
|"friday"
|"saturday"
|"sunday" ;


export interface Exercise {
  name: string;
  duration: number;
  caloriesPerMinute: KcalPerMinute;
  distanceKm?: number;
}

export interface  RoutineEntry{
  day : DaysOfWeek;

  exercise? : Exercise;
}

export interface  WeeklyRoutine {
  name: string;
  entries : RoutineEntry [];
}

export interface  User {
  name: string;
  age: number ;
  level:ExperienceLevel;
  routine?: WeeklyRoutine;
}

export type ExerciseCategory = "cardio" | "strength" | "flexibility";

export interface CardioExercise {
  category: "cardio";
  id: ExerciseId;
  name: string;
  duration: number;
  caloriesPerMinute: KcalPerMinute;
  distanceKm: number;
  pace: number;
  heartRateZone: "low" | "moderate" | "high";
}

export interface StrengthExercise {
  category: "strength";
  id: ExerciseId;
  name: string;
  duration: number;
  caloriesPerMinute: KcalPerMinute;
  sets: number;
  repsPerSet: number;
  weightKg: number;
}

export interface FlexibilityExercise {
  category: "flexibility";
  id: ExerciseId;
  name: string;
  duration: number;
  caloriesPerMinute: KcalPerMinute;
  poses: number;
}



export type CategorizedExercise = CardioExercise | StrengthExercise | FlexibilityExercise;

export interface Membership {
  plan: "basic" | "premium" | "elite";
  startDate: string;
  isActive: boolean;
}

export interface UserProfile {
  name: string;
  age: number;
  level: ExperienceLevel;
  id: UserId;
}

export type FullUser = UserProfile & Membership;

