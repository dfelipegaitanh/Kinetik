import { useMemo, useState } from "react";
import { ArrowRight, CheckCircle2, Search, Sparkles } from "lucide-react";
import { EXERCISE_MAP, EXERCISES } from "../data/exercises";
import {
  Discipline,
  Exercise,
  ExerciseStat,
  LEVEL_META,
  MovementTrack,
  SkillLevel,
  TRACK_META,
} from "../types";
import { ExerciseArtwork } from "./ExerciseArtwork";

interface CatalogViewProps {
  exerciseStats: Record<string, ExerciseStat>;
  customImages: Record<string, string>;
  onOpenExerciseDetail: (exercise: Exercise) => void;
  onOpenPromptModal: (exercise: Exercise) => void;
}

const LEVELS: SkillLevel[] = ["principiante", "intermedio", "avanzado", "pro"];
const TRACKS: MovementTrack[] = ["empuje", "tiron", "pierna", "core"];

export function CatalogView({
  exerciseStats,
  customImages,
  onOpenExerciseDetail,
  onOpenPromptModal,
}: CatalogViewProps) {
  const [viewMode, setViewMode] = useState<"grid" | "tree">("grid");
  const [search, setSearch] = useState("");
  const [discipline, setDiscipline] = useState<Discipline | "todas">("todas");
  const [level, setLevel] = useState<SkillLevel | "todos">("todos");
  const [track, setTrack] = useState<MovementTrack | "todos">("todos");

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return EXERCISES.filter((ex) => {
      if (discipline !== "todas" && ex.discipline !== discipline) return false;
      if (level !== "todos" && ex.level !== level) return false;
      if (track !== "todos" && ex.track !== track) return false;
      if (!q) return true;
      return (
        ex.name.toLowerCase().includes(q) ||
        ex.englishName.toLowerCase().includes(q) ||
        ex.primaryMuscles.some((m) => m.toLowerCase().includes(q)) ||
        ex.equipment.toLowerCase().includes(q)
      );
    });
  }, [search, discipline, level, track]);

  const customCount = Object.keys(customImages).length;
  const preGeneratedCount = EXERCISES.filter((e) => Boolean(e.defaultImage)).length;

  return (
    <div className="space-y-6">
      {/* Header */}
      <section className="flex flex-col justify-between gap-4 md:flex-row md:items-end">
        <div className="max-w-2xl space-y-1.5">
          <p className="text-xs font-medium text-zinc-500">
            Catálogo curado · {EXERCISES.length} ejercicios · {preGeneratedCount + customCount} con ilustración visual
          </p>
          <h1 className="font-display text-4xl font-bold tracking-tight text-zinc-950 sm:text-5xl">
            Biblioteca y Árbol de Progresiones
          </h1>
          <p className="text-sm text-zinc-600">
            Toca <span className="font-semibold text-zinc-900">Prompt Nano Banana</span> en
            cualquier tarjeta para copiar el prompt exacto de ese ejercicio y subir tu propia imagen generada.
          </p>
        </div>

        {/* View switcher */}
        <div className="flex items-center gap-1 self-start rounded-xl bg-zinc-200/70 p-1 md:self-auto">
          <button
            type="button"
            onClick={() => setViewMode("grid")}
            className={`min-h-[40px] rounded-lg px-3.5 text-xs font-semibold transition-colors whitespace-nowrap ${
              viewMode === "grid"
                ? "bg-white text-zinc-950 shadow-xs"
                : "text-zinc-600 hover:text-zinc-950"
            }`}
          >
            Cuadrícula visual
          </button>
          <button
            type="button"
            onClick={() => setViewMode("tree")}
            className={`min-h-[40px] rounded-lg px-3.5 text-xs font-semibold transition-colors whitespace-nowrap ${
              viewMode === "tree"
                ? "bg-white text-zinc-950 shadow-xs"
                : "text-zinc-600 hover:text-zinc-950"
            }`}
          >
            Mapa de progresiones
          </button>
        </div>
      </section>

      {/* Search & Filters */}
      <section className="space-y-3 border-b border-zinc-200 pb-5">
        <div className="flex flex-col gap-3 lg:flex-row lg:items-center">
          <div className="relative flex-1">
            <Search className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-zinc-400" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Buscar ejercicio, músculo o equipamiento (ej. dominadas, pecho, barra)..."
              className="min-h-[44px] w-full rounded-xl border border-zinc-200 bg-white pr-4 pl-10 text-sm text-zinc-900 placeholder:text-zinc-400 focus:border-orange-500 focus:outline-none"
            />
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <div className="flex items-center gap-1 rounded-xl bg-zinc-200/70 p-1">
              {(["todas", "calistenia", "gimnasio"] as const).map((item) => (
                <button
                  key={item}
                  type="button"
                  onClick={() => setDiscipline(item)}
                  className={`min-h-[38px] rounded-lg px-3 text-xs font-semibold transition-colors whitespace-nowrap ${
                    discipline === item
                      ? "bg-white text-zinc-950 shadow-xs"
                      : "text-zinc-600 hover:text-zinc-950"
                  }`}
                >
                  {item === "todas" ? "Todo" : item === "calistenia" ? "Calistenia" : "Gimnasio"}
                </button>
              ))}
            </div>

            {viewMode === "grid" && (
              <select
                value={level}
                onChange={(e) => setLevel(e.target.value as SkillLevel | "todos")}
                aria-label="Filtrar por nivel"
                className="min-h-[44px] rounded-xl border border-zinc-200 bg-white px-3 text-xs font-semibold text-zinc-800"
              >
                <option value="todos">Todos los niveles</option>
                {LEVELS.map((lvl) => (
                  <option key={lvl} value={lvl}>
                    {LEVEL_META[lvl].label}
                  </option>
                ))}
              </select>
            )}

            <select
              value={track}
              onChange={(e) => setTrack(e.target.value as MovementTrack | "todos")}
              aria-label="Filtrar por patrón de movimiento"
              className="min-h-[44px] rounded-xl border border-zinc-200 bg-white px-3 text-xs font-semibold text-zinc-800"
            >
              <option value="todos">Todos los patrones</option>
              {TRACKS.map((t) => (
                <option key={t} value={t}>
                  {TRACK_META[t].label}
                </option>
              ))}
            </select>
          </div>
        </div>
      </section>

      {/* Grid View */}
      {viewMode === "grid" ? (
        filtered.length === 0 ? (
          <div className="rounded-2xl border border-zinc-200 bg-white px-6 py-12 text-center">
            <p className="text-base font-semibold text-zinc-900">
              No encontramos ejercicios con esa búsqueda
            </p>
            <button
              type="button"
              onClick={() => {
                setSearch("");
                setDiscipline("todas");
                setLevel("todos");
                setTrack("todos");
              }}
              className="mt-3 min-h-[44px] rounded-xl bg-zinc-950 px-4 text-sm font-semibold text-white hover:bg-zinc-800"
            >
              Limpiar filtros
            </button>
          </div>
        ) : (
          <section className="grid grid-cols-1 gap-5 md:grid-cols-2 xl:grid-cols-3">
            {filtered.map((ex) => {
              const stat = exerciseStats[ex.id];
              const nextStep = ex.unlocks[0] ? EXERCISE_MAP[ex.unlocks[0]] : undefined;
              return (
                <article
                  key={ex.id}
                  className="flex flex-col overflow-hidden rounded-2xl border border-zinc-200 bg-white transition-colors hover:border-zinc-300"
                >
                  <div
                    onClick={() => onOpenExerciseDetail(ex)}
                    className="cursor-pointer border-b border-zinc-200"
                  >
                    <ExerciseArtwork
                      exercise={ex}
                      customImage={customImages[ex.id]}
                      compact
                      onOpenPrompt={() => onOpenPromptModal(ex)}
                    />
                  </div>

                  <div className="flex flex-1 flex-col justify-between p-4 sm:p-5">
                    <div>
                      <div className="flex flex-wrap items-center gap-1.5 text-xs text-zinc-500">
                        <span className="font-semibold text-orange-700">
                          {LEVEL_META[ex.level].label}
                        </span>
                        <span aria-hidden="true">·</span>
                        <span>{ex.discipline === "calistenia" ? "Calistenia" : "Gimnasio"}</span>
                        <span aria-hidden="true">·</span>
                        <span className="truncate">{ex.primaryMuscles[0]}</span>
                      </div>

                      <button
                        type="button"
                        onClick={() => onOpenExerciseDetail(ex)}
                        className="mt-1 text-left"
                      >
                        <h3 className="font-display text-2xl font-bold tracking-tight text-zinc-950 hover:text-orange-700">
                          {ex.name}
                        </h3>
                      </button>

                      <p className="font-mono-num mt-1.5 text-xs text-zinc-600">
                        Meta: {ex.mastery.label}
                      </p>

                      {nextStep && (
                        <p className="mt-1 text-xs text-zinc-500">
                          Siguiente: <span className="font-medium text-zinc-700">{nextStep.name}</span>
                        </p>
                      )}
                    </div>

                    <div className="mt-4 flex items-center justify-between gap-2 border-t border-zinc-100 pt-3">
                      <span
                        className={`inline-flex items-center gap-1 text-xs font-semibold ${
                          stat?.mastered
                            ? "text-emerald-700"
                            : stat
                              ? "text-zinc-700"
                              : "text-zinc-400"
                        }`}
                      >
                        {stat?.mastered && <CheckCircle2 className="h-3.5 w-3.5" />}
                        <span>
                          {stat?.mastered
                            ? "Dominado"
                            : stat
                              ? "En progreso"
                              : "Sin registrar"}
                        </span>
                      </span>

                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => onOpenPromptModal(ex)}
                          className="inline-flex min-h-[36px] items-center gap-1 rounded-lg px-2.5 text-xs font-semibold text-orange-700 hover:bg-orange-50 whitespace-nowrap"
                        >
                          <Sparkles className="h-3.5 w-3.5" />
                          <span>Prompt</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => onOpenExerciseDetail(ex)}
                          className="inline-flex min-h-[36px] items-center gap-1 rounded-lg px-2.5 text-xs font-semibold text-zinc-800 hover:bg-zinc-100 whitespace-nowrap"
                        >
                          <span>Técnica</span>
                          <ArrowRight className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    </div>
                  </div>
                </article>
              );
            })}
          </section>
        )
      ) : (
        /* Progression Tree View */
        <section className="space-y-8">
          {(track === "todos" ? TRACKS : [track]).map((tr) => {
            const trackExercises = filtered.filter((ex) => ex.track === tr);
            if (trackExercises.length === 0) return null;

            return (
              <div
                key={tr}
                className="rounded-2xl border border-zinc-200 bg-white p-5 sm:p-6"
              >
                <div className="border-b border-zinc-100 pb-4">
                  <h2 className="font-display text-2xl font-bold text-zinc-950">
                    Ruta de {TRACK_META[tr].label}
                  </h2>
                  <p className="mt-0.5 text-xs text-zinc-500">
                    {TRACK_META[tr].description}
                  </p>
                </div>

                <div className="mt-5 grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-4">
                  {LEVELS.map((lvl) => {
                    const items = trackExercises.filter((ex) => ex.level === lvl);
                    return (
                      <div key={lvl} className="space-y-2.5">
                        <div className="flex items-center justify-between border-b border-zinc-100 pb-1.5">
                          <span className="text-xs font-semibold text-zinc-900">
                            {LEVEL_META[lvl].label}
                          </span>
                          <span className="font-mono-num text-[11px] text-zinc-400">
                            {LEVEL_META[lvl].short}
                          </span>
                        </div>

                        {items.length === 0 ? (
                          <p className="py-2 text-xs text-zinc-400">
                            Continúa desde rutas combinadas
                          </p>
                        ) : (
                          <div className="space-y-2">
                            {items.map((ex) => {
                              const stat = exerciseStats[ex.id];
                              const prereqsMet =
                                ex.prerequisites.length === 0 ||
                                ex.prerequisites.some((pid) => exerciseStats[pid]?.mastered);

                              return (
                                <button
                                  key={ex.id}
                                  type="button"
                                  onClick={() => onOpenExerciseDetail(ex)}
                                  className={`flex w-full flex-col gap-1 rounded-xl border p-3 text-left transition-colors ${
                                    stat?.mastered
                                      ? "border-emerald-300 bg-emerald-50/50 hover:border-emerald-400"
                                      : prereqsMet
                                        ? "border-zinc-200 bg-[#F6F7F9]/60 hover:border-orange-500/60 hover:bg-white"
                                        : "border-zinc-200/80 bg-white opacity-85 hover:opacity-100"
                                  }`}
                                >
                                  <div className="flex items-center justify-between gap-2">
                                    <span className="text-[11px] text-zinc-500">
                                      {ex.discipline === "calistenia" ? "Calistenia" : "Gimnasio"}
                                    </span>
                                    <span
                                      className={`inline-flex items-center gap-1 text-[11px] font-semibold ${
                                        stat?.mastered
                                          ? "text-emerald-700"
                                          : prereqsMet
                                            ? "text-orange-700"
                                            : "text-zinc-400"
                                      }`}
                                    >
                                      {stat?.mastered && <CheckCircle2 className="h-3 w-3" />}
                                      {stat?.mastered
                                        ? "Dominado"
                                        : prereqsMet
                                          ? "Disponible"
                                          : "Bloqueado"}
                                    </span>
                                  </div>
                                  <p className="text-sm font-semibold text-zinc-950">
                                    {ex.name}
                                  </p>
                                  <p className="font-mono-num text-[11px] text-zinc-500">
                                    {ex.mastery.label}
                                  </p>
                                </button>
                              );
                            })}
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              </div>
            );
          })}
        </section>
      )}
    </div>
  );
}
