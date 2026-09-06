import type {
  CategorizedExercise,
  CategoryReport,
  UnifiedReport,
  GenerateUnifiedReportFn,
} from "../domain/types";
import { isCardioExercise, isStrengthExercise, isFlexibilityExercise } from "../validation/exerciseValidation";


export const generateUnifiedReport: GenerateUnifiedReportFn = (exercises) => {
  const cardio = exercises.filter(isCardioExercise);
  const strength = exercises.filter(isStrengthExercise);
  const flexibility = exercises.filter(isFlexibilityExercise);

  const categories: CategoryReport[] = [
    { category: "cardio", count: cardio.length, exercises: cardio },
    { category: "strength", count: strength.length, exercises: strength },
    { category: "flexibility", count: flexibility.length, exercises: flexibility },
  ];

  const totalMinutes = exercises.reduce((sum, ex) => sum + ex.duration, 0);

  return {
    categories,
    totalExercises: exercises.length,
    totalMinutes,
  };
};