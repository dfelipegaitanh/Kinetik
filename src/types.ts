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
    label: "Beginner",
    order: 0,
    short: "Level 1 · Base",
    tag: "Base",
    description: "Favorable leverage, joint control, and clean technique from scratch.",
  },
  intermedio: {
    label: "Intermediate",
    order: 1,
    short: "Level 2 · Control",
    tag: "Control",
    description: "Full bodyweight mastery, deep ranges of motion, and stability.",
  },
  avanzado: {
    label: "Advanced",
    order: 2,
    short: "Level 3 · Raw Strength",
    tag: "Raw Strength",
    description: "Demanding leverages, unilateral work, explosive power, and isometrics.",
  },
  pro: {
    label: "Pro",
    order: 3,
    short: "Level 4 · Elite / Skills",
    tag: "Elite / Skills",
    description: "Static holds, elite dynamic skills, and peak relative strength.",
  },
};

export const TRACK_META: Record<MovementTrack, { label: string; description: string }> = {
  empuje_horizontal: {
    label: "Horizontal Push",
    description: "Chest, triceps, and anterior deltoid: from wall push-ups to Full Planche.",
  },
  empuje_vertical: {
    label: "Vertical Push",
    description: "Shoulders, traps, and inverted core: from pike push-ups to 90-degree push-ups.",
  },
  tiron: {
    label: "Pull / Traction",
    description: "Back, biceps, and grip: from Australian rows to Muscle-Up and Front Lever.",
  },
  pierna: {
    label: "Legs",
    description: "Quads, glutes, and hamstrings: from assisted squats to Pistol, Nordic, and Dragon Squat.",
  },
  core: {
    label: "Core / Abs",
    description: "Stability, compression, and levers: from basic plank to V-Sit, Human Flag, and Dragon Flag.",
  },
};
