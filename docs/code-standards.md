# Code Standards

## General

- Keep modules small and single-purpose.
- Fix root causes — do not layer workarounds.
- Do not mix unrelated concerns in one component or route.
- Respect the system boundaries defined in `architecture-context.md`.

## TypeScript

- Strict mode is required throughout the project.
- Avoid `any`; use explicit `interface` contracts or Zod-inferred types.
- Validate all unknown external input (API requests, user-supplied URLs, LLM JSON outputs) with Zod at system boundaries.
- Use `interface` for object contracts.

## Next.js

- Default to React Server Components.
- Add `"use client"` only when the component needs browser interactivity, hooks, or `localStorage`.
- Keep route handlers (`app/api/`) thin — push LLM orchestration, prompt building, and parsing into `lib/llm/` and `lib/arena/`.

## Styling

- Use CSS custom property tokens defined in `globals.css` — no hardcoded hex values or raw Tailwind color classes like `zinc-*`.
- Reference tokens through their Tailwind utility names (`bg-base`, `bg-surface`, `text-copy-primary`, `border-surface-border`, `text-brand`, etc.).
- Maintain the border radius scale: `rounded-xl` for small elements, `rounded-2xl` for cards, `rounded-3xl` for modals.
- Use `shadcn/ui` and `shadcn` chat components directly rather than building custom chat primitives.

## API Routes & Security

- Validate and parse request payloads with Zod before any logic runs.
- Enforce the 5-call limit on the server `.env` OpenRouter key before calling the upstream API.
- Enforce the strict `ngrok`/localhost URL allowlist on any user-supplied Ollama endpoint to prevent SSRF.
- Never log API keys, `Authorization` headers, or user secrets.
- Return consistent, typed JSON error shapes (`{ error: string, code: string }`).

## File Organization

- `app/api/` — route handlers (`arena/route.ts`, `health/route.ts`).
- `lib/llm/` — OpenRouter & Ollama provider clients, JSON extraction, Zod response validation.
- `lib/arena/` — persona definitions, prompt templates, `skip` directive parser, heatmap state helpers.
- `lib/storage/` — `localStorage` session persistence and Markdown export formatter.
- `components/arena/` — arena UI components (chat panel, heatmap panel, provider modal, navbar).
- `components/ui/` — shadcn/ui foundation components (do not modify).
- `types/` — shared TypeScript interfaces and Zod schemas.

## Stretch Features

- Any deferred stretch work (such as 3 parallel LLM calls with WhatsApp-style single-message quote replies) must remain cleanly isolated behind a documented interface or commented stub—never partially wired into the active MVP path.
