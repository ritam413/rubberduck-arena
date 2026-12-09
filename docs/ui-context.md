# UI Context

## Theme

Warm editorial paper-on-paper light workspace with deep Twilight Indigo and Electric Violet accents. All colors are defined as CSS custom properties in `globals.css` and mapped to Tailwind tokens via `@theme inline`. Components must use semantic tokens — no hardcoded hex values.

| Role              | CSS Variable       | Hex / Value |
| ----------------- | ------------------ | ----------- |
| Page canvas       | `--bg-base`        | `#f8f7f2` (Parchment Cream) |
| Secondary card    | `--bg-surface`     | `#edeae4` (Linen Beige) |
| Elevated surface  | `--bg-elevated`    | `#ffffff` (Paper White) |
| Subtle wash       | `--bg-subtle`      | `#f3e8ff` (Lilac Mist) |
| Default border    | `--border-default` | `#d8d6ce` (Sand Gray) |
| Subtle border     | `--border-subtle`  | `#dab2ff` (Pale Violet) |
| Primary text      | `--text-primary`   | `#1d1d1c` (Ink Black) |
| Secondary text    | `--text-secondary` | `#43423e` (Charcoal Stone) |
| Muted text        | `--text-muted`     | `#7a7974` (Slate Warm) |
| Faint text        | `--text-faint`     | `#99978f` (Ash Gray) |
| Brand accent      | `--accent-primary` | `#b26bf5` (Electric Violet) |
| Brand deep        | `--accent-deep`    | `#8200db` (Deep Violet) |
| Hero / Dark ink   | `--twilight-ink`   | `#190922` (Twilight Indigo) |
| Error / Confused  | `--state-error`    | `#ee5968` (Coral Red) |
| Success / Solid   | `--state-success`  | `#00a63e` (Forest Green) |
| Success wash      | `--state-success-bg` | `#dcfce7` (Mint Wash) |
| Warning / Shaky   | `--state-warning`  | `#eb6928` (Burnt Orange) |

### Persona Accent Tokens

| Persona                    | Role / Focus                     | Accent Palette |
| -------------------------- | -------------------------------- | -------------- |
| Literal 10-Year-Old        | Jargon & intuition check         | Tangerine / Burnt Orange (`#ff9147` / `#eb6928`) |
| Skeptical Senior Engineer  | Scale, tradeoffs & failure modes | Aqua Teal / Deep Teal (`#4ad5e8` / `#2c91af`) |
| Pedantic Edge-Case Hunter  | Boundary cases & contradictions  | Electric Violet / Deep Violet (`#b26bf5` / `#8200db`) |

## Typography

| Role         | Font             | CSS Variable        |
| ------------ | ---------------- | ------------------- |
| Headings     | DM Serif Display | `--font-display`    |
| UI & Body    | Nunito Sans      | `--font-sans`       |
| Code / Mono  | Geist Mono       | `--font-mono`       |

Loaded via `next/font/google` on `<html>`. Display headings use `font-display` at `400` weight with tight letter-spacing (`-0.02em`).

## Border Radius & Elevation

- `rounded-xl` (`12px`) for inline badges, inputs, and buttons
- `rounded-2xl` (`16px`) for cards and panels with paper-on-paper `--shadow-subtle`
- `rounded-3xl` (`24px`) for modals and dialogs

## Component Library

Use **shadcn/ui** components directly (`components/ui/`). Do not hand-roll custom chat primitives when shadcn `Card`, `ScrollArea`, `Avatar`, `Badge`, `Textarea`, and `Button` cover them.

## Layout Patterns

- **Top Navbar**: Serif brand title (`RubberDuck Arena`), active topic badge, remaining free-tier calls badge (`5/5` → `0/5`), Provider Settings button, Export Markdown button, and New Session button.
- **2-Column Arena Workspace**:
  - **Left Column (~65% — Chat Arena)**: Empty-state preset topic chips + explanation starter, or active scrollable group chat thread + Persona Toggles bar (with discouragement nudge) + Free-tier batched-reply & `skip` banner + Composer.
  - **Right Column (~35% — Confusion Heatmap Panel)**: Overall **Mastery Score** progress bar (`0–100%`), 4–6 **Topic-Level Confusion Heatmap** cards (`Confused` / `Shaky` / `Solid`), and **Next Challenge Hint**.
- **Provider Settings Modal** (`rounded-3xl`): Switch between **Built-in Demo (5 free calls)**, **OpenRouter BYOK**, and **Ollama (`ngrok` URL + model)**.

## Icons

Lucide React. Stroke-based icons only (`h-4 w-4` inline, `h-5 w-5` buttons, `h-8 w-8` empty states).
