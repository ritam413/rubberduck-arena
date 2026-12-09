"use client";

import { Cpu, KeyRound, Sparkles } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import type { ProviderConfig, ProviderMode } from "@/types/arena";

interface ProviderModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  provider: ProviderConfig;
  demoRemaining: number;
  onChange: (next: ProviderConfig) => void;
}

const MODE_OPTIONS: {
  mode: ProviderMode;
  title: string;
  subtitle: string;
  icon: typeof Sparkles;
}[] = [
  {
    mode: "demo",
    title: "Built-in Demo",
    subtitle: "5 free server-hosted OpenRouter calls",
    icon: Sparkles,
  },
  {
    mode: "openrouter",
    title: "OpenRouter BYOK",
    subtitle: "Use your own free-tier or paid OpenRouter key",
    icon: KeyRound,
  },
  {
    mode: "ollama",
    title: "Ollama (ngrok)",
    subtitle: "Run local Qwen 14B via ngrok tunnel",
    icon: Cpu,
  },
];

export function ProviderModal({
  open,
  onOpenChange,
  provider,
  demoRemaining,
  onChange,
}: ProviderModalProps) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="rounded-3xl border-surface-border bg-elevated sm:max-w-lg">
        <DialogHeader>
          <DialogTitle className="font-display text-2xl font-normal text-copy-primary">
            AI Provider Settings
          </DialogTitle>
          <DialogDescription className="text-sm text-copy-muted">
            Keys and ngrok URLs stay in session memory only and are never saved
            to disk or logs.
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-4 pt-1">
          <div className="grid grid-cols-1 gap-2 sm:grid-cols-3">
            {MODE_OPTIONS.map((opt) => {
              const Icon = opt.icon;
              const active = provider.mode === opt.mode;
              return (
                <button
                  key={opt.mode}
                  type="button"
                  onClick={() => onChange({ ...provider, mode: opt.mode })}
                  className={`flex flex-col items-start gap-1 rounded-2xl border p-3 text-left transition ${
                    active
                      ? "border-brand bg-subtle text-brand-deep"
                      : "border-surface-border bg-base text-copy-secondary hover:bg-surface"
                  }`}
                >
                  <Icon className="h-4 w-4" />
                  <span className="text-xs font-bold">{opt.title}</span>
                  <span className="text-[11px] leading-snug opacity-80">
                    {opt.mode === "demo"
                      ? `${demoRemaining}/5 calls remaining`
                      : opt.subtitle}
                  </span>
                </button>
              );
            })}
          </div>

          {provider.mode === "demo" ? (
            <div className="rounded-2xl border border-surface-border bg-base p-3.5 text-xs leading-relaxed text-copy-secondary">
              Uses the server&apos;s free-tier OpenRouter key, capped at{" "}
              <strong className="text-copy-primary">5 calls</strong> so judges
              can test immediately. Reply to all 3 personas in a single message
              each turn to stretch your calls!
            </div>
          ) : null}

          {provider.mode === "openrouter" ? (
            <div className="space-y-3 rounded-2xl border border-surface-border bg-base p-3.5">
              <div>
                <label className="mb-1 block text-xs font-semibold text-copy-secondary">
                  OpenRouter API Key
                </label>
                <Input
                  type="password"
                  placeholder="sk-or-v1-..."
                  value={provider.openRouterApiKey || ""}
                  onChange={(e) =>
                    onChange({ ...provider, openRouterApiKey: e.target.value })
                  }
                  className="rounded-xl border-surface-border bg-elevated font-mono text-xs"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold text-copy-secondary">
                  Model ID (optional)
                </label>
                <Input
                  type="text"
                  placeholder="auto (best available free model)"
                  value={provider.openRouterModel || ""}
                  onChange={(e) =>
                    onChange({ ...provider, openRouterModel: e.target.value })
                  }
                  className="rounded-xl border-surface-border bg-elevated font-mono text-xs"
                />
              </div>
            </div>
          ) : null}

          {provider.mode === "ollama" ? (
            <div className="space-y-3 rounded-2xl border border-surface-border bg-base p-3.5">
              <div>
                <label className="mb-1 block text-xs font-semibold text-copy-secondary">
                  Ollama ngrok URL (or http://localhost:11434)
                </label>
                <Input
                  type="url"
                  placeholder="https://your-tunnel.ngrok-free.app"
                  value={provider.ollamaBaseUrl || ""}
                  onChange={(e) =>
                    onChange({ ...provider, ollamaBaseUrl: e.target.value })
                  }
                  className="rounded-xl border-surface-border bg-elevated font-mono text-xs"
                />
                <p className="mt-1 text-[11px] text-copy-muted">
                  Only HTTPS <code className="font-mono">*.ngrok-free.app</code>,{" "}
                  <code className="font-mono">*.ngrok-free.dev</code>,{" "}
                  <code className="font-mono">*.ngrok.io</code>, or{" "}
                  <code className="font-mono">http://localhost:11434</code> are
                  permitted.
                </p>
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold text-copy-secondary">
                  Ollama Model Name
                </label>
                <Input
                  type="text"
                  placeholder="qwen2.5:14b"
                  value={provider.ollamaModel || ""}
                  onChange={(e) =>
                    onChange({ ...provider, ollamaModel: e.target.value })
                  }
                  className="rounded-xl border-surface-border bg-elevated font-mono text-xs"
                />
              </div>
            </div>
          ) : null}

          <div className="flex justify-end">
            <Button
              type="button"
              onClick={() => onOpenChange(false)}
              className="rounded-xl bg-primary text-primary-foreground hover:bg-primary/90"
            >
              Done
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
