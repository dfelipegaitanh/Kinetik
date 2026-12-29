# Kinetik

**Kinetik** is a local-first web application for planning, logging, and progressing in **calisthenics and gym strength training** from **Beginner (Base)** to **Pro (Elite / Skills)**.

It brings together ready-to-train routines, a biomechanical progression map with clear mastery criteria, a wall-clock-accurate rest timer for mobile, and a built-in **Nano Banana** image prompt & upload workflow.

---

## Key Features

- **4 focused views (`Routines`, `Train`, `Catalog`, `Progress`)** with a sticky top bar on desktop and a fixed bottom tab bar on mobile.
- **8 prebuilt routines + custom builder:**
  - **Calisthenics**, **Gym**, and **Hybrid** modalities across all 4 tiers.
  - Custom routine builder to combine any exercises from the catalog.
  - Summary KPI strip showing current level (computed automatically from mastered exercises), sessions this week, active streak, and mastery count.
- **Active workout mode (`Train`):**
  - One-tap set logging (`reps`, `seconds`, or `kg × reps`) with quick `±` steppers.
  - Wall-clock rest timer (`Date.now()`) that stays accurate even if your phone locks, with optional Web Audio chime and `-15 s`, `+15 s`, and `Skip` controls.
  - Collapsible technique cues and common mistakes inside the active session.
  - **Live progression swap:** scale down to a prerequisite or level up to the next unlock mid-workout.
  - Free-workout mode, session notes, and a completion summary highlighting newly mastered and unlocked movements.
- **Progression Map & Atlas (`Catalog`):**
  - **67 exercises** (**55** calisthenics, **12** gym) grouped across **5 movement patterns**: *Horizontal Push* (15), *Vertical Push* (9), *Pull / Traction* (14), *Legs* (17), and *Core / Abs* (12).
  - **4 tiers:** *Beginner / Base* (17), *Intermediate / Control* (19), *Advanced / Raw Strength* (16), and *Pro / Elite / Skills* (15).
  - Dual **Progression map** (prerequisite/unlock tree) and **Visual grid** views.
  - Combinable filters for search (name, muscle, or equipment), discipline, level, movement pattern, and artwork status.
  - **30 unique studio illustrations** (`src/assets/images/`). The remaining **37 exercises** display a biomechanically matched reference illustration from their movement family (`ExerciseArtwork.tsx`) so there are no empty placeholders.
- **Nano Banana prompts & custom artwork:**
  - Per-exercise modal with 3 ready-to-copy prompt styles (*Athletic Manual*, *Start / Finish*, *Studio Photo*) tailored for a `4:3` aspect ratio.
  - Upload (PNG/JPEG/WebP) or paste directly from the clipboard (`Ctrl+V` / `Cmd+V`), automatically compressed and saved locally in `IndexedDB`.
  - Optional **Adapt prompt** button backed by `POST /api/adapt-prompt` using Gemini when `GEMINI_API_KEY` is configured.
- **Progress & history (`Progress`):**
  - 28-day activity calendar.
  - Mastery progress bars from Beginner to Pro.
  - SVG trend chart per exercise to track progressive overload.
  - Expandable session history with one-tap **Repeat**.
  - Manual JSON backup (**Export / Import**).
- **Dark & light theme:** instant toggle persisted before first paint to prevent flashing (`kinetik_theme_v1`).

---

## Tech Stack

- **Frontend:** React 19, TypeScript 7, Vite 8, Tailwind CSS v4, `lucide-react`.
- **Fonts:** `Barlow Condensed` (display), `Plus Jakarta Sans` (UI), and `JetBrains Mono` (tabular metrics).
- **Backend:** Express 4 (`server.ts`) serving Vite middleware in dev / static `dist/` in prod, plus `POST /api/adapt-prompt`.
- **Optional AI:** `@google/genai` (`gemini-4-hydrogen` via `ai.interactions.create`).
- **Local storage:** `localStorage` (workout state & theme) + `IndexedDB` (custom exercise images).

---

## Prerequisites

- **Node.js:** `^20.19.0` or `>=22.12.0` (recommended by `vite@8` and `@vitejs/plugin-react@6`; runs on `v22.11.0` with `EBADENGINE` warnings).
- **npm** bundled with Node.js.
- *(Optional)* A **`GEMINI_API_KEY`** if you want to enable the **Adapt prompt** AI endpoint.

---

## Getting Started

### 1. Clone the repository

```bash
git clone https://github.com/dfelipegaitanh/Kinetik.git
cd Kinetik
```

### 2. Install dependencies

The current `package.json` has an optional peer dependency conflict between `esbuild@^0.25.0` and `vite@8`. Install with `--legacy-peer-deps`:

```bash
npm install --legacy-peer-deps
```

> **If startup fails with `Cannot find native binding` from `rolldown`:** this is a known npm optional-dependency bug. Install your platform binding with `--no-save` (example for macOS Intel `x64`):
> ```bash
> npm install --no-save --legacy-peer-deps @rolldown/binding-darwin-x64@1.6.0
> ```
> *(Apple Silicon: `@rolldown/binding-darwin-arm64@1.6.0`; Linux x64: `@rolldown/binding-linux-x64-gnu@1.6.0`; Windows x64: `@rolldown/binding-win32-x64-msvc@1.6.0`.)*

### 3. Environment variables (optional)

Copy `.env.example` to `.env` only if you want Gemini prompt adaptation:

```bash
cp .env.example .env
```

```env
GEMINI_API_KEY="your_gemini_api_key"
APP_URL="http://localhost:3000"
```

Without `GEMINI_API_KEY`, the entire app works normally; only `/api/adapt-prompt` returns `503` prompting you to copy the base prompt directly.

### 4. Run in development

```bash
npm run dev
```

The server listens on `http://localhost:3000`. If port `3000` is already in use, pass `PORT`:

```bash
PORT=3002 npm run dev
```

### 5. Production build & run

```bash
npm run build
NODE_ENV=production npx tsx server.ts
```

> **Note on `npm start`:** `"start": "node server.ts"` relies on native TypeScript execution in Node (not enabled by default on Node `22.11.0`). Use `npx tsx server.ts` until `server.ts` is compiled or the script is updated.

`vite.config.ts` includes a `copy-unbundled-src-assets` plugin that copies `src/assets/` into `dist/src/assets/` during `vite build` so root-relative `/src/assets/images/...` URLs keep working in production.

---

## Available Scripts

| Script | Command | Description |
| --- | --- | --- |
| `npm run dev` | `tsx server.ts` | Starts Express + Vite middleware in dev mode (HMR enabled unless `DISABLE_HMR=true`). |
| `npm run build` | `vite build` | Builds the frontend into `dist/` and copies `src/assets/`. |
| `npm run start` | `node server.ts` | Declared start command (see note on `npx tsx server.ts`). |
| `npm run preview` | `vite preview` | Previews `dist/` without the `/api/adapt-prompt` backend. |
| `npm run lint` | `tsc --noEmit` | Runs TypeScript type-checking without emitting files. |
| `npm run clean` | `rm -rf dist server.js` | Removes build output. |

---

## Project Structure

```text
Kinetik/
├── .env.example                 # Environment variable template (GEMINI_API_KEY, APP_URL)
├── firebase-applet-config.json  # Legacy AI Studio config (unused in Phase 1)
├── index.html                   # Base HTML, OG metadata, Google Fonts, anti-flash theme script
├── metadata.json                # Applet metadata
├── package.json                 # Dependencies and scripts
├── server.ts                    # Express server + Vite middleware + POST /api/adapt-prompt
├── tsconfig.json                # TypeScript config (noEmit)
├── vite.config.ts               # Vite + Tailwind v4 + src/assets copy plugin
└── src/
    ├── main.tsx                 # React entrypoint
    ├── index.css                # Tailwind v4, font tokens, and light/dark base styles
    ├── types.ts                 # Domain types, LEVEL_META, and TRACK_META
    ├── App.tsx                  # Global state, navigation, modals, and theme toggle
    ├── assets/
    │   └── images/              # 30 unique exercise illustrations (.jpg)
    ├── components/
    │   ├── RoutinesView.tsx     # Routines grid, KPIs, and custom routine builder
    │   ├── ActiveWorkoutView.tsx# Active session, set logger, rest timer, and notes
    │   ├── CatalogView.tsx      # Progression map tree and visual grid
    │   ├── ProgressView.tsx     # 28-day calendar, mastery bars, SVG chart, history, JSON backup
    │   ├── ExerciseDetailModal.tsx # Technique cues, common mistakes, muscles, and DAG links
    │   ├── ImagePromptModal.tsx # Nano Banana prompts, upload/paste, and Gemini adaptation
    │   └── ExerciseArtwork.tsx  # Artwork renderer with movement-family fallback
    ├── data/
    │   ├── exercises.ts         # 67 exercises with mastery targets, DAG links, and prompts
    │   └── routines.ts          # 8 base routines (Calisthenics, Gym, Hybrid)
    └── lib/
        ├── storage.ts           # localStorage, level/streak calculation, workout finalizer, beep
        └── imageStore.ts        # IndexedDB store for custom images + WebP/JPEG compression
```

---

## Server API

### `POST /api/adapt-prompt`

Adapts an exercise's base Nano Banana prompt using Gemini (`gemini-4-hydrogen`).

**Request body (`application/json`):**

```json
{
  "exerciseName": "Strict Bar Muscle-Up",
  "discipline": "calistenia",
  "muscles": ["Lats", "Chest", "Triceps"],
  "basePrompt": "Minimalist editorial athletic training manual illustration...",
  "stylePreset": "Athletic Manual",
  "customInstruction": "female athlete, strict side view"
}
```

- `exerciseName` and `basePrompt` are required (`400` if missing).
- Returns `{ "prompt": "..." }` (`200`), or `{ "error": "..." }` (`503` if `GEMINI_API_KEY` is missing, `502` if the model returns empty text, `500` on API errors).

---

## Local Persistence

| Storage | Key / DB | Contents |
| --- | --- | --- |
| `localStorage` | `kinetik_phase1_state_v1` | Active workout, history (up to 120 sessions), stats (last 30 entries per exercise), custom routines, and sound setting. |
| `localStorage` | `kinetik_theme_v1` | Selected theme (`dark` or `light`). |
| `IndexedDB` | `kinetik_media_db` / `exercise_images` | User-uploaded or pasted images (compressed to max 1024 px). |

---

## Current Status & Technical Notes (Phase 1)

- **Local-first only:** no user accounts or cloud sync yet (use JSON Export/Import in `Progress` to move data between devices).
- **Unused `firebase-applet-config.json`:** left in the repo root as AI Studio scaffolding for a future Phase 2 auth/sync integration, not imported anywhere yet.
- **Favicon / app icon pending:** `index.html` does not yet define a `<link rel="icon">`.
- **Silent `localStorage` quota handling:** `saveWorkoutState` silently catches quota errors (images live in `IndexedDB`, so state JSON stays small in normal use).
- **Illustration coverage:** 30 of 67 exercises include unique art; the other 37 reuse a biomechanically matched reference and support custom image uploads via the **Prompt** button.
