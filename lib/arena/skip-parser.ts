import { getModePersonas } from "@/lib/arena/personas";
import type { ArenaModeId, PersonaId } from "@/types/arena";

export interface SkipParseResult {
  targetPersonas: PersonaId[];
  skippedPersonas: PersonaId[];
}

function escapeRegex(value: string): string {
  return value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

function buildSkipPattern(aliases: string[]): RegExp {
  const escaped = aliases.map(escapeRegex).join("|");
  return new RegExp(
    `(?:^|\\s)@?skip\\s+(?:the\\s+)?(?:${escaped})\\b`,
    "i"
  );
}

/**
 * Extracts `skip <persona>` directives from a user's batched reply so they
 * can bypass individual sub-personas in any Arena mode without blocking the turn.
 */
export function parseSkipDirectives(
  userMessage: string,
  activePersonas: PersonaId[],
  arenaMode?: ArenaModeId
): SkipParseResult {
  const modePersonas = getModePersonas(arenaMode);
  const skippedPersonas: PersonaId[] = [];
  const targetPersonas: PersonaId[] = [];

  for (const personaId of activePersonas) {
    const aliases = modePersonas[personaId].skipAliases;
    const pattern = buildSkipPattern(aliases);
    if (pattern.test(userMessage)) {
      skippedPersonas.push(personaId);
    } else {
      targetPersonas.push(personaId);
    }
  }

  return { targetPersonas, skippedPersonas };
}
