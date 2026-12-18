import { useCallback, useEffect, useMemo, useState } from "react";
import { BarChart3, BookOpen, Dumbbell, Flame, Moon, Sun } from "lucide-react";
import { ActiveWorkoutView } from "./components/ActiveWorkoutView";
import { CatalogView } from "./components/CatalogView";
import { ExerciseDetailModal } from "./components/ExerciseDetailModal";
import { ImagePromptModal } from "./components/ImagePromptModal";
import { ProgressView } from "./components/ProgressView";
import { RoutinesView } from "./components/RoutinesView";
import { EXERCISE_MAP, EXERCISES } from "./data/exercises";
import { DEFAULT_ROUTINES } from "./data/routines";
import {
  deleteCustomImage,
  loadAllCustomImages,
  saveCustomImage,
} from "./lib/imageStore";
import {
  computeUserLevel,
  computeWeeklyStreak,
  finalizeWorkoutState,
  loadWorkoutState,
  saveWorkoutState,
} from "./lib/storage";
import {
  ActiveWorkout,
  AppTab,
  CompletedWorkout,
  Exercise,
  Routine,
  UserWorkoutState,
} from "./types";

const NAV_ITEMS: Array<{ id: AppTab; label: string; icon: typeof Flame }> = [
  { id: "rutinas", label: "Rutinas", icon: Flame },
  { id: "entrenar", label: "Entrenar", icon: Dumbbell },
  { id: "catalogo", label: "Catálogo", icon: BookOpen },
  { id: "progreso", label: "Progreso", icon: BarChart3 },
];

export default function App() {
  const [tab, setTab] = useState<AppTab>("rutinas");
  const [state, setState] = useState<UserWorkoutState>(() => loadWorkoutState());
  const [customImages, setCustomImages] = useState<Record<string, string>>({});
  const [detailExerciseId, setDetailExerciseId] = useState<string | null>(null);
  const [promptExercise, setPromptExercise] = useState<Exercise | null>(null);
  const [lastCompletedSummary, setLastCompletedSummary] = useState<{
    workout: CompletedWorkout;
    newlyMastered: string[];
  } | null>(null);

  const [theme, setTheme] = useState<"dark" | "light">(() => {
    try {
      const saved = window.localStorage.getItem("kinetik_theme_v1");
      if (saved === "light" || saved === "dark") return saved;
    } catch {
      // ignore
    }
    return "dark";
  });

  useEffect(() => {
    const isDark = theme === "dark";
    document.documentElement.classList.toggle("dark", isDark);
    const meta = document.querySelector('meta[name="theme-color"]');
    if (meta) meta.setAttribute("content", isDark ? "#0B0D11" : "#F6F7F9");
    try {
      window.localStorage.setItem("kinetik_theme_v1", theme);
    } catch {
      // ignore
    }
  }, [theme]);

  useEffect(() => {
    saveWorkoutState(state);
  }, [state]);

  useEffect(() => {
    let active = true;
    loadAllCustomImages().then((imgs) => {
      if (active) setCustomImages(imgs);
    });
    return () => {
      active = false;
    };
  }, []);

  const allRoutines = useMemo(
    () => [...state.customRoutines, ...DEFAULT_ROUTINES],
    [state.customRoutines]
  );

  const userLevel = useMemo(
    () => computeUserLevel(state.exerciseStats),
    [state.exerciseStats]
  );

  const { sessionsThisWeek, streakDays } = useMemo(
    () => computeWeeklyStreak(state.workouts),
    [state.workouts]
  );

  const masteredCount = useMemo(
    () => Object.values(state.exerciseStats).filter((s) => s.mastered).length,
    [state.exerciseStats]
  );

  const startRoutine = useCallback(
    (routine: Routine) => {
      const now = Date.now();
      const workout: ActiveWorkout = {
        id: `active_${now}`,
        routineId: routine.id,
        routineName: routine.name,
        modality: routine.modality,
        level: routine.level,
        startedAt: now,
        currentExerciseIndex: 0,
        restEndsAt: null,
        restDurationSec: 90,
        notes: "",
        exercises: routine.exercises.map((item, exIdx) => {
          const stat = state.exerciseStats[item.exerciseId];
          const prefillVal = stat?.lastBestValue || item.targetValue;
          const prefillWeight = stat?.lastWeightKg ?? item.targetWeightKg ?? 0;
          return {
            exerciseId: item.exerciseId,
            restSeconds: item.restSeconds,
            sets: Array.from({ length: item.sets }, (_, sIdx) => ({
              id: `set_${now}_${exIdx}_${sIdx}`,
              value: prefillVal,
              weightKg: prefillWeight,
              completed: false,
            })),
          };
        }),
      };
      setLastCompletedSummary(null);
      setState((prev) => ({ ...prev, activeWorkout: workout }));
      setTab("entrenar");
    },
    [state.exerciseStats]
  );

  const startFreeWorkout = useCallback(() => {
    const now = Date.now();
    const workout: ActiveWorkout = {
      id: `active_${now}`,
      routineName: "Entrenamiento libre",
      modality: "hibrido",
      level: userLevel,
      startedAt: now,
      currentExerciseIndex: 0,
      restEndsAt: null,
      restDurationSec: 90,
      notes: "",
      exercises: [],
    };
    setLastCompletedSummary(null);
    setState((prev) => ({ ...prev, activeWorkout: workout }));
    setTab("entrenar");
  }, [userLevel]);

  const handleQuickTrainExercise = useCallback(
    (exercise: Exercise) => {
      const now = Date.now();
      const stat = state.exerciseStats[exercise.id];
      const val = stat?.lastBestValue || exercise.mastery.targetValue;
      const weight = stat?.lastWeightKg ?? exercise.mastery.targetWeightKg ?? 0;
      const newLog = {
        exerciseId: exercise.id,
        restSeconds: exercise.level === "pro" ? 150 : 90,
        sets: Array.from({ length: exercise.mastery.sets }, (_, idx) => ({
          id: `set_${now}_${idx}`,
          value: val,
          weightKg: weight,
          completed: false,
        })),
      };

      setLastCompletedSummary(null);
      setState((prev) => {
        if (prev.activeWorkout) {
          const nextExercises = [...prev.activeWorkout.exercises, newLog];
          return {
            ...prev,
            activeWorkout: {
              ...prev.activeWorkout,
              exercises: nextExercises,
              currentExerciseIndex: nextExercises.length - 1,
            },
          };
        }
        return {
          ...prev,
          activeWorkout: {
            id: `active_${now}`,
            routineName: `Sesión rápida · ${exercise.name}`,
            modality: exercise.discipline,
            level: exercise.level,
            startedAt: now,
            currentExerciseIndex: 0,
            restEndsAt: null,
            restDurationSec: newLog.restSeconds,
            notes: "",
            exercises: [newLog],
          },
        };
      });
      setTab("entrenar");
    },
    [state.exerciseStats]
  );

  const handleRepeatCompletedWorkout = useCallback((wk: CompletedWorkout) => {
    const now = Date.now();
    const workout: ActiveWorkout = {
      id: `active_${now}`,
      routineId: wk.routineId,
      routineName: wk.routineName,
      modality: wk.modality,
      level: wk.level,
      startedAt: now,
      currentExerciseIndex: 0,
      restEndsAt: null,
      restDurationSec: 90,
      notes: "",
      exercises: wk.exercises.map((exLog, exIdx) => ({
        exerciseId: exLog.exerciseId,
        restSeconds: exLog.restSeconds,
        sets: exLog.sets.map((s, sIdx) => ({
          id: `set_${now}_${exIdx}_${sIdx}`,
          value: s.value,
          weightKg: s.weightKg,
          completed: false,
        })),
      })),
    };
    setLastCompletedSummary(null);
    setState((prev) => ({ ...prev, activeWorkout: workout }));
    setTab("entrenar");
  }, []);

  const handleFinishWorkout = useCallback(() => {
    setState((prev) => {
      if (!prev.activeWorkout) return prev;
      const { nextState, completed, newlyMastered } = finalizeWorkoutState(
        prev,
        prev.activeWorkout
      );
      setLastCompletedSummary({ workout: completed, newlyMastered });
      return nextState;
    });
  }, []);

  const handleSaveCustomImage = useCallback(async (exerciseId: string, dataUrl: string) => {
    await saveCustomImage(exerciseId, dataUrl);
    setCustomImages((prev) => ({ ...prev, [exerciseId]: dataUrl }));
  }, []);

  const handleResetCustomImage = useCallback(async (exerciseId: string) => {
    await deleteCustomImage(exerciseId);
    setCustomImages((prev) => {
      const next = { ...prev };
      delete next[exerciseId];
      return next;
    });
  }, []);

  const detailExercise = detailExerciseId ? EXERCISE_MAP[detailExerciseId] ?? null : null;

  return (
    <div className="min-h-screen bg-[#F6F7F9] text-[#111317] transition-colors dark:bg-[#0B0D11] dark:text-zinc-100">
      {/* Sticky Top Bar (Desktop 3-zone contract; Mobile compact 52px header) */}
      <header className="sticky top-0 z-30 border-b border-zinc-200/90 bg-white/92 backdrop-blur-md dark:border-zinc-800/90 dark:bg-[#13161C]/92">
        <div className="mx-auto flex h-13 max-w-7xl items-center justify-between gap-4 px-4 sm:gap-8 sm:px-6 md:h-16">
          {/* Zone 1: Single-element brand wordmark */}
          <button
            type="button"
            onClick={() => setTab("rutinas")}
            className="font-display text-2xl font-bold tracking-tight text-zinc-950 whitespace-nowrap shrink-0 dark:text-white"
          >
            Kinetik
          </button>

          {/* Zone 2: 4 clean single-line text nav links (desktop) */}
          <nav
            aria-label="Navegación principal"
            className="hidden items-center gap-7 md:flex"
          >
            {NAV_ITEMS.map((item) => {
              const active = tab === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setTab(item.id)}
                  className={`relative py-1 text-sm font-medium transition-colors whitespace-nowrap shrink-0 ${
                    active
                      ? "font-semibold text-zinc-950 dark:text-white"
                      : "text-zinc-600 hover:text-zinc-950 dark:text-zinc-400 dark:hover:text-white"
                  }`}
                >
                  {item.label}
                  {active && (
                    <span className="absolute right-0 -bottom-[21px] left-0 h-0.5 bg-orange-600 dark:bg-orange-500" />
                  )}
                </button>
              );
            })}
          </nav>

          {/* Zone 3: Theme toggle + primary action */}
          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => setTheme((prev) => (prev === "dark" ? "light" : "dark"))}
              className="flex h-10 w-10 items-center justify-center rounded-xl border border-zinc-200 bg-white text-zinc-700 transition-colors hover:bg-zinc-100 hover:text-zinc-950 dark:border-zinc-800 dark:bg-[#1A1E26] dark:text-zinc-300 dark:hover:bg-zinc-800 dark:hover:text-white"
              title={theme === "dark" ? "Cambiar a modo claro" : "Cambiar a modo oscuro"}
              aria-label={theme === "dark" ? "Cambiar a modo claro" : "Cambiar a modo oscuro"}
            >
              {theme === "dark" ? <Sun className="h-4 w-4 text-orange-400" /> : <Moon className="h-4 w-4" />}
            </button>
            <button
              type="button"
              onClick={() => {
                if (state.activeWorkout) {
                  setTab("entrenar");
                } else {
                  const defaultStarter =
                    allRoutines.find((r) => r.level === userLevel) ?? allRoutines[0];
                  if (defaultStarter) {
                    startRoutine(defaultStarter);
                  } else {
                    startFreeWorkout();
                  }
                }
              }}
              className={`min-h-[40px] rounded-xl px-4 py-2 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 ${
                state.activeWorkout
                  ? "bg-orange-600 text-white hover:bg-orange-500"
                  : "bg-zinc-950 text-white hover:bg-zinc-800 dark:bg-white dark:text-zinc-950 dark:hover:bg-zinc-200"
              }`}
            >
              {state.activeWorkout ? "Sesión en curso" : "Iniciar sesión"}
            </button>
          </div>
        </div>
      </header>

      {/* Main Content Container */}
      <main className="mx-auto max-w-7xl px-4 pt-6 pb-24 sm:px-6 sm:pt-8 md:pb-14">
        {tab === "rutinas" && (
          <RoutinesView
            routines={allRoutines}
            activeWorkout={state.activeWorkout}
            userLevel={userLevel}
            sessionsThisWeek={sessionsThisWeek}
            streakDays={streakDays}
            masteredCount={masteredCount}
            totalExercises={EXERCISES.length}
            exerciseStats={state.exerciseStats}
            customImages={customImages}
            onStartRoutine={startRoutine}
            onResumeWorkout={() => setTab("entrenar")}
            onGoToCatalog={() => setTab("catalogo")}
            onOpenExerciseDetail={(ex) => setDetailExerciseId(ex.id)}
            onOpenPromptModal={(ex) => setPromptExercise(ex)}
            onCreateCustomRoutine={(routine) =>
              setState((prev) => ({
                ...prev,
                customRoutines: [routine, ...prev.customRoutines],
              }))
            }
            onDeleteCustomRoutine={(routineId) =>
              setState((prev) => ({
                ...prev,
                customRoutines: prev.customRoutines.filter((r) => r.id !== routineId),
              }))
            }
          />
        )}

        {tab === "entrenar" && (
          <ActiveWorkoutView
            activeWorkout={state.activeWorkout}
            routines={allRoutines}
            userLevel={userLevel}
            exerciseStats={state.exerciseStats}
            customImages={customImages}
            soundEnabled={state.soundEnabled}
            lastCompletedSummary={lastCompletedSummary}
            onDismissSummary={() => setLastCompletedSummary(null)}
            onUpdateActiveWorkout={(next) =>
              setState((prev) => ({ ...prev, activeWorkout: next }))
            }
            onFinishWorkout={handleFinishWorkout}
            onDiscardWorkout={() =>
              setState((prev) => ({ ...prev, activeWorkout: null }))
            }
            onStartRoutine={startRoutine}
            onStartFreeWorkout={startFreeWorkout}
            onToggleSound={() =>
              setState((prev) => ({ ...prev, soundEnabled: !prev.soundEnabled }))
            }
            onOpenPromptModal={(ex) => setPromptExercise(ex)}
            onGoToProgress={() => setTab("progreso")}
          />
        )}

        {tab === "catalogo" && (
          <CatalogView
            exerciseStats={state.exerciseStats}
            customImages={customImages}
            onOpenExerciseDetail={(ex) => setDetailExerciseId(ex.id)}
            onOpenPromptModal={(ex) => setPromptExercise(ex)}
          />
        )}

        {tab === "progreso" && (
          <ProgressView
            state={state}
            routines={allRoutines}
            onRepeatWorkout={handleRepeatCompletedWorkout}
            onImportState={(next) => setState(next)}
          />
        )}
      </main>

      {/* Fixed Mobile Bottom Tab Bar (<= 15% aggregate sticky cap with 52px top bar) */}
      <nav
        aria-label="Navegación móvil"
        className="pb-safe fixed right-0 bottom-0 left-0 z-40 border-t border-zinc-200 bg-white/95 backdrop-blur-md dark:border-zinc-800 dark:bg-[#13161C]/95 md:hidden"
      >
        <div className="grid h-16 grid-cols-4 items-center">
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const active = tab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setTab(item.id)}
                className={`flex h-full flex-col items-center justify-center gap-1 transition-colors ${
                  active
                    ? "text-orange-600 dark:text-orange-400"
                    : "text-zinc-500 hover:text-zinc-900 dark:text-zinc-400 dark:hover:text-white"
                }`}
              >
                <Icon className="h-5 w-5" strokeWidth={active ? 2.4 : 1.8} />
                <span className="text-[11px] font-semibold tracking-tight whitespace-nowrap">
                  {item.label}
                </span>
              </button>
            );
          })}
        </div>
      </nav>

      {/* Exercise Detail Modal */}
      <ExerciseDetailModal
        exercise={detailExercise}
        stat={detailExercise ? state.exerciseStats[detailExercise.id] : undefined}
        customImage={detailExercise ? customImages[detailExercise.id] : undefined}
        onClose={() => setDetailExerciseId(null)}
        onSelectExercise={(id) => setDetailExerciseId(id)}
        onOpenPrompt={(ex) => setPromptExercise(ex)}
        onQuickTrain={handleQuickTrainExercise}
        hasActiveWorkout={Boolean(state.activeWorkout)}
      />

      {/* Nano Banana Image Prompt & Upload Popup */}
      <ImagePromptModal
        exercise={promptExercise}
        customImage={promptExercise ? customImages[promptExercise.id] : undefined}
        onClose={() => setPromptExercise(null)}
        onSaveCustomImage={handleSaveCustomImage}
        onResetCustomImage={handleResetCustomImage}
      />
    </div>
  );
}
