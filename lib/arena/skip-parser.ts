import type { PersonaId } from "@/types/arena";

const SKIP_ALIASES: Record<PersonaId, RegExp> = {
  kid: /(?:^|\s)@?skip\s+(?:the\s+)?(?:literal\s+)?(?:10-year-old|kid)\b/i,
  engineer: /(?:^|\s)@?skip\s+(?:the\s+)?(?:skeptical\s+)?(?:senior\s+)?engineer\b/i,
  hunter: /(?:^|\s)@?skip\s+(?:the\s+)?(?:pedantic\s+)?(?:edge-case\s+)?hunter\b/i,
};

export interface SkipParseResult {
  targetPersonas: PersonaId[];
  skippedPersonas: PersonaId[];
}

/**
 * Extracts `skip <persona>` directives from a user's batched reply so they
 * can bypass individual personas without blocking the turn.
 */
export function parseSkipDirectives(
  userMessage: string,
  activePersonas: PersonaId[]
): SkipParseResult {
  const skippedPersonas: PersonaId[] = [];
  const targetPersonas: PersonaId[] = [];

  for (const personaId of activePersonas) {
    if (SKIP_ALIASES[personaId].test(userMessage)) {
      skippedPersonas.push(personaId);
    } else {
      targetPersonas.push(personaId);
    }
  }

  return { targetPersonas, skippedPersonas };
}
