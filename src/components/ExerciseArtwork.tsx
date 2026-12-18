import { useState } from "react";
import { ImagePlus, Sparkles } from "lucide-react";
import { Exercise, TRACK_META } from "../types";

interface ExerciseArtworkProps {
  exercise: Exercise;
  customImage?: string;
  onOpenPrompt?: () => void;
  aspectClass?: string;
  showPromptButton?: boolean;
  compact?: boolean;
}

/**
 * Biomechanically matched Nano Banana studio reference illustrations
 * so no exercise ever falls back to stick-figure placeholders.
 */
const FAMILY_REFERENCE_BY_ID: Record<string, string> = {
  // Empuje horizontal
  "wall-pushup": "/src/assets/images/ex_incline_pushup_1797534926058.jpg",
  "knee-pushup": "/src/assets/images/ex_pushup_calisthenics_1797530895367.jpg",
  "decline-pushup": "/src/assets/images/ex_pushup_calisthenics_1797530895367.jpg",
  "clap-pushup": "/src/assets/images/ex_pushup_calisthenics_1797530895367.jpg",
  "pseudo-planche-pushup": "/src/assets/images/ex_full_planche_1797532057888.jpg",
  "one-arm-pushup": "/src/assets/images/ex_archer_pushup_1797534928708.jpg",
  "db-bench-press": "/src/assets/images/ex_bench_press_1797531855740.jpg",
  "weighted-dips": "/src/assets/images/ex_parallel_dips_1797531854165.jpg",

  // Empuje vertical
  "high-plank-hold": "/src/assets/images/ex_pushup_calisthenics_1797530895367.jpg",
  "elevated-pike-pushup": "/src/assets/images/ex_pike_pushup_1797532061793.jpg",
  "wall-hspu": "/src/assets/images/ex_wall_handstand_1797534927982.jpg",
  "freestanding-hspu": "/src/assets/images/ex_handstand_pro_1797530896706.jpg",
  "ninety-degree-pushup": "/src/assets/images/ex_full_planche_1797532057888.jpg",
  "overhead-press": "/src/assets/images/ex_pike_pushup_1797532061793.jpg",

  // Tirón / Tracción
  "horizontal-australian-row": "/src/assets/images/ex_australian_row_1797531856678.jpg",
  "negative-pullup": "/src/assets/images/ex_pullup_calisthenics_1797530895539.jpg",
  "assisted-pullup": "/src/assets/images/ex_pullup_calisthenics_1797530895539.jpg",
  "explosive-pullup": "/src/assets/images/ex_pullup_calisthenics_1797530895539.jpg",
  "archer-pullup": "/src/assets/images/ex_pullup_calisthenics_1797530895539.jpg",
  "one-arm-pullup": "/src/assets/images/ex_pullup_calisthenics_1797530895539.jpg",
  "weighted-pullup": "/src/assets/images/ex_pullup_calisthenics_1797530895539.jpg",
  "barbell-row": "/src/assets/images/ex_deadlift_gym_1797530899029.jpg",

  // Piernas
  "assisted-squat": "/src/assets/images/ex_bodyweight_squat_1797534932123.jpg",
  "goblet-squat": "/src/assets/images/ex_bodyweight_squat_1797534932123.jpg",
  "bulgarian-split-squat": "/src/assets/images/ex_bulgarian_squat_1797536138003.jpg",
  "single-leg-calf-raise": "/src/assets/images/ex_static_lunges_1797536136522.jpg",
  "single-leg-glute-bridge": "/src/assets/images/ex_nordic_curl_1797532064143.jpg",
  "assisted-pistol-squat": "/src/assets/images/ex_pistol_squat_1797531859150.jpg",
  "shrimp-squat": "/src/assets/images/ex_pistol_squat_1797531859150.jpg",
  "dragon-squat": "/src/assets/images/ex_pistol_squat_1797531859150.jpg",
  "assisted-nordic-curl": "/src/assets/images/ex_nordic_curl_1797532064143.jpg",
  "romanian-deadlift": "/src/assets/images/ex_deadlift_gym_1797530899029.jpg",

  // Core / Abdomen
  "dead-bug": "/src/assets/images/ex_hollow_body_1797532063993.jpg",
  "tuck-l-sit": "/src/assets/images/ex_lsit_calisthenics_1797531855675.jpg",
  "side-plank": "/src/assets/images/ex_abdominal_plank_1797536138438.jpg",
  "assisted-dragon-flag": "/src/assets/images/ex_dragon_flag_1797532061473.jpg",
  "v-sit-manna": "/src/assets/images/ex_lsit_calisthenics_1797531855675.jpg",
};

const FALLBACK_BY_POSTURE: Record<Exercise["svgPosture"], string> = {
  "incline-pushup": "/src/assets/images/ex_incline_pushup_1797534926058.jpg",
  pushup: "/src/assets/images/ex_pushup_calisthenics_1797530895367.jpg",
  dips: "/src/assets/images/ex_parallel_dips_1797531854165.jpg",
  pike: "/src/assets/images/ex_pike_pushup_1797532061793.jpg",
  handstand: "/src/assets/images/ex_handstand_pro_1797530896706.jpg",
  row: "/src/assets/images/ex_australian_row_1797531856678.jpg",
  pullup: "/src/assets/images/ex_pullup_calisthenics_1797530895539.jpg",
  muscleup: "/src/assets/images/ex_muscleup_pro_1797530895703.jpg",
  squat: "/src/assets/images/ex_bodyweight_squat_1797534932123.jpg",
  pistol: "/src/assets/images/ex_pistol_squat_1797531859150.jpg",
  "core-hold": "/src/assets/images/ex_abdominal_plank_1797536138438.jpg",
  "front-lever": "/src/assets/images/ex_front_lever_1797536133946.jpg",
  bench: "/src/assets/images/ex_bench_press_1797531855740.jpg",
  ohp: "/src/assets/images/ex_pike_pushup_1797532061793.jpg",
  deadlift: "/src/assets/images/ex_deadlift_gym_1797530899029.jpg",
  pulldown: "/src/assets/images/ex_lat_pulldown_1797531857906.jpg",
  lunge: "/src/assets/images/ex_static_lunges_1797536136522.jpg",
};

export function ExerciseArtwork({
  exercise,
  customImage,
  onOpenPrompt,
  aspectClass = "aspect-[4/3]",
  showPromptButton = true,
  compact = false,
}: ExerciseArtworkProps) {
  const [imgError, setImgError] = useState(false);

  const isBespoke = Boolean(customImage || exercise.defaultImage);
  const src =
    customImage ||
    exercise.defaultImage ||
    FAMILY_REFERENCE_BY_ID[exercise.id] ||
    FALLBACK_BY_POSTURE[exercise.svgPosture];

  return (
    <div
      className={`group relative w-full overflow-hidden bg-[#F2F4F7] dark:bg-[#1B1F27] ${aspectClass}`}
    >
      {src && !imgError ? (
        <img
          src={src}
          alt={`Ilustración técnica de ${exercise.name}`}
          referrerPolicy="no-referrer"
          loading="lazy"
          onError={() => setImgError(true)}
          className={`h-full w-full object-cover transition-transform duration-300 ease-out group-hover:scale-[1.02] dark:brightness-[0.94] dark:contrast-[1.03] ${
            !isBespoke ? "saturate-[0.88]" : ""
          }`}
        />
      ) : (
        <div className="flex h-full w-full flex-col justify-between bg-[#F2F4F7] p-3 text-left dark:bg-[#1A1E26]">
          <div className="h-0.5 w-8 bg-orange-600 dark:bg-orange-500" />
          <div>
            <p className="text-[10px] font-semibold uppercase tracking-wider text-zinc-500 dark:text-zinc-400">
              {TRACK_META[exercise.track].label}
            </p>
            <p className="mt-0.5 line-clamp-2 text-xs font-semibold text-zinc-800 dark:text-zinc-100">
              {exercise.primaryMuscles.join(" · ")}
            </p>
          </div>
        </div>
      )}

      {showPromptButton && onOpenPrompt && (
        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            onOpenPrompt();
          }}
          className={`absolute right-2.5 bottom-2.5 flex items-center gap-1.5 rounded-xl border border-zinc-200/90 bg-white/92 text-zinc-900 shadow-sm backdrop-blur-sm transition-colors hover:border-orange-500/60 hover:bg-white hover:text-orange-700 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-orange-600 dark:border-zinc-700/90 dark:bg-[#13161C]/92 dark:text-zinc-100 dark:hover:border-orange-500/60 dark:hover:bg-[#1A1E26] dark:hover:text-orange-400 whitespace-nowrap shrink-0 ${
            compact
              ? "min-h-[36px] px-2.5 py-1.5 text-xs font-semibold"
              : "min-h-[40px] px-3 py-2 text-xs font-semibold"
          }`}
          title="Ver prompt para Nano Banana o subir tu imagen"
        >
          {customImage ? (
            <ImagePlus className="h-3.5 w-3.5 text-orange-600 dark:text-orange-400" />
          ) : (
            <Sparkles className="h-3.5 w-3.5 text-orange-600 dark:text-orange-400" />
          )}
          <span>
            {customImage
              ? "Imagen propia"
              : isBespoke
                ? "Prompt / Editar"
                : "Arte propio (Prompt)"}
          </span>
        </button>
      )}
    </div>
  );
}
