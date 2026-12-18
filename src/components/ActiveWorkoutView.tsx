import { useEffect, useMemo, useRef, useState } from "react";
import {
  ArrowLeft,
  ArrowRight,
  Check,
  ChevronDown,
  ChevronUp,
  Clock,
  Minus,
  Play,
  Plus,
  Trash2,
  Trophy,
  Volume2,
  VolumeX,
  X,
} from "lucide-react";
import { EXERCISE_MAP, EXERCISES } from "../data/exercises";
import { playTimerBeep } from "../lib/storage";
import {
  ActiveWorkout,
  CompletedWorkout,
  Exercise,
  ExerciseStat,
  LEVEL_META,
  Routine,
  SkillLevel,
} from "../types";
import { ExerciseArtwork } from "./ExerciseArtwork";

interface ActiveWorkoutViewProps {
  activeWorkout: ActiveWorkout | null;
  routines: Routine[];
  userLevel: SkillLevel;
  exerciseStats: Record<string, ExerciseStat>;
  customImages: Record<string, string>;
  soundEnabled: boolean;
  lastCompletedSummary: {
    workout: CompletedWorkout;
    newlyMastered: string[];
  } | null;
  onDismissSummary: () => void;
  onUpdateActiveWorkout: (next: ActiveWorkout) => void;
  onFinishWorkout: () => void;
  onDiscardWorkout: () => void;
  onStartRoutine: (routine: Routine) => void;
  onStartFreeWorkout: () => void;
  onToggleSound: () => void;
  onOpenPromptModal: (exercise: Exercise) => void;
  onGoToProgress: () => void;
}

function formatSeconds(sec: number): string {
  const safe = Math.max(0, Math.floor(sec));
  const m = Math.floor(safe / 60);
  const s = safe % 60;
  return `${String(m).padStart(2, "0")}:${String(s).padStart(2, "0")}`;
}

export function ActiveWorkoutView({
  activeWorkout,
  routines,
  userLevel,
  exerciseStats,
  customImages,
  soundEnabled,
  lastCompletedSummary,
  onDismissSummary,
  onUpdateActiveWorkout,
  onFinishWorkout,
  onDiscardWorkout,
  onStartRoutine,
  onStartFreeWorkout,
  onToggleSound,
  onOpenPromptModal,
  onGoToProgress,
}: ActiveWorkoutViewProps) {
  const [nowMs, setNowMs] = useState(() => Date.now());
  const [showCues, setShowCues] = useState(false);
  const [showAddPicker, setShowAddPicker] = useState(false);
  const [confirmDiscard, setConfirmDiscard] = useState(false);
  const [pickerSearch, setPickerSearch] = useState("");
  const beepFiredRef = useRef<number | null>(null);

  // Tick every 500ms based on real wall-clock timestamp so screen-lock on mobile never freezes timer
  useEffect(() => {
    if (!activeWorkout) return;
    const id = window.setInterval(() => {
      setNowMs(Date.now());
    }, 500);
    return () => window.clearInterval(id);
  }, [Boolean(activeWorkout)]);

  const restRemainingSec = useMemo(() => {
    if (!activeWorkout?.restEndsAt) return 0;
    return Math.max(0, Math.ceil((activeWorkout.restEndsAt - nowMs) / 1000));
  }, [activeWorkout?.restEndsAt, nowMs]);

  useEffect(() => {
    if (!activeWorkout?.restEndsAt) return;
    if (restRemainingSec === 0 && beepFiredRef.current !== activeWorkout.restEndsAt) {
      beepFiredRef.current = activeWorkout.restEndsAt;
      if (soundEnabled) {
        playTimerBeep();
      }
      onUpdateActiveWorkout({ ...activeWorkout, restEndsAt: null });
    }
  }, [restRemainingSec, activeWorkout, soundEnabled, onUpdateActiveWorkout]);

  // Summary celebration modal after completing a workout
  if (lastCompletedSummary) {
    const { workout, newlyMastered } = lastCompletedSummary;
    return (
      <div className="mx-auto max-w-2xl space-y-6 py-4">
        <div className="overflow-hidden rounded-2xl border border-zinc-200 bg-white p-6 sm:p-8 dark:border-zinc-800 dark:bg-[#13161C]">
          <div className="flex items-center gap-3">
            <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-orange-50 text-orange-600 dark:bg-orange-500/15 dark:text-orange-400">
              <Trophy className="h-6 w-6" />
            </div>
            <div>
              <p className="text-xs font-medium text-zinc-500 dark:text-zinc-400">Sesión guardada localmente</p>
              <h1 className="font-display text-3xl font-bold text-zinc-950 dark:text-white">
                Entrenamiento completado
              </h1>
            </div>
          </div>

          <p className="mt-3 text-sm text-zinc-600 dark:text-zinc-400">
            {workout.routineName} · {LEVEL_META[workout.level].label}
          </p>

          <div className="mt-6 grid grid-cols-3 divide-x divide-zinc-200 rounded-xl border border-zinc-200 bg-[#F6F7F9] dark:divide-zinc-800 dark:border-zinc-800 dark:bg-[#1A1E26]">
            <div className="p-4">
              <p className="text-xs text-zinc-500 dark:text-zinc-400">Duración</p>
              <p className="font-mono-num mt-1 text-xl font-semibold text-zinc-950 dark:text-white">
                {workout.durationMinutes} min
              </p>
            </div>
            <div className="p-4">
              <p className="text-xs text-zinc-500 dark:text-zinc-400">Series hechas</p>
              <p className="font-mono-num mt-1 text-xl font-semibold text-zinc-950 dark:text-white">
                {workout.totalCompletedSets}
              </p>
            </div>
            <div className="p-4">
              <p className="text-xs text-zinc-500 dark:text-zinc-400">Dominados</p>
              <p className="font-mono-num mt-1 text-xl font-semibold text-orange-600 dark:text-orange-400">
                +{newlyMastered.length}
              </p>
            </div>
          </div>

          {newlyMastered.length > 0 && (
            <div className="mt-6 space-y-2 rounded-xl border border-emerald-200 bg-emerald-50/60 p-4 dark:border-emerald-800/70 dark:bg-emerald-950/30">
              <p className="text-sm font-semibold text-emerald-900 dark:text-emerald-300">
                Nuevos ejercicios dominados
              </p>
              <ul className="space-y-1 text-sm text-emerald-800 dark:text-emerald-200">
                {newlyMastered.map((id) => {
                  const ex = EXERCISE_MAP[id];
                  if (!ex) return null;
                  const nextNames = ex.unlocks
                    .map((uid) => EXERCISE_MAP[uid]?.name)
                    .filter(Boolean)
                    .join(", ");
                  return (
                    <li key={id}>
                      <span className="font-semibold">{ex.name}</span>
                      {nextNames ? ` → Ya estás listo para: ${nextNames}` : " (Nivel cumbre alcanzado)"}
                    </li>
                  );
                })}
              </ul>
            </div>
          )}

          <div className="mt-6 flex flex-wrap gap-3">
            <button
              type="button"
              onClick={() => {
                onDismissSummary();
                onGoToProgress();
              }}
              className="min-h-[44px] flex-1 rounded-xl bg-zinc-950 px-5 py-2.5 text-sm font-semibold text-white hover:bg-zinc-800 whitespace-nowrap dark:bg-white dark:text-zinc-950 dark:hover:bg-zinc-200"
            >
              Ver mi progreso
            </button>
            <button
              type="button"
              onClick={onDismissSummary}
              className="min-h-[44px] rounded-xl border border-zinc-300 bg-white px-5 py-2.5 text-sm font-semibold text-zinc-800 hover:bg-zinc-50 whitespace-nowrap dark:border-zinc-700 dark:bg-[#1A1E26] dark:text-zinc-200 dark:hover:bg-zinc-800"
            >
              Volver
            </button>
          </div>
        </div>
      </div>
    );
  }

  // Empty state: Quick launcher
  if (!activeWorkout) {
    const recommended = routines.filter((r) => r.level === userLevel).slice(0, 3);
    const listToShow = recommended.length > 0 ? recommended : routines.slice(0, 3);

    return (
      <div className="mx-auto max-w-4xl space-y-8">
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <div className="space-y-1.5">
            <p className="text-xs font-medium text-zinc-500 dark:text-zinc-400">Modo entrenamiento activo</p>
            <h1 className="font-display text-4xl font-bold tracking-tight text-zinc-950 dark:text-white">
              Listo para entrenar
            </h1>
            <p className="text-sm text-zinc-600 dark:text-zinc-400">
              Arranca una rutina recomendada para tu nivel ({LEVEL_META[userLevel].label}) o
              inicia una sesión libre añadiendo los ejercicios que quieras.
            </p>
          </div>
          <button
            type="button"
            onClick={onStartFreeWorkout}
            className="flex min-h-[44px] items-center justify-center gap-2 rounded-xl border border-zinc-300 bg-white px-4 py-2.5 text-sm font-semibold text-zinc-900 hover:bg-zinc-50 whitespace-nowrap shrink-0 dark:border-zinc-700 dark:bg-[#13161C] dark:text-zinc-100 dark:hover:bg-[#1A1E26]"
          >
            <Plus className="h-4 w-4 text-orange-600 dark:text-orange-400" />
            <span>Entrenamiento libre</span>
          </button>
        </div>

        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          {listToShow.map((routine) => (
            <div
              key={routine.id}
              className="flex flex-col justify-between gap-4 rounded-2xl border border-zinc-200 bg-white p-5 dark:border-zinc-800 dark:bg-[#13161C]"
            >
              <div>
                <p className="text-xs text-zinc-500 dark:text-zinc-400">
                  <span className="font-semibold text-orange-700 dark:text-orange-400">
                    {LEVEL_META[routine.level].label}
                  </span>{" "}
                  · {routine.estimatedMinutes} min · {routine.exercises.length} ejercicios
                </p>
                <h2 className="font-display mt-1 text-2xl font-bold text-zinc-950 dark:text-white">
                  {routine.name}
                </h2>
                <p className="mt-1 text-sm text-zinc-600 dark:text-zinc-400">{routine.subtitle}</p>
              </div>
              <button
                type="button"
                onClick={() => onStartRoutine(routine)}
                className="flex min-h-[44px] w-full items-center justify-center gap-2 rounded-xl bg-zinc-950 px-4 py-2.5 text-sm font-semibold text-white hover:bg-zinc-800 whitespace-nowrap dark:bg-white dark:text-zinc-950 dark:hover:bg-zinc-200"
              >
                <Play className="h-4 w-4" />
                <span>Comenzar ahora</span>
              </button>
            </div>
          ))}
        </div>
      </div>
    );
  }

  const currentIndex = Math.min(
    activeWorkout.currentExerciseIndex,
    Math.max(0, activeWorkout.exercises.length - 1)
  );
  const currentLog = activeWorkout.exercises[currentIndex];
  const currentExercise = currentLog ? EXERCISE_MAP[currentLog.exerciseId] : undefined;
  const currentStat = currentExercise ? exerciseStats[currentExercise.id] : undefined;

  const totalSets = activeWorkout.exercises.reduce((acc, ex) => acc + ex.sets.length, 0);
  const doneSets = activeWorkout.exercises.reduce(
    (acc, ex) => acc + ex.sets.filter((s) => s.completed).length,
    0
  );
  const elapsedSec = Math.max(0, Math.floor((nowMs - activeWorkout.startedAt) / 1000));

  function updateExerciseLog(
    exerciseIdx: number,
    updater: (log: ActiveWorkout["exercises"][number]) => ActiveWorkout["exercises"][number],
    startRest?: number
  ) {
    if (!activeWorkout) return;
    const nextExercises = activeWorkout.exercises.map((item, idx) =>
      idx === exerciseIdx ? updater(item) : item
    );
    onUpdateActiveWorkout({
      ...activeWorkout,
      exercises: nextExercises,
      restEndsAt:
        startRest != null ? Date.now() + startRest * 1000 : activeWorkout.restEndsAt,
      restDurationSec: startRest != null ? startRest : activeWorkout.restDurationSec,
    });
  }

  function handleToggleSet(setId: string) {
    if (!currentLog) return;
    const targetSet = currentLog.sets.find((s) => s.id === setId);
    const willComplete = targetSet ? !targetSet.completed : false;
    updateExerciseLog(
      currentIndex,
      (log) => ({
        ...log,
        sets: log.sets.map((s) =>
          s.id === setId
            ? { ...s, completed: willComplete, completedAt: willComplete ? Date.now() : undefined }
            : s
        ),
      }),
      willComplete ? currentLog.restSeconds : undefined
    );
  }

  function handleAdjustSet(
    setId: string,
    field: "value" | "weightKg",
    delta: number
  ) {
    updateExerciseLog(currentIndex, (log) => ({
      ...log,
      sets: log.sets.map((s) =>
        s.id === setId
          ? {
              ...s,
              [field]: Math.max(0, Number((s[field] + delta).toFixed(1))),
            }
          : s
      ),
    }));
  }

  function handleDirectSetChange(
    setId: string,
    field: "value" | "weightKg",
    raw: string
  ) {
    const parsed = Number(raw);
    const safeVal = Number.isFinite(parsed) && parsed >= 0 ? parsed : 0;
    updateExerciseLog(currentIndex, (log) => ({
      ...log,
      sets: log.sets.map((s) => (s.id === setId ? { ...s, [field]: safeVal } : s)),
    }));
  }

  function handleAddSet() {
    if (!currentLog) return;
    const lastSet = currentLog.sets[currentLog.sets.length - 1];
    updateExerciseLog(currentIndex, (log) => ({
      ...log,
      sets: [
        ...log.sets,
        {
          id: `set_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
          value: lastSet?.value ?? 10,
          weightKg: lastSet?.weightKg ?? 0,
          completed: false,
        },
      ],
    }));
  }

  function handleRemoveSet(setId: string) {
    if (!currentLog || currentLog.sets.length <= 1) return;
    updateExerciseLog(currentIndex, (log) => ({
      ...log,
      sets: log.sets.filter((s) => s.id !== setId),
    }));
  }

  function handleSwapProgression(nextExerciseId: string) {
    if (!activeWorkout) return;
    const nextEx = EXERCISE_MAP[nextExerciseId];
    if (!nextEx) return;
    const stat = exerciseStats[nextEx.id];
    const defaultVal = stat?.lastBestValue || nextEx.mastery.targetValue;
    const defaultWeight = stat?.lastWeightKg ?? nextEx.mastery.targetWeightKg ?? 0;

    const nextExercises = activeWorkout.exercises.map((item, idx) =>
      idx === currentIndex
        ? {
            exerciseId: nextEx.id,
            restSeconds: item.restSeconds,
            sets: Array.from({ length: Math.max(3, item.sets.length) }, (_, sIdx) => ({
              id: `set_${Date.now()}_${sIdx}`,
              value: defaultVal,
              weightKg: defaultWeight,
              completed: false,
            })),
          }
        : item
    );
    onUpdateActiveWorkout({ ...activeWorkout, exercises: nextExercises });
  }

  function handleAddExerciseToSession(exercise: Exercise) {
    if (!activeWorkout) return;
    const stat = exerciseStats[exercise.id];
    const val = stat?.lastBestValue || exercise.mastery.targetValue;
    const weight = stat?.lastWeightKg ?? exercise.mastery.targetWeightKg ?? 0;
    const nextLog = {
      exerciseId: exercise.id,
      restSeconds: exercise.level === "pro" ? 150 : 90,
      sets: Array.from({ length: exercise.mastery.sets }, (_, idx) => ({
        id: `set_${Date.now()}_${idx}`,
        value: val,
        weightKg: weight,
        completed: false,
      })),
    };
    const nextExercises = [...activeWorkout.exercises, nextLog];
    onUpdateActiveWorkout({
      ...activeWorkout,
      exercises: nextExercises,
      currentExerciseIndex: nextExercises.length - 1,
    });
    setShowAddPicker(false);
    setPickerSearch("");
  }

  const easierPrereq = currentExercise?.prerequisites
    .map((id) => EXERCISE_MAP[id])
    .find(Boolean);
  const harderUnlock = currentExercise?.unlocks
    .map((id) => EXERCISE_MAP[id])
    .find(Boolean);

  const isWeighted = currentExercise?.measurement === "weight_reps";
  const isTime = currentExercise?.measurement === "time_sec";
  const valueStep = isTime ? 5 : 1;
  const valueLabel = isTime ? "Segundos" : "Reps";

  const pickerResults = EXERCISES.filter((ex) => {
    const q = pickerSearch.trim().toLowerCase();
    if (!q) return true;
    return (
      ex.name.toLowerCase().includes(q) ||
      ex.primaryMuscles.some((m) => m.toLowerCase().includes(q))
    );
  });

  return (
    <div className="space-y-6">
      {/* Top Session Control Strip */}
      <section className="flex flex-col gap-4 rounded-2xl border border-zinc-200 bg-white p-4 sm:flex-row sm:items-center sm:justify-between sm:px-6 dark:border-zinc-800 dark:bg-[#13161C]">
        <div className="min-w-0">
          <div className="flex flex-wrap items-center gap-2 text-xs text-zinc-500 dark:text-zinc-400">
            <span className="font-mono-num font-semibold text-orange-700 dark:text-orange-400">
              {formatSeconds(elapsedSec)}
            </span>
            <span aria-hidden="true">·</span>
            <span className="font-mono-num">
              {doneSets} / {totalSets} series completadas
            </span>
            <span aria-hidden="true">·</span>
            <span>{LEVEL_META[activeWorkout.level].label}</span>
          </div>
          <h1 className="font-display mt-0.5 truncate text-2xl font-bold text-zinc-950 sm:text-3xl dark:text-white">
            {activeWorkout.routineName}
          </h1>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={onToggleSound}
            className="flex min-h-[44px] min-w-[44px] items-center justify-center rounded-xl border border-zinc-200 bg-white text-zinc-700 hover:bg-zinc-50 dark:border-zinc-700 dark:bg-[#1A1E26] dark:text-zinc-200 dark:hover:bg-zinc-800"
            title={soundEnabled ? "Silenciar aviso de descanso" : "Activar sonido de descanso"}
            aria-label={soundEnabled ? "Silenciar aviso de descanso" : "Activar sonido de descanso"}
          >
            {soundEnabled ? <Volume2 className="h-4 w-4" /> : <VolumeX className="h-4 w-4 text-zinc-400 dark:text-zinc-500" />}
          </button>

          {confirmDiscard ? (
            <div className="flex items-center gap-1.5 rounded-xl border border-red-200 bg-red-50 px-2.5 py-1 dark:border-red-900/70 dark:bg-red-950/50">
              <span className="text-xs font-medium text-red-700 dark:text-red-300">¿Descartar?</span>
              <button
                type="button"
                onClick={() => {
                  setConfirmDiscard(false);
                  onDiscardWorkout();
                }}
                className="min-h-[36px] rounded-lg bg-red-600 px-2.5 text-xs font-semibold text-white hover:bg-red-700"
              >
                Sí
              </button>
              <button
                type="button"
                onClick={() => setConfirmDiscard(false)}
                className="min-h-[36px] rounded-lg px-2 text-xs font-semibold text-zinc-700 hover:bg-white dark:text-zinc-300 dark:hover:bg-zinc-800"
              >
                No
              </button>
            </div>
          ) : (
            <button
              type="button"
              onClick={() => setConfirmDiscard(true)}
              className="min-h-[44px] rounded-xl border border-zinc-200 bg-white px-3.5 text-xs font-semibold text-zinc-600 hover:bg-zinc-50 hover:text-red-600 whitespace-nowrap dark:border-zinc-700 dark:bg-[#1A1E26] dark:text-zinc-300 dark:hover:bg-zinc-800 dark:hover:text-red-400"
            >
              Cancelar
            </button>
          )}

          <button
            type="button"
            onClick={onFinishWorkout}
            className="flex min-h-[44px] items-center gap-2 rounded-xl bg-orange-600 px-4 py-2 text-sm font-semibold text-white transition-colors hover:bg-orange-500 whitespace-nowrap"
          >
            <Check className="h-4 w-4" />
            <span>Finalizar y guardar</span>
          </button>
        </div>
      </section>

      {/* Rest Timer Banner (wall-clock accurate) */}
      {restRemainingSec > 0 && activeWorkout.restEndsAt && (
        <section className="flex flex-col justify-between gap-3 rounded-2xl border border-zinc-800 bg-zinc-950 p-4 text-white sm:flex-row sm:items-center sm:px-6 dark:border-orange-500/40 dark:bg-[#171B22]">
          <div className="flex items-center gap-3">
            <Clock className="h-5 w-5 shrink-0 text-orange-400" />
            <div>
              <p className="text-xs text-zinc-400">Descanso entre series</p>
              <p className="font-mono-num text-2xl font-semibold text-white">
                {formatSeconds(restRemainingSec)}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() =>
                onUpdateActiveWorkout({
                  ...activeWorkout,
                  restEndsAt: Math.max(Date.now() + 1000, activeWorkout.restEndsAt! - 15000),
                })
              }
              className="min-h-[40px] rounded-xl bg-zinc-800 px-3 text-xs font-semibold text-zinc-200 hover:bg-zinc-700 whitespace-nowrap"
            >
              -15 s
            </button>
            <button
              type="button"
              onClick={() =>
                onUpdateActiveWorkout({
                  ...activeWorkout,
                  restEndsAt: activeWorkout.restEndsAt! + 15000,
                })
              }
              className="min-h-[40px] rounded-xl bg-zinc-800 px-3 text-xs font-semibold text-zinc-200 hover:bg-zinc-700 whitespace-nowrap"
            >
              +15 s
            </button>
            <button
              type="button"
              onClick={() => onUpdateActiveWorkout({ ...activeWorkout, restEndsAt: null })}
              className="min-h-[40px] rounded-xl bg-orange-600 px-3.5 text-xs font-semibold text-white hover:bg-orange-500 whitespace-nowrap"
            >
              Saltar
            </button>
          </div>
        </section>
      )}

      {/* Exercise Switcher Strip */}
      <div className="flex items-center gap-2 overflow-x-auto pb-1">
        {activeWorkout.exercises.map((item, idx) => {
          const ex = EXERCISE_MAP[item.exerciseId];
          if (!ex) return null;
          const allDone = item.sets.length > 0 && item.sets.every((s) => s.completed);
          const isCurrent = idx === currentIndex;
          return (
            <button
              key={`${item.exerciseId}_${idx}`}
              type="button"
              onClick={() =>
                onUpdateActiveWorkout({ ...activeWorkout, currentExerciseIndex: idx })
              }
              className={`flex min-h-[44px] shrink-0 items-center gap-2 rounded-xl border px-3.5 py-2 text-xs font-semibold transition-colors whitespace-nowrap ${
                isCurrent
                  ? "border-zinc-950 bg-zinc-950 text-white dark:border-white dark:bg-white dark:text-zinc-950"
                  : allDone
                    ? "border-emerald-200 bg-emerald-50 text-emerald-800 dark:border-emerald-800/70 dark:bg-emerald-950/35 dark:text-emerald-300"
                    : "border-zinc-200 bg-white text-zinc-700 hover:border-zinc-300 dark:border-zinc-800 dark:bg-[#13161C] dark:text-zinc-300 dark:hover:border-zinc-700"
              }`}
            >
              <span className="font-mono-num opacity-70">{idx + 1}.</span>
              <span>{ex.name}</span>
              {allDone && <Check className="h-3.5 w-3.5" />}
            </button>
          );
        })}

        <button
          type="button"
          onClick={() => setShowAddPicker(true)}
          className="flex min-h-[44px] shrink-0 items-center gap-1.5 rounded-xl border border-dashed border-zinc-300 bg-white px-3.5 py-2 text-xs font-semibold text-zinc-700 hover:border-orange-500 hover:text-orange-700 whitespace-nowrap dark:border-zinc-700 dark:bg-[#13161C] dark:text-zinc-300 dark:hover:border-orange-500 dark:hover:text-orange-400"
        >
          <Plus className="h-3.5 w-3.5" />
          <span>Añadir ejercicio</span>
        </button>
      </div>

      {/* Main Active Exercise Workspace */}
      {currentExercise && currentLog ? (
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12 lg:items-start">
          {/* Left Column: Image + Prompt + Last Session + Technique + Progression Swap */}
          <div className="space-y-4 lg:col-span-5">
            <div className="overflow-hidden rounded-2xl border border-zinc-200 bg-white dark:border-zinc-800 dark:bg-[#13161C]">
              <ExerciseArtwork
                exercise={currentExercise}
                customImage={customImages[currentExercise.id]}
                onOpenPrompt={() => onOpenPromptModal(currentExercise)}
              />

              <div className="space-y-3 p-5">
                <div>
                  <p className="text-xs text-zinc-500 dark:text-zinc-400">
                    {currentExercise.discipline === "calistenia" ? "Calistenia" : "Gimnasio"} ·{" "}
                    {LEVEL_META[currentExercise.level].label} ·{" "}
                    {currentExercise.primaryMuscles.join(", ")}
                  </p>
                  <h2 className="font-display mt-0.5 text-3xl font-bold text-zinc-950 dark:text-white">
                    {currentExercise.name}
                  </h2>
                </div>

                {/* Inline Progressive Overload Reference */}
                <div className="grid grid-cols-2 gap-3 border-y border-zinc-100 py-3 dark:border-zinc-800/80">
                  <div>
                    <p className="text-xs text-zinc-500 dark:text-zinc-400">Última sesión</p>
                    <p className="font-mono-num mt-0.5 text-sm font-semibold text-zinc-950 dark:text-white">
                      {currentStat
                        ? isWeighted
                          ? `${currentStat.lastWeightKg} kg × ${currentStat.lastBestValue}`
                          : `${currentStat.lastCompletedSets} × ${currentStat.lastBestValue} ${isTime ? "s" : "reps"}`
                        : "Primera vez"}
                    </p>
                  </div>
                  <div>
                    <p className="text-xs text-zinc-500 dark:text-zinc-400">Meta de dominio</p>
                    <p className="font-mono-num mt-0.5 text-sm font-semibold text-orange-700 dark:text-orange-400">
                      {currentExercise.mastery.label}
                    </p>
                  </div>
                </div>

                {/* Collapsible Form Cues */}
                <button
                  type="button"
                  onClick={() => setShowCues((v) => !v)}
                  className="flex min-h-[40px] w-full items-center justify-between text-left text-xs font-semibold text-zinc-700 hover:text-zinc-950 dark:text-zinc-300 dark:hover:text-white"
                >
                  <span>Claves de técnica y error a evitar</span>
                  {showCues ? <ChevronUp className="h-4 w-4" /> : <ChevronDown className="h-4 w-4" />}
                </button>
                {showCues && (
                  <div className="space-y-2 border-t border-zinc-100 pt-2 text-xs leading-relaxed text-zinc-600 dark:border-zinc-800/80 dark:text-zinc-400">
                    {currentExercise.cues.map((cue, idx) => (
                      <p key={idx}>
                        <span className="font-mono-num font-semibold text-orange-600 dark:text-orange-400">
                          0{idx + 1}.{" "}
                        </span>
                        {cue}
                      </p>
                    ))}
                    <p className="pt-1 text-zinc-700 dark:text-zinc-300">
                      <span className="font-semibold">Evita:</span> {currentExercise.commonMistake}
                    </p>
                  </div>
                )}

                {/* Mid-workout Progression Swap */}
                {(easierPrereq || harderUnlock) && (
                  <div className="flex flex-wrap gap-2 border-t border-zinc-100 pt-3 dark:border-zinc-800/80">
                    {easierPrereq && (
                      <button
                        type="button"
                        onClick={() => handleSwapProgression(easierPrereq.id)}
                        className="flex min-h-[40px] flex-1 items-center justify-center gap-1.5 rounded-xl border border-zinc-200 px-3 text-xs font-semibold text-zinc-700 hover:bg-zinc-50 whitespace-nowrap dark:border-zinc-700 dark:text-zinc-300 dark:hover:bg-[#1A1E26]"
                      >
                        <ArrowLeft className="h-3.5 w-3.5" />
                        <span className="truncate">Bajar: {easierPrereq.name}</span>
                      </button>
                    )}
                    {harderUnlock && (
                      <button
                        type="button"
                        onClick={() => handleSwapProgression(harderUnlock.id)}
                        className="flex min-h-[40px] flex-1 items-center justify-center gap-1.5 rounded-xl border border-zinc-200 px-3 text-xs font-semibold text-zinc-700 hover:border-orange-400 hover:text-orange-700 whitespace-nowrap dark:border-zinc-700 dark:text-zinc-300 dark:hover:border-orange-500/60 dark:hover:text-orange-400"
                      >
                        <span className="truncate">Subir: {harderUnlock.name}</span>
                        <ArrowRight className="h-3.5 w-3.5" />
                      </button>
                    )}
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* Right Column: Fast 1-Tap Set Logger */}
          <div className="space-y-4 lg:col-span-7">
            <div className="rounded-2xl border border-zinc-200 bg-white p-5 sm:p-6 dark:border-zinc-800 dark:bg-[#13161C]">
              <div className="flex flex-wrap items-center justify-between gap-2 border-b border-zinc-100 pb-4 dark:border-zinc-800/80">
                <div>
                  <h3 className="text-base font-semibold text-zinc-950 dark:text-white">
                    Registro de series
                  </h3>
                  <p className="text-xs text-zinc-500 dark:text-zinc-400">
                    Toca el check al completar cada serie para activar {currentLog.restSeconds} s de descanso.
                  </p>
                </div>
                <div className="flex items-center gap-1.5">
                  <span className="text-xs text-zinc-500 dark:text-zinc-400">Descanso:</span>
                  <select
                    value={currentLog.restSeconds}
                    onChange={(e) =>
                      updateExerciseLog(currentIndex, (log) => ({
                        ...log,
                        restSeconds: Number(e.target.value),
                      }))
                    }
                    className="font-mono-num min-h-[36px] rounded-lg border border-zinc-200 bg-[#F6F7F9] px-2 text-xs font-semibold text-zinc-800 dark:border-zinc-700 dark:bg-[#1A1E26] dark:text-zinc-100"
                  >
                    <option value={45}>45 s</option>
                    <option value={60}>60 s</option>
                    <option value={75}>75 s</option>
                    <option value={90}>90 s</option>
                    <option value={120}>120 s</option>
                    <option value={150}>150 s</option>
                    <option value={180}>180 s</option>
                  </select>
                </div>
              </div>

              {/* Set Rows */}
              <div className="mt-4 space-y-3">
                {currentLog.sets.map((set, idx) => (
                  <div
                    key={set.id}
                    className={`flex flex-wrap items-center justify-between gap-3 rounded-xl border p-3 transition-colors sm:flex-nowrap ${
                      set.completed
                        ? "border-emerald-200 bg-emerald-50/50 dark:border-emerald-800/70 dark:bg-emerald-950/25"
                        : "border-zinc-200 bg-[#F6F7F9]/50 dark:border-zinc-800 dark:bg-[#1A1E26]/70"
                    }`}
                  >
                    <div className="flex items-center gap-2">
                      <span className="font-mono-num w-7 text-xs font-semibold text-zinc-500 dark:text-zinc-400">
                        S{idx + 1}
                      </span>
                      {currentLog.sets.length > 1 && (
                        <button
                          type="button"
                          onClick={() => handleRemoveSet(set.id)}
                          className="flex h-8 w-8 items-center justify-center rounded-lg text-zinc-400 hover:bg-white hover:text-red-600 dark:text-zinc-500 dark:hover:bg-zinc-800 dark:hover:text-red-400"
                          aria-label={`Eliminar serie ${idx + 1}`}
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      )}
                    </div>

                    <div className="flex flex-1 flex-wrap items-center justify-end gap-3 sm:flex-nowrap">
                      {/* Weight stepper (when weighted) */}
                      {isWeighted && (
                        <div className="flex items-center gap-1">
                          <button
                            type="button"
                            onClick={() => handleAdjustSet(set.id, "weightKg", -2.5)}
                            className="flex h-11 w-10 items-center justify-center rounded-xl border border-zinc-200 bg-white text-zinc-700 hover:bg-zinc-50 dark:border-zinc-700 dark:bg-[#13161C] dark:text-zinc-200 dark:hover:bg-zinc-800"
                            aria-label="Restar 2.5 kg"
                          >
                            <Minus className="h-3.5 w-3.5" />
                          </button>
                          <div className="flex flex-col items-center">
                            <input
                              type="number"
                              inputMode="decimal"
                              step="0.5"
                              value={set.weightKg}
                              onChange={(e) =>
                                handleDirectSetChange(set.id, "weightKg", e.target.value)
                              }
                              aria-label={`Peso serie ${idx + 1}`}
                              className="font-mono-num h-11 w-16 rounded-xl border border-zinc-200 bg-white text-center text-sm font-semibold text-zinc-950 focus:border-orange-500 focus:outline-none dark:border-zinc-700 dark:bg-[#13161C] dark:text-white"
                            />
                            <span className="mt-0.5 text-[10px] text-zinc-500 dark:text-zinc-400">kg</span>
                          </div>
                          <button
                            type="button"
                            onClick={() => handleAdjustSet(set.id, "weightKg", 2.5)}
                            className="flex h-11 w-10 items-center justify-center rounded-xl border border-zinc-200 bg-white text-zinc-700 hover:bg-zinc-50 dark:border-zinc-700 dark:bg-[#13161C] dark:text-zinc-200 dark:hover:bg-zinc-800"
                            aria-label="Sumar 2.5 kg"
                          >
                            <Plus className="h-3.5 w-3.5" />
                          </button>
                        </div>
                      )}

                      {/* Reps or Seconds stepper */}
                      <div className="flex items-center gap-1">
                        <button
                          type="button"
                          onClick={() => handleAdjustSet(set.id, "value", -valueStep)}
                          className="flex h-11 w-10 items-center justify-center rounded-xl border border-zinc-200 bg-white text-zinc-700 hover:bg-zinc-50 dark:border-zinc-700 dark:bg-[#13161C] dark:text-zinc-200 dark:hover:bg-zinc-800"
                          aria-label={`Restar ${valueLabel}`}
                        >
                          <Minus className="h-3.5 w-3.5" />
                        </button>
                        <div className="flex flex-col items-center">
                          <input
                            type="number"
                            inputMode="numeric"
                            value={set.value}
                            onChange={(e) =>
                              handleDirectSetChange(set.id, "value", e.target.value)
                            }
                            aria-label={`${valueLabel} serie ${idx + 1}`}
                            className="font-mono-num h-11 w-16 rounded-xl border border-zinc-200 bg-white text-center text-sm font-semibold text-zinc-950 focus:border-orange-500 focus:outline-none dark:border-zinc-700 dark:bg-[#13161C] dark:text-white"
                          />
                          <span className="mt-0.5 text-[10px] text-zinc-500 dark:text-zinc-400">{valueLabel}</span>
                        </div>
                        <button
                          type="button"
                          onClick={() => handleAdjustSet(set.id, "value", valueStep)}
                          className="flex h-11 w-10 items-center justify-center rounded-xl border border-zinc-200 bg-white text-zinc-700 hover:bg-zinc-50 dark:border-zinc-700 dark:bg-[#13161C] dark:text-zinc-200 dark:hover:bg-zinc-800"
                          aria-label={`Sumar ${valueLabel}`}
                        >
                          <Plus className="h-3.5 w-3.5" />
                        </button>
                      </div>

                      {/* Complete Checkmark Button */}
                      <button
                        type="button"
                        onClick={() => handleToggleSet(set.id)}
                        className={`flex h-12 min-w-[48px] items-center justify-center rounded-xl px-3.5 text-xs font-semibold transition-colors whitespace-nowrap ${
                          set.completed
                            ? "bg-emerald-600 text-white hover:bg-emerald-500"
                            : "bg-zinc-950 text-white hover:bg-orange-600 dark:bg-white dark:text-zinc-950 dark:hover:bg-orange-500 dark:hover:text-white"
                        }`}
                        aria-label={set.completed ? "Desmarcar serie" : "Completar serie"}
                      >
                        <Check className="h-5 w-5" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>

              <div className="mt-4 flex flex-wrap items-center justify-between gap-3 pt-2">
                <button
                  type="button"
                  onClick={handleAddSet}
                  className="flex min-h-[44px] items-center gap-1.5 rounded-xl border border-zinc-200 bg-white px-4 text-xs font-semibold text-zinc-800 hover:bg-zinc-50 whitespace-nowrap dark:border-zinc-700 dark:bg-[#1A1E26] dark:text-zinc-200 dark:hover:bg-zinc-800"
                >
                  <Plus className="h-4 w-4 text-orange-600 dark:text-orange-400" />
                  <span>Añadir serie</span>
                </button>

                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    disabled={currentIndex === 0}
                    onClick={() =>
                      onUpdateActiveWorkout({
                        ...activeWorkout,
                        currentExerciseIndex: Math.max(0, currentIndex - 1),
                      })
                    }
                    className="flex min-h-[44px] items-center gap-1 rounded-xl border border-zinc-200 bg-white px-3.5 text-xs font-semibold text-zinc-700 hover:bg-zinc-50 disabled:opacity-40 whitespace-nowrap dark:border-zinc-700 dark:bg-[#1A1E26] dark:text-zinc-200 dark:hover:bg-zinc-800"
                  >
                    <ArrowLeft className="h-3.5 w-3.5" />
                    <span>Anterior</span>
                  </button>
                  <button
                    type="button"
                    disabled={currentIndex >= activeWorkout.exercises.length - 1}
                    onClick={() =>
                      onUpdateActiveWorkout({
                        ...activeWorkout,
                        currentExerciseIndex: Math.min(
                          activeWorkout.exercises.length - 1,
                          currentIndex + 1
                        ),
                      })
                    }
                    className="flex min-h-[44px] items-center gap-1 rounded-xl bg-zinc-950 px-4 text-xs font-semibold text-white hover:bg-zinc-800 disabled:opacity-40 whitespace-nowrap dark:bg-white dark:text-zinc-950 dark:hover:bg-zinc-200"
                  >
                    <span>Siguiente ejercicio</span>
                    <ArrowRight className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>
            </div>

            {/* Session Notes */}
            <div className="rounded-2xl border border-zinc-200 bg-white p-4 sm:p-5 dark:border-zinc-800 dark:bg-[#13161C]">
              <label
                htmlFor="session-notes"
                className="text-xs font-semibold text-zinc-700 dark:text-zinc-300"
              >
                Notas de la sesión (sensaciones, agarre, tempo)
              </label>
              <textarea
                id="session-notes"
                rows={2}
                value={activeWorkout.notes}
                onChange={(e) =>
                  onUpdateActiveWorkout({ ...activeWorkout, notes: e.target.value })
                }
                placeholder="Ej: Dominadas muy limpias hoy, listo para probar +5 kg la próxima semana..."
                className="mt-2 w-full resize-none rounded-xl border border-zinc-200 bg-[#F6F7F9] p-3 text-sm text-zinc-900 placeholder:text-zinc-400 focus:border-orange-500 focus:outline-none dark:border-zinc-700 dark:bg-[#1A1E26] dark:text-zinc-100 dark:placeholder:text-zinc-500"
              />
            </div>
          </div>
        </div>
      ) : (
        <div className="rounded-2xl border border-zinc-200 bg-white p-8 text-center dark:border-zinc-800 dark:bg-[#13161C]">
          <p className="text-base font-semibold text-zinc-900 dark:text-white">
            Añade tu primer ejercicio a esta sesión libre
          </p>
          <button
            type="button"
            onClick={() => setShowAddPicker(true)}
            className="mt-4 min-h-[44px] rounded-xl bg-zinc-950 px-5 text-sm font-semibold text-white hover:bg-zinc-800 dark:bg-white dark:text-zinc-950 dark:hover:bg-zinc-200"
          >
            Elegir ejercicio del catálogo
          </button>
        </div>
      )}

      {/* Add Exercise Modal */}
      {showAddPicker && (
        <div
          className="fixed inset-0 z-50 flex items-end justify-center bg-zinc-950/65 p-0 backdrop-blur-sm sm:items-center sm:p-4"
          onClick={() => setShowAddPicker(false)}
          role="dialog"
          aria-modal="true"
        >
          <div
            className="flex max-h-[85vh] w-full max-w-lg flex-col overflow-hidden rounded-t-3xl border border-transparent bg-white shadow-2xl sm:rounded-2xl dark:border-zinc-800 dark:bg-[#13161C]"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="mx-auto mt-2.5 h-1.5 w-10 rounded-full bg-zinc-200 sm:hidden dark:bg-zinc-700" />
            <div className="flex items-center justify-between border-b border-zinc-200 px-5 py-4 dark:border-zinc-800">
              <h3 className="font-display text-2xl font-bold text-zinc-950 dark:text-white">
                Añadir ejercicio
              </h3>
              <button
                type="button"
                onClick={() => setShowAddPicker(false)}
                className="flex min-h-[44px] min-w-[44px] items-center justify-center rounded-xl text-zinc-500 hover:bg-zinc-100 dark:text-zinc-400 dark:hover:bg-zinc-800 dark:hover:text-white"
                aria-label="Cerrar selector"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            <div className="p-4">
              <input
                type="text"
                value={pickerSearch}
                onChange={(e) => setPickerSearch(e.target.value)}
                placeholder="Buscar por nombre o músculo..."
                className="min-h-[44px] w-full rounded-xl border border-zinc-200 bg-white px-3.5 text-sm text-zinc-900 placeholder:text-zinc-400 focus:border-orange-500 focus:outline-none dark:border-zinc-700 dark:bg-[#1A1E26] dark:text-zinc-100 dark:placeholder:text-zinc-500"
              />
            </div>
            <div className="flex-1 divide-y divide-zinc-100 overflow-y-auto px-2 pb-4 dark:divide-zinc-800/80">
              {pickerResults.map((ex) => (
                <button
                  key={ex.id}
                  type="button"
                  onClick={() => handleAddExerciseToSession(ex)}
                  className="flex min-h-[56px] w-full items-center justify-between gap-3 rounded-xl px-3.5 py-2.5 text-left hover:bg-zinc-50 dark:hover:bg-[#1A1E26]"
                >
                  <div className="min-w-0">
                    <p className="truncate text-sm font-semibold text-zinc-900 dark:text-zinc-100">{ex.name}</p>
                    <p className="text-xs text-zinc-500 dark:text-zinc-400">
                      {ex.discipline === "calistenia" ? "Calistenia" : "Gimnasio"} ·{" "}
                      {LEVEL_META[ex.level].label} · {ex.primaryMuscles.join(", ")}
                    </p>
                  </div>
                  <Plus className="h-4 w-4 shrink-0 text-orange-600 dark:text-orange-400" />
                </button>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
