export type Discipline = "calistenia" | "gimnasio";
export type RoutineModality = Discipline | "hibrido";
export type SkillLevel = "principiante" | "intermedio" | "avanzado" | "pro";
export type MeasurementType = "reps" | "weight_reps" | "time_sec";
export type MovementTrack = "empuje" | "tiron" | "pierna" | "core";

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
  lastBestValue: number; // best reps or seconds in last session
  lastWeightKg: number;
  lastCompletedSets: number;
  bestValue: number; // PR reps or seconds
  bestWeightKg: number; // PR load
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
  { label: string; order: number; short: string; description: string }
> = {
  principiante: {
    label: "Principiante",
    order: 0,
    short: "Nivel 1",
    description: "Base técnica, control articular y fuerza inicial.",
  },
  intermedio: {
    label: "Intermedio",
    order: 1,
    short: "Nivel 2",
    description: "Dominio del peso corporal y cargas compuestas.",
  },
  avanzado: {
    label: "Avanzado",
    order: 2,
    short: "Nivel 3",
    description: "Fuerza unilateral, isométricos exigentes y sobrecarga.",
  },
  pro: {
    label: "Pro",
    order: 3,
    short: "Nivel 4",
    description: "Habilidades de élite y levantamientos lastrados avanzados.",
  },
};

export const TRACK_META: Record<MovementTrack, { label: string; description: string }> = {
  empuje: {
    label: "Empuje",
    description: "Pecho, hombros y tríceps en planos horizontales y verticales.",
  },
  tiron: {
    label: "Tirón",
    description: "Dorsales, espalda alta, bíceps y fuerza de agarre.",
  },
  pierna: {
    label: "Pierna y Cadera",
    description: "Cuádriceps, glúteos, isquiosurales y potencia unilateral.",
  },
  core: {
    label: "Core e Isométricos",
    description: "Tensión corporal total, palancas y estabilidad abdominal.",
  },
};
