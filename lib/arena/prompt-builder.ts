import { PERSONAS } from "@/lib/arena/personas";
import type { HeatmapConcept, PersonaId } from "@/types/arena";

export interface PromptInput {
  topic: string;
  userMessage: string;
  targetPersonas: PersonaId[];
  skippedPersonas: PersonaId[];
  history: {
    role: "user" | "persona" | "system";
    personaId?: PersonaId;
    content: string;
  }[];
  currentHeatmap?: HeatmapConcept[];
}

export interface LlmMessage {
  role: "system" | "user" | "assistant";
  content: string;
}

/**
 * Builds the single structured-JSON prompt for all active, non-skipped personas
 * plus the live topic-level Confusion Heatmap.
 */
export function buildArenaMessages(input: PromptInput): LlmMessage[] {
  const personaDescriptions = input.targetPersonas
    .map((id) => `- "${id}" (${PERSONAS[id].name}): ${PERSONAS[id].systemDirective}`)
    .join("\n");

  const skippedNote =
    input.skippedPersonas.length > 0
      ? `The user explicitly skipped: ${input.skippedPersonas.join(", ")}. Do NOT generate replies for skipped personas.`
      : "";

  const existingHeatmapNote =
    input.currentHeatmap && input.currentHeatmap.length > 0
      ? `Previous Confusion Heatmap:\n${JSON.stringify(input.currentHeatmap)}`
      : "No heatmap yet—extract 4 to 6 core sub-concepts for this topic.";

  const systemPrompt = `You are the orchestrator of RubberDuck Arena, an adversarial Feynman-technique learning simulator.
The user is trying to teach the topic: "${input.topic}".

Active personas responding this turn:
${personaDescriptions}
${skippedNote}

Rules:
1. Each active persona must write 1 concise, punchy critique or follow-up question (2-3 short sentences max) strictly in character, reacting directly to what the user just explained.
2. HUMANIZER STYLE (CRITICAL — write like a real person in a group chat, NOT an AI):
   - Use simple, everyday words and short, natural sentences. No academic filler.
   - NEVER use "not X, it's Y" contrasts, dramatic one-line closers, or pseudo-deep phrases ("at its core", "fundamentally").
   - NEVER use forced groups of three, excessive em-dashes ("—"), or staged openers ("Here's the thing", "Let's break this down").
   - NEVER include chatbot praise or greetings ("Great explanation!", "Good start!", "Certainly!"). Jump straight into the question or critique.
3. Update the topic-level Confusion Heatmap with 4 to 6 core sub-concepts of "${input.topic}".
   - Keep sub-concept IDs stable across turns when possible.
   - "clarity": integer 0-100 based strictly on how accurately and clearly the user explained that sub-concept so far.
   - "status": "confused" (0-44), "shaky" (45-74), or "solid" (75-100).
   - "note": 1 simple, plain-English sentence explaining what is still missing or why it is solid.
   - "flaggedBy": array of 1-3 persona IDs ("kid", "engineer", "hunter") who asked to improve or verified this sub-concept.
4. Compute "masteryScore" (integer 0-100) reflecting overall understanding across the sub-concepts.
5. Provide "nextHint": 1 short, plain-English tip on what the user should clarify next.

${existingHeatmapNote}

CRITICAL: Respond ONLY with valid JSON matching this exact shape (no markdown fences, no extra text):
{
  "replies": [
    { "personaId": "${input.targetPersonas[0] ?? "kid"}", "message": "..." }
  ],
  "heatmap": [
    { "id": "sub-concept-slug", "concept": "Sub-Concept Name", "clarity": 50, "status": "shaky", "note": "...", "flaggedBy": ["kid", "engineer"] }
  ],
  "masteryScore": 50,
  "nextHint": "..."
}`;

  const messages: LlmMessage[] = [{ role: "system", content: systemPrompt }];

  for (const item of input.history.slice(-12)) {
    if (item.role === "user") {
      messages.push({ role: "user", content: item.content });
    } else if (item.role === "persona" && item.personaId) {
      messages.push({
        role: "assistant",
        content: `[${PERSONAS[item.personaId].name}]: ${item.content}`,
      });
    }
  }

  messages.push({ role: "user", content: input.userMessage });
  return messages;
}

/*
 * POST-MVP STRETCH STUB (Not active in MVP):
 * Parallel 3-LLM call orchestration for WhatsApp-style single-message quote replies.
 * Re-enable only after MVP units 1-4 are verified end to end.
 *
 * export async function runParallelPersonaTurn(...) { ... }
 */
