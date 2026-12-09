import { describe, it, expect } from "vitest";
import { validateOllamaUrl } from "@/lib/llm/ssrf-guard";
import { parseArenaResponse } from "@/lib/llm/json-parser";

describe("validateOllamaUrl", () => {
  it("accepts valid https ngrok URLs and localhost:11434", () => {
    expect(validateOllamaUrl("https://a1b2-123.ngrok-free.app/")).toEqual({
      valid: true,
      normalizedUrl: "https://a1b2-123.ngrok-free.app",
    });
    expect(validateOllamaUrl("https://my-box.ngrok-free.dev")).toEqual({
      valid: true,
      normalizedUrl: "https://my-box.ngrok-free.dev",
    });
    expect(validateOllamaUrl("https://demo.ngrok.io")).toEqual({
      valid: true,
      normalizedUrl: "https://demo.ngrok.io",
    });
    expect(validateOllamaUrl("http://localhost:11434/")).toEqual({
      valid: true,
      normalizedUrl: "http://localhost:11434",
    });
  });

  it("rejects private IPs, metadata endpoints, non-https ngrok, and spoofed domains", () => {
    expect(validateOllamaUrl("http://169.254.169.254/latest/meta-data").valid).toBe(false);
    expect(validateOllamaUrl("http://127.0.0.1:11434").valid).toBe(false);
    expect(validateOllamaUrl("http://10.0.0.5:11434").valid).toBe(false);
    expect(validateOllamaUrl("http://192.168.1.10:11434").valid).toBe(false);
    expect(validateOllamaUrl("http://abc.ngrok-free.app").valid).toBe(false);
    expect(validateOllamaUrl("https://ngrok-free.app.evil.com").valid).toBe(false);
    expect(validateOllamaUrl("https://evil.com").valid).toBe(false);
    expect(validateOllamaUrl("not-a-url").valid).toBe(false);
  });
});

describe("parseArenaResponse", () => {
  const validPayload = {
    replies: [
      { personaId: "kid", message: "Wait, what is a handshake?" },
      { personaId: "engineer", message: "How does SYN flood protection work?" },
    ],
    heatmap: [
      {
        id: "handshake",
        concept: "3-Way Handshake",
        clarity: 80,
        status: "solid",
        note: "SYN/ACK flow is clear.",
      },
    ],
    masteryScore: 65,
    nextHint: "Explain what happens when a packet is dropped.",
  };

  it("parses raw JSON string", () => {
    const parsed = parseArenaResponse(JSON.stringify(validPayload));
    expect(parsed.masteryScore).toBe(65);
    expect(parsed.replies).toHaveLength(2);
  });

  it("extracts JSON wrapped in markdown fences and prose", () => {
    const wrapped = `Sure! Here is the evaluation:\n\`\`\`json\n${JSON.stringify(
      validPayload
    )}\n\`\`\`\nHope that helps!`;
    const parsed = parseArenaResponse(wrapped);
    expect(parsed.heatmap[0].status).toBe("solid");
  });

  it("throws on invalid schema", () => {
    expect(() =>
      parseArenaResponse(JSON.stringify({ replies: [], masteryScore: 200 }))
    ).toThrow();
  });
});
