import { useMemo, useRef, useState } from "react";
import {
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  Download,
  Play,
  Upload,
} from "lucide-react";
import { EXERCISE_MAP, EXERCISES } from "../data/exercises";
import {
  CompletedWorkout,
  ExerciseStat,
  LEVEL_META,
  Routine,
  SkillLevel,
  UserWorkoutState,
} from "../types";

interface ProgressViewProps {
  state: UserWorkoutState;
  routines: Routine[];
  onRepeatWorkout: (workout: CompletedWorkout) => void;
  onImportState: (next: UserWorkoutState) => void;
}

const LEVELS: SkillLevel[] = ["principiante", "intermedio", "avanzado", "pro"];

function formatDateShort(ts: number): string {
  return new Intl.DateTimeFormat("es-ES", {
    day: "numeric",
    month: "short",
  }).format(new Date(ts));
}

function formatDateFull(ts: number): string {
  return new Intl.DateTimeFormat("es-ES", {
    weekday: "short",
    day: "numeric",
    month: "short",
    hour: "2-digit",
    minute: "2-digit",
  }).format(new Date(ts));
}

export function ProgressView({
  state,
  onRepeatWorkout,
  onImportState,
}: ProgressViewProps) {
  const trainedExerciseIds = useMemo(
    () => Object.keys(state.exerciseStats),
    [state.exerciseStats]
  );

  const [selectedExId, setSelectedExId] = useState<string>(
    () => trainedExerciseIds[0] ?? "standard-pushup"
  );
  const [expandedWorkoutId, setExpandedWorkoutId] = useState<string | null>(null);
  const [backupMessage, setBackupMessage] = useState<string | null>(null);
  const importInputRef = useRef<HTMLInputElement | null>(null);

  const activeSelectedExId =
    trainedExerciseIds.includes(selectedExId)
      ? selectedExId
      : trainedExerciseIds[0] ?? "standard-pushup";

  const selectedExercise = EXERCISE_MAP[activeSelectedExId];
  const selectedStat: ExerciseStat | undefined = state.exerciseStats[activeSelectedExId];

  // Last 28 days activity calendar
  const calendarDays = useMemo(() => {
    const trainedMap = new Map<string, number>();
    for (const wk of state.workouts) {
      const d = new Date(wk.completedAt);
      const key = `${d.getFullYear()}-${d.getMonth()}-${d.getDate()}`;
      trainedMap.set(key, (trainedMap.get(key) ?? 0) + 1);
    }

    const days: Array<{ key: string; label: string; dayNum: number; count: number; isToday: boolean }> = [];
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    for (let i = 27; i >= 0; i--) {
      const d = new Date(today);
      d.setDate(today.getDate() - i);
      const key = `${d.getFullYear()}-${d.getMonth()}-${d.getDate()}`;
      const weekday = new Intl.DateTimeFormat("es-ES", { weekday: "narrow" }).format(d);
      days.push({
        key,
        label: weekday.toUpperCase(),
        dayNum: d.getDate(),
        count: trainedMap.get(key) ?? 0,
        isToday: i === 0,
      });
    }
    return days;
  }, [state.workouts]);

  const totalSetsLogged = useMemo(
    () => state.workouts.reduce((acc, w) => acc + w.totalCompletedSets, 0),
    [state.workouts]
  );

  const masteredCount = useMemo(
    () => Object.values(state.exerciseStats).filter((s) => s.mastered).length,
    [state.exerciseStats]
  );

  // Build SVG trend chart points
  const chartData = useMemo(() => {
    if (!selectedStat || selectedStat.history.length === 0 || !selectedExercise) return null;
    const isWeighted = selectedExercise.measurement === "weight_reps";
    const points = selectedStat.history.map((h) => ({
      date: formatDateShort(h.date),
      value: isWeighted ? h.bestWeightKg : h.bestValue,
      secondary: isWeighted ? `${h.bestValue} reps` : `${h.completedSets} series`,
    }));
    const maxVal = Math.max(...points.map((p) => p.value), 1);
    const minVal = Math.min(...points.map((p) => p.value), 0);
    const range = Math.max(maxVal - minVal, 1);

    const width = 520;
    const height = 160;
    const padX = 28;
    const padY = 20;
    const coords = points.map((p, i) => {
      const x =
        points.length === 1
          ? width / 2
          : padX + (i / (points.length - 1)) * (width - padX * 2);
      const y = height - padY - ((p.value - minVal) / range) * (height - padY * 2);
      return { ...p, x, y };
    });

    const linePath = coords
      .map((c, idx) => `${idx === 0 ? "M" : "L"} ${c.x.toFixed(1)} ${c.y.toFixed(1)}`)
      .join(" ");

    return {
      width,
      height,
      coords,
      linePath,
      unit: isWeighted ? "kg" : selectedExercise.measurement === "time_sec" ? "s" : "reps",
    };
  }, [selectedStat, selectedExercise]);

  function handleExportBackup() {
    const blob = new Blob([JSON.stringify(state, null, 2)], {
      type: "application/json",
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `kinetik-respaldo-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
    setBackupMessage("Respaldo JSON descargado.");
  }

  function handleImportFile(file: File) {
    const reader = new FileReader();
    reader.onload = () => {
      try {
        const parsed = JSON.parse(String(reader.result)) as UserWorkoutState;
        if (!parsed || typeof parsed !== "object" || !Array.isArray(parsed.workouts)) {
          throw new Error("Archivo inválido");
        }
        onImportState({
          activeWorkout: parsed.activeWorkout ?? null,
          workouts: parsed.workouts,
          exerciseStats: parsed.exerciseStats ?? {},
          customRoutines: Array.isArray(parsed.customRoutines) ? parsed.customRoutines : [],
          soundEnabled: typeof parsed.soundEnabled === "boolean" ? parsed.soundEnabled : true,
        });
        setBackupMessage("Historial importado correctamente.");
      } catch {
        setBackupMessage("El archivo JSON no tiene un formato válido de Kinetik.");
      }
    };
    reader.readAsText(file);
  }

  return (
    <div className="space-y-8">
      {/* Header */}
      <section className="space-y-1.5">
        <p className="text-xs font-medium text-zinc-500 dark:text-zinc-400">
          Seguimiento local · Fase 2 incluirá sincronización con cuenta de Gmail
        </p>
        <h1 className="font-display text-4xl font-bold tracking-tight text-zinc-950 sm:text-5xl dark:text-white">
          Progreso e Historial
        </h1>
      </section>

      {/* Summary KPIs */}
      <section className="grid grid-cols-2 divide-y divide-zinc-200 overflow-hidden rounded-2xl border border-zinc-200 bg-white sm:grid-cols-4 sm:divide-x sm:divide-y-0 dark:divide-zinc-800 dark:border-zinc-800 dark:bg-[#13161C]">
        <div className="p-4 sm:px-5">
          <p className="text-xs text-zinc-500 dark:text-zinc-400">Sesiones registradas</p>
          <p className="font-mono-num mt-1 text-2xl font-semibold text-zinc-950 dark:text-white">
            {state.workouts.length}
          </p>
        </div>
        <div className="border-l border-zinc-200 p-4 sm:border-l-0 sm:px-5 dark:border-zinc-800">
          <p className="text-xs text-zinc-500 dark:text-zinc-400">Series completadas</p>
          <p className="font-mono-num mt-1 text-2xl font-semibold text-zinc-950 dark:text-white">
            {totalSetsLogged}
          </p>
        </div>
        <div className="p-4 sm:px-5">
          <p className="text-xs text-zinc-500 dark:text-zinc-400">Ejercicios dominados</p>
          <p className="font-mono-num mt-1 text-2xl font-semibold text-zinc-950 dark:text-white">
            {masteredCount}
            <span className="text-sm font-normal text-zinc-400 dark:text-zinc-500"> / {EXERCISES.length}</span>
          </p>
        </div>
        <div className="border-l border-zinc-200 p-4 sm:border-l-0 sm:px-5 dark:border-zinc-800">
          <p className="text-xs text-zinc-500 dark:text-zinc-400">Ejercicios entrenados</p>
          <p className="font-mono-num mt-1 text-2xl font-semibold text-zinc-950 dark:text-white">
            {trainedExerciseIds.length}
          </p>
        </div>
      </section>

      {/* Activity Calendar + Beginner-to-Pro Mastery Ladder */}
      <section className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <div className="rounded-2xl border border-zinc-200 bg-white p-5 sm:p-6 lg:col-span-7 dark:border-zinc-800 dark:bg-[#13161C]">
          <div className="flex items-center justify-between">
            <h2 className="text-base font-semibold text-zinc-950 dark:text-white">
              Actividad últimos 28 días
            </h2>
            <span className="text-xs text-zinc-500 dark:text-zinc-400">
              Días entrenados:{" "}
              <span className="font-mono-num font-semibold text-zinc-900 dark:text-white">
                {calendarDays.filter((d) => d.count > 0).length}
              </span>
            </span>
          </div>

          <div className="mt-4 grid grid-cols-7 gap-2">
            {calendarDays.map((day) => (
              <div
                key={day.key}
                className={`flex flex-col items-center justify-center rounded-xl border py-2.5 text-center ${
                  day.count > 0
                    ? "border-orange-500 bg-orange-600 text-white"
                    : day.isToday
                      ? "border-zinc-900 bg-white text-zinc-950 dark:border-zinc-300 dark:bg-[#1A1E26] dark:text-white"
                      : "border-zinc-100 bg-[#F6F7F9] text-zinc-500 dark:border-zinc-800/80 dark:bg-[#1A1E26]/70 dark:text-zinc-400"
                }`}
                title={`${day.dayNum}: ${day.count} sesión(es)`}
              >
                <span className="text-[10px] opacity-75">{day.label}</span>
                <span className="font-mono-num mt-0.5 text-xs font-semibold">
                  {day.dayNum}
                </span>
              </div>
            ))}
          </div>
        </div>

        <div className="rounded-2xl border border-zinc-200 bg-white p-5 sm:p-6 lg:col-span-5 dark:border-zinc-800 dark:bg-[#13161C]">
          <h2 className="text-base font-semibold text-zinc-950 dark:text-white">
            Dominio de Principiante a Pro
          </h2>
          <p className="mt-1 text-xs text-zinc-500 dark:text-zinc-400">
            Alcanza la meta técnica de cada ejercicio para avanzar en el mapa.
          </p>

          <div className="mt-5 space-y-4">
            {LEVELS.map((lvl) => {
              const lvlExercises = EXERCISES.filter((e) => e.level === lvl);
              const done = lvlExercises.filter((e) => state.exerciseStats[e.id]?.mastered).length;
              const pct = lvlExercises.length > 0 ? Math.round((done / lvlExercises.length) * 100) : 0;
              return (
                <div key={lvl} className="space-y-1.5">
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-semibold text-zinc-900 dark:text-zinc-100">{LEVEL_META[lvl].label}</span>
                    <span className="font-mono-num text-zinc-600 dark:text-zinc-400">
                      {done} / {lvlExercises.length} ({pct}%)
                    </span>
                  </div>
                  <div className="h-2 w-full overflow-hidden rounded-full bg-zinc-100 dark:bg-zinc-800">
                    <div
                      className="h-full rounded-full bg-orange-600 transition-all duration-300 dark:bg-orange-500"
                      style={{ width: `${pct}%` }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Evolution Chart & Personal Records */}
      <section className="rounded-2xl border border-zinc-200 bg-white p-5 sm:p-6 dark:border-zinc-800 dark:bg-[#13161C]">
        <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
          <div>
            <h2 className="text-base font-semibold text-zinc-950 dark:text-white">
              Evolución por ejercicio
            </h2>
            <p className="text-xs text-zinc-500 dark:text-zinc-400">
              Compara tu mejor marca por sesión para confirmar sobrecarga progresiva.
            </p>
          </div>

          {trainedExerciseIds.length > 0 && (
            <select
              value={activeSelectedExId}
              onChange={(e) => setSelectedExId(e.target.value)}
              className="min-h-[44px] rounded-xl border border-zinc-200 bg-[#F6F7F9] px-3.5 text-sm font-semibold text-zinc-900 dark:border-zinc-700 dark:bg-[#1A1E26] dark:text-zinc-100"
            >
              {trainedExerciseIds.map((id) => (
                <option key={id} value={id}>
                  {EXERCISE_MAP[id]?.name ?? id}
                </option>
              ))}
            </select>
          )}
        </div>

        {!chartData || !selectedExercise ? (
          <div className="mt-6 rounded-xl border border-dashed border-zinc-200 bg-[#F6F7F9]/60 px-6 py-10 text-center dark:border-zinc-800 dark:bg-[#1A1E26]/60">
            <p className="text-sm font-medium text-zinc-700 dark:text-zinc-300">
              Completa tu primer entrenamiento para ver la gráfica de evolución aquí.
            </p>
          </div>
        ) : (
          <div className="mt-5 space-y-4">
            <div className="flex flex-wrap items-center gap-4 text-xs text-zinc-600 dark:text-zinc-400">
              <span>
                Mejor marca:{" "}
                <strong className="font-mono-num text-zinc-950 dark:text-white">
                  {selectedExercise.measurement === "weight_reps"
                    ? `${selectedStat.bestWeightKg} kg × ${selectedStat.bestValue} reps`
                    : `${selectedStat.bestValue} ${chartData.unit}`}
                </strong>
              </span>
              <span aria-hidden="true">·</span>
              <span>Meta: {selectedExercise.mastery.label}</span>
              {selectedStat.mastered && (
                <>
                  <span aria-hidden="true">·</span>
                  <span className="inline-flex items-center gap-1 font-semibold text-emerald-700 dark:text-emerald-400">
                    <CheckCircle2 className="h-3.5 w-3.5" />
                    Dominado
                  </span>
                </>
              )}
            </div>

            <div className="overflow-x-auto">
              <svg
                viewBox={`0 0 ${chartData.width} ${chartData.height}`}
                className="h-44 w-full min-w-[320px]"
                role="img"
                aria-label={`Gráfica de progreso de ${selectedExercise.name}`}
              >
                <line
                  x1="20"
                  y1={chartData.height - 20}
                  x2={chartData.width - 20}
                  y2={chartData.height - 20}
                  className="stroke-zinc-200 dark:stroke-zinc-800"
                  strokeWidth="1"
                />
                {chartData.coords.length > 1 && (
                  <path
                    d={chartData.linePath}
                    fill="none"
                    stroke="#EA580C"
                    strokeWidth="2.5"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                )}
                {chartData.coords.map((pt, idx) => (
                  <g key={idx}>
                    <circle
                      cx={pt.x}
                      cy={pt.y}
                      r="4.5"
                      className="fill-zinc-950 stroke-white dark:fill-white dark:stroke-[#13161C]"
                      strokeWidth="2"
                    />
                    <text
                      x={pt.x}
                      y={pt.y - 10}
                      textAnchor="middle"
                      className="fill-zinc-900 font-mono text-[10px] font-semibold dark:fill-zinc-100"
                    >
                      {pt.value}
                      {chartData.unit}
                    </text>
                    <text
                      x={pt.x}
                      y={chartData.height - 5}
                      textAnchor="middle"
                      className="fill-zinc-500 text-[10px] dark:fill-zinc-400"
                    >
                      {pt.date}
                    </text>
                  </g>
                ))}
              </svg>
            </div>
          </div>
        )}
      </section>

      {/* Workout History List */}
      <section className="space-y-3">
        <h2 className="font-display text-2xl font-bold text-zinc-950 dark:text-white">
          Historial de sesiones
        </h2>

        {state.workouts.length === 0 ? (
          <div className="rounded-2xl border border-zinc-200 bg-white px-6 py-10 text-center text-sm text-zinc-500 dark:border-zinc-800 dark:bg-[#13161C] dark:text-zinc-400">
            Aún no has completado sesiones. Inicia una rutina desde la pestaña Rutinas para comenzar tu historial.
          </div>
        ) : (
          <div className="divide-y divide-zinc-200 overflow-hidden rounded-2xl border border-zinc-200 bg-white dark:divide-zinc-800 dark:border-zinc-800 dark:bg-[#13161C]">
            {state.workouts.map((wk) => {
              const expanded = expandedWorkoutId === wk.id;
              return (
                <div key={wk.id} className="p-4 sm:px-6">
                  <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
                    <button
                      type="button"
                      onClick={() => setExpandedWorkoutId(expanded ? null : wk.id)}
                      className="flex flex-1 items-start justify-between gap-3 text-left"
                    >
                      <div>
                        <p className="text-xs text-zinc-500 dark:text-zinc-400">
                          {formatDateFull(wk.completedAt)} · {LEVEL_META[wk.level].label} ·{" "}
                          <span className="font-mono-num">{wk.durationMinutes} min</span> ·{" "}
                          <span className="font-mono-num">{wk.totalCompletedSets} series</span>
                        </p>
                        <h3 className="mt-0.5 text-base font-semibold text-zinc-950 dark:text-white">
                          {wk.routineName}
                        </h3>
                      </div>
                      {expanded ? (
                        <ChevronUp className="mt-1 h-4 w-4 shrink-0 text-zinc-400 dark:text-zinc-500" />
                      ) : (
                        <ChevronDown className="mt-1 h-4 w-4 shrink-0 text-zinc-400 dark:text-zinc-500" />
                      )}
                    </button>

                    <button
                      type="button"
                      onClick={() => onRepeatWorkout(wk)}
                      className="flex min-h-[40px] items-center justify-center gap-1.5 self-start rounded-xl border border-zinc-200 bg-white px-3.5 text-xs font-semibold text-zinc-800 hover:bg-zinc-50 whitespace-nowrap sm:self-auto dark:border-zinc-700 dark:bg-[#1A1E26] dark:text-zinc-200 dark:hover:bg-zinc-800"
                    >
                      <Play className="h-3.5 w-3.5 text-orange-600 dark:text-orange-400" />
                      <span>Repetir</span>
                    </button>
                  </div>

                  {expanded && (
                    <div className="mt-4 space-y-2 border-t border-zinc-100 pt-3 dark:border-zinc-800/80">
                      {wk.exercises.map((exLog, idx) => {
                        const ex = EXERCISE_MAP[exLog.exerciseId];
                        if (!ex) return null;
                        const completed = exLog.sets.filter((s) => s.completed);
                        if (completed.length === 0) return null;
                        const unit = ex.measurement === "time_sec" ? "s" : "reps";
                        return (
                          <div
                            key={`${exLog.exerciseId}_${idx}`}
                            className="flex flex-wrap items-center justify-between gap-2 text-xs"
                          >
                            <span className="font-medium text-zinc-800 dark:text-zinc-200">{ex.name}</span>
                            <span className="font-mono-num text-zinc-500 dark:text-zinc-400">
                              {completed
                                .map((s) =>
                                  ex.measurement === "weight_reps"
                                    ? `${s.weightKg}kg×${s.value}`
                                    : `${s.value}${unit}`
                                )
                                .join(" · ")}
                            </span>
                          </div>
                        );
                      })}
                      {wk.notes && (
                        <p className="pt-2 text-xs italic text-zinc-500 dark:text-zinc-400">
                          Notas: {wk.notes}
                        </p>
                      )}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </section>

      {/* Local Data Backup & Phase 2 Note */}
      <section className="flex flex-col justify-between gap-4 rounded-2xl border border-zinc-200 bg-white p-5 sm:flex-row sm:items-center sm:px-6 dark:border-zinc-800 dark:bg-[#13161C]">
        <div className="space-y-1">
          <h3 className="text-sm font-semibold text-zinc-950 dark:text-white">
            Respaldo local de tus datos
          </h3>
          <p className="text-xs text-zinc-500 dark:text-zinc-400">
            Exporta o importa tu historial en JSON mientras activamos el inicio de sesión con Gmail en Fase 2.
          </p>
          {backupMessage && (
            <p className="text-xs font-semibold text-orange-700 dark:text-orange-400">{backupMessage}</p>
          )}
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <input
            ref={importInputRef}
            type="file"
            accept="application/json"
            className="hidden"
            onChange={(e) => {
              const file = e.target.files?.[0];
              if (file) {
                handleImportFile(file);
                e.target.value = "";
              }
            }}
          />
          <button
            type="button"
            onClick={handleExportBackup}
            className="flex min-h-[44px] items-center gap-1.5 rounded-xl border border-zinc-200 bg-white px-4 text-xs font-semibold text-zinc-800 hover:bg-zinc-50 whitespace-nowrap dark:border-zinc-700 dark:bg-[#1A1E26] dark:text-zinc-200 dark:hover:bg-zinc-800"
          >
            <Download className="h-3.5 w-3.5" />
            <span>Exportar JSON</span>
          </button>
          <button
            type="button"
            onClick={() => importInputRef.current?.click()}
            className="flex min-h-[44px] items-center gap-1.5 rounded-xl border border-zinc-200 bg-white px-4 text-xs font-semibold text-zinc-800 hover:bg-zinc-50 whitespace-nowrap dark:border-zinc-700 dark:bg-[#1A1E26] dark:text-zinc-200 dark:hover:bg-zinc-800"
          >
            <Upload className="h-3.5 w-3.5" />
            <span>Importar JSON</span>
          </button>
        </div>
      </section>
    </div>
  );
}
