import { EXERCISE_MAP } from "../data/exercises";
import {
  ActiveWorkout,
  CompletedWorkout,
  ExerciseStat,
  SkillLevel,
  UserWorkoutState,
} from "../types";

const STORAGE_KEY = "kinetik_phase1_state_v1";

export const INITIAL_STATE: UserWorkoutState = {
  activeWorkout: null,
  workouts: [],
  exerciseStats: {},
  customRoutines: [],
  soundEnabled: true,
};

export function loadWorkoutState(): UserWorkoutState {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return INITIAL_STATE;
    const parsed = JSON.parse(raw) as Partial<UserWorkoutState>;
    return {
      activeWorkout: parsed.activeWorkout ?? null,
      workouts: Array.isArray(parsed.workouts) ? parsed.workouts : [],
      exerciseStats: parsed.exerciseStats && typeof parsed.exerciseStats === "object"
        ? parsed.exerciseStats
        : {},
      customRoutines: Array.isArray(parsed.customRoutines) ? parsed.customRoutines : [],
      soundEnabled: typeof parsed.soundEnabled === "boolean" ? parsed.soundEnabled : true,
    };
  } catch {
    return INITIAL_STATE;
  }
}

export function saveWorkoutState(state: UserWorkoutState): void {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch {
    // Storage quota exceeded or restricted private mode
  }
}

export function finalizeWorkoutState(
  state: UserWorkoutState,
  active: ActiveWorkout
): { nextState: UserWorkoutState; completed: CompletedWorkout; newlyMastered: string[] } {
  const now = Date.now();
  const durationMinutes = Math.max(1, Math.round((now - active.startedAt) / 60000));
  const updatedStats: Record<string, ExerciseStat> = { ...state.exerciseStats };
  const newlyMastered: string[] = [];
  let totalCompletedSets = 0;

  for (const exLog of active.exercises) {
    const completedSets = exLog.sets.filter((s) => s.completed);
    totalCompletedSets += completedSets.length;
    if (completedSets.length === 0) continue;

    const exercise = EXERCISE_MAP[exLog.exerciseId];
    const bestValue = Math.max(...completedSets.map((s) => s.value), 0);
    const bestWeightKg = Math.max(...completedSets.map((s) => s.weightKg), 0);
    const prev = updatedStats[exLog.exerciseId];

    // Check mastery criteria: required number of sets hitting target value (and weight if weighted)
    let meetsMasteryNow = false;
    if (exercise) {
      const qualifyingSets = completedSets.filter((s) => {
        const valueOk = s.value >= exercise.mastery.targetValue;
        const weightOk =
          exercise.mastery.targetWeightKg != null
            ? s.weightKg >= exercise.mastery.targetWeightKg
            : true;
        return valueOk && weightOk;
      });
      meetsMasteryNow = qualifyingSets.length >= exercise.mastery.sets;
    }

    const wasMastered = prev?.mastered ?? false;
    const isNowMastered = wasMastered || meetsMasteryNow;
    if (isNowMastered && !wasMastered) {
      newlyMastered.push(exLog.exerciseId);
    }

    const prevHistory = prev?.history ?? [];
    updatedStats[exLog.exerciseId] = {
      exerciseId: exLog.exerciseId,
      lastDate: now,
      lastBestValue: bestValue,
      lastWeightKg: bestWeightKg,
      lastCompletedSets: completedSets.length,
      bestValue: Math.max(prev?.bestValue ?? 0, bestValue),
      bestWeightKg: Math.max(prev?.bestWeightKg ?? 0, bestWeightKg),
      mastered: isNowMastered,
      masteredAt: isNowMastered ? prev?.masteredAt ?? now : undefined,
      history: [
        ...prevHistory.slice(-29),
        {
          date: now,
          bestValue,
          bestWeightKg,
          completedSets: completedSets.length,
        },
      ],
    };
  }

  // Compute newly unlocked next-step exercises
  const unlockedExerciseIds = Array.from(
    new Set(
      newlyMastered.flatMap((id) => EXERCISE_MAP[id]?.unlocks ?? [])
    )
  );

  const completed: CompletedWorkout = {
    id: `wk_${now}`,
    routineId: active.routineId,
    routineName: active.routineName,
    modality: active.modality,
    level: active.level,
    startedAt: active.startedAt,
    completedAt: now,
    durationMinutes,
    totalCompletedSets,
    exercises: active.exercises,
    unlockedExerciseIds,
    notes: active.notes,
  };

  const nextState: UserWorkoutState = {
    ...state,
    activeWorkout: null,
    workouts: [completed, ...state.workouts].slice(0, 120),
    exerciseStats: updatedStats,
  };

  return { nextState, completed, newlyMastered };
}

export function computeUserLevel(stats: Record<string, ExerciseStat>): SkillLevel {
  const masteredIds = Object.values(stats)
    .filter((s) => s.mastered)
    .map((s) => s.exerciseId);

  const proCount = masteredIds.filter((id) => EXERCISE_MAP[id]?.level === "pro").length;
  const advCount = masteredIds.filter((id) => EXERCISE_MAP[id]?.level === "avanzado").length;
  const intCount = masteredIds.filter((id) => EXERCISE_MAP[id]?.level === "intermedio").length;
  const begCount = masteredIds.filter((id) => EXERCISE_MAP[id]?.level === "principiante").length;

  if (proCount >= 1 || advCount >= 3) return "pro";
  if (advCount >= 1 || intCount >= 3) return "avanzado";
  if (intCount >= 1 || begCount >= 3) return "intermedio";
  return "principiante";
}

export function computeWeeklyStreak(workouts: CompletedWorkout[]): {
  sessionsThisWeek: number;
  streakDays: number;
} {
  const now = new Date();
  const startOfWeek = new Date(now);
  const day = startOfWeek.getDay();
  const diff = day === 0 ? 6 : day - 1; // Monday start
  startOfWeek.setDate(startOfWeek.getDate() - diff);
  startOfWeek.setHours(0, 0, 0, 0);

  const sessionsThisWeek = workouts.filter((w) => w.completedAt >= startOfWeek.getTime()).length;

  const daySet = new Set(
    workouts.map((w) => {
      const d = new Date(w.completedAt);
      return `${d.getFullYear()}-${d.getMonth()}-${d.getDate()}`;
    })
  );

  let streakDays = 0;
  const cursor = new Date(now);
  cursor.setHours(0, 0, 0, 0);
  // Allow streak to stay active if trained today or yesterday
  const todayKey = `${cursor.getFullYear()}-${cursor.getMonth()}-${cursor.getDate()}`;
  if (!daySet.has(todayKey)) {
    cursor.setDate(cursor.getDate() - 1);
  }
  while (true) {
    const key = `${cursor.getFullYear()}-${cursor.getMonth()}-${cursor.getDate()}`;
    if (daySet.has(key)) {
      streakDays += 1;
      cursor.setDate(cursor.getDate() - 1);
    } else {
      break;
    }
  }

  return { sessionsThisWeek, streakDays };
}

export function playTimerBeep(): void {
  try {
    const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    if (!AudioCtx) return;
    const ctx = new AudioCtx();
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = "sine";
    osc.frequency.setValueAtTime(880, ctx.currentTime);
    osc.frequency.setValueAtTime(1174.66, ctx.currentTime + 0.14);
    gain.gain.setValueAtTime(0.14, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.38);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start();
    osc.stop(ctx.currentTime + 0.4);
  } catch {
    // Ignore autoplay restriction
  }
}
