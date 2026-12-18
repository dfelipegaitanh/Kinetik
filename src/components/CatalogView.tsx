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
const TRACKS: MovementTrack[] = [
  "empuje_horizontal",
  "empuje_vertical",
  "tiron",
  "pierna",
  "core",
];

export function CatalogView({
  exerciseStats,
  customImages,
  onOpenExerciseDetail,
  onOpenPromptModal,
}: CatalogViewProps) {
  const [viewMode, setViewMode] = useState<"tree" | "grid">("tree");
  const [search, setSearch] = useState("");
  const [discipline, setDiscipline] = useState<Discipline | "todas">("todas");
  const [level, setLevel] = useState<SkillLevel | "todos">("todos");
  const [track, setTrack] = useState<MovementTrack | "todos">("todos");
  const [imageFilter, setImageFilter] = useState<"todas" | "ilustradas" | "pendientes">("todas");

  const illustratedCount = useMemo(
    () =>
      EXERCISES.filter((e) => Boolean(customImages[e.id] || e.defaultImage)).length,
    [customImages]
  );
  const pendingCount = EXERCISES.length - illustratedCount;

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return EXERCISES.filter((ex) => {
      if (discipline !== "todas" && ex.discipline !== discipline) return false;
      if (level !== "todos" && ex.level !== level) return false;
      if (track !== "todos" && ex.track !== track) return false;
      const hasImage = Boolean(customImages[ex.id] || ex.defaultImage);
      if (imageFilter === "ilustradas" && !hasImage) return false;
      if (imageFilter === "pendientes" && hasImage) return false;
      if (!q) return true;
      return (
        ex.name.toLowerCase().includes(q) ||
        ex.englishName.toLowerCase().includes(q) ||
        ex.primaryMuscles.some((m) => m.toLowerCase().includes(q)) ||
        ex.equipment.toLowerCase().includes(q)
      );
    });
  }, [search, discipline, level, track, imageFilter, customImages]);

  const resetFilters = () => {
    setSearch("");
    setDiscipline("todas");
    setLevel("todos");
    setTrack("todos");
    setImageFilter("todas");
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <section className="flex flex-col justify-between gap-4 md:flex-row md:items-end">
        <div className="max-w-2xl space-y-1.5">
          <p className="font-mono-num text-xs font-medium text-zinc-500 dark:text-zinc-400">
            Atlas completo · {illustratedCount} / {EXERCISES.length} con ilustración única Nano Banana · {pendingCount} con guía visual de su patrón
          </p>
          <h1 className="font-display text-4xl font-bold tracking-tight text-zinc-950 sm:text-5xl dark:text-white">
            Mapa de Progresiones y Catálogo
          </h1>
          <p className="text-sm text-zinc-600 dark:text-zinc-400">
            En calistenia progresas cambiando palanca y dificultad: explora las 4 etapas
            (Base → Control → Fuerza bruta → Élite). Todos los ejercicios incluyen
            ilustración de estudio y botón{" "}
            <span className="font-semibold text-zinc-900 dark:text-zinc-100">Prompt</span> para personalizarla.
          </p>
        </div>

        {/* View switcher */}
        <div className="flex items-center gap-1 self-start rounded-xl bg-zinc-200/70 p-1 md:self-auto dark:bg-[#1A1E26]">
          <button
            type="button"
            onClick={() => setViewMode("tree")}
            className={`min-h-[40px] rounded-lg px-3.5 text-xs font-semibold transition-colors whitespace-nowrap ${
              viewMode === "tree"
                ? "bg-white text-zinc-950 shadow-xs dark:bg-[#2A303C] dark:text-white"
                : "text-zinc-600 hover:text-zinc-950 dark:text-zinc-400 dark:hover:text-white"
            }`}
          >
            Mapa de progresiones
          </button>
          <button
            type="button"
            onClick={() => setViewMode("grid")}
            className={`min-h-[40px] rounded-lg px-3.5 text-xs font-semibold transition-colors whitespace-nowrap ${
              viewMode === "grid"
                ? "bg-white text-zinc-950 shadow-xs dark:bg-[#2A303C] dark:text-white"
                : "text-zinc-600 hover:text-zinc-950 dark:text-zinc-400 dark:hover:text-white"
            }`}
          >
            Cuadrícula visual
          </button>
        </div>
      </section>

      {/* Search & Filters */}
      <section className="space-y-3 border-b border-zinc-200 pb-5 dark:border-zinc-800">
        <div className="flex flex-col gap-3 lg:flex-row lg:items-center">
          <div className="relative flex-1">
            <Search className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-zinc-400 dark:text-zinc-500" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Buscar ejercicio, truco o músculo (ej. planche, bandera, dominada, nórdico)..."
              className="min-h-[44px] w-full rounded-xl border border-zinc-200 bg-white pr-4 pl-10 text-sm text-zinc-900 placeholder:text-zinc-400 focus:border-orange-500 focus:outline-none dark:border-zinc-800 dark:bg-[#13161C] dark:text-zinc-100 dark:placeholder:text-zinc-500"
            />
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <div className="flex items-center gap-1 rounded-xl bg-zinc-200/70 p-1 dark:bg-[#1A1E26]">
              {(["todas", "calistenia", "gimnasio"] as const).map((item) => (
                <button
                  key={item}
                  type="button"
                  onClick={() => setDiscipline(item)}
                  className={`min-h-[38px] rounded-lg px-3 text-xs font-semibold transition-colors whitespace-nowrap ${
                    discipline === item
                      ? "bg-white text-zinc-950 shadow-xs dark:bg-[#2A303C] dark:text-white"
                      : "text-zinc-600 hover:text-zinc-950 dark:text-zinc-400 dark:hover:text-white"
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
                className="min-h-[44px] rounded-xl border border-zinc-200 bg-white px-3 text-xs font-semibold text-zinc-800 dark:border-zinc-800 dark:bg-[#13161C] dark:text-zinc-200"
              >
                <option value="todos">Todos los niveles</option>
                {LEVELS.map((lvl) => (
                  <option key={lvl} value={lvl}>
                    {LEVEL_META[lvl].label} ({LEVEL_META[lvl].tag})
                  </option>
                ))}
              </select>
            )}

            <select
              value={track}
              onChange={(e) => setTrack(e.target.value as MovementTrack | "todos")}
              aria-label="Filtrar por patrón de movimiento"
              className="min-h-[44px] rounded-xl border border-zinc-200 bg-white px-3 text-xs font-semibold text-zinc-800 dark:border-zinc-800 dark:bg-[#13161C] dark:text-zinc-200"
            >
              <option value="todos">Los 5 patrones</option>
              {TRACKS.map((t) => (
                <option key={t} value={t}>
                  {TRACK_META[t].label}
                </option>
              ))}
            </select>

            <div className="flex items-center gap-1 rounded-xl bg-zinc-200/70 p-1 dark:bg-[#1A1E26]">
              {(
                [
                  { id: "todas", label: "Todas" },
                  { id: "ilustradas", label: `Arte único (${illustratedCount})` },
                  { id: "pendientes", label: `Con referencia (${pendingCount})` },
                ] as const
              ).map((opt) => (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => setImageFilter(opt.id)}
                  className={`min-h-[38px] rounded-lg px-2.5 text-xs font-semibold transition-colors whitespace-nowrap ${
                    imageFilter === opt.id
                      ? "bg-white text-zinc-950 shadow-xs dark:bg-[#2A303C] dark:text-white"
                      : "text-zinc-600 hover:text-zinc-950 dark:text-zinc-400 dark:hover:text-white"
                  }`}
                >
                  {opt.label}
                </button>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Grid View */}
      {viewMode === "grid" ? (
        filtered.length === 0 ? (
          <div className="rounded-2xl border border-zinc-200 bg-white px-6 py-12 text-center dark:border-zinc-800 dark:bg-[#13161C]">
            <p className="text-base font-semibold text-zinc-900 dark:text-white">
              No encontramos ejercicios con esa búsqueda
            </p>
            <button
              type="button"
              onClick={resetFilters}
              className="mt-3 min-h-[44px] rounded-xl bg-zinc-950 px-4 text-sm font-semibold text-white hover:bg-zinc-800 dark:bg-white dark:text-zinc-950 dark:hover:bg-zinc-200"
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
                  className="flex flex-col overflow-hidden rounded-2xl border border-zinc-200 bg-white transition-colors hover:border-zinc-300 dark:border-zinc-800 dark:bg-[#13161C] dark:hover:border-zinc-700"
                >
                  <div
                    onClick={() => onOpenExerciseDetail(ex)}
                    className="cursor-pointer border-b border-zinc-200 dark:border-zinc-800"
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
                      <div className="flex flex-wrap items-center gap-1.5 text-xs text-zinc-500 dark:text-zinc-400">
                        <span className="font-semibold text-orange-700 dark:text-orange-400">
                          {LEVEL_META[ex.level].label}
                        </span>
                        <span aria-hidden="true">·</span>
                        <span>{TRACK_META[ex.track].label}</span>
                        <span aria-hidden="true">·</span>
                        <span>{ex.discipline === "calistenia" ? "Calistenia" : "Gimnasio"}</span>
                      </div>

                      <button
                        type="button"
                        onClick={() => onOpenExerciseDetail(ex)}
                        className="mt-1 text-left"
                      >
                        <h3 className="font-display text-2xl font-bold tracking-tight text-zinc-950 hover:text-orange-700 dark:text-white dark:hover:text-orange-400">
                          {ex.name}
                        </h3>
                      </button>

                      <p className="font-mono-num mt-1.5 text-xs text-zinc-600 dark:text-zinc-400">
                        Meta: {ex.mastery.label}
                      </p>

                      {nextStep && (
                        <p className="mt-1 text-xs text-zinc-500 dark:text-zinc-400">
                          Siguiente: <span className="font-medium text-zinc-700 dark:text-zinc-200">{nextStep.name}</span>
                        </p>
                      )}
                    </div>

                    <div className="mt-4 flex items-center justify-between gap-2 border-t border-zinc-100 pt-3 dark:border-zinc-800/80">
                      <span
                        className={`inline-flex items-center gap-1 text-xs font-semibold ${
                          stat?.mastered
                            ? "text-emerald-700 dark:text-emerald-400"
                            : stat
                              ? "text-zinc-700 dark:text-zinc-300"
                              : "text-zinc-400 dark:text-zinc-500"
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
                          className="inline-flex min-h-[36px] items-center gap-1 rounded-lg px-2.5 text-xs font-semibold text-orange-700 hover:bg-orange-50 whitespace-nowrap dark:text-orange-400 dark:hover:bg-orange-500/10"
                        >
                          <Sparkles className="h-3.5 w-3.5" />
                          <span>Prompt</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => onOpenExerciseDetail(ex)}
                          className="inline-flex min-h-[36px] items-center gap-1 rounded-lg px-2.5 text-xs font-semibold text-zinc-800 hover:bg-zinc-100 whitespace-nowrap dark:text-zinc-200 dark:hover:bg-zinc-800"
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
      ) : filtered.length === 0 ? (
        <div className="rounded-2xl border border-zinc-200 bg-white px-6 py-12 text-center dark:border-zinc-800 dark:bg-[#13161C]">
          <p className="text-base font-semibold text-zinc-900 dark:text-white">
            No hay ejercicios que coincidan con estos filtros
          </p>
          <button
            type="button"
            onClick={resetFilters}
            className="mt-3 min-h-[44px] rounded-xl bg-zinc-950 px-4 text-sm font-semibold text-white hover:bg-zinc-800 dark:bg-white dark:text-zinc-950 dark:hover:bg-zinc-200"
          >
            Limpiar filtros
          </button>
        </div>
      ) : (
        /* 5-Pattern x 4-Level Progression Tree View */
        <section className="space-y-8">
          {(track === "todos" ? TRACKS : [track]).map((tr, trackIdx) => {
            const trackExercises = filtered.filter((ex) => ex.track === tr);
            if (trackExercises.length === 0) return null;

            return (
              <div
                key={tr}
                className="rounded-2xl border border-zinc-200 bg-white p-5 sm:p-6 dark:border-zinc-800 dark:bg-[#13161C]"
              >
                <div className="flex flex-col justify-between gap-2 border-b border-zinc-100 pb-4 sm:flex-row sm:items-end dark:border-zinc-800/80">
                  <div>
                    <h2 className="font-display text-2xl font-bold text-zinc-950 sm:text-3xl dark:text-white">
                      0{trackIdx + 1}. {TRACK_META[tr].label}
                    </h2>
                    <p className="mt-0.5 text-xs text-zinc-500 dark:text-zinc-400">
                      {TRACK_META[tr].description}
                    </p>
                  </div>
                  <span className="font-mono-num text-xs text-zinc-500 dark:text-zinc-400">
                    {trackExercises.length} progresiones
                  </span>
                </div>

                <div className="mt-5 grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-4">
                  {LEVELS.map((lvl) => {
                    const items = trackExercises.filter((ex) => ex.level === lvl);
                    return (
                      <div key={lvl} className="space-y-2.5">
                        <div className="flex items-center justify-between border-b border-zinc-200/80 pb-2 dark:border-zinc-800">
                          <span className="text-xs font-bold text-zinc-950 dark:text-zinc-100">
                            {LEVEL_META[lvl].label}
                          </span>
                          <span className="font-mono-num text-[11px] font-medium text-zinc-500 dark:text-zinc-400">
                            {LEVEL_META[lvl].tag}
                          </span>
                        </div>

                        {items.length === 0 ? (
                          <p className="py-2 text-xs text-zinc-400 dark:text-zinc-500">
                            Sin ejercicios en este filtro
                          </p>
                        ) : (
                          <div className="space-y-2.5">
                            {items.map((ex) => {
                              const stat = exerciseStats[ex.id];
                              const prereqsMet =
                                ex.prerequisites.length === 0 ||
                                ex.prerequisites.some((pid) => exerciseStats[pid]?.mastered);
                              const thumb = customImages[ex.id] || ex.defaultImage;

                              return (
                                <div
                                  key={ex.id}
                                  className={`overflow-hidden rounded-xl border transition-colors ${
                                    stat?.mastered
                                      ? "border-emerald-300 bg-emerald-50/45 dark:border-emerald-800/70 dark:bg-emerald-950/25"
                                      : prereqsMet
                                        ? "border-zinc-200 bg-[#F6F7F9]/60 hover:border-orange-500/60 hover:bg-white dark:border-zinc-800 dark:bg-[#1A1E26]/70 dark:hover:border-orange-500/60 dark:hover:bg-[#1E232D]"
                                        : "border-zinc-200/80 bg-white hover:border-zinc-300 dark:border-zinc-800/80 dark:bg-[#161920] dark:hover:border-zinc-700"
                                  }`}
                                >
                                  <button
                                    type="button"
                                    onClick={() => onOpenExerciseDetail(ex)}
                                    className="flex w-full items-start gap-3 p-3 text-left"
                                  >
                                    <div className="w-16 shrink-0 overflow-hidden rounded-lg border border-zinc-200/70 bg-[#F2F4F7] dark:border-zinc-700/80 dark:bg-[#1E232D]">
                                      <ExerciseArtwork
                                        exercise={ex}
                                        customImage={customImages[ex.id]}
                                        showPromptButton={false}
                                        compact
                                      />
                                    </div>
                                    <div className="min-w-0 flex-1 space-y-1">
                                      <div className="flex items-center justify-between gap-1.5">
                                        <span className="text-[11px] text-zinc-500 dark:text-zinc-400">
                                          {ex.discipline === "calistenia" ? "Calistenia" : "Gimnasio"}
                                        </span>
                                        <span
                                          className={`inline-flex shrink-0 items-center gap-1 text-[11px] font-semibold ${
                                            stat?.mastered
                                              ? "text-emerald-700 dark:text-emerald-400"
                                              : prereqsMet
                                                ? "text-orange-700 dark:text-orange-400"
                                                : "text-zinc-400 dark:text-zinc-500"
                                          }`}
                                        >
                                          {stat?.mastered && <CheckCircle2 className="h-3 w-3" />}
                                          {stat?.mastered
                                            ? "Dominado"
                                            : prereqsMet
                                              ? "Disponible"
                                              : "Meta futura"}
                                        </span>
                                      </div>
                                      <p className="text-sm font-semibold leading-snug text-zinc-950 dark:text-zinc-100">
                                        {ex.name}
                                      </p>
                                      <p className="font-mono-num text-[11px] text-zinc-500 dark:text-zinc-400">
                                        {ex.mastery.label}
                                      </p>
                                    </div>
                                  </button>

                                  <div className="flex items-center justify-between border-t border-zinc-100 px-3 py-1.5 dark:border-zinc-800/80">
                                    <button
                                      type="button"
                                      onClick={() => onOpenPromptModal(ex)}
                                      className="inline-flex min-h-[32px] items-center gap-1 text-[11px] font-semibold text-orange-700 hover:underline dark:text-orange-400"
                                    >
                                      <Sparkles className="h-3 w-3" />
                                      <span>{thumb ? "Ver prompt / editar" : "Prompt imagen"}</span>
                                    </button>
                                    <button
                                      type="button"
                                      onClick={() => onOpenExerciseDetail(ex)}
                                      className="inline-flex min-h-[32px] items-center gap-0.5 text-[11px] font-semibold text-zinc-600 hover:text-zinc-950 dark:text-zinc-400 dark:hover:text-white"
                                    >
                                      <span>Detalle</span>
                                      <ArrowRight className="h-3 w-3" />
                                    </button>
                                  </div>
                                </div>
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
