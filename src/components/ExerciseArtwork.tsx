import { useState } from "react";
import { ImagePlus, Sparkles } from "lucide-react";
import { Exercise } from "../types";

interface ExerciseArtworkProps {
  exercise: Exercise;
  customImage?: string;
  onOpenPrompt?: () => void;
  aspectClass?: string;
  showPromptButton?: boolean;
  compact?: boolean;
}

function KinematicFallbackSvg({ posture }: { posture: Exercise["svgPosture"] }) {
  // Minimalist athletic training manual vector diagram matching our #F2F4F7 + #1E242B + #EA580C aesthetic
  return (
    <svg
      viewBox="0 0 400 300"
      className="h-full w-full select-none"
      role="img"
      aria-hidden="true"
    >
      <rect width="400" height="300" fill="#F2F4F7" />
      {/* Subtle architectural baseline grid */}
      <line x1="36" y1="246" x2="364" y2="246" stroke="#D5DAE2" strokeWidth="1.5" />
      <line x1="36" y1="64" x2="364" y2="64" stroke="#E5E9F0" strokeWidth="1" strokeDasharray="4 6" />

      {posture === "incline-pushup" && (
        <g strokeLinecap="round" strokeLinejoin="round">
          <rect x="242" y="168" width="90" height="78" rx="4" fill="#2A3038" />
          <line x1="94" y1="242" x2="254" y2="146" stroke="#1E242B" strokeWidth="13" />
          <line x1="254" y1="146" x2="262" y2="168" stroke="#EA580C" strokeWidth="9" />
          <line x1="170" y1="196" x2="254" y2="146" stroke="#EA580C" strokeWidth="5" />
          <circle cx="282" cy="128" r="15" fill="#1E242B" />
        </g>
      )}

      {posture === "pushup" && (
        <g strokeLinecap="round" strokeLinejoin="round">
          <rect x="66" y="238" width="268" height="8" rx="3" fill="#2A3038" />
          <line x1="96" y1="234" x2="264" y2="178" stroke="#1E242B" strokeWidth="13" />
          <line x1="264" y1="178" x2="268" y2="236" stroke="#EA580C" strokeWidth="9" />
          <line x1="204" y1="198" x2="264" y2="178" stroke="#EA580C" strokeWidth="6" />
          <circle cx="294" cy="166" r="15" fill="#1E242B" />
        </g>
      )}

      {posture === "dips" && (
        <g strokeLinecap="round" strokeLinejoin="round">
          <line x1="138" y1="132" x2="138" y2="246" stroke="#2A3038" strokeWidth="7" />
          <line x1="262" y1="132" x2="262" y2="246" stroke="#2A3038" strokeWidth="7" />
          <line x1="120" y1="132" x2="280" y2="132" stroke="#111317" strokeWidth="8" />
          <line x1="200" y1="92" x2="200" y2="176" stroke="#1E242B" strokeWidth="14" />
          <polyline points="170,132 162,102 198,98" fill="none" stroke="#EA580C" strokeWidth="9" />
          <polyline points="230,132 238,102 202,98" fill="none" stroke="#EA580C" strokeWidth="9" />
          <polyline points="200,176 196,214 214,226" fill="none" stroke="#1E242B" strokeWidth="11" />
          <circle cx="200" cy="68" r="15" fill="#1E242B" />
        </g>
      )}

      {posture === "pike" && (
        <g strokeLinecap="round" strokeLinejoin="round">
          <rect x="64" y="238" width="272" height="8" rx="3" fill="#2A3038" />
          <polyline points="116,236 184,104 256,192 276,236" fill="none" stroke="#1E242B" strokeWidth="13" />
          <line x1="226" y1="154" x2="266" y2="210" stroke="#EA580C" strokeWidth="8" />
          <circle cx="242" cy="212" r="14" fill="#1E242B" />
        </g>
      )}

      {posture === "handstand" && (
        <g strokeLinecap="round" strokeLinejoin="round">
          <rect x="272" y="42" width="12" height="204" rx="2" fill="#CBD2DC" />
          <line x1="200" y1="238" x2="200" y2="152" stroke="#EA580C" strokeWidth="10" />
          <line x1="200" y1="152" x2="200" y2="54" stroke="#1E242B" strokeWidth="13" />
          <circle cx="200" cy="196" r="14" fill="#1E242B" />
          <line x1="184" y1="242" x2="216" y2="242" stroke="#111317" strokeWidth="7" />
        </g>
      )}

      {posture === "row" && (
        <g strokeLinecap="round" strokeLinejoin="round">
          <line x1="234" y1="112" x2="234" y2="246" stroke="#2A3038" strokeWidth="7" />
          <line x1="210" y1="114" x2="258" y2="114" stroke="#111317" strokeWidth="8" />
          <line x1="104" y1="242" x2="256" y2="154" stroke="#1E242B" strokeWidth="13" />
          <line x1="220" y1="175" x2="234" y2="114" stroke="#EA580C" strokeWidth="9" />
          <line x1="188" y1="192" x2="244" y2="160" stroke="#EA580C" strokeWidth="6" />
          <circle cx="278" cy="140" r="14" fill="#1E242B" />
        </g>
      )}

      {posture === "pullup" && (
        <g strokeLinecap="round" strokeLinejoin="round">
          <line x1="94" y1="68" x2="306" y2="68" stroke="#111317" strokeWidth="8" />
          <line x1="112" y1="68" x2="112" y2="246" stroke="#2A3038" strokeWidth="6" />
          <line x1="288" y1="68" x2="288" y2="246" stroke="#2A3038" strokeWidth="6" />
          <polyline points="164,68 158,112 198,118" fill="none" stroke="#EA580C" strokeWidth="9" />
          <polyline points="236,68 242,112 202,118" fill="none" stroke="#EA580C" strokeWidth="9" />
          <line x1="200" y1="110" x2="200" y2="196" stroke="#1E242B" strokeWidth="14" />
          <line x1="200" y1="196" x2="192" y2="236" stroke="#1E242B" strokeWidth="10" />
          <circle cx="200" cy="86" r="14" fill="#1E242B" />
        </g>
      )}

      {posture === "muscleup" && (
        <g strokeLinecap="round" strokeLinejoin="round">
          <line x1="94" y1="138" x2="306" y2="138" stroke="#111317" strokeWidth="8" />
          <line x1="116" y1="138" x2="116" y2="246" stroke="#2A3038" strokeWidth="6" />
          <line x1="284" y1="138" x2="284" y2="246" stroke="#2A3038" strokeWidth="6" />
          <polyline points="170,138 158,104 198,108" fill="none" stroke="#EA580C" strokeWidth="9" />
          <polyline points="230,138 242,104 202,108" fill="none" stroke="#EA580C" strokeWidth="9" />
          <line x1="200" y1="100" x2="190" y2="188" stroke="#1E242B" strokeWidth="14" />
          <line x1="190" y1="188" x2="178" y2="234" stroke="#1E242B" strokeWidth="10" />
          <circle cx="208" cy="74" r="14" fill="#1E242B" />
        </g>
      )}

      {posture === "squat" && (
        <g strokeLinecap="round" strokeLinejoin="round">
          <line x1="168" y1="242" x2="188" y2="182" stroke="#1E242B" strokeWidth="11" />
          <line x1="232" y1="242" x2="212" y2="182" stroke="#1E242B" strokeWidth="11" />
          <line x1="188" y1="182" x2="174" y2="164" stroke="#EA580C" strokeWidth="12" />
          <line x1="212" y1="182" x2="226" y2="164" stroke="#EA580C" strokeWidth="12" />
          <line x1="200" y1="168" x2="200" y2="104" stroke="#1E242B" strokeWidth="14" />
          <line x1="200" y1="112" x2="252" y2="112" stroke="#1E242B" strokeWidth="8" />
          <circle cx="200" cy="80" r="15" fill="#1E242B" />
        </g>
      )}

      {posture === "pistol" && (
        <g strokeLinecap="round" strokeLinejoin="round">
          <polyline points="172,242 206,184 166,188" fill="none" stroke="#EA580C" strokeWidth="12" />
          <line x1="166" y1="188" x2="274" y2="196" stroke="#1E242B" strokeWidth="10" />
          <line x1="166" y1="188" x2="194" y2="118" stroke="#1E242B" strokeWidth="13" />
          <line x1="194" y1="126" x2="254" y2="132" stroke="#1E242B" strokeWidth="8" />
          <circle cx="204" cy="96" r="14" fill="#1E242B" />
        </g>
      )}

      {posture === "core-hold" && (
        <g strokeLinecap="round" strokeLinejoin="round">
          <rect x="66" y="238" width="268" height="8" rx="3" fill="#2A3038" />
          <line x1="186" y1="234" x2="186" y2="164" stroke="#1E242B" strokeWidth="10" />
          <line x1="186" y1="176" x2="278" y2="176" stroke="#EA580C" strokeWidth="12" />
          <line x1="186" y1="176" x2="182" y2="116" stroke="#1E242B" strokeWidth="13" />
          <circle cx="182" cy="94" r="14" fill="#1E242B" />
        </g>
      )}

      {posture === "front-lever" && (
        <g strokeLinecap="round" strokeLinejoin="round">
          <line x1="112" y1="68" x2="288" y2="68" stroke="#111317" strokeWidth="8" />
          <line x1="202" y1="68" x2="190" y2="156" stroke="#EA580C" strokeWidth="9" />
          <line x1="112" y1="158" x2="278" y2="158" stroke="#1E242B" strokeWidth="14" />
          <line x1="172" y1="158" x2="232" y2="158" stroke="#EA580C" strokeWidth="8" />
          <circle cx="294" cy="154" r="14" fill="#1E242B" />
        </g>
      )}

      {posture === "bench" && (
        <g strokeLinecap="round" strokeLinejoin="round">
          <rect x="92" y="186" width="184" height="16" rx="4" fill="#2A3038" />
          <line x1="118" y1="202" x2="118" y2="244" stroke="#2A3038" strokeWidth="7" />
          <line x1="252" y1="202" x2="252" y2="244" stroke="#2A3038" strokeWidth="7" />
          <line x1="126" y1="174" x2="244" y2="174" stroke="#1E242B" strokeWidth="13" />
          <polyline points="244,174 266,204 266,242" fill="none" stroke="#1E242B" strokeWidth="10" />
          <line x1="168" y1="174" x2="168" y2="104" stroke="#EA580C" strokeWidth="10" />
          <line x1="122" y1="104" x2="214" y2="104" stroke="#111317" strokeWidth="6" />
          <circle cx="122" cy="104" r="14" fill="#2A3038" />
          <circle cx="214" cy="104" r="14" fill="#2A3038" />
          <circle cx="104" cy="168" r="14" fill="#1E242B" />
        </g>
      )}

      {posture === "ohp" && (
        <g strokeLinecap="round" strokeLinejoin="round">
          <line x1="184" y1="242" x2="196" y2="166" stroke="#1E242B" strokeWidth="11" />
          <line x1="216" y1="242" x2="204" y2="166" stroke="#1E242B" strokeWidth="11" />
          <line x1="200" y1="166" x2="200" y2="112" stroke="#1E242B" strokeWidth="14" />
          <line x1="174" y1="118" x2="168" y2="66" stroke="#EA580C" strokeWidth="9" />
          <line x1="226" y1="118" x2="232" y2="66" stroke="#EA580C" strokeWidth="9" />
          <line x1="114" y1="66" x2="286" y2="66" stroke="#111317" strokeWidth="6" />
          <circle cx="114" cy="66" r="16" fill="#2A3038" />
          <circle cx="286" cy="66" r="16" fill="#2A3038" />
          <circle cx="200" cy="90" r="14" fill="#1E242B" />
        </g>
      )}

      {posture === "deadlift" && (
        <g strokeLinecap="round" strokeLinejoin="round">
          <polyline points="178,242 192,190 156,158" fill="none" stroke="#EA580C" strokeWidth="12" />
          <line x1="156" y1="158" x2="232" y2="116" stroke="#1E242B" strokeWidth="14" />
          <line x1="218" y1="126" x2="212" y2="214" stroke="#1E242B" strokeWidth="9" />
          <circle cx="212" cy="214" r="30" fill="#2A3038" stroke="#111317" strokeWidth="4" />
          <circle cx="212" cy="214" r="7" fill="#F2F4F7" />
          <circle cx="252" cy="100" r="15" fill="#1E242B" />
        </g>
      )}

      {posture === "pulldown" && (
        <g strokeLinecap="round" strokeLinejoin="round">
          <line x1="142" y1="68" x2="258" y2="68" stroke="#111317" strokeWidth="7" />
          <line x1="200" y1="40" x2="200" y2="68" stroke="#94A3B8" strokeWidth="3" />
          <rect x="164" y="196" width="72" height="12" rx="3" fill="#2A3038" />
          <line x1="200" y1="196" x2="200" y2="122" stroke="#1E242B" strokeWidth="14" />
          <polyline points="154,68 158,118 196,124" fill="none" stroke="#EA580C" strokeWidth="9" />
          <polyline points="246,68 242,118 204,124" fill="none" stroke="#EA580C" strokeWidth="9" />
          <circle cx="200" cy="98" r="14" fill="#1E242B" />
        </g>
      )}

      {posture === "lunge" && (
        <g strokeLinecap="round" strokeLinejoin="round">
          <rect x="74" y="182" width="66" height="64" rx="4" fill="#2A3038" />
          <polyline points="118,180 162,216 184,166" fill="none" stroke="#1E242B" strokeWidth="11" />
          <polyline points="184,166 242,182 246,242" fill="none" stroke="#EA580C" strokeWidth="12" />
          <line x1="184" y1="166" x2="196" y2="104" stroke="#1E242B" strokeWidth="14" />
          <line x1="196" y1="116" x2="196" y2="178" stroke="#1E242B" strokeWidth="8" />
          <rect x="184" y="176" width="24" height="10" rx="3" fill="#111317" />
          <circle cx="202" cy="82" r="14" fill="#1E242B" />
        </g>
      )}
    </svg>
  );
}

export function ExerciseArtwork({
  exercise,
  customImage,
  onOpenPrompt,
  aspectClass = "aspect-[4/3]",
  showPromptButton = true,
  compact = false,
}: ExerciseArtworkProps) {
  const [imgError, setImgError] = useState(false);
  const src = customImage || exercise.defaultImage;
  const hasBitmap = Boolean(src) && !imgError;

  return (
    <div
      className={`group relative w-full overflow-hidden bg-[#F2F4F7] ${aspectClass}`}
    >
      {hasBitmap ? (
        <img
          src={src}
          alt={`Ilustración técnica de ${exercise.name}`}
          referrerPolicy="no-referrer"
          loading="lazy"
          onError={() => setImgError(true)}
          className="h-full w-full object-cover transition-transform duration-300 ease-out group-hover:scale-[1.02]"
        />
      ) : (
        <KinematicFallbackSvg posture={exercise.svgPosture} />
      )}

      {showPromptButton && onOpenPrompt && (
        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            onOpenPrompt();
          }}
          className={`absolute right-2.5 bottom-2.5 flex items-center gap-1.5 rounded-xl border border-zinc-200/90 bg-white/92 text-zinc-900 shadow-sm backdrop-blur-sm transition-colors hover:border-orange-500/60 hover:bg-white hover:text-orange-700 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-orange-600 whitespace-nowrap shrink-0 ${
            compact
              ? "min-h-[36px] px-2.5 py-1.5 text-xs font-semibold"
              : "min-h-[40px] px-3 py-2 text-xs font-semibold"
          }`}
          title="Ver prompt para Nano Banana o subir tu imagen"
        >
          {customImage ? (
            <ImagePlus className="h-3.5 w-3.5 text-orange-600" />
          ) : (
            <Sparkles className="h-3.5 w-3.5 text-orange-600" />
          )}
          <span>{customImage ? "Imagen propia" : hasBitmap ? "Prompt / Editar" : "Prompt Nano Banana"}</span>
        </button>
      )}
    </div>
  );
}
