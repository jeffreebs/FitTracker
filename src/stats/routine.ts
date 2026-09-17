import type {
  DaySession,
  SessionExercise,
  CalculateWeeklyLoadFn,
  GetRestRecommendationFn,
  FindHighestCalorieDayFn,
  GetPendingExercisesFn,
  SetExerciseStatusFn,
  AddCommentToSessionFn,
  AddExerciseToRoutineFn,
} from "../domain/types";


export const calculateWeeklyLoad: CalculateWeeklyLoadFn = (routine) => {
  let totalMinutes = 0;
  let totalCalories = 0;
  let cardioMinutes = 0;
  let strengthMinutes = 0;
  let flexibilityMinutes = 0;

  for (const session of routine.sessions) {
    for (const exercise of session.exercises) {
      totalMinutes += exercise.duration;
      totalCalories += exercise.caloriesBurned; // ahora es común a las 3 categorías

      if (exercise.category === "cardio") {
        cardioMinutes += exercise.duration;
      }
      if (exercise.category === "strength") {
        strengthMinutes += exercise.duration;
      }
      if (exercise.category === "flexibility") {
        flexibilityMinutes += exercise.duration;
      }
    }
  }

  return {
    totalMinutes,
    totalCalories,
    cardioMinutes,
    strengthMinutes,
    flexibilityMinutes,
    trainedDays: routine.sessions.length,
  };
};

export const getRestRecommendation: GetRestRecommendationFn = (load) => {
  if (load.trainedDays > 5 || load.totalMinutes > 300) {
    return "Estás entrenando bastante esta semana. Considerá agregar un día de descanso.";
  }
  if (load.trainedDays < 3 || load.totalMinutes < 150) {
    return "Considerá agregar un día más de entrenamiento esta semana.";
  }
  return "Tu carga de entrenamiento semanal está en un buen rango.";
};


export const findHighestCalorieDay: FindHighestCalorieDayFn = (routine) => {
  if (routine.sessions.length === 0) return undefined;

  let best: DaySession | undefined = undefined;
  let bestCalories = -1;

  for (const session of routine.sessions) {
    const sessionCalories = session.exercises.reduce(
      (sum, ex) => sum + ex.caloriesBurned,
      0
    );
    if (sessionCalories > bestCalories) {
      bestCalories = sessionCalories;
      best = session;
    }
  }

  return best;
};

export const getPendingExercises: GetPendingExercisesFn = (routine) => {
  const pending: SessionExercise[] = [];
  for (const session of routine.sessions) {
    for (const exercise of session.exercises) {
      if (exercise.status === "pending") pending.push(exercise);
    }
  }
  return pending;
};


export const setExerciseStatus: SetExerciseStatusFn = (
  routine,
  day,
  exerciseIndex,
  status
) => {
  const newSessions = routine.sessions.map((session) => {
    if (session.day !== day) return session;

    const newExercises = session.exercises.map((exercise, index) => {
      if (index !== exerciseIndex) return exercise;
      return { ...exercise, status };
    });

    return { ...session, exercises: newExercises };
  });

  return { ...routine, sessions: newSessions };
};


export const addCommentToSession: AddCommentToSessionFn = (
  routine,
  day,
  comment
) => {
  const newSessions = routine.sessions.map((session) =>
    session.day === day ? { ...session, comment } : session
  );
  return { ...routine, sessions: newSessions };
};

// addExerciseToRoutine — INMUTABLE. Si el día ya tiene sesión, le
// agrega el ejercicio; si no, crea la sesión de ese día.
export const addExerciseToRoutine: AddExerciseToRoutineFn = (
  routine,
  day,
  exercise
) => {
  const existingSession = routine.sessions.find((s) => s.day === day);

  if (existingSession) {
    const newSessions = routine.sessions.map((session) =>
      session.day === day
        ? { ...session, exercises: [...session.exercises, exercise] }
        : session
    );
    return { ...routine, sessions: newSessions };
  }

  const newSession: DaySession = { day, exercises: [exercise] };
  return { ...routine, sessions: [...routine.sessions, newSession] };
};