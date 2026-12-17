import { useEffect } from "react";
import { ArrowLeft, ArrowRight, CheckCircle2, Play, Sparkles, X } from "lucide-react";
import { EXERCISE_MAP } from "../data/exercises";
import { Exercise, ExerciseStat, LEVEL_META, TRACK_META } from "../types";
import { ExerciseArtwork } from "./ExerciseArtwork";

interface ExerciseDetailModalProps {
  exercise: Exercise | null;
  stat?: ExerciseStat;
  customImage?: string;
  onClose: () => void;
  onSelectExercise: (exerciseId: string) => void;
  onOpenPrompt: (exercise: Exercise) => void;
  onQuickTrain: (exercise: Exercise) => void;
  hasActiveWorkout: boolean;
}

export function ExerciseDetailModal({
  exercise,
  stat,
  customImage,
  onClose,
  onSelectExercise,
  onOpenPrompt,
  onQuickTrain,
  hasActiveWorkout,
}: ExerciseDetailModalProps) {
  useEffect(() => {
    if (!exercise) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [exercise, onClose]);

  if (!exercise) return null;

  const prereqs = exercise.prerequisites
    .map((id) => EXERCISE_MAP[id])
    .filter((item): item is Exercise => Boolean(item));
  const unlocks = exercise.unlocks
    .map((id) => EXERCISE_MAP[id])
    .filter((item): item is Exercise => Boolean(item));

  const unitLabel = exercise.measurement === "time_sec" ? "s" : "reps";

  return (
    <div
      className="fixed inset-0 z-50 flex items-end justify-center bg-zinc-950/55 p-0 backdrop-blur-sm sm:items-center sm:p-4"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-labelledby="exercise-detail-title"
    >
      <div
        className="flex max-h-[92vh] w-full max-w-2xl flex-col overflow-hidden rounded-t-3xl bg-white shadow-2xl sm:rounded-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="mx-auto mt-2.5 h-1.5 w-10 rounded-full bg-zinc-200 sm:hidden" />

        {/* Header */}
        <div className="flex items-start justify-between gap-4 border-b border-zinc-200 px-5 py-4 sm:px-6">
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-2 text-xs text-zinc-500">
              <span>{exercise.discipline === "calistenia" ? "Calistenia" : "Gimnasio"}</span>
              <span aria-hidden="true">·</span>
              <span>{LEVEL_META[exercise.level].label}</span>
              <span aria-hidden="true">·</span>
              <span>{TRACK_META[exercise.track].label}</span>
              {stat?.mastered && (
                <>
                  <span aria-hidden="true">·</span>
                  <span className="inline-flex items-center gap-1 font-semibold text-emerald-700">
                    <CheckCircle2 className="h-3.5 w-3.5" />
                    Dominado
                  </span>
                </>
              )}
            </div>
            <h2
              id="exercise-detail-title"
              className="font-display mt-0.5 text-2xl font-bold tracking-tight text-zinc-950 sm:text-3xl"
            >
              {exercise.name}
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="flex min-h-[44px] min-w-[44px] items-center justify-center rounded-xl text-zinc-500 transition-colors hover:bg-zinc-100 hover:text-zinc-900"
            aria-label="Cerrar detalle"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Body */}
        <div className="flex-1 space-y-6 overflow-y-auto px-5 py-5 sm:px-6">
          <div className="overflow-hidden rounded-xl border border-zinc-200">
            <ExerciseArtwork
              exercise={exercise}
              customImage={customImage}
              onOpenPrompt={() => onOpenPrompt(exercise)}
            />
          </div>

          {/* Core Specs & Mastery */}
          <div className="grid grid-cols-2 gap-4 border-y border-zinc-200 py-4 sm:grid-cols-3">
            <div>
              <p className="text-xs text-zinc-500">Meta para dominar</p>
              <p className="font-mono-num mt-1 text-sm font-semibold text-zinc-950">
                {exercise.mastery.label}
              </p>
            </div>
            <div>
              <p className="text-xs text-zinc-500">Equipamiento</p>
              <p className="mt-1 text-sm font-medium text-zinc-900">{exercise.equipment}</p>
            </div>
            <div className="col-span-2 sm:col-span-1">
              <p className="text-xs text-zinc-500">Tu mejor marca</p>
              <p className="font-mono-num mt-1 text-sm font-semibold text-zinc-950">
                {stat
                  ? exercise.measurement === "weight_reps"
                    ? `${stat.bestWeightKg} kg × ${stat.bestValue} reps`
                    : `${stat.bestValue} ${unitLabel}`
                  : "Sin registrar"}
              </p>
            </div>
          </div>

          {/* Muscles */}
          <div className="space-y-1">
            <p className="text-xs font-medium text-zinc-500">Músculos involucrados</p>
            <p className="text-sm text-zinc-900">
              <span className="font-semibold">{exercise.primaryMuscles.join(", ")}</span>
              {exercise.secondaryMuscles.length > 0 && (
                <span className="text-zinc-500">
                  {" "}
                  · Secundarios: {exercise.secondaryMuscles.join(", ")}
                </span>
              )}
            </p>
          </div>

          {/* Technique cues */}
          <div className="space-y-3">
            <h3 className="text-sm font-semibold text-zinc-950">Claves de técnica</h3>
            <ol className="space-y-2.5">
              {exercise.cues.map((cue, idx) => (
                <li key={idx} className="flex gap-3 text-sm leading-relaxed text-zinc-700">
                  <span className="font-mono-num shrink-0 text-xs font-semibold text-orange-600 pt-0.5">
                    0{idx + 1}.
                  </span>
                  <span>{cue}</span>
                </li>
              ))}
            </ol>
            <div className="rounded-xl border border-zinc-200 bg-[#F6F7F9] px-4 py-3 text-xs leading-relaxed text-zinc-700">
              <span className="font-semibold text-zinc-950">Error común a evitar: </span>
              {exercise.commonMistake}
            </div>
          </div>

          {/* Progression DAG links */}
          {(prereqs.length > 0 || unlocks.length > 0) && (
            <div className="grid grid-cols-1 gap-4 border-t border-zinc-200 pt-5 sm:grid-cols-2">
              <div>
                <p className="text-xs font-medium text-zinc-500">
                  Paso previo recomendado
                </p>
                {prereqs.length === 0 ? (
                  <p className="mt-2 text-xs text-zinc-400">Ejercicio base de inicio</p>
                ) : (
                  <div className="mt-2 space-y-1.5">
                    {prereqs.map((pre) => (
                      <button
                        key={pre.id}
                        type="button"
                        onClick={() => onSelectExercise(pre.id)}
                        className="flex min-h-[44px] w-full items-center justify-between gap-2 rounded-xl border border-zinc-200 px-3 py-2 text-left text-sm font-medium text-zinc-800 transition-colors hover:border-zinc-400 hover:bg-zinc-50"
                      >
                        <span className="flex items-center gap-2 truncate">
                          <ArrowLeft className="h-3.5 w-3.5 shrink-0 text-zinc-400" />
                          <span className="truncate">{pre.name}</span>
                        </span>
                        <span className="shrink-0 text-xs text-zinc-500">
                          {LEVEL_META[pre.level].label}
                        </span>
                      </button>
                    ))}
                  </div>
                )}
              </div>

              <div>
                <p className="text-xs font-medium text-zinc-500">
                  Siguiente progresión que desbloquea
                </p>
                {unlocks.length === 0 ? (
                  <p className="mt-2 text-xs text-zinc-400">
                    Nivel cumbre de esta ruta
                  </p>
                ) : (
                  <div className="mt-2 space-y-1.5">
                    {unlocks.map((next) => (
                      <button
                        key={next.id}
                        type="button"
                        onClick={() => onSelectExercise(next.id)}
                        className="flex min-h-[44px] w-full items-center justify-between gap-2 rounded-xl border border-zinc-200 px-3 py-2 text-left text-sm font-medium text-zinc-800 transition-colors hover:border-orange-500/60 hover:bg-orange-50/40"
                      >
                        <span className="truncate">{next.name}</span>
                        <span className="flex shrink-0 items-center gap-1.5 text-xs text-orange-700">
                          <span>{LEVEL_META[next.level].label}</span>
                          <ArrowRight className="h-3.5 w-3.5" />
                        </span>
                      </button>
                    ))}
                  </div>
                )}
              </div>
            </div>
          )}
        </div>

        {/* Footer actions */}
        <div className="flex flex-wrap items-center gap-2.5 border-t border-zinc-200 bg-[#F6F7F9] px-5 py-3.5 sm:px-6">
          <button
            type="button"
            onClick={() => onOpenPrompt(exercise)}
            className="flex min-h-[44px] items-center justify-center gap-2 rounded-xl border border-zinc-300 bg-white px-4 py-2 text-sm font-semibold text-zinc-900 transition-colors hover:bg-zinc-50 whitespace-nowrap"
          >
            <Sparkles className="h-4 w-4 text-orange-600" />
            <span>Prompt / Imagen</span>
          </button>
          <button
            type="button"
            onClick={() => {
              onQuickTrain(exercise);
              onClose();
            }}
            className="flex min-h-[44px] flex-1 items-center justify-center gap-2 rounded-xl bg-zinc-950 px-4 py-2 text-sm font-semibold text-white transition-colors hover:bg-zinc-800 whitespace-nowrap"
          >
            <Play className="h-4 w-4" />
            <span>
              {hasActiveWorkout ? "Añadir a la sesión activa" : "Entrenar este ejercicio"}
            </span>
          </button>
        </div>
      </div>
    </div>
  );
}
