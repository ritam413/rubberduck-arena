# Development Workflow

## Approach

Build this project incrementally using a spec-driven workflow. Context files in `docs/` define what to build, how to build it, and what the current state of progress is. Always implement against these specs — do not invent unrequested features.

## Scoping Rules

- Work on one feature unit or subsystem at a time.
- Prefer small, verifiable increments over large speculative changes.
- Do not combine unrelated system boundaries in a single implementation step.

## When To Split Work

Split an implementation step if it combines:

- UI changes and LLM provider/API route changes
- Prompt/schema design and `localStorage`/export features
- Core MVP features and stretch goals (e.g., parallel WhatsApp-style reply mode)
- Behavior that is not clearly defined in the context files

If a change cannot be verified end to end quickly, the scope is too broad — split it.

## Handling Missing Requirements

- Do not invent product behavior that is not defined in the context files.
- If a requirement is ambiguous, resolve it in the relevant context file before implementing.
- If a requirement is missing, add it as an open question in `progress-tracker.md` before continuing.

## Protected Foundation Components

Do not modify generated third-party foundation components unless explicitly instructed.

This includes:

- `components/ui/*` (shadcn/ui components)
- third-party library internals

Project-specific styling, layout changes, and feature logic must be implemented in `components/arena/` and app-level files instead of modifying foundation components.

## Keeping Docs In Sync

Update the relevant context file whenever implementation changes:

- System architecture or boundaries
- Provider, rate-limit, or security rules
- Code conventions or standards
- Feature scope

Progress state must reflect the actual state of the implementation, not the intended state.

## Before Moving To The Next Unit

1. The current unit works end to end within its defined scope (type-check/build passes).
2. No invariant defined in `architecture-context.md` was violated.
3. `progress-tracker.md` reflects the completed work.
