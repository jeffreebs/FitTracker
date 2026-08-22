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

