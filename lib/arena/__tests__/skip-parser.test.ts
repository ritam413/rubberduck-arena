import { describe, it, expect } from "vitest";
import { parseSkipDirectives } from "@/lib/arena/skip-parser";

describe("parseSkipDirectives", () => {
  it("returns all active personas when no skip keyword is present", () => {
    const result = parseSkipDirectives("TCP uses a three-way handshake.", [
      "kid",
      "engineer",
      "hunter",
    ]);
    expect(result.targetPersonas).toEqual(["kid", "engineer", "hunter"]);
    expect(result.skippedPersonas).toEqual([]);
  });

  it("skips a single persona by name or alias", () => {
    const result = parseSkipDirectives(
      "Here is my answer for the kid and hunter. skip engineer",
      ["kid", "engineer", "hunter"]
    );
    expect(result.targetPersonas).toEqual(["kid", "hunter"]);
    expect(result.skippedPersonas).toEqual(["engineer"]);
  });

  it("supports multiple skip directives case-insensitively", () => {
    const result = parseSkipDirectives(
      "Skip Kid and @skip edge-case hunter — focusing on scaling.",
      ["kid", "engineer", "hunter"]
    );
    expect(result.targetPersonas).toEqual(["engineer"]);
    expect(result.skippedPersonas).toEqual(["kid", "hunter"]);
  });

  it("does not skip personas that are already turned off", () => {
    const result = parseSkipDirectives("skip kid", ["engineer", "hunter"]);
    expect(result.targetPersonas).toEqual(["engineer", "hunter"]);
    expect(result.skippedPersonas).toEqual([]);
  });
});
