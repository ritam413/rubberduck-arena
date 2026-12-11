import { z } from "zod";

export const PERSONA_IDS = ["kid", "engineer", "hunter"] as const;
export type PersonaId = (typeof PERSONA_IDS)[number];

export const PersonaIdSchema = z.enum(PERSONA_IDS);

export const ARENA_MODE_IDS = [
  "engineer",
  "school_10",
  "higher_sec",
  "honours",
  "medical",
  "teacher",
] as const;
export type ArenaModeId = (typeof ARENA_MODE_IDS)[number];

export const ArenaModeIdSchema = z.enum(ARENA_MODE_IDS);

export const PROVIDER_MODES = ["demo", "openrouter", "ollama"] as const;
export type ProviderMode = (typeof PROVIDER_MODES)[number];

export const ProviderConfigSchema = z.object({
  mode: z.enum(PROVIDER_MODES),
  openRouterApiKey: z.string().trim().optional(),
  openRouterModel: z.string().trim().optional(),
  ollamaBaseUrl: z.string().trim().optional(),
  ollamaModel: z.string().trim().optional(),
});

export type ProviderConfig = z.infer<typeof ProviderConfigSchema>;

export const HeatmapStatusSchema = z.enum(["confused", "shaky", "solid"]);
export type HeatmapStatus = z.infer<typeof HeatmapStatusSchema>;

export const HeatmapConceptSchema = z.object({
  id: z.string().min(1),
  concept: z.string().min(1),
  clarity: z.number().min(0).max(100),
  status: HeatmapStatusSchema,
  note: z.string().min(1),
  flaggedBy: z.array(PersonaIdSchema).optional(),
});

export type HeatmapConcept = z.infer<typeof HeatmapConceptSchema>;

export const PersonaReplySchema = z.object({
  personaId: PersonaIdSchema,
  message: z.string().min(1),
});

export type PersonaReply = z.infer<typeof PersonaReplySchema>;

export const ArenaTurnResponseSchema = z.object({
  replies: z.array(PersonaReplySchema).min(1).max(3),
  heatmap: z.array(HeatmapConceptSchema).min(1).max(8),
  masteryScore: z.number().min(0).max(100),
  nextHint: z.string().min(1),
});

export type ArenaTurnResponse = z.infer<typeof ArenaTurnResponseSchema>;

export const ChatMessageSchema = z.object({
  id: z.string().min(1),
  role: z.enum(["user", "persona", "system"]),
  personaId: PersonaIdSchema.optional(),
  content: z.string().min(1),
  timestamp: z.string(),
  skippedPersonas: z.array(PersonaIdSchema).optional(),
});

export type ChatMessage = z.infer<typeof ChatMessageSchema>;

export const ArenaTurnRequestSchema = z.object({
  topic: z.string().trim().min(2).max(200),
  userMessage: z.string().trim().min(1).max(8000),
  arenaMode: ArenaModeIdSchema.optional().default("engineer"),
  activePersonas: z.array(PersonaIdSchema).min(1).max(3),
  history: z
    .array(
      z.object({
        role: z.enum(["user", "persona", "system"]),
        personaId: PersonaIdSchema.optional(),
        content: z.string(),
      })
    )
    .max(40),
  currentHeatmap: z.array(HeatmapConceptSchema).max(8).optional(),
  provider: ProviderConfigSchema,
});

export type ArenaTurnRequest = z.infer<typeof ArenaTurnRequestSchema>;

export interface ArenaSession {
  id: string;
  topic: string;
  arenaMode?: ArenaModeId;
  activePersonas: PersonaId[];
  messages: ChatMessage[];
  heatmap: HeatmapConcept[];
  masteryScore: number;
  nextHint: string;
  updatedAt: string;
}

export interface ApiErrorResponse {
  error: string;
  code:
    | "INVALID_REQUEST"
    | "INVALID_OLLAMA_URL"
    | "FREE_TIER_LIMIT_REACHED"
    | "PROVIDER_ERROR"
    | "PARSE_ERROR";
}
