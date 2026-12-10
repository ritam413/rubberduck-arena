# Agent Handoff Log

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
