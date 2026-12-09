# Architecture Context

## Stack

| Layer            | Technology                  | Role                                                                 |
| ---------------- | --------------------------- | -------------------------------------------------------------------- |
| Framework        | Next.js 16 + TypeScript     | App Router full-stack app with strict server/client boundaries       |
| UI               | Tailwind CSS + shadcn/ui    | Component composition (using shadcn chat/UI components directly)     |
| Validation       | Zod                         | Runtime validation for API inputs, LLM JSON outputs, and URLs        |
| AI Providers     | OpenRouter + Ollama (ngrok) | Server-proxied LLM inference with free-tier, BYOK, and local support |
| Client Storage   | Browser `localStorage`      | Session history and active arena state (no database)                 |

## System Boundaries

- `app/api/` — Thin authenticated/validated request handlers: input validation, 5-call free-tier rate limiting, SSRF-safe URL checking, and invoking `lib/llm` + `lib/arena`.
- `lib/llm/` — Provider adapters (OpenRouter & Ollama), dynamic free-model auto-router (`openrouter-router.ts`) with fallback cascade and cooldowns, structured JSON prompt formatting, timeout handling, and Zod response parsing.
- `lib/arena/` — Domain logic: persona definitions, prompt builders, `skip` directive parsing, and Confusion Heatmap state reducers.
- `lib/storage/` — Browser `localStorage` persistence helpers and Markdown export formatting.
- `components/` — Pure UI composition (`components/ui/` for shadcn/ui primitives, `components/arena/` for workspace panels).
- `types/` — Shared TypeScript interfaces and Zod schemas (`ArenaTurnRequest`, `ArenaTurnResponse`, `HeatmapConcept`, `ProviderConfig`).

## Storage & State Model

- **No database or auth**: All session transcripts, topic titles, and heatmap snapshots live in browser `localStorage`.
- **Server-side `.env`**: Holds `OPENROUTER_API_KEY` (and optional `OPENROUTER_FREE_MODEL`) strictly on the server—never exposed to `NEXT_PUBLIC_*`.
- **BYOK & `ngrok` URL**: Stored only in React client state (session memory) and forwarded per request over HTTPS to `app/api/arena`; never persisted to server logs or `localStorage`.
- **5-Call Demo Rate Limit**: Tracked server-side (e.g., signed/HttpOnly cookie counter + IP fallback in-memory map) for requests using the default server OpenRouter key. Once 5 calls are consumed, the API returns a structured `429` (`FREE_TIER_LIMIT_REACHED`) prompting the user to switch to OpenRouter BYOK or Ollama `ngrok`.

## Security Model

1. **SSRF Prevention (Ollama `ngrok` URL)**:
   - User-supplied Ollama URLs are strictly validated server-side before `fetch()`.
   - Only `https://*.ngrok-free.app`, `https://*.ngrok-free.dev`, `https://*.ngrok.io`, and `http://localhost:11434` (local dev) are permitted.
   - Private/link-local IP ranges (`127.0.0.1` except explicit localhost dev port, `10.*`, `169.254.*`, `192.168.*`) and arbitrary domains are rejected with `400 Bad Request`.
   - Outbound `fetch()` calls enforce a hard timeout (e.g., 30s) and disable redirects.
2. **Secret Hygiene**:
   - Server logs never print `Authorization` headers, BYOK keys, or full `ngrok` URLs.
   - `.env.local` is gitignored and never committed.

## AI Turn Orchestration

- **Primary MVP Mode (Single Structured JSON Call)**:
  - Input: `topic`, `activePersonas` (1–3), `skippedPersonas` (parsed from `skip` directives), `history`, `userMessage`, and `providerConfig`.
  - Execution: `app/api/arena` calls `lib/llm` once with a strict JSON schema instruction.
  - Output: `{ replies: PersonaReply[], heatmap: HeatmapConcept[], masteryScore: number, nextHint: string }`, validated by Zod before returning to the client.
- **Post-MVP Stretch Mode (Commented / Deferred)**:
  - 3 parallel LLM calls per turn with WhatsApp-style single-message quote replies—kept isolated and inactive until core MVP is verified end to end.

## Invariants

1. UI components (`components/`) never call OpenRouter or Ollama directly—all LLM traffic goes through `app/api/arena`.
2. LLM responses must pass Zod validation (with safe JSON extraction/repair) before updating UI state.
3. Server `.env` API keys never leave the server; BYOK keys are never logged or persisted.
4. Arbitrary URLs are never fetched by the server—only the strict `ngrok`/localhost allowlist.
5. Free-tier rate-limit enforcement (5 calls) happens on the server, not just in client state.
