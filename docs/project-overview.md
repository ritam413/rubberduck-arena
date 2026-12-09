# RubberDuck Arena

## Overview

RubberDuck Arena is an adversarial Feynman-technique web application. Instead of an AI tutor that passively explains concepts to you, you teach a concept to **3 skeptical AI personas** with distinct blind spots—a **Literal 10-Year-Old**, a **Skeptical Senior Engineer**, and a **Pedantic Edge-Case Hunter**—in a live group chat while a real-time **Confusion Heatmap** exposes exactly where your mental model breaks down.

## Goals

1. Let users teach any technical or non-technical concept to 3 distinct AI personas in a group chat.
2. Surface conceptual gaps visually via a live, topic-level **Confusion Heatmap** and **Mastery Score**.
3. Give learners flexible, zero-friction AI access: a built-in server free-tier OpenRouter demo (capped at 5 calls), OpenRouter BYOK, and local Ollama via `ngrok` URL (e.g., Qwen 14B).
4. Keep the workflow fast and rate-limit-friendly by batching user replies per turn and supporting `skip` for individual personas.
5. Let users export their battle-tested explanation and debate transcript.

## Core User Flow

1. User opens RubberDuck Arena (no sign-in required) and selects a preset topic or enters their own.
2. User writes or pastes an initial explanation of the concept and clicks **Enter the Arena**.
3. Active AI personas (default: all 3) critique the explanation in a group chat, and the side panel renders the **Topic-Level Confusion Heatmap** (4–6 sub-concepts) and **Mastery Score %**.
4. User replies to the active personas in a single batched message (guided by a free-tier rate-limit banner) and may type `skip` (e.g., `skip engineer`) to bypass a specific persona without blocking the turn.
5. Each turn updates the chat thread, Confusion Heatmap, and Mastery Score until the user reaches mastery or exports the final Markdown summary.

## Features

### 3-Persona Adversarial Group Chat

- **Literal 10-Year-Old**: Flags jargon, hand-wavy metaphors, and missing intuition.
- **Skeptical Senior Engineer**: Challenges scalability, tradeoffs, failure modes, and "why not X?".
- **Pedantic Edge-Case Hunter**: Probes boundary conditions, contradictions, and unstated assumptions.
- Users can toggle off 1–2 personas (with a strong UI nudge discouraging it) or use `skip` per turn.

### Topic-Level Confusion Heatmap & Mastery Score

- Side panel extracts 4–6 core sub-concepts for the topic.
- Each sub-concept displays a clarity score (`0–100`), status (`confused`, `shaky`, `solid`), and a 1-line explanation of what is still unclear.
- Overall **Mastery Score (`0–100%`)** updates on every turn.

### Flexible AI Provider & Rate-Limit Guard

- **Built-in Demo (Server `.env` OpenRouter)**: Allows judges and visitors to run up to **5 API calls** without configuring any key.
- **OpenRouter BYOK**: Users can supply their own OpenRouter API key (kept in session memory only) for unlimited turns.
- **Ollama via `ngrok` URL**: Users running local models (e.g., Qwen 14B on Ollama) can paste their `ngrok` URL to run inference locally.

### Local Session History & Export

- Active and past arena sessions are persisted in browser `localStorage`.
- Users can export the refined explanation, heatmap summary, and transcript as Markdown.

## Scope

### In Scope

- Landing / Arena workspace with preset topics and custom topic input
- 3-persona turn-based group chat using `shadcn` chat/UI components
- Topic-level Confusion Heatmap and Mastery Score side panel
- Single structured JSON LLM orchestration per turn (validated with Zod)
- Free-tier batched-reply UX warning + `skip` keyword support + persona toggles (with discouragement nudge)
- Server `.env` OpenRouter free-tier (5-call limit) + OpenRouter BYOK + Ollama `ngrok` URL (SSRF-guarded)
- Browser `localStorage` session persistence and Markdown export

### Out Of Scope (MVP)

- User authentication, accounts, and cloud database persistence
- Voice input / speech-to-text streaming
- **Stretch Goal (Post-MVP, build only if time remains)**: 3 separate parallel LLM calls per turn with WhatsApp-style quote/reply to individual persona messages

## Success Criteria

1. A judge can open the deployed app and immediately complete a multi-turn debate using the 5-call free-tier OpenRouter demo without any setup.
2. A user can switch seamlessly to their own OpenRouter BYOK key or Ollama `ngrok` URL.
3. The Confusion Heatmap and Mastery Score visibly update on every turn based on structured AI output.
4. No SSRF vulnerabilities or leaked API keys exist across client or server boundaries.
5. The codebase cleanly separates UI, LLM adapters, arena logic, and API routes so features remain easy to maintain.
