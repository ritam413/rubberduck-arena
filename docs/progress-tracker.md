# Progress Tracker

Update this file whenever the current phase, active feature, or implementation state changes.

## Current Phase

- Phase 4: Live End-to-End Verification, README & Deployment

## Current Goal

- Add `OPENROUTER_API_KEY` to `.env.local` (and Vercel), verify the live multi-turn debate + Confusion Heatmap + Ollama `ngrok` / BYOK flows in the browser, polish `README.md`, and submit to Devpost.

## Completed

- Completed spec interview (`interview-me`) and locked in architecture, security, UI, and scope for **RubberDuck Arena**.
- Populated all 6 planning documents in `docs/`.
- **Unit 1 Complete**: Scaffolded Next.js 16.5.1 + TypeScript + Tailwind CSS v4 + `shadcn/ui` (12 primitives in `components/ui/`) + `zod` + `lucide-react` + `vitest@3`; configured dark-only theme tokens in `app/globals.css`, Geist fonts + `TooltipProvider` in `app/layout.tsx`, and shared contracts in `types/arena.ts`. Verified with `npx tsc --noEmit` and `npm run build` (both passed).
- **Unit 2 Complete**: Implemented `lib/arena/` (`personas.ts`, `skip-parser.ts`, `prompt-builder.ts` with commented post-MVP parallel stub), `lib/llm/` (`ssrf-guard.ts`, `json-parser.ts`, `rate-limiter.ts`, `provider-client.ts`), and thin API routes (`app/api/arena/route.ts`, `app/api/health/route.ts`). Verified with `npm test` (3 suites, 11/11 tests passed), `npx tsc --noEmit`, and `npm run build`.
- **Unit 3 & 4 Complete**: Applied the Parchment Cream (`#f8f7f2`) + Electric Violet (`#b26bf5`) + DM Serif Display / Nunito Sans editorial theme in `app/globals.css`, `app/layout.tsx`, and `docs/ui-context.md`; built `lib/storage/session-store.ts` (`localStorage` + Markdown export) and `components/arena/` (`Navbar.tsx`, `PersonaToggles.tsx`, `ChatArena.tsx`, `HeatmapPanel.tsx`, `ProviderModal.tsx`), and wired `app/page.tsx`.
- **OpenRouter Auto-Router Added**: Implemented `lib/llm/openrouter-router.ts` to dynamically discover & rank free OpenRouter chat models (`openrouter.ai/api/v1/models`, 10-min cache) and automatically cascade across up to 4 candidates with 2-min failure cooldowns.
- **Group Chat UI & Humanizer Upgrade**: Installed `shadcn-chat` registry components (`components/chat/*`), created `components/ui/conversation.tsx`, `message.tsx`, and `actions.tsx` (matching the 21st.dev `ai-actions` layout with working Copy, Like/Dislike, and Skip-next-turn actions), wired them into `components/arena/ChatArena.tsx` with custom SVG character avatars (`public/avatars/*.svg`), and embedded `/humanizer` plain-English rules into `lib/arena/prompt-builder.ts`.
- **Containerless Gemini-Style Canvas, Right-Hand Heatmap Drawer & Motion**: Removed the outer Card container around `ChatArena.tsx`; fixed the `"Ask Ducky"` pill bar order; added a collapsible right-hand `HeatmapPanel.tsx` drawer; added GPU-only `@starting-style` + `:active` press animations (`--ease-out`, `--ease-drawer`) with `@media (prefers-reduced-motion: reduce)` and pointer hover gating in `app/globals.css`. Verified with `npx tsc --noEmit` and `npm run build` (exit 0).
- **6-Mode Multi-Persona Architecture + `/humanizer` Pass**: Expanded `lib/arena/personas.ts` into `ARENA_MODES` (6 modes: `engineer`, `school_10`, `higher_sec`, `honours`, `medical`, `teacher` × 3 sub-personas + `heatmapRubric` + mode-specific `presetTopics`), added deterministic `humanizePersonaReply()` (`lib/arena/humanizer.ts`), updated `prompt-builder.ts`, `skip-parser.ts`, `app/api/arena/route.ts`, `session-store.ts`, `ChatArena.tsx`, `PersonaToggles.tsx`, `HeatmapPanel.tsx`, and `app/page.tsx`. Verified with `npm test` (6 files, 22/22 passed) and `npx tsc --noEmit` (passed).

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
