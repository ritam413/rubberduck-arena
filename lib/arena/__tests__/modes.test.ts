import { describe, expect, it } from "vitest";
import { ARENA_MODES, getArenaMode } from "@/lib/arena/personas";
import { buildArenaMessages } from "@/lib/arena/prompt-builder";
import { parseSkipDirectives } from "@/lib/arena/skip-parser";
import { ARENA_MODE_IDS, PERSONA_IDS } from "@/types/arena";

describe("6-mode arena architecture", () => {
  it("defines all 6 arena modes with 3 sub-personas and a heatmapRubric", () => {
    for (const modeId of ARENA_MODE_IDS) {
      const mode = ARENA_MODES[modeId];
      expect(mode).toBeDefined();
      expect(mode.heatmapRubric.length).toBeGreaterThan(20);
      expect(mode.presetTopics.length).toBeGreaterThanOrEqual(3);
      for (const slotId of PERSONA_IDS) {
        expect(mode.personas[slotId].name.length).toBeGreaterThan(1);
        expect(mode.personas[slotId].skipAliases.length).toBeGreaterThan(0);
      }
    }
  });

  it("parses mode-specific skip directives", () => {
    const medSkip = parseSkipDirectives(
      "skip attending and focus on patient",
      [...PERSONA_IDS],
      "medical"
    );
    expect(medSkip.skippedPersonas).toEqual(["engineer"]);
    expect(medSkip.targetPersonas).toEqual(["kid", "hunter"]);

    const teacherSkip = parseSkipDirectives(
      "@skip college please",
      [...PERSONA_IDS],
      "teacher"
    );
    expect(teacherSkip.skippedPersonas).toEqual(["hunter"]);
    expect(teacherSkip.targetPersonas).toEqual(["kid", "engineer"]);
  });

  it("embeds mode rubric and humanizer rules into buildArenaMessages", () => {
    const mode = getArenaMode("teacher");
    const messages = buildArenaMessages({
      topic: "Recursion",
      userMessage: "A function calls itself until a base case.",
      arenaMode: "teacher",
      targetPersonas: [...PERSONA_IDS],
      skippedPersonas: [],
      history: [],
    });

    expect(messages[0].role).toBe("system");
    expect(messages[0].content).toContain(mode.label);
    expect(messages[0].content).toContain(mode.heatmapRubric);
    expect(messages[0].content).toContain("HUMANIZER STYLE");
    expect(messages[0].content).toContain("Class 10 Student");
  });
});
