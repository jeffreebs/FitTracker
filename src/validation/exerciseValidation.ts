import type {
  CardioExercise,
  StrengthExercise,
  FlexibilityExercise,
  ExerciseCategory,
  RawApiExercise,
  IsCardioExerciseFn,
  IsStrengthExerciseFn,
  IsFlexibilityExerciseFn,
  IsRawApiExerciseFn,
  ConvertApiExerciseFn,
  ValidateApiExerciseFn,
} from "../domain/types";

import { generateId } from "../store/generateId";

export const isCardioExercise: IsCardioExerciseFn = (
  exercise
): exercise is CardioExercise => exercise.category === "cardio";

export const isStrengthExercise: IsStrengthExerciseFn = (
  exercise
): exercise is StrengthExercise => exercise.category === "strength";

export const isFlexibilityExercise: IsFlexibilityExerciseFn = (
  exercise
): exercise is FlexibilityExercise => exercise.category === "flexibility";

export const isRawApiExercise: IsRawApiExerciseFn = (
  value
): value is RawApiExercise => {
  if (typeof value !== "object" || value === null) return false;

  const hasName = "name" in value && typeof value.name === "string" && value.name.trim() !== "";
  const hasType = "type" in value && typeof value.type === "string" && value.type.trim() !== "";
  const hasMuscle = "muscle" in value && typeof value.muscle === "string" && value.muscle.trim() !== "";

  return hasName && hasType && hasMuscle;
};

function mapApiTypeToCategory(apiType: string): ExerciseCategory {
  const normalized = apiType.toLowerCase();
  if (normalized.includes("cardio")) return "cardio";
  if (normalized.includes("stretch")) return "flexibility";
  return "strength";
}

export const convertApiExercise: ConvertApiExerciseFn = (raw) => {
  const category = mapApiTypeToCategory(raw.type);

  if (category === "cardio") {
    return {
      category: "cardio",
      id: generateId(),
      source: "api",
      name: raw.name,
      duration: 0,
      caloriesPerMinute: 0,
      distanceKm: 0,
      pace: 0,
      heartRateZone: "moderate",
    };
  }

  if (category === "flexibility") {
    return {
      category: "flexibility",
      id: generateId(),
      source: "api",
      name: raw.name,
      duration: 0,
      caloriesPerMinute: 0,
      poses: 0,
    };
  }

  return {
    category: "strength",
    id: generateId(),
    source: "api",
    name: raw.name,
    duration: 0,
    caloriesPerMinute: 0,
    sets: 0,
    repsPerSet: 0,
    weightKg: 0,
  };
};

export const validateApiExercise: ValidateApiExerciseFn = (value) => {
  if (!isRawApiExercise(value)) {
    let invalidName = "Ejercicio sin nombre";
    if (typeof value === "object" && value !== null && "name" in value && typeof value.name === "string") {
      invalidName = value.name;
    }

    return {
      valid: false,
      invalidName,
      invalidReason: "Faltan campos requeridos (nombre, tipo o músculo)",
    };
  }

  return {
    valid: true,
    exercise: convertApiExercise(value),
  };
};