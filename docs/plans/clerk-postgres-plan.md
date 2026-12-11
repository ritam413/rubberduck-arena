# Implementation Plan: Clerk Auth + Supabase Postgres (Drizzle ORM)

**Status:** Planned (Next to Implement)  
**Target Branch:** Create a new feature branch (e.g. `feat/clerk-postgres-storage`) from `main` or current clean state.

## Finalized Architecture Decisions

| Area | Decision |
| --- | --- |
| **Auth Access Model** | Guest-friendly: anonymous users can run Demo mode (`localStorage`); signing in with Clerk unlocks cloud session sync, chat history, and higher Demo quota. |
| **Database & ORM** | Supabase Postgres (`DATABASE_URL`) + **Drizzle ORM** (`drizzle-orm`, `postgres`, `drizzle-kit`) with TypeScript schema & migrations in repo. |
| **Storage Boundary** | Persist Arena sessions, non-secret preferences (mode, OpenRouter model, Ollama URL/model), and Demo quotas in Postgres. Keep BYOK `openRouterApiKey` in browser `localStorage` only. |
| **User Linking** | Key Postgres tables directly by Clerk `userId` (`TEXT`) with lazy upsert on API calls (no Clerk webhook required). |
| **Local-to-Cloud Sync** | Auto-import `localStorage` sessions to Postgres on sign-in (upsert by session `id`), then switch to cloud history. |
| **Demo Quotas** | Persist in Postgres `demo_quotas` table: **5 calls** for guests (`sid:<rd_demo_sid>`), **10 calls** for signed-in users (`user:<userId>`). |
| **Auth & History UI** | Clerk modal `<SignInButton mode="modal" />` + `<UserButton />` in `Navbar`, plus a History Drawer/Modal to browse, resume, and delete saved sessions. |

---

## 1. Dependencies & Environment Setup

### Packages to Install
- `@clerk/nextjs`
- `drizzle-orm`
- `postgres`
- `drizzle-kit` (devDependency)

### Environment Variables (`.env.local` & `.env.example`)
- `NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY`
- `CLERK_SECRET_KEY`
- `DATABASE_URL` (Supabase Postgres connection string — use Transaction/Session pooler URL for serverless compatibility)

---

## 2. Database Schema (`lib/db/schema.ts`) & Drizzle Setup

Create `lib/db/index.ts` (singleton Postgres client + Drizzle instance) and `lib/db/schema.ts` with three tables:

1. **`arena_sessions`**
   - `id`: `text("id").primaryKey()` (matches client-generated UUID/ID so `localStorage` upserts are idempotent)
   - `userId`: `text("user_id").notNull()` (indexed)
   - `topic`: `text("topic").notNull()`
   - `activePersonas`: `jsonb("active_personas").$type<PersonaId[]>().notNull()`
   - `messages`: `jsonb("messages").$type<ChatMessage[]>().notNull()`
   - `heatmap`: `jsonb("heatmap").$type<HeatmapConcept[]>().notNull()`
   - `masteryScore`: `integer("mastery_score").notNull().default(0)`
   - `nextHint`: `text("next_hint").notNull().default("")`
   - `createdAt`: `timestamp("created_at", { withTimezone: true }).defaultNow().notNull()`
   - `updatedAt`: `timestamp("updated_at", { withTimezone: true }).defaultNow().notNull()`

2. **`user_preferences`**
   - `userId`: `text("user_id").primaryKey()`
   - `preferredMode`: `text("preferred_mode").$type<ProviderMode>().notNull().default("demo")`
   - `openRouterModel`: `text("open_router_model")`
   - `ollamaBaseUrl`: `text("ollama_base_url")`
   - `ollamaModel`: `text("ollama_model")`
   - `updatedAt`: `timestamp("updated_at", { withTimezone: true }).defaultNow().notNull()`

3. **`demo_quotas`**
   - `key`: `text("key").primaryKey()` (`user:<userId>` or `sid:<rd_demo_sid>`)
   - `used`: `integer("used").notNull().default(0)`
   - `updatedAt`: `timestamp("updated_at", { withTimezone: true }).defaultNow().notNull()`

Add `drizzle.config.ts` and npm scripts (`db:push`, `db:generate`, `db:migrate`).

---

## 3. Clerk Integration (Next.js 16)

1. Check `node_modules/next/dist/docs/` for Next.js 16 `proxy.ts` / middleware conventions before writing `proxy.ts` with `clerkMiddleware()`.
   - Public routes: `/`, `/api/health`, `/api/arena` (guest-friendly; routes check `auth()` optionally rather than blocking).
   - Protected routes: `/api/sessions/**`, `/api/preferences/**` (return `401 Unauthorized` if `!userId`).
2. Wrap `app/layout.tsx` in `<ClerkProvider>`.

---

## 4. API Routes & Server Logic

1. **Postgres-backed Demo Rate Limiter (`lib/llm/rate-limiter.ts`)**
   - Replace in-memory `Map` with atomic Postgres `INSERT ... ON CONFLICT (key) DO UPDATE` increment using Drizzle, respecting `limit = 10` for `user:<userId>` and `limit = 5` for `sid:<rd_demo_sid>`.
   - Keep an in-memory fallback only if `DATABASE_URL` is unset (so unit tests and local-without-DB smoke runs still work cleanly).
2. **Update `app/api/health/route.ts` & `app/api/arena/route.ts`**
   - Read Clerk `const { userId } = await auth()`.
   - If `userId` is present, use quota key `user:${userId}` with limit `10`; otherwise use `rd_demo_sid` cookie/IP with limit `5`.
   - Return `{ ok, demoAvailable, demoRemaining, demoLimit }` from `/api/health`.
3. **Sessions API (`app/api/sessions/route.ts`, `app/api/sessions/import/route.ts`, `app/api/sessions/[id]/route.ts`)**
   - `GET /api/sessions`: List current user's sessions ordered by `updatedAt DESC`.
   - `POST /api/sessions`: Upsert a single session (validated with Zod) scoped to `userId`.
   - `POST /api/sessions/import`: Bulk upsert `localStorage` sessions on sign-in (Zod-validated array).
   - `DELETE /api/sessions/[id]`: Delete a session owned by `userId`.
4. **Preferences API (`app/api/preferences/route.ts`)**
   - `GET /api/preferences`: Fetch non-secret provider preferences for `userId`.
   - `PUT /api/preferences`: Upsert `preferredMode`, `openRouterModel`, `ollamaBaseUrl`, `ollamaModel` (explicitly strip/ignore `openRouterApiKey`).

---

## 5. Client State, Sync & UI

1. **Storage & Sync Layer (`lib/storage/session-store.ts` + hook)**
   - Keep `localStorage` helpers for guest mode.
   - When Clerk `isSignedIn` transitions to `true`:
     1. Read any guest sessions from `localStorage`.
     2. If present, call `POST /api/sessions/import` and clear/mark local sessions synced.
     3. Fetch cloud sessions (`GET /api/sessions`) and non-secret preferences (`GET /api/preferences`), merging with local `openRouterApiKey` from `localStorage`.
   - On session updates while signed in, save to `POST /api/sessions` (with optimistic local state).
2. **Navbar (`components/arena/Navbar.tsx`)**
   - Add `<SignedOut><SignInButton mode="modal" /></SignedOut>` and `<SignedIn><UserButton /></SignedIn>`.
   - Add a **History** button to open the Session History Drawer/Modal.
   - Update Demo badge from hardcoded `/5` to dynamic `/${demoLimit}` (`5` guest / `10` signed-in).
3. **Session History Drawer/Modal (`components/arena/SessionHistoryModal.tsx`)**
   - Displays saved sessions (cloud when signed in, `localStorage` when guest) with topic, mastery score badge, persona chips, relative timestamp, "Load" action, and "Delete" action.

---

## 6. Verification Plan

1. **Unit Tests (`npm test`)**:
   - Update `lib/llm/__tests__/rate-limit.test.ts` for `5` vs `10` limits and fallback behavior.
   - Add Zod validation & session import/upsert unit tests.
2. **Typecheck & Lint**:
   - `npx tsc --noEmit` and `npx eslint` on all touched files.
3. **Manual E2E Smoke Test**:
   - Guest flow: run Demo turn (`5/5` → `4/5`), verify `localStorage` persistence.
   - Sign-in flow: sign in via Clerk modal → verify local sessions auto-import to Supabase Postgres, quota updates to `/10`, and History modal loads/resumes/deletes sessions across page reloads.
