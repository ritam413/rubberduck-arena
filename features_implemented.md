# Features Implemented

## Multi-Persona Debate Arena
- **Status:** Implemented
- **Description:** Users pick a topic and explain it to up to 3 active personas (`kid`, `engineer`, `hunter`), optionally using `skip <persona>` directives. Returns persona replies, concept clarity heatmap, mastery score, and next hint.
- **Relevant Files:** `app/api/arena/route.ts`, `components/arena/ChatArena.tsx`, `lib/arena/personas.ts`, `lib/arena/prompt-builder.ts`, `lib/arena/skip-parser.ts`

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
