export type Discipline = "calistenia" | "gimnasio";
export type RoutineModality = Discipline | "hibrido";
export type SkillLevel = "principiante" | "intermedio" | "avanzado" | "pro";
export type MeasurementType = "reps" | "weight_reps" | "time_sec";
export type MovementTrack =
  | "empuje_horizontal"
  | "empuje_vertical"
  | "tiron"
  | "pierna"
  | "core";

export interface MasteryCriteria {
  sets: number;
  targetValue: number; // reps or seconds
  targetWeightKg?: number; // optional load threshold for weighted exercises
  label: string;
}

export interface Exercise {
  id: string;
  name: string;
  englishName: string;
  discipline: Discipline;
  level: SkillLevel;
  track: MovementTrack;
  primaryMuscles: string[];
  secondaryMuscles: string[];
  equipment: string;
  measurement: MeasurementType;
  mastery: MasteryCriteria;
  prerequisites: string[];
  unlocks: string[];
  cues: string[];
  commonMistake: string;
  svgPosture:
    | "pushup"
    | "incline-pushup"
    | "dips"
    | "pike"
    | "handstand"
    | "row"
    | "pullup"
    | "muscleup"
    | "squat"
    | "pistol"
    | "core-hold"
    | "front-lever"
    | "bench"
    | "ohp"
    | "deadlift"
    | "pulldown"
    | "lunge";
  defaultImage?: string;
  nanoBananaPrompt: string;
}

export interface RoutineExerciseTarget {
  exerciseId: string;
  sets: number;
  targetValue: number; // reps or seconds
  targetWeightKg?: number;
  restSeconds: number;
}

export interface Routine {
  id: string;
  name: string;
  subtitle: string;
  modality: RoutineModality;
  level: SkillLevel;
  estimatedMinutes: number;
  focus: string;
  exercises: RoutineExerciseTarget[];
  isCustom?: boolean;
}

export interface ActiveSetLog {
  id: string;
  value: number; // reps or seconds
  weightKg: number;
  completed: boolean;
  completedAt?: number;
}

export interface ActiveExerciseLog {
  exerciseId: string;
  restSeconds: number;
  sets: ActiveSetLog[];
}

export interface ActiveWorkout {
  id: string;
  routineId?: string;
  routineName: string;
  modality: RoutineModality;
  level: SkillLevel;
  startedAt: number;
  currentExerciseIndex: number;
  exercises: ActiveExerciseLog[];
  restEndsAt: number | null;
  restDurationSec: number;
  notes: string;
}

export interface CompletedWorkout {
  id: string;
  routineId?: string;
  routineName: string;
  modality: RoutineModality;
  level: SkillLevel;
  startedAt: number;
  completedAt: number;
  durationMinutes: number;
  totalCompletedSets: number;
  exercises: ActiveExerciseLog[];
  unlockedExerciseIds: string[];
  notes: string;
}

export interface ExerciseStat {
  exerciseId: string;
  lastDate: number;
  lastBestValue: number;
  lastWeightKg: number;
  lastCompletedSets: number;
  bestValue: number;
  bestWeightKg: number;
  mastered: boolean;
  masteredAt?: number;
  history: Array<{
    date: number;
    bestValue: number;
    bestWeightKg: number;
    completedSets: number;
  }>;
}

export interface UserWorkoutState {
  activeWorkout: ActiveWorkout | null;
  workouts: CompletedWorkout[];
  exerciseStats: Record<string, ExerciseStat>;
  customRoutines: Routine[];
  soundEnabled: boolean;
}

export type AppTab = "rutinas" | "entrenar" | "catalogo" | "progreso";

export const LEVEL_META: Record<
  SkillLevel,
  { label: string; order: number; short: string; tag: string; description: string }
> = {
  principiante: {
    label: "Principiante",
    order: 0,
    short: "Nivel 1 · Base",
    tag: "Base",
    description: "Palancas favorables, control articular y técnica limpia desde cero.",
  },
  intermedio: {
    label: "Intermedio",
    order: 1,
    short: "Nivel 2 · Control",
    tag: "Control",
    description: "Dominio completo del peso corporal, rangos profundos y estabilidad.",
  },
  avanzado: {
    label: "Avanzado",
    order: 2,
    short: "Nivel 3 · Fuerza bruta",
    tag: "Fuerza bruta",
    description: "Palancas exigentes, unilateralidad, potencia explosiva e isométricos.",
  },
  pro: {
    label: "Pro",
    order: 3,
    short: "Nivel 4 · Élite / Trucos",
    tag: "Élite / Trucos",
    description: "Habilidades estáticas, dinámicos de élite y fuerza máxima relativa.",
  },
};

export const TRACK_META: Record<MovementTrack, { label: string; description: string }> = {
  empuje_horizontal: {
    label: "Empuje horizontal",
    description: "Pecho, tríceps y deltoides anterior: de flexiones en pared hasta Full Planche.",
  },
  empuje_vertical: {
    label: "Empuje vertical",
    description: "Hombros, trapecio y core invertido: de pike push-ups hasta 90-degree push-ups.",
  },
  tiron: {
    label: "Tirón / Tracción",
    description: "Espalda, bíceps y agarre: de remo australiano hasta Muscle-Up y Front Lever.",
  },
  pierna: {
    label: "Piernas",
    description: "Cuádriceps, glúteos e isquios: de sentadilla asistida hasta Pistol, Nórdico y Dragon Squat.",
  },
  core: {
    label: "Core / Abdomen",
    description: "Estabilidad, compresión y palancas: de plancha base hasta V-Sit, Human Flag y Dragon Flag.",
  },
};
