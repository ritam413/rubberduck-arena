"use client";

import { useEffect, useState } from "react";
import {
  ChevronDown,
  ChevronUp,
  Download,
  Moon,
  Plus,
  Settings2,
  Sparkles,
  Sun,
} from "lucide-react";
import { Button } from "@/components/ui/button";

import type { ProviderConfig } from "@/types/arena";

const THEME_STORAGE_KEY = "rubberduck_theme_v1";

interface NavbarProps {
  topic: string;
  provider: ProviderConfig;
  demoRemaining: number;
  canExport: boolean;
  onOpenProvider: () => void;
  onExport: () => void;
  onNewSession: () => void;
}

export function Navbar({
  provider,
  demoRemaining,
  canExport,
  onOpenProvider,
  onExport,
  onNewSession,
}: NavbarProps) {
  const [collapsed, setCollapsed] = useState(true);
  const [isDark, setIsDark] = useState(true);

  useEffect(() => {
    const saved = window.localStorage.getItem(THEME_STORAGE_KEY);
    const dark = saved ? saved === "dark" : true;
    setIsDark(dark);
    document.documentElement.classList.toggle("dark", dark);
  }, []);

  const toggleTheme = () => {
    const next = !isDark;
    setIsDark(next);
    document.documentElement.classList.toggle("dark", next);
    window.localStorage.setItem(THEME_STORAGE_KEY, next ? "dark" : "light");
  };

  const providerLabel =
    provider.mode === "demo"
      ? `Free Demo: ${demoRemaining}/5`
      : provider.mode === "openrouter"
        ? "OpenRouter BYOK"
        : `Ollama (${provider.ollamaModel || "qwen2.5:14b"})`;

  if (collapsed) {
    return (
      <div className="fixed top-2.5 left-3 z-30 sm:left-4">
        <Button
          type="button"
          variant="outline"
          size="sm"
          onClick={() => setCollapsed(false)}
          aria-label="Expand navbar"
          className="h-8 rounded-full border-surface-border bg-elevated/95 px-2.5 text-xs text-copy-primary shadow-sm backdrop-blur-sm hover:bg-subtle hover:text-brand-deep sm:h-7"
        >
          <Sparkles className="mr-1.5 h-3 w-3 shrink-0 text-brand-deep" />
          <span className="font-display text-sm sm:hidden">Arena</span>
          <span className="hidden font-display text-sm sm:inline">
            RubberDuck Arena
          </span>
          <ChevronDown className="ml-1 h-3.5 w-3.5 shrink-0 text-copy-muted sm:ml-1.5" />
        </Button>
      </div>
    );
  }

  return (
    <header className="sticky top-0 z-20 border-b border-surface-border bg-base/95 backdrop-blur-sm">
      <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-2 px-4 py-2 sm:px-6">
        <div className="flex flex-wrap items-center gap-3">
          <div className="flex items-center gap-2">
            <div className="flex h-7 w-7 items-center justify-center rounded-xl bg-primary text-primary-foreground">
              <Sparkles className="h-3.5 w-3.5" />
            </div>
            <h1 className="font-display text-lg tracking-tight text-copy-primary sm:text-xl">
              RubberDuck Arena
            </h1>
          </div>

          <div className="flex flex-wrap items-center gap-1.5">
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={onOpenProvider}
              className="h-7 rounded-xl border-surface-border bg-elevated px-2.5 text-xs text-copy-primary hover:bg-subtle hover:text-brand-deep"
            >
              <Settings2 className="mr-1 h-3.5 w-3.5 text-brand-deep" />
              <span>{providerLabel}</span>
            </Button>

            <Button
              type="button"
              variant="outline"
              size="sm"
              disabled={!canExport}
              onClick={onExport}
              className="h-7 rounded-xl border-surface-border bg-elevated px-2.5 text-xs text-copy-secondary hover:bg-surface"
            >
              <Download className="mr-1 h-3.5 w-3.5" />
              <span>Export MD</span>
            </Button>

            <Button
              type="button"
              size="sm"
              onClick={onNewSession}
              className="h-7 rounded-xl bg-primary px-2.5 text-xs text-primary-foreground hover:bg-primary/90"
            >
              <Plus className="mr-1 h-3.5 w-3.5" />
              <span>New Topic</span>
            </Button>
          </div>
        </div>

        <div className="flex items-center gap-1">
          <Button
            type="button"
            variant="ghost"
            size="icon"
            onClick={toggleTheme}
            aria-label={isDark ? "Switch to light theme" : "Switch to dark theme"}
            className="h-7 w-7 rounded-xl text-copy-muted hover:bg-surface hover:text-copy-primary"
          >
            {isDark ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
          </Button>
          <Button
            type="button"
            variant="ghost"
            size="icon"
            onClick={() => setCollapsed(true)}
            aria-label="Collapse navbar"
            className="h-7 w-7 rounded-xl text-copy-muted hover:bg-surface hover:text-copy-primary"
          >
            <ChevronUp className="h-4 w-4" />
          </Button>
        </div>
      </div>
    </header>
  );
}
