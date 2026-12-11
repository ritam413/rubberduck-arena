# Features Implemented

## Multi-Persona Debate Arena (6 Audience Modes × 3 Sub-Personas + Humanizer)
- **Status:** Implemented
- **Description:** Users pick one of 6 Arena Modes (`engineer`, `school_10`, `higher_sec`, `honours`, `medical`, `teacher`) and a topic, then explain it to 3 mode-tailored sub-personas (mapped to stable slot IDs `kid`, `engineer`, `hunter`), optionally using mode-aware `skip <persona>` directives. Every persona reply is governed by `/humanizer` rules in both the system prompt and a deterministic post-processor (`humanizePersonaReply`), alongside a mode-calibrated concept clarity heatmap, mastery score, and next hint.
- **Relevant Files:** `app/api/arena/route.ts`, `components/arena/ChatArena.tsx`, `components/arena/PersonaToggles.tsx`, `components/arena/HeatmapPanel.tsx`, `lib/arena/personas.ts`, `lib/arena/humanizer.ts`, `lib/arena/prompt-builder.ts`, `lib/arena/skip-parser.ts`, `types/arena.ts`

## Provider Modes & Demo Quota
- **Status:** Implemented
- **Description:** Supports `demo` (server `OPENROUTER_API_KEY` with 5-call limit), `openrouter` (BYOK), and `ollama` (custom URL with SSRF guard).
- **Relevant Files:** `lib/llm/provider-client.ts`, `lib/llm/openrouter-router.ts`, `lib/llm/rate-limiter.ts`, `lib/llm/ssrf-guard.ts`, `components/arena/ProviderModal.tsx`

## Session Persistence & Export
- **Status:** Implemented
- **Description:** Persists arena sessions in `localStorage` and exports sessions to Markdown.
- **Relevant Files:** `lib/storage/session-store.ts`, `app/page.tsx`

## Voice Input (Browser Web Speech API)
- **Status:** Implemented
- **Description:** Client-side voice input in `ChatArena` (both starter explanation composer and active reply bar) using the browser's `SpeechRecognition` / `webkitSpeechRecognition` API to stream spoken words live into `draftInput` with a 90-second max timer (`0:00 / 1:30`), mobile-safe layout, and WCAG accessibility attributes. No server-side transcription API or quota is required.
- **Relevant Files:** `hooks/useVoiceInput.ts`, `components/arena/ChatArena.tsx`
- **Verification:** `npm test` (4 files, 16 tests), `npx eslint` on touched files, and `npx tsc --noEmit` pass.
- **Known Limitations:** Relies on browser `SpeechRecognition` support (Chrome, Edge, Safari); unsupported browsers display a friendly error message.

## Clerk Authentication & Cloud Sync
- **Status:** Planned
- **Description:** Guest-friendly Clerk modal Sign-In/Sign-Up + `UserButton` in `Navbar.tsx`, auto-importing `localStorage` guest sessions to Supabase Postgres on sign-in, and increasing Demo quota from 5 (guest) to 10 (signed-in).
- **Planned Files:** `proxy.ts`, `app/layout.tsx`, `components/arena/Navbar.tsx`, `app/api/sessions/**`, `app/api/preferences/route.ts`

## ChatGPT-Style Session History & Postgres Storage
- **Status:** Planned
- **Description:** Supabase Postgres persistence via Drizzle ORM (`arena_sessions`, `user_preferences`, `demo_quotas` keyed by Clerk `userId`), plus a Session History Drawer/Modal to browse, resume, and delete saved Arena debates. BYOK `openRouterApiKey` remains strictly in browser `localStorage`.
- **Planned Files:** `lib/db/index.ts`, `lib/db/schema.ts`, `drizzle.config.ts`, `components/arena/SessionHistoryModal.tsx`, `docs/plans/clerk-postgres-plan.md`
