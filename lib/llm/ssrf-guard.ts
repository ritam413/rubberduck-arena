const ALLOWED_NGROK_SUFFIXES = [
  ".ngrok-free.app",
  ".ngrok-free.dev",
  ".ngrok.io",
];

export interface UrlValidationResult {
  valid: boolean;
  normalizedUrl?: string;
  reason?: string;
}

/**
 * Strict SSRF allowlist for user-supplied Ollama endpoints.
 * Permits only HTTPS ngrok tunnels or http://localhost:11434 for local dev.
 */
export function validateOllamaUrl(rawUrl: string): UrlValidationResult {
  let parsed: URL;
  try {
    parsed = new URL(rawUrl.trim());
  } catch {
    return { valid: false, reason: "Invalid URL format." };
  }

  const hostname = parsed.hostname.toLowerCase();

  if (
    parsed.protocol === "http:" &&
    hostname === "localhost" &&
    parsed.port === "11434"
  ) {
    return {
      valid: true,
      normalizedUrl: `${parsed.protocol}//${parsed.host}`,
    };
  }

  if (parsed.protocol !== "https:") {
    return {
      valid: false,
      reason: "Ollama ngrok URL must use HTTPS (or http://localhost:11434).",
    };
  }

  const isAllowedNgrok = ALLOWED_NGROK_SUFFIXES.some(
    (suffix) => hostname.endsWith(suffix) && hostname.length > suffix.length
  );

  if (!isAllowedNgrok) {
    return {
      valid: false,
      reason:
        "Only *.ngrok-free.app, *.ngrok-free.dev, *.ngrok.io, or http://localhost:11434 are allowed.",
    };
  }

  return {
    valid: true,
    normalizedUrl: `${parsed.protocol}//${parsed.host}`,
  };
}
