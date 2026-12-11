# Agent Handoff Log

## 2026-12-11 — 6-Mode Multi-Persona Architecture + Humanizer Pass

### Objective
Expand RubberDuck Arena from 1 baseline mode (`engineer`) to 6 selectable Audience Modes (`engineer`, `school_10`, `higher_sec`, `honours`, `medical`, `teacher`), each configuring 3 sub-personas and a mode-calibrated Confusion Heatmap rubric, with `/humanizer` rules enforced across all modes.

### Changes Made
- **Research & Architecture:** Synthesized EdTech persona patterns to `.agents/cache/research/multi-persona-education-architecture.md` and locked the 2-tier architecture (6 modes × 3 stable slot IDs `kid` / `engineer` / `hunter`) via `/grill-me`.
- **Contracts (`types/arena.ts`):** Added `ARENA_MODE_IDS`, `ArenaModeId`, `ArenaModeIdSchema`, and optional `arenaMode` (default `"engineer"`) on `ArenaTurnRequestSchema` and `ArenaSession`.
- **Unified Persona Registry (`lib/arena/personas.ts`):** Replaced flat 3-persona map with `ARENA_MODES` (`Record<ArenaModeId, ArenaModeConfig>`) containing 3 parameterized sub-personas, `heatmapRubric`, `skipAliases`, and 3 `presetTopics` per mode, plus `getArenaMode()` / `getModePersonas()` and backward-compatible `PERSONAS` / `PRESET_TOPICS` exports.
- **Humanizer Post-Processor (`lib/arena/humanizer.ts`):** Added `humanizePersonaReply()` to strip chatbot greetings, wrap-ups, staged run-ups, mechanical bold labels, decorative emoji prefixes, and excessive em-dashes across all modes.
- **Prompting, Skip Parsing & API (`lib/arena/prompt-builder.ts`, `lib/arena/skip-parser.ts`, `app/api/arena/route.ts`):** Wired `arenaMode`, `heatmapRubric`, full `/humanizer` prompt rules, mode-aware `skip <alias>` parsing, and `humanizePersonaReply()` on every returned reply.
- **UI & Storage (`components/arena/ChatArena.tsx`, `PersonaToggles.tsx`, `HeatmapPanel.tsx`, `lib/storage/session-store.ts`, `app/page.tsx`):** Added Audience Mode pill selector in `ChatArena` starter view, mode-specific Quick Presets, dynamic sub-persona names/roles/skip hints across toggles/messages/heatmap/Markdown export, and `arenaMode` persistence.
- **Tests:** Added `lib/arena/__tests__/humanizer.test.ts` and `lib/arena/__tests__/modes.test.ts`.

### Verification
- `npm test`: **6 test files passed, 22/22 tests passed** (`openrouter-router`, `skip-parser`, `rate-limit`, `humanizer`, `modes`, `llm`).
- `npx tsc --noEmit`: **passed** (0 errors).
- `npx eslint` on all 11 modified/created files: **0 errors on 10 files**; 1 pre-existing `react-hooks/set-state-in-effect` error on `app/page.tsx:52` (pre-existing `loadSessions()` hydration effect).

### Current State
6-mode multi-persona system + `/humanizer` pass is implemented, wired end-to-end in UI + API + `localStorage`, and unit-tested.

### Remaining Work
Implement Clerk Auth + Supabase Postgres (`docs/plans/clerk-postgres-plan.md`) next.

### Next Agent Instructions
1. Read `docs/plans/clerk-postgres-plan.md`.
2. **Important:** When creating `arena_sessions` in `lib/db/schema.ts`, include `arenaMode: text("arena_mode").$type<ArenaModeId>().notNull().default("engineer")` so cloud sessions preserve the selected Arena Mode.
3. Verify `.env.local` has `NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY`, `CLERK_SECRET_KEY`, and `DATABASE_URL` before running Drizzle push/E2E checks.

---

## 2026-12-11 — Design & Implementation Plan: Clerk Auth + Supabase Postgres (Drizzle ORM)

### Objective
Finalize the architecture and implementation plan for adding user accounts (Clerk), cloud session persistence & ChatGPT-style chat history (Supabase Postgres), and Postgres-backed Demo quotas.

### Changes Made
- Conducted full requirements & architecture interview (`/grill-me`) and locked down all design decisions.
- Saved the complete, ready-to-execute implementation plan to `docs/plans/clerk-postgres-plan.md`.
- Added `Planned` feature entries in `features_implemented.md`.

### Files Changed
- `docs/plans/clerk-postgres-plan.md` (created)
- `features_implemented.md` (updated)
- `tracker.md` (updated)

### Implementation Details
- **Auth:** Guest-friendly Clerk (`@clerk/nextjs`) with modal `<SignInButton mode="modal" />` and `<UserButton />` in `Navbar`.
- **Database:** Supabase Postgres (`DATABASE_URL`) + Drizzle ORM (`drizzle-orm`, `postgres`, `drizzle-kit`), keyed directly by Clerk `userId` (lazy upsert, no webhook).
- **Storage Boundary:** Store `arena_sessions`, non-secret `user_preferences`, and `demo_quotas` in Postgres. Keep BYOK `openRouterApiKey` strictly in browser `localStorage`.
- **Migration & History:** Auto-import `localStorage` guest sessions into Postgres on sign-in, and provide a Session History Drawer/Modal to browse, resume, and delete saved chats.
- **Demo Quotas:** Persist in Postgres (`5` calls for guests via `sid:<rd_demo_sid>`, `10` calls for signed-in users via `user:<userId>`).

### Verification
- Planning-only session; no application code modified yet.

### Current State
Implementation plan is finalized and saved as the next task to implement. Application code remains unchanged.

### Remaining Work
Implement `docs/plans/clerk-postgres-plan.md` end-to-end (DB schema, Clerk setup, API routes, rate limiter migration, client sync, History UI, and tests).

### Next Agent Instructions
1. Read `docs/plans/clerk-postgres-plan.md`.
2. Verify `.env.local` has `NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY`, `CLERK_SECRET_KEY`, and `DATABASE_URL` (or ask the user to add them before running DB push / E2E tests).
3. Check `node_modules/next/dist/docs/` for Next.js 16 `proxy.ts` / `clerkMiddleware()` conventions before creating `proxy.ts`.
4. Implement the plan step-by-step, run `npm test`, `npx tsc --noEmit`, and `npx eslint`, then update `context.md`, `features_implemented.md`, and `tracker.md`.

---

## 2026-12-10 — Streamline Voice Input to Web Speech API (Removed Server STT)

### Objective
Remove the server-side OpenRouter `/api/transcribe` (`fish-audio/transcribe-2-pro:free`) feature and its 5-call quota because OpenRouter's audio endpoint requires a `$0.50` account balance and the browser Web Speech API already handles live voice-to-text streaming directly.

### Changes Made
- Deleted `app/api/transcribe/route.ts`, `lib/llm/stt-client.ts`, `lib/llm/__tests__/stt-client.test.ts`, and `lib/llm/client-key.ts`.
- Reverted STT quota additions from `lib/llm/rate-limiter.ts`, `lib/llm/__tests__/rate-limit.test.ts`, `app/api/health/route.ts`, and `types/arena.ts`.
- Simplified `hooks/useVoiceInput.ts` to use browser `SpeechRecognition` / `webkitSpeechRecognition` only, keeping the 90s max timer, live word streaming into `draftInput`, and permission/browser error handling.
- Simplified `components/arena/ChatArena.tsx` and `app/page.tsx` to remove `sttRemaining` / `isTranscribing` / `5/5` badge while keeping the integrated starter composer send button, mobile-safe `whitespace-nowrap tabular-nums` timer pills, and WCAG accessibility attributes.
- Made the starter view dynamically fit within `h-dvh` in `app/page.tsx` and `components/arena/ChatArena.tsx` (horizontal-scroll Quick Presets on mobile, compact hero spacing, and flex-bounded explanation composer so the mic and send buttons stay visible without scrolling).
- Replaced `app/favicon.ico` and added `app/icon.png` and `app/apple-icon.png` from the custom RubberDuck Arena mascot icon.

### Verification
- Running `npm test`, `npx eslint` on modified files, and `npx tsc --noEmit`.

### Current State
Clean Web Speech API voice input on branch `feat/speech-to-text` with zero server-side STT dependencies or OpenRouter balance gates.

### Next Agent Instructions
1. Smoke-test voice input in Chrome/Edge via `npm run dev`.
2. Commit `feat/speech-to-text` when ready.
