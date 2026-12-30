# Kinetik — Calisthenics & Gym Progression Tracker

![Kinetik — Calisthenics & Gym Tracker from Beginner to Pro](docs/assets/kinetik-banner.svg)

A local-first strength training web app built with **React 19**, **TypeScript**, **Vite 8**, **Tailwind CSS v4**, and **Express 4**. Designed to guide athletes through structured **calisthenics and gym** progressions from **Beginner (Base)** to **Pro (Elite / Skills)** with wall-clock rest timers, local progress analytics, and an integrated **Nano Banana** image prompt studio.

## Core Modules

- **Routines (`Rutinas` tab)**: Home view with **8 prebuilt routines** (`Calisthenics`, `Gym`, `Hybrid` across all 4 levels), a custom routine builder, active-session resume banner, and a 4-column KPI strip (auto-computed current level, sessions this week, active streak, and mastered exercises).
- **Active Workout (`Entrenar` tab)**: One-tap set logger (`reps`, `seconds`, or `kg × reps`) with `±` steppers, wall-clock rest timer (`Date.now()`) immune to mobile screen-lock pauses, optional Web Audio chime (`-15 s` / `+15 s` / `Skip`), collapsible technique cues, **mid-workout progression swap** (scale down to a prerequisite or level up to the next unlock), free-workout mode, session notes, and a completion summary highlighting newly mastered movements.
- **Progression Map & Catalog (`Catálogo` tab)**: Dual **Progression map** (prerequisite → unlock DAG tree across 4 stages) and **Visual grid** views covering all **67 exercises**, with live filters by search query, discipline, level, movement pattern, and artwork status (`Unique art` vs `Shared ref`).
- **Progress & History (`Progreso` tab)**: 28-day activity calendar, Beginner-to-Pro mastery bars, per-exercise SVG trend chart for progressive overload, expandable session history with one-tap **Repeat**, and manual JSON **Export / Import** backup.
- **Nano Banana Prompt Studio (`ImagePromptModal`)**: Per-exercise modal offering 3 copyable prompt presets (*Athletic Manual*, *Start / Finish*, *Studio Photo*) tailored for `4:3`, direct image upload (`PNG`/`JPEG`/`WebP`) or clipboard paste (`Ctrl+V` / `Cmd+V`) compressed client-side into `IndexedDB`, and optional AI prompt adaptation via `POST /api/adapt-prompt`.
- **Exercise Detail (`ExerciseDetailModal`)**: Mastery criteria, equipment, personal best, primary/secondary muscles, numbered form cues, common mistake warning, clickable prerequisite/unlock links, and one-tap **Train this exercise**.
- **Dark & Light Theme**: Instant toggle persisted in `kinetik_theme_v1` with an inline pre-paint script in `index.html` to prevent theme flash.

## Exercise Atlas & Visual Assets

| Movement Track (`track`) | Calisthenics | Gym | Total | Progression Range |
| --- | :---: | :---: | :---: | --- |
| `empuje_horizontal` — Horizontal Push | 12 | 3 | 15 | Wall Push-Up → Full Planche / Weighted Dips |
| `empuje_vertical` — Vertical Push | 8 | 1 | 9 | Basic Pike Push-Up → 90-Degree Push-Up |
| `tiron` — Pull / Traction | 11 | 3 | 14 | Incline Australian Row → Muscle-Up / Front Lever |
| `pierna` — Legs | 12 | 5 | 17 | Assisted Squat → Pistol / Nordic / Dragon Squat |
| `core` — Core / Abs | 12 | 0 | 12 | Forearm Plank → V-Sit / Human Flag / Dragon Flag |
| **Total** | **55** | **12** | **67** | **30 unique illustrations** in `src/assets/images/` + **37 shared family references** |

**By tier:** Beginner / Base (`17`), Intermediate / Control (`19`), Advanced / Raw Strength (`16`), Pro / Elite / Skills (`15`).

## API Endpoint

- `POST /api/adapt-prompt` — Adapts an exercise's base Nano Banana prompt using Gemini (`gemini-4-hydrogen` via `@google/genai` `ai.interactions.create`). Accepts `{ exerciseName, discipline, muscles, basePrompt, stylePreset, customInstruction }`. Returns `{ prompt }` (`200`), `400` on missing required fields, `503` if `GEMINI_API_KEY` is unset, `502` on empty output, or `500` on API errors.

## Local Persistence

| Storage | Key / Store | Data |
| --- | --- | --- |
| `localStorage` | `kinetik_phase1_state_v1` | Active workout, history (max 120 sessions), exercise stats (last 30 entries each), custom routines, sound toggle |
| `localStorage` | `kinetik_theme_v1` | UI theme (`dark` / `light`) |
| `IndexedDB` | `kinetik_media_db` / `exercise_images` | Custom uploaded/pasted images compressed up to `1024 px` (WebP/JPEG) |

## Quick Start

Requires **Node.js `^20.19.0` or `>=22.12.0`** (runs on `v22.11.0` with `EBADENGINE` warnings).

```bash
git clone https://github.com/dfelipegaitanh/Kinetik.git
cd Kinetik
npm install --legacy-peer-deps
npm run dev
```

> **Install & startup caveats:**
> - **Peer conflict:** `package.json` pins `esbuild@^0.25.0` alongside `vite@8`, so pass `--legacy-peer-deps` on install.
> - **Missing `rolldown` native binding:** if startup fails with `Cannot find native binding`, install your platform package without modifying `package.json` (e.g. macOS Intel: `npm install --no-save --legacy-peer-deps @rolldown/binding-darwin-x64@1.6.0`).
> - **Optional Gemini key:** copy `.env.example` to `.env` and set `GEMINI_API_KEY` only if you want `POST /api/adapt-prompt`. Everything else works offline without any keys.
> - **Port override:** defaults to `http://localhost:3000`; run `PORT=3002 npm run dev` if `3000` is busy.
> - **Production start:** `npm start` runs `node server.ts`, which fails without native TS stripping on Node `22.11.0`. Run `NODE_ENV=production npx tsx server.ts` after `npm run build` instead.

### Useful Scripts

```bash
npm run dev      # Express + Vite middleware dev server (HMR on unless DISABLE_HMR=true)
npm run build    # Production bundle into dist/ + copies src/assets/ via Vite plugin
npm run preview  # Preview dist/ statically (without /api/adapt-prompt)
npm run lint     # TypeScript type-check (tsc --noEmit)
npm run clean    # Remove dist/ and server.js
```

## Project Layout & Phase 1 Notes

```text
Kinetik/
├── public/favicon.svg            # Vectorized kinetic-K app icon & favicon
├── docs/assets/kinetik-banner.svg# README banner artwork
├── server.ts                     # Express server + Vite middleware + /api/adapt-prompt
├── vite.config.ts                # Tailwind v4 + copy-unbundled-src-assets plugin
├── index.html                    # Meta tags, favicon, Google Fonts, anti-flash theme script
├── firebase-applet-config.json   # Legacy AI Studio scaffolding (unused in Phase 1)
└── src/
    ├── App.tsx                   # State, navigation, modals, theme toggle
    ├── types.ts                  # Domain types, LEVEL_META, TRACK_META
    ├── assets/images/            # 30 unique Nano Banana exercise illustrations (.jpg)
    ├── components/               # RoutinesView, ActiveWorkoutView, CatalogView, ProgressView, modals, ExerciseArtwork
    ├── data/                     # exercises.ts (67), routines.ts (8)
    └── lib/                      # storage.ts (localStorage + Web Audio), imageStore.ts (IndexedDB)
```

- **Local-first (Phase 1):** no authentication or cloud sync yet; `firebase-applet-config.json` sits in the root unused as future Phase 2 scaffolding.
- **Silent storage fallback:** `saveWorkoutState` swallows `QuotaExceededError`; images live in `IndexedDB` so state JSON stays lightweight.
- **Artwork coverage:** `30 / 67` exercises ship unique art; the remaining `37` reuse a biomechanically matched family illustration until custom art is uploaded.
