# RubberDuck Arena — Project Context

## Project Purpose
RubberDuck Arena is a Next.js 16 + React 19 interactive learning and debate arena where users explain a topic to three distinct AI sub-personas across 6 selectable Arena Modes (`engineer`, `school_10`, `higher_sec`, `honours`, `medical`, `teacher`) and receive humanized persona feedback, a mode-calibrated concept clarity heatmap, a mastery score, and next-step hints.

## Technology Stack
- **Framework:** Next.js `16.5.1` (App Router) with React `19.3.1` and TypeScript `^5`
- **Styling:** Tailwind CSS v4 (`@tailwindcss/turbopack`), `lucide-react`, `shadcn` / Radix UI primitives
- **Validation:** `zod` (`^4.6.7`)
- **Testing:** Vitest (`^3.2.7`)
- **LLM / Audio Providers:**
  - OpenRouter (server-side demo key `OPENROUTER_API_KEY` or user-supplied BYOK key)
  - Ollama (user-supplied ngrok/public URL with SSRF protection)

## Architecture & Important Directories
- `app/page.tsx`: Main client page orchestrating session state, provider settings, arena turns, and quotas.
- `app/api/arena/route.ts`: `POST /api/arena` endpoint for multi-persona debate turns.
- `app/api/health/route.ts`: `GET /api/health` endpoint reporting demo availability and remaining Arena quota.
- `hooks/useVoiceInput.ts`: Client hook managing browser Web Speech API (`SpeechRecognition`) live voice-to-text streaming into `draftInput` with a 90s max timer.
- `components/arena/`: Domain UI (`ChatArena.tsx`, `HeatmapPanel.tsx`, `Navbar.tsx`, `PersonaToggles.tsx`, `ProviderModal.tsx`).
- `components/ui/`: Reusable UI primitives.
- `lib/arena/`: 2-tier 6-mode persona registry (`personas.ts`), prompt construction (`prompt-builder.ts`), deterministic `/humanizer` post-processor (`humanizer.ts`), and mode-aware skip directive parsing (`skip-parser.ts`).
- `lib/llm/`: Provider client (`provider-client.ts`), OpenRouter free model router (`openrouter-router.ts`), JSON parser (`json-parser.ts`), in-memory rate limiter (`rate-limiter.ts`), SSRF guard (`ssrf-guard.ts`).
- `lib/storage/session-store.ts`: `localStorage` session persistence and Markdown export.
- `types/arena.ts`: Shared Zod schemas and TypeScript contracts.

## Conventions & Constraints
- **Demo Quotas:** Server-key usage is rate-limited in-memory via `lib/llm/rate-limiter.ts`, keyed by `rd_demo_sid` httpOnly cookie or `x-forwarded-for` IP.
- **Validation:** All API request/response payloads are validated with Zod schemas in `types/arena.ts`.
- **Testing:** Unit tests live in `__tests__/` directories alongside modules and run via `npm test` (`vitest run`).
