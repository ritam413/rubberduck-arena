/**
 * Deterministic /humanizer post-processor for persona chat replies.
 * Strips common AI writing tells (chatbot greetings, wrap-ups, staged run-ups,
 * decorative bold labels, and excessive em-dashes) across all 6 Arena modes
 * without adding latency or extra LLM calls.
 */

const LEADING_RESIDUE_PATTERNS: RegExp[] = [
  /^(?:certainly|of course|sure|absolutely|great question|great explanation|good start|nice job|well said|thank you for sharing)[!.,:\s-]+/i,
  /^(?:here(?:'s| is) the thing|let(?:'s| us) break this down|without further ado|honestly\??|to be clear|look, here(?:'s| is) the thing)[,:.\s-]+/i,
];

const TRAILING_RESIDUE_PATTERNS: RegExp[] = [
  /\s*(?:(?:i\s+)?hope\s+(?:this|that)\s+helps|let me know if you(?:'d| would) like(?: me)? to expand|feel free to ask|happy to clarify)[^.!?]*[.!?]?$/i,
  /\s*(?:that(?:'s| is) the real win|read that again|let that sink in)[.!?]?$/i,
];

const EMOJI_PREFIX_PATTERN = /^[\p{Emoji_Presentation}\p{Extended_Pictographic}\s]+(?=[A-Za-z0-9"'])/u;

export function humanizePersonaReply(raw: string): string {
  let text = raw.trim();
  if (!text) return text;

  // Strip leading decorative emoji prefixes
  text = text.replace(EMOJI_PREFIX_PATTERN, "");

  // Strip leading chatbot greetings / staged run-ups (apply up to 2 passes for stacked openers)
  for (let i = 0; i < 2; i++) {
    for (const pattern of LEADING_RESIDUE_PATTERNS) {
      text = text.replace(pattern, "");
    }
  }

  // Strip trailing wrap-ups / dramatic one-line closers
  for (const pattern of TRAILING_RESIDUE_PATTERNS) {
    text = text.replace(pattern, "");
  }

  // Remove mechanical bold-as-decoration labels like "**Question:** " or "**Point:** "
  text = text.replace(/\*\*([A-Za-z0-9\s-]{2,24}):\*\*\s*/g, "");

  // Collapse excessive em-dashes (" — ") into natural commas or periods
  const emDashCount = (text.match(/\s*—\s*/g) ?? []).length;
  if (emDashCount > 1) {
    text = text.replace(/\s*—\s*/g, ", ");
  }

  // Clean up whitespace and ensure leading capital letter
  text = text.replace(/\s{2,}/g, " ").trim();
  if (text.length > 0 && /^[a-z]/.test(text)) {
    text = text[0].toUpperCase() + text.slice(1);
  }

  return text || raw.trim();
}
