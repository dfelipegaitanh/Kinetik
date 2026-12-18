import { useMemo, useState } from "react";
import { ArrowRight, BookOpen, Play, Plus, Trash2, X } from "lucide-react";
import { EXERCISE_MAP, EXERCISES } from "../data/exercises";
import {
  ActiveWorkout,
  Exercise,
  ExerciseStat,
  LEVEL_META,
  Routine,
  RoutineModality,
  SkillLevel,
} from "../types";
import { ExerciseArtwork } from "./ExerciseArtwork";

interface RoutinesViewProps {
  routines: Routine[];
  activeWorkout: ActiveWorkout | null;
  userLevel: SkillLevel;
  sessionsThisWeek: number;
  streakDays: number;
  masteredCount: number;
  totalExercises: number;
  exerciseStats: Record<string, ExerciseStat>;
  customImages: Record<string, string>;
  onStartRoutine: (routine: Routine) => void;
  onResumeWorkout: () => void;
  onGoToCatalog: () => void;
  onOpenExerciseDetail: (exercise: Exercise) => void;
  onOpenPromptModal: (exercise: Exercise) => void;
  onCreateCustomRoutine: (routine: Routine) => void;
  onDeleteCustomRoutine: (routineId: string) => void;
}

const MODALITY_OPTIONS: Array<{ value: RoutineModality | "todas"; label: string }> = [
  { value: "todas", label: "Todas" },
  { value: "calistenia", label: "Calistenia" },
  { value: "gimnasio", label: "Gimnasio" },
  { value: "hibrido", label: "Híbrido" },
];

const LEVEL_OPTIONS: Array<{ value: SkillLevel | "todos"; label: string }> = [
  { value: "todos", label: "Todos los niveles" },
  { value: "principiante", label: "Principiante" },
  { value: "intermedio", label: "Intermedio" },
  { value: "avanzado", label: "Avanzado" },
  { value: "pro", label: "Pro" },
];

export function RoutinesView({
  routines,
  activeWorkout,
  userLevel,
  sessionsThisWeek,
  streakDays,
  masteredCount,
  totalExercises,
  customImages,
  onStartRoutine,
  onResumeWorkout,
  onGoToCatalog,
  onOpenExerciseDetail,
  onOpenPromptModal,
  onCreateCustomRoutine,
  onDeleteCustomRoutine,
}: RoutinesViewProps) {
  const [modality, setModality] = useState<RoutineModality | "todas">("todas");
  const [level, setLevel] = useState<SkillLevel | "todos">("todos");
  const [showBuilder, setShowBuilder] = useState(false);

  // Custom routine builder state
  const [draftName, setDraftName] = useState("");
  const [draftModality, setDraftModality] = useState<RoutineModality>("hibrido");
  const [draftLevel, setDraftLevel] = useState<SkillLevel>("intermedio");
  const [selectedIds, setSelectedIds] = useState<string[]>([
    "standard-pushup",
    "pull-up",
    "barbell-squat",
  ]);
  const [builderFilter, setBuilderFilter] = useState("");

  const filteredRoutines = useMemo(() => {
    return routines.filter((r) => {
      if (modality !== "todas" && r.modality !== modality) return false;
      if (level !== "todos" && r.level !== level) return false;
      return true;
    });
  }, [routines, modality, level]);

  const builderExercises = useMemo(() => {
    const q = builderFilter.trim().toLowerCase();
    if (!q) return EXERCISES;
    return EXERCISES.filter(
      (ex) =>
        ex.name.toLowerCase().includes(q) ||
        ex.primaryMuscles.some((m) => m.toLowerCase().includes(q)) ||
        ex.discipline.includes(q)
    );
  }, [builderFilter]);

  function toggleBuilderExercise(id: string) {
    setSelectedIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  }

  function handleSaveCustomRoutine() {
    const cleanName = draftName.trim();
    if (!cleanName || selectedIds.length === 0) return;
    const newRoutine: Routine = {
      id: `custom_${Date.now()}`,
      name: cleanName,
      subtitle: "Rutina personalizada creada para tu progresión actual.",
      modality: draftModality,
      level: draftLevel,
      estimatedMinutes: Math.max(20, selectedIds.length * 10),
      focus: "Personalizada",
      isCustom: true,
      exercises: selectedIds.map((id) => {
        const ex = EXERCISE_MAP[id];
        return {
          exerciseId: id,
          sets: ex?.mastery.sets ?? 3,
          targetValue: ex?.mastery.targetValue ?? 10,
          targetWeightKg: ex?.mastery.targetWeightKg,
          restSeconds: ex?.level === "pro" ? 150 : 90,
        };
      }),
    };
    onCreateCustomRoutine(newRoutine);
    setDraftName("");
    setShowBuilder(false);
  }

  return (
    <div className="space-y-8">
      {/* Hero + 4-column metric summary strip */}
      <section className="space-y-6">
        <div className="flex flex-col justify-between gap-4 md:flex-row md:items-end">
          <div className="max-w-2xl space-y-1.5">
            <p className="text-xs font-medium text-zinc-500 dark:text-zinc-400">
              Progresión estructurada · Calistenia y Gimnasio
            </p>
            <h1 className="font-display text-4xl font-bold tracking-tight text-zinc-950 sm:text-5xl dark:text-white">
              Rutinas de Principiante a Pro
            </h1>
            <p className="text-sm leading-relaxed text-zinc-600 sm:text-base dark:text-zinc-400">
              Sesiones listas para entrenar hoy según tu nivel. Cada rutina selecciona los
              ejercicios clave del catálogo para que no tengas que planear desde cero.
            </p>
          </div>
          <button
            type="button"
            onClick={() => setShowBuilder(true)}
            className="flex min-h-[44px] items-center justify-center gap-2 self-start rounded-xl border border-zinc-300 bg-white px-4 py-2.5 text-sm font-semibold text-zinc-900 transition-colors hover:bg-zinc-50 whitespace-nowrap shrink-0 md:self-auto dark:border-zinc-700 dark:bg-[#13161C] dark:text-zinc-100 dark:hover:bg-[#1A1E26]"
          >
            <Plus className="h-4 w-4 text-orange-600 dark:text-orange-400" />
            <span>Crear rutina</span>
          </button>
        </div>

        {/* Full-width 4-column KPI strip */}
        <div className="grid grid-cols-2 divide-y divide-zinc-200 overflow-hidden rounded-2xl border border-zinc-200 bg-white sm:grid-cols-4 sm:divide-x sm:divide-y-0 dark:divide-zinc-800 dark:border-zinc-800 dark:bg-[#13161C]">
          <div className="p-4 sm:px-5 sm:py-4">
            <p className="text-xs text-zinc-500 dark:text-zinc-400">Tu nivel actual</p>
            <p className="font-display mt-1 text-2xl font-bold text-zinc-950 dark:text-white">
              {LEVEL_META[userLevel].label}
            </p>
            <p className="mt-0.5 text-xs text-zinc-500 dark:text-zinc-400">{LEVEL_META[userLevel].short}</p>
          </div>
          <div className="border-l border-zinc-200 p-4 sm:border-l-0 sm:px-5 sm:py-4 dark:border-zinc-800">
            <p className="text-xs text-zinc-500 dark:text-zinc-400">Esta semana</p>
            <p className="font-mono-num mt-1 text-2xl font-semibold text-zinc-950 dark:text-white">
              {sessionsThisWeek}
            </p>
            <p className="mt-0.5 text-xs text-zinc-500 dark:text-zinc-400">
              {sessionsThisWeek === 1 ? "sesión completada" : "sesiones completadas"}
            </p>
          </div>
          <div className="p-4 sm:px-5 sm:py-4">
            <p className="text-xs text-zinc-500 dark:text-zinc-400">Racha activa</p>
            <p className="font-mono-num mt-1 text-2xl font-semibold text-zinc-950 dark:text-white">
              {streakDays} {streakDays === 1 ? "día" : "días"}
            </p>
            <p className="mt-0.5 text-xs text-zinc-500 dark:text-zinc-400">Constancia continua</p>
          </div>
          <div className="border-l border-zinc-200 p-4 sm:border-l-0 sm:px-5 sm:py-4 dark:border-zinc-800">
            <p className="text-xs text-zinc-500 dark:text-zinc-400">Ejercicios dominados</p>
            <p className="font-mono-num mt-1 text-2xl font-semibold text-zinc-950 dark:text-white">
              {masteredCount}
              <span className="text-sm font-normal text-zinc-400 dark:text-zinc-500"> / {totalExercises}</span>
            </p>
            <p className="mt-0.5 text-xs text-zinc-500 dark:text-zinc-400">Criterio técnico cumplido</p>
          </div>
        </div>

        {/* Clear explanation: Routines (today's session) vs Full Catalog (all progressions) */}
        <div className="flex flex-col justify-between gap-4 rounded-2xl border border-zinc-200 bg-white p-5 sm:flex-row sm:items-center sm:px-6 dark:border-zinc-800 dark:bg-[#13161C]">
          <div className="space-y-1">
            <h2 className="text-sm font-semibold text-zinc-950 dark:text-white">
              ¿Por qué cada rutina solo incluye 4 a 6 ejercicios?
            </h2>
            <p className="max-w-3xl text-xs leading-relaxed text-zinc-600 sm:text-sm dark:text-zinc-400">
              Una <span className="font-semibold text-zinc-900 dark:text-zinc-100">Rutina</span> es una sesión
              práctica lista para completar en 35–65 min. El mapa completo con los{" "}
              <span className="font-mono-num font-semibold text-zinc-900 dark:text-zinc-100">{totalExercises}</span>{" "}
              ejercicios y todas las progresiones (de Base a Élite) vive en{" "}
              <span className="font-semibold text-zinc-900 dark:text-zinc-100">Catálogo</span>; además puedes
              combinar cualquiera usando «Crear rutina» o intercambiar de nivel en medio de la
              sesión.
            </p>
          </div>
          <button
            type="button"
            onClick={onGoToCatalog}
            className="flex min-h-[44px] items-center justify-center gap-2 self-start rounded-xl border border-zinc-300 bg-[#F6F7F9] px-4 py-2 text-xs font-semibold text-zinc-950 transition-colors hover:border-orange-500/60 hover:bg-white hover:text-orange-700 whitespace-nowrap shrink-0 sm:self-center dark:border-zinc-700 dark:bg-[#1A1E26] dark:text-zinc-100 dark:hover:border-orange-500/60 dark:hover:bg-[#232833] dark:hover:text-orange-400"
          >
            <BookOpen className="h-4 w-4 text-orange-600 dark:text-orange-400" />
            <span>Ver los {totalExercises} ejercicios</span>
            <ArrowRight className="h-3.5 w-3.5" />
          </button>
        </div>
      </section>

      {/* Active Workout Resume Bar */}
      {activeWorkout && (
        <section className="flex flex-col justify-between gap-4 rounded-2xl border border-zinc-800 bg-zinc-950 p-5 text-white sm:flex-row sm:items-center sm:px-6 dark:border-orange-500/30 dark:bg-[#171B22]">
          <div className="space-y-1">
            <p className="text-xs font-medium text-orange-400">
              Entrenamiento en curso ·{" "}
              {activeWorkout.exercises.reduce(
                (acc, ex) => acc + ex.sets.filter((s) => s.completed).length,
                0
              )}{" "}
              series registradas
            </p>
            <h2 className="font-display text-2xl font-bold tracking-tight">
              {activeWorkout.routineName}
            </h2>
          </div>
          <button
            type="button"
            onClick={onResumeWorkout}
            className="flex min-h-[44px] items-center justify-center gap-2 rounded-xl bg-orange-600 px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-orange-500 whitespace-nowrap shrink-0"
          >
            <span>Continuar entrenamiento</span>
            <ArrowRight className="h-4 w-4" />
          </button>
        </section>
      )}

      {/* Filter Toolbar */}
      <section className="flex flex-col gap-3 border-b border-zinc-200 pb-5 lg:flex-row lg:items-center lg:justify-between dark:border-zinc-800">
        <div className="flex flex-wrap items-center gap-1 rounded-xl bg-zinc-200/70 p-1 dark:bg-[#1A1E26]">
          {MODALITY_OPTIONS.map((opt) => {
            const active = modality === opt.value;
            return (
              <button
                key={opt.value}
                type="button"
                onClick={() => setModality(opt.value)}
                className={`min-h-[40px] rounded-lg px-3.5 py-1.5 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 ${
                  active
                    ? "bg-white text-zinc-950 shadow-xs dark:bg-[#2A303C] dark:text-white"
                    : "text-zinc-600 hover:text-zinc-950 dark:text-zinc-400 dark:hover:text-white"
                }`}
              >
                {opt.label}
              </button>
            );
          })}
        </div>

        <div className="flex flex-wrap items-center gap-1 rounded-xl bg-zinc-200/70 p-1 dark:bg-[#1A1E26]">
          {LEVEL_OPTIONS.map((opt) => {
            const active = level === opt.value;
            return (
              <button
                key={opt.value}
                type="button"
                onClick={() => setLevel(opt.value)}
                className={`min-h-[40px] rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 ${
                  active
                    ? "bg-white text-zinc-950 shadow-xs dark:bg-[#2A303C] dark:text-white"
                    : "text-zinc-600 hover:text-zinc-950 dark:text-zinc-400 dark:hover:text-white"
                }`}
              >
                {opt.label}
              </button>
            );
          })}
        </div>
      </section>

      {/* Routines Grid */}
      {filteredRoutines.length === 0 ? (
        <div className="rounded-2xl border border-zinc-200 bg-white px-6 py-12 text-center dark:border-zinc-800 dark:bg-[#13161C]">
          <p className="text-base font-semibold text-zinc-900 dark:text-white">
            No hay rutinas con ese filtro combinado
          </p>
          <p className="mt-1 text-sm text-zinc-500 dark:text-zinc-400">
            Prueba otra combinación o crea tu propia rutina personalizada.
          </p>
          <button
            type="button"
            onClick={() => {
              setModality("todas");
              setLevel("todos");
            }}
            className="mt-4 min-h-[44px] rounded-xl bg-zinc-950 px-4 py-2 text-sm font-semibold text-white hover:bg-zinc-800 dark:bg-white dark:text-zinc-950 dark:hover:bg-zinc-200"
          >
            Mostrar todas las rutinas
          </button>
        </div>
      ) : (
        <section className="grid grid-cols-1 gap-6 lg:grid-cols-2">
          {filteredRoutines.map((routine) => {
            const leadExercise =
              routine.exercises
                .map((item) => EXERCISE_MAP[item.exerciseId])
                .find((ex) => ex && (customImages[ex.id] || ex.defaultImage)) ||
              EXERCISE_MAP[routine.exercises[0]?.exerciseId];

            return (
              <article
                key={routine.id}
                className="flex flex-col justify-between overflow-hidden rounded-2xl border border-zinc-200 bg-white transition-colors hover:border-zinc-300 dark:border-zinc-800 dark:bg-[#13161C] dark:hover:border-zinc-700"
              >
                <div>
                  {/* Cover visual of lead exercise */}
                  {leadExercise && (
                    <div className="border-b border-zinc-200 dark:border-zinc-800">
                      <ExerciseArtwork
                        exercise={leadExercise}
                        customImage={customImages[leadExercise.id]}
                        aspectClass="aspect-[16/9]"
                        compact
                        onOpenPrompt={() => onOpenPromptModal(leadExercise)}
                      />
                    </div>
                  )}

                  <div className="space-y-4 p-5 sm:p-6">
                    {/* Clean unboxed metadata kicker */}
                    <div className="flex items-start justify-between gap-3">
                      <div className="min-w-0">
                        <div className="flex flex-wrap items-center gap-2 text-xs text-zinc-500 dark:text-zinc-400">
                          <span className="font-semibold text-orange-700 dark:text-orange-400">
                            {LEVEL_META[routine.level].label}
                          </span>
                          <span aria-hidden="true">·</span>
                          <span>
                            {routine.modality === "calistenia"
                              ? "Calistenia"
                              : routine.modality === "gimnasio"
                                ? "Gimnasio"
                                : "Híbrido"}
                          </span>
                          <span aria-hidden="true">·</span>
                          <span className="font-mono-num">{routine.estimatedMinutes} min</span>
                          <span aria-hidden="true">·</span>
                          <span className="font-mono-num">
                            {routine.exercises.length} ejercicios
                          </span>
                        </div>
                        <h2 className="font-display mt-1 text-2xl font-bold tracking-tight text-zinc-950 dark:text-white">
                          {routine.name}
                        </h2>
                        <p className="mt-1 text-sm text-zinc-600 dark:text-zinc-400">{routine.subtitle}</p>
                      </div>

                      {routine.isCustom && (
                        <button
                          type="button"
                          onClick={() => onDeleteCustomRoutine(routine.id)}
                          className="flex min-h-[40px] min-w-[40px] items-center justify-center rounded-xl text-zinc-400 hover:bg-red-50 hover:text-red-600 dark:text-zinc-500 dark:hover:bg-red-950/50 dark:hover:text-red-400"
                          aria-label={`Eliminar rutina ${routine.name}`}
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      )}
                    </div>

                    {/* Exercise breakdown list */}
                    <ul className="divide-y divide-zinc-100 border-t border-zinc-100 dark:divide-zinc-800/80 dark:border-zinc-800/80">
                      {routine.exercises.map((item) => {
                        const ex = EXERCISE_MAP[item.exerciseId];
                        if (!ex) return null;
                        const unit = ex.measurement === "time_sec" ? "s" : "reps";
                        return (
                          <li key={item.exerciseId}>
                            <button
                              type="button"
                              onClick={() => onOpenExerciseDetail(ex)}
                              className="flex min-h-[44px] w-full items-center justify-between gap-3 py-2 text-left transition-colors hover:text-orange-700 dark:hover:text-orange-400"
                            >
                              <span className="truncate text-sm font-medium text-zinc-800 dark:text-zinc-200">
                                {ex.name}
                              </span>
                              <span className="font-mono-num shrink-0 text-xs text-zinc-500 dark:text-zinc-400">
                                {item.sets} × {item.targetValue} {unit}
                                {item.targetWeightKg ? ` · ${item.targetWeightKg} kg` : ""}
                              </span>
                            </button>
                          </li>
                        );
                      })}
                    </ul>
                  </div>
                </div>

                {/* Action Footer */}
                <div className="border-t border-zinc-100 bg-[#F6F7F9]/60 px-5 py-3.5 sm:px-6 dark:border-zinc-800 dark:bg-[#181C24]">
                  <button
                    type="button"
                    onClick={() => onStartRoutine(routine)}
                    className="flex min-h-[44px] w-full items-center justify-center gap-2 rounded-xl bg-zinc-950 px-4 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-zinc-800 whitespace-nowrap dark:bg-white dark:text-zinc-950 dark:hover:bg-zinc-200"
                  >
                    <Play className="h-4 w-4" />
                    <span>Empezar rutina</span>
                  </button>
                </div>
              </article>
            );
          })}
        </section>
      )}

      {/* Custom Routine Builder Modal */}
      {showBuilder && (
        <div
          className="fixed inset-0 z-50 flex items-end justify-center bg-zinc-950/65 p-0 backdrop-blur-sm sm:items-center sm:p-4"
          onClick={() => setShowBuilder(false)}
          role="dialog"
          aria-modal="true"
          aria-labelledby="builder-title"
        >
          <div
            className="flex max-h-[90vh] w-full max-w-xl flex-col overflow-hidden rounded-t-3xl border border-transparent bg-white shadow-2xl sm:rounded-2xl dark:border-zinc-800 dark:bg-[#13161C]"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="mx-auto mt-2.5 h-1.5 w-10 rounded-full bg-zinc-200 sm:hidden dark:bg-zinc-700" />
            <div className="flex items-center justify-between border-b border-zinc-200 px-5 py-4 dark:border-zinc-800">
              <h2 id="builder-title" className="font-display text-2xl font-bold text-zinc-950 dark:text-white">
                Crear rutina personalizada
              </h2>
              <button
                type="button"
                onClick={() => setShowBuilder(false)}
                className="flex min-h-[44px] min-w-[44px] items-center justify-center rounded-xl text-zinc-500 hover:bg-zinc-100 dark:text-zinc-400 dark:hover:bg-zinc-800 dark:hover:text-white"
                aria-label="Cerrar creador"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="flex-1 space-y-4 overflow-y-auto px-5 py-4">
              <div className="space-y-1.5">
                <label className="text-xs font-semibold text-zinc-700 dark:text-zinc-300">
                  Nombre de la rutina
                </label>
                <input
                  type="text"
                  value={draftName}
                  onChange={(e) => setDraftName(e.target.value)}
                  placeholder="Ej: Mi sesión de tirón y core"
                  className="min-h-[44px] w-full rounded-xl border border-zinc-200 bg-white px-3.5 text-sm text-zinc-900 placeholder:text-zinc-400 focus:border-orange-500 focus:outline-none dark:border-zinc-700 dark:bg-[#1A1E26] dark:text-zinc-100 dark:placeholder:text-zinc-500"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1.5">
                  <label className="text-xs font-semibold text-zinc-700 dark:text-zinc-300">Modalidad</label>
                  <select
                    value={draftModality}
                    onChange={(e) => setDraftModality(e.target.value as RoutineModality)}
                    className="min-h-[44px] w-full rounded-xl border border-zinc-200 bg-white px-3 text-sm text-zinc-900 dark:border-zinc-700 dark:bg-[#1A1E26] dark:text-zinc-100"
                  >
                    <option value="calistenia">Calistenia</option>
                    <option value="gimnasio">Gimnasio</option>
                    <option value="hibrido">Híbrido</option>
                  </select>
                </div>
                <div className="space-y-1.5">
                  <label className="text-xs font-semibold text-zinc-700 dark:text-zinc-300">Nivel</label>
                  <select
                    value={draftLevel}
                    onChange={(e) => setDraftLevel(e.target.value as SkillLevel)}
                    className="min-h-[44px] w-full rounded-xl border border-zinc-200 bg-white px-3 text-sm text-zinc-900 dark:border-zinc-700 dark:bg-[#1A1E26] dark:text-zinc-100"
                  >
                    <option value="principiante">Principiante</option>
                    <option value="intermedio">Intermedio</option>
                    <option value="avanzado">Avanzado</option>
                    <option value="pro">Pro</option>
                  </select>
                </div>
              </div>

              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <label className="text-xs font-semibold text-zinc-700 dark:text-zinc-300">
                    Ejercicios ({selectedIds.length} seleccionados)
                  </label>
                </div>
                <input
                  type="text"
                  value={builderFilter}
                  onChange={(e) => setBuilderFilter(e.target.value)}
                  placeholder="Filtrar ejercicios por nombre o músculo..."
                  className="min-h-[40px] w-full rounded-xl border border-zinc-200 bg-white px-3 text-xs text-zinc-900 placeholder:text-zinc-400 focus:border-orange-500 focus:outline-none dark:border-zinc-700 dark:bg-[#1A1E26] dark:text-zinc-100 dark:placeholder:text-zinc-500"
                />
                <div className="max-h-60 divide-y divide-zinc-100 overflow-y-auto rounded-xl border border-zinc-200 dark:divide-zinc-800 dark:border-zinc-800">
                  {builderExercises.map((ex) => {
                    const checked = selectedIds.includes(ex.id);
                    return (
                      <button
                        key={ex.id}
                        type="button"
                        onClick={() => toggleBuilderExercise(ex.id)}
                        className={`flex min-h-[48px] w-full items-center justify-between gap-3 px-3.5 py-2 text-left transition-colors ${
                          checked
                            ? "bg-orange-50/70 dark:bg-orange-500/10"
                            : "hover:bg-zinc-50 dark:hover:bg-[#1A1E26]"
                        }`}
                      >
                        <div className="min-w-0">
                          <p className="truncate text-sm font-medium text-zinc-900 dark:text-zinc-100">{ex.name}</p>
                          <p className="text-xs text-zinc-500 dark:text-zinc-400">
                            {ex.discipline === "calistenia" ? "Calistenia" : "Gimnasio"} ·{" "}
                            {LEVEL_META[ex.level].label}
                          </p>
                        </div>
                        <span
                          className={`font-mono-num shrink-0 text-xs font-semibold ${
                            checked ? "text-orange-700 dark:text-orange-400" : "text-zinc-400 dark:text-zinc-500"
                          }`}
                        >
                          {checked ? "Incluido" : "Añadir"}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>

            <div className="flex items-center justify-end gap-2.5 border-t border-zinc-200 bg-[#F6F7F9] px-5 py-3.5 dark:border-zinc-800 dark:bg-[#181C24]">
              <button
                type="button"
                onClick={() => setShowBuilder(false)}
                className="min-h-[44px] rounded-xl px-4 text-sm font-semibold text-zinc-700 hover:bg-zinc-200/70 dark:text-zinc-300 dark:hover:bg-zinc-800"
              >
                Cancelar
              </button>
              <button
                type="button"
                disabled={!draftName.trim() || selectedIds.length === 0}
                onClick={handleSaveCustomRoutine}
                className="min-h-[44px] rounded-xl bg-zinc-950 px-5 text-sm font-semibold text-white transition-colors hover:bg-zinc-800 disabled:opacity-40 dark:bg-white dark:text-zinc-950 dark:hover:bg-zinc-200"
              >
                Guardar rutina
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
