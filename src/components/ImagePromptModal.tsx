import { useEffect, useMemo, useRef, useState } from "react";
import {
  Check,
  Copy,
  ImagePlus,
  Loader2,
  RotateCcw,
  Sparkles,
  Upload,
  X,
} from "lucide-react";
import { Exercise, LEVEL_META } from "../types";
import { compressImageFile } from "../lib/imageStore";
import { ExerciseArtwork } from "./ExerciseArtwork";

interface ImagePromptModalProps {
  exercise: Exercise | null;
  customImage?: string;
  onClose: () => void;
  onSaveCustomImage: (exerciseId: string, dataUrl: string) => Promise<void>;
  onResetCustomImage: (exerciseId: string) => Promise<void>;
}

type PromptStyleKey = "atlas" | "sequence" | "editorial";

const STYLE_PRESETS: Array<{ key: PromptStyleKey; label: string; description: string }> = [
  {
    key: "atlas",
    label: "Manual atlético",
    description: "Coincide exactamente con el estilo limpio de la app",
  },
  {
    key: "sequence",
    label: "Secuencia inicio / fin",
    description: "Dos cuadros lado a lado mostrando inicio y punto final",
  },
  {
    key: "editorial",
    label: "Foto de estudio",
    description: "Fotografía deportiva realista con luz natural controlada",
  },
];

function buildStyledPrompt(exercise: Exercise, style: PromptStyleKey): string {
  const muscles = exercise.primaryMuscles.join(" and ");
  if (style === "atlas") {
    return exercise.nanoBananaPrompt;
  }
  if (style === "sequence") {
    return `Clean side-by-side two-panel horizontal training guide (4:3 aspect ratio) showing the start position on the left and the peak contraction finish position on the right for ${exercise.englishName} (${exercise.name}). Minimalist editorial athletic illustration on a uniform light cool-gray studio background (#F2F4F7), matte charcoal sportswear, subtle burnt-orange (#EA580C) anatomical emphasis on ${muscles}, crisp consistent body proportions across both frames, zero text, zero arrows, zero labels, zero watermarks.`;
  }
  return `High-contrast editorial sports studio photograph of a fit athlete performing ${exercise.englishName} (${exercise.name}) with textbook biomechanics and strict form, wearing matte charcoal athletic apparel on a clean light architectural concrete studio background (#F2F4F7), diffused natural side lighting, crisp 50mm lens depth of field, focus on ${muscles} engagement, zero text, zero logos, zero watermarks.`;
}

export function ImagePromptModal({
  exercise,
  customImage,
  onClose,
  onSaveCustomImage,
  onResetCustomImage,
}: ImagePromptModalProps) {
  const [styleKey, setStyleKey] = useState<PromptStyleKey>("atlas");
  const [aiAdaptedPrompt, setAiAdaptedPrompt] = useState<string | null>(null);
  const [customTweak, setCustomTweak] = useState("");
  const [adapting, setAdapting] = useState(false);
  const [adaptError, setAdaptError] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [uploadError, setUploadError] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    setStyleKey("atlas");
    setAiAdaptedPrompt(null);
    setCustomTweak("");
    setAdaptError(null);
    setUploadError(null);
    setCopied(false);
  }, [exercise?.id]);

  // Support Ctrl+V / Cmd+V image paste directly into the modal
  useEffect(() => {
    if (!exercise) return;
    const handlePaste = async (event: ClipboardEvent) => {
      const items = event.clipboardData?.items;
      if (!items) return;
      for (const item of Array.from(items)) {
        if (item.type.startsWith("image/")) {
          const blob = item.getAsFile();
          if (blob) {
            event.preventDefault();
            await handleFileSelected(blob);
            break;
          }
        }
      }
    };
    const handleEsc = (event: KeyboardEvent) => {
      if (event.key === "Escape") onClose();
    };
    window.addEventListener("paste", handlePaste);
    window.addEventListener("keydown", handleEsc);
    return () => {
      window.removeEventListener("paste", handlePaste);
      window.removeEventListener("keydown", handleEsc);
    };
  }, [exercise]);

  const activePrompt = useMemo(() => {
    if (!exercise) return "";
    return aiAdaptedPrompt ?? buildStyledPrompt(exercise, styleKey);
  }, [exercise, styleKey, aiAdaptedPrompt]);

  if (!exercise) return null;

  async function handleCopy() {
    try {
      await navigator.clipboard.writeText(activePrompt);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      // Fallback textarea selection
      const ta = document.createElement("textarea");
      ta.value = activePrompt;
      document.body.appendChild(ta);
      ta.select();
      document.execCommand("copy");
      document.body.removeChild(ta);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
    }
  }

  async function handleAdaptWithFreeAi() {
    if (!exercise) return;
    setAdapting(true);
    setAdaptError(null);
    try {
      const presetInfo = STYLE_PRESETS.find((s) => s.key === styleKey);
      const res = await fetch("/api/adapt-prompt", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          exerciseName: `${exercise.name} (${exercise.englishName})`,
          discipline: exercise.discipline,
          muscles: exercise.primaryMuscles,
          basePrompt: buildStyledPrompt(exercise, styleKey),
          stylePreset: presetInfo?.label ?? styleKey,
          customInstruction: customTweak,
        }),
      });
      const data = (await res.json()) as { prompt?: string; error?: string };
      if (!res.ok || !data.prompt) {
        throw new Error(data.error || "No se pudo adaptar el prompt.");
      }
      setAiAdaptedPrompt(data.prompt);
    } catch (err: unknown) {
      setAdaptError(
        err instanceof Error ? err.message : "Error de conexión con la API gratuita."
      );
    } finally {
      setAdapting(false);
    }
  }

  async function handleFileSelected(file: File | Blob) {
    if (!exercise) return;
    setUploading(true);
    setUploadError(null);
    try {
      const compressed = await compressImageFile(file, 1024);
      await onSaveCustomImage(exercise.id, compressed);
    } catch (err: unknown) {
      setUploadError(
        err instanceof Error ? err.message : "No se pudo guardar la imagen."
      );
    } finally {
      setUploading(false);
    }
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-end justify-center bg-zinc-950/65 p-0 backdrop-blur-sm sm:items-center sm:p-4"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-labelledby="prompt-modal-title"
    >
      <div
        className="flex max-h-[92vh] w-full max-w-2xl flex-col overflow-hidden rounded-t-3xl border border-transparent bg-white shadow-2xl sm:rounded-2xl dark:border-zinc-800 dark:bg-[#13161C]"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Mobile drag affordance */}
        <div className="mx-auto mt-2.5 h-1.5 w-10 rounded-full bg-zinc-200 sm:hidden dark:bg-zinc-700" />

        {/* Header */}
        <div className="flex items-start justify-between gap-4 border-b border-zinc-200 px-5 py-4 sm:px-6 dark:border-zinc-800">
          <div className="min-w-0">
            <p className="text-xs font-medium text-zinc-500 dark:text-zinc-400">
              Prompt para Nano Banana · {LEVEL_META[exercise.level].label} ·{" "}
              {exercise.discipline === "calistenia" ? "Calistenia" : "Gimnasio"}
            </p>
            <h2
              id="prompt-modal-title"
              className="font-display mt-0.5 truncate text-2xl font-bold tracking-tight text-zinc-950 dark:text-white"
            >
              {exercise.name}
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="flex min-h-[44px] min-w-[44px] items-center justify-center rounded-xl text-zinc-500 transition-colors hover:bg-zinc-100 hover:text-zinc-900 dark:text-zinc-400 dark:hover:bg-zinc-800 dark:hover:text-white"
            aria-label="Cerrar ventana"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Scrollable body */}
        <div className="flex-1 space-y-5 overflow-y-auto px-5 py-5 sm:px-6">
          {/* Preview + Upload row */}
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-12 sm:items-stretch">
            <div className="overflow-hidden rounded-xl border border-zinc-200 sm:col-span-6 dark:border-zinc-800">
              <ExerciseArtwork
                exercise={exercise}
                customImage={customImage}
                showPromptButton={false}
              />
            </div>

            <div className="flex flex-col justify-between gap-3 rounded-xl border border-zinc-200 bg-[#F6F7F9] p-4 sm:col-span-6 dark:border-zinc-800 dark:bg-[#1A1E26]">
              <div>
                <h3 className="text-sm font-semibold text-zinc-900 dark:text-white">
                  Colocar tu imagen generada
                </h3>
                <p className="mt-1 text-xs leading-relaxed text-zinc-600 dark:text-zinc-400">
                  Copia el prompt de abajo, genera la imagen en Nano Banana y súbela aquí
                  (o pégala directamente con <span className="font-mono-num font-semibold text-zinc-900 dark:text-zinc-100">Ctrl+V</span>). Se guarda en tu navegador.
                </p>
              </div>

              <div className="flex flex-col gap-2">
                <input
                  ref={fileInputRef}
                  type="file"
                  accept="image/png,image/jpeg,image/webp"
                  className="hidden"
                  onChange={(e) => {
                    const file = e.target.files?.[0];
                    if (file) {
                      void handleFileSelected(file);
                      e.target.value = "";
                    }
                  }}
                />
                <button
                  type="button"
                  disabled={uploading}
                  onClick={() => fileInputRef.current?.click()}
                  className="flex min-h-[44px] w-full items-center justify-center gap-2 rounded-xl bg-zinc-950 px-4 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-zinc-800 disabled:opacity-60 whitespace-nowrap dark:bg-white dark:text-zinc-950 dark:hover:bg-zinc-200"
                >
                  {uploading ? (
                    <Loader2 className="h-4 w-4 animate-spin" />
                  ) : (
                    <Upload className="h-4 w-4" />
                  )}
                  <span>{uploading ? "Guardando..." : "Subir imagen (PNG/WebP)"}</span>
                </button>

                {customImage && (
                  <button
                    type="button"
                    onClick={() => void onResetCustomImage(exercise.id)}
                    className="flex min-h-[40px] w-full items-center justify-center gap-1.5 rounded-xl border border-zinc-200 bg-white px-3 py-2 text-xs font-medium text-zinc-700 transition-colors hover:bg-zinc-50 hover:text-zinc-950 whitespace-nowrap dark:border-zinc-700 dark:bg-[#13161C] dark:text-zinc-300 dark:hover:bg-zinc-800 dark:hover:text-white"
                  >
                    <RotateCcw className="h-3.5 w-3.5" />
                    <span>Restaurar ilustración base</span>
                  </button>
                )}

                {uploadError && (
                  <p className="text-xs font-medium text-red-600 dark:text-red-400">{uploadError}</p>
                )}
              </div>
            </div>
          </div>

          {/* Style selector */}
          <div className="space-y-2">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="text-sm font-semibold text-zinc-900 dark:text-white">
                Estilo del prompt para Nano Banana
              </span>
              <span className="text-xs text-zinc-500 dark:text-zinc-400">
                Relación recomendada: 4:3
              </span>
            </div>

            <div className="grid grid-cols-3 gap-1 rounded-xl bg-zinc-100 p-1 dark:bg-[#1A1E26]">
              {STYLE_PRESETS.map((preset) => {
                const active = styleKey === preset.key;
                return (
                  <button
                    key={preset.key}
                    type="button"
                    onClick={() => {
                      setStyleKey(preset.key);
                      setAiAdaptedPrompt(null);
                      setAdaptError(null);
                    }}
                    className={`min-h-[40px] rounded-lg px-2.5 py-2 text-xs font-semibold transition-colors whitespace-nowrap truncate ${
                      active
                        ? "bg-white text-zinc-950 shadow-xs dark:bg-[#2A303C] dark:text-white"
                        : "text-zinc-600 hover:text-zinc-900 dark:text-zinc-400 dark:hover:text-white"
                    }`}
                  >
                    {preset.label}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Copyable Prompt Box */}
          <div className="space-y-2">
            <div className="flex items-center justify-between gap-2">
              <label
                htmlFor="nano-banana-prompt-box"
                className="text-sm font-semibold text-zinc-900 dark:text-white"
              >
                Prompt listo para copiar
              </label>
              {aiAdaptedPrompt && (
                <button
                  type="button"
                  onClick={() => setAiAdaptedPrompt(null)}
                  className="text-xs font-medium text-orange-700 hover:underline dark:text-orange-400"
                >
                  Volver al prompt base
                </button>
              )}
            </div>

            <div className="relative">
              <textarea
                id="nano-banana-prompt-box"
                readOnly
                value={activePrompt}
                rows={5}
                className="w-full resize-none rounded-xl border border-zinc-200 bg-[#F6F7F9] p-3.5 font-mono text-xs leading-relaxed text-zinc-800 focus:border-orange-500 focus:outline-none dark:border-zinc-700 dark:bg-[#1A1E26] dark:text-zinc-200"
              />
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={handleCopy}
                className="flex min-h-[44px] flex-1 items-center justify-center gap-2 rounded-xl bg-orange-600 px-4 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-orange-500 whitespace-nowrap"
              >
                {copied ? <Check className="h-4 w-4" /> : <Copy className="h-4 w-4" />}
                <span>{copied ? "Prompt copiado al portapapeles" : "Copiar prompt"}</span>
              </button>
            </div>
          </div>

          {/* Free Gemini API prompt adaptation */}
          <div className="space-y-2.5 border-t border-zinc-200 pt-4 dark:border-zinc-800">
            <div className="flex items-center justify-between gap-2">
              <span className="text-sm font-semibold text-zinc-900 dark:text-white">
                Personalizar prompt con API gratuita
              </span>
              <span className="text-xs text-zinc-500 dark:text-zinc-400">Opcional</span>
            </div>
            <div className="flex flex-col gap-2 sm:flex-row">
              <input
                type="text"
                value={customTweak}
                onChange={(e) => setCustomTweak(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === "Enter" && !adapting) {
                    void handleAdaptWithFreeAi();
                  }
                }}
                placeholder="Ej: atleta mujer, vista lateral estricta, fondo gris oscuro..."
                className="min-h-[44px] flex-1 rounded-xl border border-zinc-200 bg-white px-3.5 text-sm text-zinc-900 placeholder:text-zinc-400 focus:border-orange-500 focus:outline-none dark:border-zinc-700 dark:bg-[#1A1E26] dark:text-zinc-100 dark:placeholder:text-zinc-500"
              />
              <button
                type="button"
                disabled={adapting}
                onClick={() => void handleAdaptWithFreeAi()}
                className="flex min-h-[44px] items-center justify-center gap-2 rounded-xl border border-zinc-300 bg-white px-4 py-2 text-sm font-semibold text-zinc-900 transition-colors hover:bg-zinc-50 disabled:opacity-60 whitespace-nowrap shrink-0 dark:border-zinc-700 dark:bg-[#1A1E26] dark:text-zinc-100 dark:hover:bg-zinc-800"
              >
                {adapting ? (
                  <Loader2 className="h-4 w-4 animate-spin text-orange-600 dark:text-orange-400" />
                ) : (
                  <Sparkles className="h-4 w-4 text-orange-600 dark:text-orange-400" />
                )}
                <span>{adapting ? "Adaptando..." : "Adaptar prompt"}</span>
              </button>
            </div>
            {adaptError && (
              <p className="text-xs font-medium text-red-600 dark:text-red-400">{adaptError}</p>
            )}
          </div>
        </div>

        {/* Footer */}
        <div className="flex items-center justify-between border-t border-zinc-200 bg-[#F6F7F9] px-5 py-3 text-xs text-zinc-500 sm:px-6 dark:border-zinc-800 dark:bg-[#181C24] dark:text-zinc-400">
          <span className="flex items-center gap-1.5">
            <ImagePlus className="h-3.5 w-3.5 text-zinc-400 dark:text-zinc-500" />
            <span>Las imágenes subidas se guardan localmente en este dispositivo.</span>
          </span>
          <button
            type="button"
            onClick={onClose}
            className="min-h-[36px] rounded-lg px-3 font-semibold text-zinc-700 hover:bg-zinc-200/70 hover:text-zinc-950 whitespace-nowrap shrink-0 dark:text-zinc-300 dark:hover:bg-zinc-800 dark:hover:text-white"
          >
            Listo
          </button>
        </div>
      </div>
    </div>
  );
}
