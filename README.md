<a id="readme-top"></a>

<div align="center">
  <h3 align="center">RubberDuck Arena</h3>

  <p align="center">
    Teach a concept to three skeptical AI personas in a group chat and watch a live Confusion Heatmap expose where your explanation breaks down.
    <br />
    <a href="./docs/project-overview.md"><strong>Explore the docs »</strong></a>
    <br />
    <br />
    <a href="#getting-started">Run Locally</a>
    &middot;
    <a href="#how-it-works">How It Works</a>
    &middot;
    <a href="#usage">Usage</a>
  </p>
</div>

<details>
  <summary>Table of Contents</summary>
  <ol>
    <li>
      <a href="#about-the-project">About The Project</a>
      <ul>
        <li><a href="#built-with">Built With</a></li>
      </ul>
    </li>
    <li><a href="#how-it-works">How It Works</a></li>
    <li>
      <a href="#getting-started">Getting Started</a>
      <ul>
        <li><a href="#prerequisites">Prerequisites</a></li>
        <li><a href="#installation">Installation</a></li>
        <li><a href="#environment-variables">Environment Variables</a></li>
        <li><a href="#running-tests">Running Tests</a></li>
      </ul>
    </li>
    <li><a href="#usage">Usage</a></li>
    <li><a href="#project-structure">Project Structure</a></li>
    <li><a href="#roadmap">Roadmap</a></li>
    <li><a href="#acknowledgments">Acknowledgments</a></li>
  </ol>
</details>

## About The Project

Most study tools hand you a summary when you paste your notes. That makes it easy to feel like you understand a topic when you actually only recognize the words.

RubberDuck Arena flips the roles. You pick a topic, write an explanation in plain English, and defend it in a group chat against three critics who each look for a different kind of flaw:

* **Literal 10-Year-Old** takes metaphors literally and calls out unexplained jargon.
* **Skeptical Senior Engineer** asks what breaks at 100x traffic, where the tradeoffs sit, and how failures behave.
* **Pedantic Edge-Case Hunter** catches logical contradictions, missing preconditions, and boundary assumptions.

While you debate them, a right-hand **Confusion Heatmap** tracks 4 to 6 core sub-concepts, scores each one from 0 to 100%, and marks which persona flagged it. A **Master Score** bar above the chat updates every turn as you clear up weak spots.

<p align="right">(<a href="#readme-top">back to top</a>)</p>

### Built With

* [![Next][Next.js]][Next-url]
* [![React][React.js]][React-url]
* [![TypeScript][TypeScript.js]][TypeScript-url]
* [![TailwindCSS][Tailwind.css]][Tailwind-url]
* [![Zod][Zod.dev]][Zod-url]
* [![Vitest][Vitest.dev]][Vitest-url]

<p align="right">(<a href="#readme-top">back to top</a>)</p>

## How It Works

Each turn sends your explanation, active personas, and conversation history to `/api/arena`, which builds a single structured JSON prompt and validates the model response with Zod before updating the UI.

1. **OpenRouter Free-Model Auto-Router** (`lib/llm/openrouter-router.ts`): Fetches OpenRouter's live model catalog, filters to free chat models, ranks capable instruction models, and caches the list for 10 minutes. If a model returns a `429` rate limit or malformed JSON, it puts that model on a 2-minute cooldown and retries up to 4 candidates automatically.
2. **Three Provider Modes**:
   * **Free Demo**: Uses a server-side `OPENROUTER_API_KEY` capped at 5 calls per session cookie/IP so visitors and hackathon judges can test immediately without configuring keys.
   * **OpenRouter BYOK**: Paste your own OpenRouter key in Provider Settings (kept in browser session memory only).
   * **Ollama (`ngrok`)**: Run local models like `qwen2.5:14b` on Ollama and paste your `ngrok` URL.
3. **SSRF & Secret Guards** (`lib/llm/ssrf-guard.ts`): User-supplied Ollama endpoints are restricted to `https://*.ngrok-free.app`, `https://*.ngrok-free.dev`, `https://*.ngrok.io`, or `http://localhost:11434`, blocking private IP ranges and metadata endpoints.

<p align="right">(<a href="#readme-top">back to top</a>)</p>

## Getting Started

### Prerequisites

* Node.js 20+ and npm
* An OpenRouter API key (free tier works) or a local Ollama instance exposed via `ngrok`

### Installation

1. Clone the repository:
   ```sh
   git clone https://github.com/your-username/rubberduck-arena.git
   cd rubberduck-arena
   ```
2. Install dependencies:
   ```sh
   npm install
   ```
3. Copy `.env.example` to `.env.local` and add your key:
   ```sh
   cp .env.example .env.local
   ```
4. Start the development server:
   ```sh
   npm run dev
   ```
   Open [http://localhost:3000](http://localhost:3000) in your browser.

### Environment Variables

| Variable | Required | Description |
| --- | --- | --- |
| `OPENROUTER_API_KEY` | For Free Demo mode | Server-side OpenRouter key (capped at 5 calls per visitor) |
| `OPENROUTER_FREE_MODEL` | Optional | Preferred OpenRouter model ID; defaults to the auto-router |

### Running Tests

The unit test suite covers `skip` directive parsing, SSRF URL validation, JSON extraction, the 5-call demo rate limiter, and the OpenRouter auto-router fallback logic:

```sh
npm test
```

Type-check and build for production:

```sh
npx tsc --noEmit
npm run build
```

<p align="right">(<a href="#readme-top">back to top</a>)</p>

## Usage

1. Pick one of the starter presets (such as *How HTTPS & TLS Handshake Work*) or type your own topic and explanation, then click **Enter the Arena**.
2. Read the critiques from the three personas. Use the top-right persona dots to toggle individual critics on or off, or type `skip kid`, `skip engineer`, or `skip hunter` in your reply to bypass a persona for one turn.
3. Click the **Heatmap** button on the right side to inspect which sub-concepts are `Confused`, `Shaky`, or `Solid`, and click the lightbulb icon in the input bar to check your **Next Focus** hint.
4. Expand the top-left **RubberDuck Arena** pill anytime to switch providers, toggle between dark and light themes, start a new topic, or export the full debate and heatmap as a Markdown file.

<p align="right">(<a href="#readme-top">back to top</a>)</p>

## Project Structure

```text
app/
  api/arena/route.ts       # Validated turn endpoint, 5-call limiter, SSRF guard
  api/health/route.ts      # Server health & remaining demo quota
  globals.css              # Light/dark tokens, custom pill scrollbars, GPU motion
  layout.tsx               # Google Fonts (DM Serif, Nunito Sans, Martel, Vollkorn)
  page.tsx                 # Main workspace, Master Score bar, Heatmap drawer
components/
  arena/                   # ChatArena, HeatmapPanel, Navbar, PersonaToggles, ProviderModal
  chat/                    # shadcn-chat primitives
  ui/                      # shadcn/ui components + Conversation, Message, Actions
lib/
  arena/                   # Persona definitions, skip parser, humanized prompt builder
  llm/                     # OpenRouter auto-router, Ollama client, SSRF guard, Zod parser
  storage/                 # localStorage persistence and Markdown exporter
types/arena.ts             # Shared Zod schemas and TypeScript contracts
docs/                      # Spec-driven planning and architecture docs
```

<p align="right">(<a href="#readme-top">back to top</a>)</p>

## Roadmap

- [x] Three-persona group chat with `skip` directives and per-message actions
- [x] Topic-level Confusion Heatmap with critic attribution and Master Score bar
- [x] OpenRouter free-model auto-router with cooldowns and 5-call demo cap
- [x] SSRF-guarded Ollama `ngrok` support and OpenRouter BYOK
- [x] Dark and light themes with `localStorage` persistence and Markdown export
- [ ] Parallel per-persona LLM calls with WhatsApp-style quote replies

<p align="right">(<a href="#readme-top">back to top</a>)</p>

## Acknowledgments

* [Next.js](https://nextjs.org/)
* [shadcn/ui](https://ui.shadcn.com/) and [shadcn-chat](https://shadcn-chat.vercel.app/)
* [OpenRouter](https://openrouter.ai/) and [Ollama](https://ollama.com/)
* [Best-README-Template](https://github.com/othneildrew/Best-README-Template)

<p align="right">(<a href="#readme-top">back to top</a>)</p>

[Next.js]: https://img.shields.io/badge/next.js-000000?style=for-the-badge&logo=nextdotjs&logoColor=white
[Next-url]: https://nextjs.org/
[React.js]: https://img.shields.io/badge/React-20232A?style=for-the-badge&logo=react&logoColor=61DAFB
[React-url]: https://react.dev/
[TypeScript.js]: https://img.shields.io/badge/TypeScript-3178C6?style=for-the-badge&logo=typescript&logoColor=white
[TypeScript-url]: https://www.typescriptlang.org/
[Tailwind.css]: https://img.shields.io/badge/Tailwind_CSS-0F172A?style=for-the-badge&logo=tailwindcss&logoColor=38BDF8
[Tailwind-url]: https://tailwindcss.com/
[Zod.dev]: https://img.shields.io/badge/Zod-3E67B1?style=for-the-badge&logo=zod&logoColor=white
[Zod-url]: https://zod.dev/
[Vitest.dev]: https://img.shields.io/badge/Vitest-6E9F18?style=for-the-badge&logo=vitest&logoColor=white
[Vitest-url]: https://vitest.dev/
