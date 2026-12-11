import { getArenaMode, getModePersonas } from "@/lib/arena/personas";
import type { ArenaSession } from "@/types/arena";

const STORAGE_KEY = "rubberduck_arena_sessions_v1";

export function loadSessions(): ArenaSession[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? (parsed as ArenaSession[]) : [];
  } catch {
    return [];
  }
}

export function saveSession(session: ArenaSession): void {
  if (typeof window === "undefined") return;
  try {
    const existing = loadSessions().filter((s) => s.id !== session.id);
    const updated = [session, ...existing].slice(0, 15);
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(updated));
  } catch {
    // Ignore storage quota errors
  }
}

export function exportSessionToMarkdown(session: ArenaSession): string {
  const modeConfig = getArenaMode(session.arenaMode);
  const modePersonas = getModePersonas(session.arenaMode);
  const lines: string[] = [
    `# RubberDuck Arena — ${session.topic}`,
    "",
    `**Mode:** ${modeConfig.label}  `,
    `**Mastery Score:** ${session.masteryScore}%  `,
    `**Updated:** ${new Date(session.updatedAt).toLocaleString()}`,
    "",
    "## Confusion Heatmap",
    "",
    "| Concept | Clarity | Status | Notes |",
    "| --- | --- | --- | --- |",
    ...session.heatmap.map(
      (item) =>
        `| ${item.concept} | ${item.clarity}% | ${item.status.toUpperCase()} | ${item.note} |`
    ),
    "",
    "## Debate Transcript",
    "",
  ];

  for (const msg of session.messages) {
    if (msg.role === "user") {
      lines.push(`### You`, "", msg.content, "");
    } else if (msg.role === "persona" && msg.personaId) {
      lines.push(`### ${modePersonas[msg.personaId].name}`, "", msg.content, "");
    }
  }

  return lines.join("\n");
}
