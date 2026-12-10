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

  useEffect(() => {
    if (collapsed) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setCollapsed(true);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [collapsed]);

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
      <div className="fixed top-2.5 left-3 z-50 sm:left-4">
        <Button
          type="button"
          variant="outline"
          size="sm"
          onClick={() => setCollapsed(false)}
          aria-expanded={false}
          aria-controls="arena-navbar-menu"
          aria-label="Open navigation menu"
          title="Open menu"
          className="h-8 rounded-full border-surface-border bg-elevated/95 px-2.5 text-xs text-copy-primary shadow-sm backdrop-blur-sm transition-transform duration-150 ease-out active:scale-[0.97] hover:bg-subtle hover:text-brand-deep focus-visible:ring-2 focus-visible:ring-brand/60 sm:h-7"
        >
          <Sparkles aria-hidden="true" className="h-3.5 w-3.5 shrink-0 text-brand-deep sm:mr-1.5 sm:h-3 sm:w-3" />
          <span className="hidden font-display text-sm sm:inline">
            RubberDuck Arena
          </span>
          <ChevronDown aria-hidden="true" className="ml-1 h-3.5 w-3.5 shrink-0 text-copy-muted sm:ml-1.5" />
        </Button>
      </div>
    );
  }

  return (
    <>
      <div
        aria-hidden="true"
        onClick={() => setCollapsed(true)}
        className="fixed inset-0 z-40 bg-black/25 backdrop-blur-[1px] sm:hidden"
      />
      <header className="sticky top-0 z-50 border-b border-surface-border bg-base">
        <nav
          id="arena-navbar-menu"
          aria-label="Workspace controls"
          className="relative mx-auto flex max-w-7xl items-center justify-between gap-2 px-3 py-2 sm:px-6"
        >
          <div className="flex min-w-0 items-center gap-2 sm:gap-3">
            <div
              aria-hidden="true"
              className="flex h-7 w-7 shrink-0 items-center justify-center rounded-xl bg-primary text-primary-foreground"
            >
              <Sparkles className="h-3.5 w-3.5" />
            </div>
            <h1 className="truncate font-display text-base tracking-tight text-copy-primary sm:text-xl">
              RubberDuck Arena
            </h1>

            {/* Desktop inline actions */}
            <div className="hidden items-center gap-1.5 sm:flex">
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={onOpenProvider}
                className="h-7 shrink-0 whitespace-nowrap rounded-xl border-surface-border bg-elevated px-2.5 text-xs text-copy-primary transition-transform duration-150 ease-out active:scale-[0.97] hover:bg-subtle hover:text-brand-deep focus-visible:ring-2 focus-visible:ring-brand/60"
              >
                <Settings2 aria-hidden="true" className="mr-1 h-3.5 w-3.5 text-brand-deep" />
                <span>{providerLabel}</span>
              </Button>

              <Button
                type="button"
                variant="outline"
                size="sm"
                disabled={!canExport}
                onClick={onExport}
                title={
                  canExport
                    ? "Export session to Markdown"
                    : "Start a debate to enable Markdown export"
                }
                className="h-7 shrink-0 whitespace-nowrap rounded-xl border-surface-border bg-elevated px-2.5 text-xs text-copy-primary transition-transform duration-150 ease-out active:scale-[0.97] hover:bg-surface focus-visible:ring-2 focus-visible:ring-brand/60 disabled:opacity-50"
              >
                <Download aria-hidden="true" className="mr-1 h-3.5 w-3.5" />
                <span>Export MD</span>
              </Button>

              <Button
                type="button"
                size="sm"
                onClick={onNewSession}
                className="h-7 shrink-0 whitespace-nowrap rounded-xl bg-primary px-2.5 text-xs font-semibold text-primary-foreground transition-transform duration-150 ease-out active:scale-[0.97] hover:bg-primary/90 focus-visible:ring-2 focus-visible:ring-brand/60"
              >
                <Plus aria-hidden="true" className="mr-1 h-3.5 w-3.5" />
                <span>New Topic</span>
              </Button>
            </div>
          </div>

          <div className="flex shrink-0 items-center gap-1">
            <Button
              type="button"
              variant="ghost"
              size="icon"
              onClick={toggleTheme}
              aria-pressed={isDark}
              aria-label={isDark ? "Switch to light theme" : "Switch to dark theme"}
              title={isDark ? "Switch to light theme" : "Switch to dark theme"}
              className="h-8 w-8 rounded-xl text-copy-secondary transition-transform duration-150 ease-out active:scale-[0.97] hover:bg-surface hover:text-copy-primary focus-visible:ring-2 focus-visible:ring-brand/60 sm:h-7 sm:w-7"
            >
              {isDark ? (
                <Sun aria-hidden="true" className="h-4 w-4" />
              ) : (
                <Moon aria-hidden="true" className="h-4 w-4" />
              )}
            </Button>
            <Button
              type="button"
              variant="ghost"
              size="icon"
              onClick={() => setCollapsed(true)}
              aria-expanded={true}
              aria-controls="arena-navbar-menu"
              aria-label="Close navigation menu"
              title="Close menu"
              className="h-8 w-8 rounded-xl text-copy-secondary transition-transform duration-150 ease-out active:scale-[0.97] hover:bg-surface hover:text-copy-primary focus-visible:ring-2 focus-visible:ring-brand/60 sm:h-7 sm:w-7"
            >
              <ChevronUp aria-hidden="true" className="h-4 w-4" />
            </Button>
          </div>

          {/* Mobile hamburger dropdown drawer (solid surface, z-50 above main controls) */}
          <div className="anim-popover-in absolute inset-x-0 top-full z-50 flex origin-top flex-col gap-2 border-b border-surface-border bg-base px-3 py-3 shadow-xl sm:hidden">
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => {
                setCollapsed(true);
                onOpenProvider();
              }}
              className="h-9 w-full justify-start rounded-xl border-surface-border bg-elevated px-3 text-xs text-copy-primary transition-transform duration-150 ease-out active:scale-[0.97] hover:bg-subtle hover:text-brand-deep focus-visible:ring-2 focus-visible:ring-brand/60"
            >
              <Settings2 aria-hidden="true" className="mr-2 h-4 w-4 text-brand-deep" />
              <span>{providerLabel}</span>
            </Button>

            <div className="grid grid-cols-2 gap-2">
              <Button
                type="button"
                variant="outline"
                size="sm"
                disabled={!canExport}
                onClick={() => {
                  onExport();
                  setCollapsed(true);
                }}
                title={
                  canExport
                    ? "Export session to Markdown"
                    : "Start a debate to enable Markdown export"
                }
                className="h-9 justify-center rounded-xl border-surface-border bg-elevated px-3 text-xs text-copy-primary transition-transform duration-150 ease-out active:scale-[0.97] hover:bg-surface focus-visible:ring-2 focus-visible:ring-brand/60 disabled:opacity-50"
              >
                <Download aria-hidden="true" className="mr-1.5 h-3.5 w-3.5" />
                <span>Export MD</span>
              </Button>

              <Button
                type="button"
                size="sm"
                onClick={() => {
                  onNewSession();
                  setCollapsed(true);
                }}
                className="h-9 justify-center rounded-xl bg-primary px-3 text-xs font-semibold text-primary-foreground transition-transform duration-150 ease-out active:scale-[0.97] hover:bg-primary/90 focus-visible:ring-2 focus-visible:ring-brand/60"
              >
                <Plus aria-hidden="true" className="mr-1.5 h-3.5 w-3.5" />
                <span>New Topic</span>
              </Button>
            </div>
          </div>
        </nav>
      </header>
    </>
  );
}
