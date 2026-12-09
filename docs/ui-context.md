# UI Context

## Theme

Dark only. No light mode. The visual language is a dark technical workspace — near-black backgrounds, layered surfaces, and vivid accent colors for interactive elements and persona differentiation.

All colors are defined as CSS custom properties in `globals.css` and mapped to Tailwind tokens via `@theme inline`. Components must use these tokens — no hardcoded hex values or raw Tailwind color classes like `zinc-*`.

| Role             | CSS Variable           | Hex / Value               |
| ---------------- | ---------------------- | ------------------------- |
| Page background  | `--bg-base`            | `#080809`                 |
| Surface          | `--bg-surface`         | `#111114`                 |
| Elevated surface | `--bg-elevated`        | `#18181c`                 |
| Subtle surface   | `--bg-subtle`          | `#1e1e23`                 |
| Default border   | `--border-default`     | `#2a2a30`                 |
| Subtle border    | `--border-subtle`      | `#3a3a42`                 |
| Primary text     | `--text-primary`       | `#f0f0f4`                 |
| Secondary text   | `--text-secondary`     | `#c0c0cc`                 |
| Muted text       | `--text-muted`         | `#808090`                 |
| Faint text       | `--text-faint`         | `#505060`                 |
| Brand accent     | `--accent-primary`     | `#00c8d4` (cyan)          |
| Brand dim        | `--accent-primary-dim` | `rgba(0, 200, 212, 0.12)` |
| AI accent        | `--accent-ai`          | `#6457f9` (indigo-purple) |
| AI text          | `--accent-ai-text`     | `#8b82ff`                 |
| Error / Confused | `--state-error`        | `#ff4d4f`                 |
| Success / Solid  | `--state-success`      | `#34d399`                 |
| Warning / Shaky  | `--state-warning`      | `#fbbf24`                 |

### Persona Accent Tokens

| Persona                    | Role / Focus                     | Accent Token       |
| -------------------------- | -------------------------------- | ------------------ |
| Literal 10-Year-Old        | Jargon & intuition check         | `--state-warning`  |
| Skeptical Senior Engineer  | Scale, tradeoffs & failure modes | `--accent-primary` |
| Pedantic Edge-Case Hunter  | Boundary cases & contradictions  | `--accent-ai-text` |

## Typography

| Role      | Font       | CSS Variable        |
| --------- | ---------- | ------------------- |
| UI text   | Geist Sans | `--font-geist-sans` |
| Code/mono | Geist Mono | `--font-geist-mono` |

Both fonts are loaded via `next/font/google` and applied as CSS variables on the `<html>` element. The base `body` uses Geist Sans with `antialiased`.

## Border Radius

Radius increases with surface depth — smaller for inner elements, larger for outer containers.

| Context           | Class         |
| ----------------- | ------------- |
| Inline / small UI | `rounded-xl`  |
| Cards / panels    | `rounded-2xl` |
| Modal / overlay   | `rounded-3xl` |

## Component Library

Use **shadcn/ui** and **shadcn chat UI components** directly on top of Tailwind (`components/ui/`). Do not hand-roll custom chat message primitives when shadcn components cover them. Install new shadcn components via the `shadcn` CLI.

## Layout Patterns

- **Top Navbar**: App title (`RubberDuck Arena`), active topic pill, remaining free-tier calls badge (`5/5` → `0/5`), Provider Settings trigger, and **Export Markdown** button.
- **2-Column Arena Workspace** (full-viewport height on desktop, stacked on mobile):
  - **Left Column (~65% — Chat Arena)**:
    - Topic selector / preset chips (visible on empty state) + Persona Toggles bar (with a visible warning discouraging disabling personas).
    - Scrollable Group Chat Thread rendering user explanations and persona-badged replies.
    - Free-tier Rate-Limit Banner: reminds users to reply to all active personas in one batched message and documents the `skip` keyword (e.g., `skip engineer`).
    - Composer textarea + Send button.
  - **Right Column (~35% — Confusion Heatmap Panel)**:
    - Overall **Mastery Score** progress ring/bar (`0–100%`).
    - **Topic-Level Confusion Heatmap**: 4–6 sub-concept cards colored by clarity (`--state-error` confused, `--state-warning` shaky, `--state-success` solid) with a 1-line "why confused" note.
    - Next Challenge / Hint callout.
- **Provider Settings Modal** (`rounded-3xl`): Switch between **Built-in Demo (5 free calls)**, **OpenRouter BYOK**, and **Ollama (`ngrok` URL + model name e.g. `qwen2.5:14b`)**.

## Icons

Lucide React. Stroke-based icons only — no filled variants. Icon sizes: `h-4 w-4` for inline, `h-5 w-5` for buttons, `h-8 w-8` for empty states.
