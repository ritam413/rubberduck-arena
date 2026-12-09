# Progress Tracker

Update this file whenever the current phase, active feature, or implementation state changes.

## Current Phase

- Phase 1: Project Scaffolding & Design Tokens (ready to start)

## Current Goal

- Initialize Next.js 16 + TypeScript + Tailwind + shadcn/ui + Zod, configure `globals.css` dark theme tokens and Geist fonts, and define shared `types/arena.ts` contracts.

## Completed

- Completed spec interview (`interview-me`) and locked in architecture, security, UI, and scope for **RubberDuck Arena**.
- Populated all 6 planning documents in `docs/`.

## In Progress

- None yet.

## Next Up

1. **Unit 1 — Project Scaffold & Theme**: Next.js 16 + TypeScript + Tailwind + `shadcn/ui` (plus shadcn chat components) + Zod + Lucide; configure `globals.css` tokens and `types/arena.ts`.
2. **Unit 2 — Security, LLM Adapters & Arena Engine**: `lib/arena/` (3 personas, `skip` parser, prompt builder), `lib/llm/` (OpenRouter + SSRF-guarded Ollama `ngrok` adapter + Zod JSON parser), `app/api/arena/route.ts` (with 5-call server-key rate limit).
3. **Unit 3 — Arena UI & Confusion Heatmap**: 2-column workspace (`components/arena/`), preset topics, persona toggles with discouragement nudge, free-tier batch-reply banner, live Confusion Heatmap + Mastery Score panel, Provider Settings modal.
4. **Unit 4 — Persistence, Export & Polish**: `lib/storage/` (`localStorage` sessions + Markdown export), end-to-end verification, README, and demo prep.
5. **Stretch (Only if time remains)**: 3 parallel LLM calls per turn with WhatsApp-style single-message quote replies.

## Open Questions

- Confirm which free-tier OpenRouter model ID to set as default in `.env.local` (e.g., `google/gemma-3-27b-it:free` or `meta-llama/llama-3.3-70b-instruct:free` or `qwen/qwen3-14b:free`).

## Architecture Decisions

- **No DB / No Auth**: `localStorage` for sessions + server `.env` for 5-call free-tier OpenRouter demo + session-only BYOK / Ollama `ngrok`.
- **Single Structured JSON Call per Turn**: 1 fast LLM call returns active persona replies, 4–6 sub-concept Confusion Heatmap items, and Mastery Score (validated by Zod).
- **SSRF Guard**: Strict allowlist (`https://*.ngrok-free.app`, `https://*.ngrok-free.dev`, `https://*.ngrok.io`, `http://localhost:11434`) on user-supplied Ollama URLs.
- **UI**: Dark-only technical workspace using `shadcn/ui` and `shadcn` chat components directly.

## Session Notes

- Hackathon deadline: Dec 10, 2026 @ 3:30am IST. Keep every unit lean, verifiable, and demo-ready.
