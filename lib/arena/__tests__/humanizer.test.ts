import { describe, expect, it } from "vitest";
import { humanizePersonaReply } from "@/lib/arena/humanizer";

describe("humanizePersonaReply", () => {
  it("strips leading chatbot greetings and staged run-ups", () => {
    const input =
      "Great explanation! Here's the thing: why does the cache invalidate on write?";
    expect(humanizePersonaReply(input)).toBe(
      "Why does the cache invalidate on write?"
    );
  });

  it("strips trailing wrap-ups and dramatic one-line closers", () => {
    const input =
      "What happens if the patient has renal impairment? Hope this helps!";
    expect(humanizePersonaReply(input)).toBe(
      "What happens if the patient has renal impairment?"
    );
  });

  it("removes mechanical bold labels and collapses excessive em-dashes", () => {
    const input =
      "**Question:** If pressure rises — and temperature stays fixed — which way does equilibrium shift?";
    expect(humanizePersonaReply(input)).toBe(
      "If pressure rises, and temperature stays fixed, which way does equilibrium shift?"
    );
  });
});
