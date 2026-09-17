export type ExerciseId = number;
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
export type ExerciseSource = "local" | "api";
export interface CardioExercise {
  category: "cardio";
  id: ExerciseId;
  source: ExerciseSource;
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
  source: ExerciseSource;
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
  source: ExerciseSource;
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


// ============================================================
// Sprint 2 — Contratos de comportamiento con interfaces
// ============================================================

export interface Person {
  name: string;
  age: number;
  email: string;
}

export interface BaseSessionExercise {
  name: string;
  duration: number; // minutos
  status: WorkoutStatus;
  caloriesBurned: number;
}

export interface CardioSessionExercise extends BaseSessionExercise {
  category: "cardio";
}

export interface StrengthSessionExercise extends BaseSessionExercise {
  category: "strength";
  weightLifted: number; // kg
}

export interface FlexibilitySessionExercise extends BaseSessionExercise {
  category: "flexibility";
  comments?: string; // opcional: no siempre hay comentario del usuario
}

export type SessionExercise =
  | CardioSessionExercise
  | StrengthSessionExercise
  | FlexibilitySessionExercise;

export interface DaySession {
  day: DaysOfWeek;
  exercises: SessionExercise[];
  comment?: string;
}

export interface Routine {
  name: string;
  startDate: string;
  sessions: DaySession[];
}

export interface FitTrackerUser extends Person {
  id: number; 
  level: ExperienceLevel;
  routine?: Routine;
}

export interface Instructor extends Person {
  assignedUsers: FitTrackerUser[];
}

export interface WeeklyLoad {
  totalMinutes: number;
  totalCalories: number;
  cardioMinutes: number;
  strengthMinutes: number;
  flexibilityMinutes: number;
  trainedDays: number;
}

export type CalculateWeeklyLoadFn = (routine: Routine) => WeeklyLoad;
export type GetRestRecommendationFn = (load: WeeklyLoad) => string;
export type FindHighestCalorieDayFn = (routine: Routine) => DaySession | undefined;
export type GetPendingExercisesFn = (routine: Routine) => SessionExercise[];
export type SetExerciseStatusFn = (
  routine: Routine,
  day: DaysOfWeek,
  exerciseIndex: number,
  status: WorkoutStatus
) => Routine;
export type AddCommentToSessionFn = (
  routine: Routine,
  day: DaysOfWeek,
  comment: string
) => Routine;
export type AddExerciseToRoutineFn = (
  routine: Routine,
  day: DaysOfWeek,
  exercise: SessionExercise
) => Routine;


export type WorkoutStatus = "pending" | "completed" | "skipped";


export type SearchStatus = "idle" | "loading" | "success" | "error";


export interface RawApiExercise {
  name: string;
  type: string;
  muscle: string;
  equipment?: string;
  difficulty?: string;
  instructions?: string;
}

export interface ApiValidationResult {
  valid: boolean;
  exercise?: CategorizedExercise;
  invalidName?: string;
  invalidReason?: string;
}

// ---- Reporte unificado ----
export interface CategoryReport {
  category: ExerciseCategory;
  count: number;
  exercises: CategorizedExercise[];
}

export interface UnifiedReport {
  categories: CategoryReport[];
  totalExercises: number;
  totalMinutes: number;
}


export type IsCardioExerciseFn = (exercise: CategorizedExercise) => exercise is CardioExercise;
export type IsStrengthExerciseFn = (exercise: CategorizedExercise) => exercise is StrengthExercise;
export type IsFlexibilityExerciseFn = (exercise: CategorizedExercise) => exercise is FlexibilityExercise;

export type IsRawApiExerciseFn = (value: unknown) => value is RawApiExercise;


export type ConvertApiExerciseFn = (raw: RawApiExercise) => CategorizedExercise;


export type ValidateApiExerciseFn = (value: unknown) => ApiValidationResult;


export type FetchExercisesByMuscleFn = (muscle: string) => Promise<unknown[]>;


export type GenerateUnifiedReportFn = (exercises: CategorizedExercise[]) => UnifiedReport;

// ============================================================
// Sprint 4 — Almacén genérico
// ============================================================

// ---- Contrato mínimo para poder guardarse en el almacén ----
// Cualquier cosa que se quiera guardar necesita, como mínimo, un id
// numérico. Es la restricción que impone el sprint.
export interface Entity {
  id: number;
}

// ---- El almacén en sí ----
// "T extends Entity" es la clave de todo: T puede ser cualquier tipo
// (User, CategorizedExercise, Routine...), siempre que tenga "id:
// number". Así el almacén funciona igual para cualquier entidad, sin
// escribir una versión distinta por cada una.
export interface Store<T extends Entity> {
  add: (entity: T) => T;
  getAll: () => T[];
  findById: (id: number) => T | undefined;
  removeById: (id: number) => boolean;
  updatePartial: (id: number, changes: Partial<T>) => T | undefined;
  findWhere: (predicate: (entity: T) => boolean) => T[];
}