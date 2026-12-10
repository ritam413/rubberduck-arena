"use client";

import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import {
  AlertCircle,
  ArrowUp,
  ArrowUpRight,
  CheckIcon,
  ChevronDown,
  CopyIcon,
  Lightbulb,
  Loader2,
  Send,
  SkipForwardIcon,
  Sparkles,
  ThumbsDownIcon,
  ThumbsUpIcon,
  X,
} from "lucide-react";
import { Action, Actions } from "@/components/ui/actions";
import {
  Conversation,
  ConversationContent,
} from "@/components/ui/conversation";
import { Message, MessageContent } from "@/components/ui/message";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { PERSONAS, PRESET_TOPICS } from "@/lib/arena/personas";
import type { ChatMessage, PersonaId } from "@/types/arena";

interface ChatArenaProps {
  topic: string;
  draftInput: string;
  messages: ChatMessage[];
  providerLabel: string;
  nextHint: string;
  isLoading: boolean;
  errorMessage: string | null;
  mobileHeatmapOverlay?: React.ReactNode;
  onTopicChange: (topic: string) => void;
  onDraftChange: (draft: string) => void;
  onSubmit: () => void;
  onOpenProvider: () => void;
}

export function ChatArena({
  topic,
  draftInput,
  messages,
  providerLabel,
  nextHint,
  isLoading,
  errorMessage,
  mobileHeatmapOverlay,
  onTopicChange,
  onDraftChange,
  onSubmit,
  onOpenProvider,
}: ChatArenaProps) {
  const bottomRef = useRef<HTMLDivElement | null>(null);
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [reactions, setReactions] = useState<Record<string, "up" | "down">>({});
  const [showHint, setShowHint] = useState(false);

  const hasStarted = messages.length > 0;

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages.length, isLoading]);

  const handleCopy = async (id: string, text: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedId(id);
      setTimeout(() => setCopiedId((prev) => (prev === id ? null : prev)), 1500);
    } catch {
      // Clipboard unavailable
    }
  };

  const handleReact = (id: string, kind: "up" | "down") => {
    setReactions((prev) => {
      if (prev[id] === kind) {
        const next = { ...prev };
        delete next[id];
        return next;
      }
      return { ...prev, [id]: kind };
    });
  };

  const handleSkipPersona = (personaId: PersonaId) => {
    const directive = `skip ${personaId}`;
    if (draftInput.toLowerCase().includes(directive)) return;
    const next = draftInput.trim()
      ? `${draftInput.trim()} ${directive}`
      : directive;
    onDraftChange(next);
  };

  const handleStarterKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if ((e.metaKey || e.ctrlKey) && e.key === "Enter") {
      e.preventDefault();
      if (!isLoading && draftInput.trim() && topic.trim()) {
        onSubmit();
      }
    }
  };

  const handleReplyKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      if (!isLoading && draftInput.trim()) {
        onSubmit();
      }
    }
  };

  if (!hasStarted) {
    return (
      <div className="relative h-full min-h-0">
        <div className="flex h-full min-h-0 flex-col justify-between gap-5 overflow-y-auto px-4 py-4">
        <div className="space-y-5">
          <div>
            <Badge
              variant="outline"
              className="mb-2 rounded-xl border-subtle-border bg-subtle text-brand-deep"
            >
              <Sparkles className="mr-1 h-3 w-3" />
              Adversarial Feynman Method
            </Badge>
            <h2 className="font-display text-2xl text-copy-primary sm:text-3xl">
              Think you understand a concept? Teach it to the Arena.
            </h2>
            <p className="mt-1 text-sm text-copy-secondary">
              Pick a preset or enter your own topic, write a quick explanation,
              and defend it in a live group chat with 3 skeptical personas.
            </p>
          </div>

          <div className="space-y-2">
            <span className="text-xs font-semibold uppercase tracking-wider text-copy-muted">
              Quick Presets
            </span>
            <div className="flex flex-wrap gap-2">
              {PRESET_TOPICS.map((preset) => (
                <button
                  key={preset.title}
                  type="button"
                  onClick={() => {
                    onTopicChange(preset.title);
                    onDraftChange(preset.starterExplanation);
                  }}
                  className="inline-flex items-center gap-1 rounded-xl border border-surface-border bg-elevated px-3 py-1.5 text-xs font-semibold text-copy-primary transition hover:border-brand hover:bg-subtle hover:text-brand-deep"
                >
                  <span>{preset.title}</span>
                  <ArrowUpRight className="h-3.5 w-3.5 opacity-60" />
                </button>
              ))}
            </div>
          </div>

          <div className="space-y-3">
            <div>
              <label className="mb-1 block text-xs font-semibold text-copy-secondary">
                Concept / Topic
              </label>
              <Input
                placeholder="e.g., How HTTPS & TLS Handshake Work"
                value={topic}
                onChange={(e) => onTopicChange(e.target.value)}
                className="rounded-xl border-surface-border bg-elevated text-sm"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold text-copy-secondary">
                Your Initial Explanation
              </label>
              <Textarea
                rows={5}
                placeholder="Explain the concept in plain English as if you're teaching it..."
                value={draftInput}
                onChange={(e) => onDraftChange(e.target.value)}
                onKeyDown={handleStarterKeyDown}
                className="resize-none rounded-xl border-surface-border bg-elevated text-sm leading-relaxed"
              />
            </div>
          </div>
        </div>

        <div className="space-y-3 pb-2">
          {errorMessage ? (
            <div className="flex items-center justify-between gap-2 rounded-xl border border-state-error/40 bg-state-error/10 px-3 py-2 text-xs text-state-error">
              <div className="flex items-center gap-2">
                <AlertCircle className="h-4 w-4 shrink-0" />
                <span>{errorMessage}</span>
              </div>
              <Button
                type="button"
                size="sm"
                variant="outline"
                onClick={onOpenProvider}
                className="h-7 rounded-xl border-state-error/40 bg-elevated text-xs text-copy-primary"
              >
                Provider
              </Button>
            </div>
          ) : null}

          <div className="flex items-center justify-between gap-3">
            <span className="text-xs text-copy-muted">
              Tip: Press{" "}
              <kbd className="rounded border border-surface-border bg-surface px-1.5 py-0.5 font-mono text-[11px]">
                Ctrl/Cmd + Enter
              </kbd>{" "}
              to send
            </span>
            <Button
              type="button"
              disabled={isLoading || !topic.trim() || !draftInput.trim()}
              onClick={onSubmit}
              className="rounded-xl bg-primary px-5 text-primary-foreground hover:bg-primary/90"
            >
              {isLoading ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  Critiquing...
                </>
              ) : (
                <>
                  <Send className="mr-2 h-4 w-4" />
                  Enter the Arena
                </>
              )}
            </Button>
          </div>
        </div>
      </div>
        {mobileHeatmapOverlay}
      </div>
    );
  }

  return (
    <div className="flex h-full min-h-0 flex-col">
      <div className="relative min-h-0 flex-1">
        <Conversation className="h-full">
          <ConversationContent className="px-4 py-4">
          {messages.map((msg) => {
            const timeStr = new Date(msg.timestamp).toLocaleTimeString([], {
              hour: "2-digit",
              minute: "2-digit",
            });

            if (msg.role === "user") {
              return (
                <Message from="user" key={msg.id} className="anim-message-in">
                  <MessageContent className="bg-surface text-copy-primary">
                    <p className="whitespace-pre-wrap">{msg.content}</p>
                  </MessageContent>
                  {msg.skippedPersonas && msg.skippedPersonas.length > 0 ? (
                    <span className="text-[11px] text-copy-muted">
                      Skipped:{" "}
                      {msg.skippedPersonas
                        .map((id) => PERSONAS[id].shortLabel)
                        .join(", ")}
                    </span>
                  ) : null}
                </Message>
              );
            }

            if (msg.role === "persona" && msg.personaId) {
              const persona = PERSONAS[msg.personaId];
              const reaction = reactions[msg.id];
              const isCopied = copiedId === msg.id;

              return (
                <Message from="assistant" key={msg.id} className="anim-message-in">
                  <div className="flex flex-wrap items-center gap-2 font-vollkorn">
                    <Image
                      src={persona.avatarUrl}
                      alt={persona.name}
                      width={32}
                      height={32}
                      className="h-8 w-8 rounded-full border border-surface-border bg-elevated"
                    />
                    <span className="text-sm font-bold text-copy-primary">
                      {persona.name}
                    </span>
                    <Badge
                      variant="outline"
                      className={`rounded-xl text-[10px] font-semibold ${persona.badgeClass}`}
                    >
                      {persona.role}
                    </Badge>
                    <span className="text-[11px] text-copy-muted">
                      {timeStr}
                    </span>
                  </div>

                  <MessageContent className="border border-surface-border bg-surface font-martel font-semibold text-copy-primary shadow-xs">
                    <p className="whitespace-pre-wrap">{msg.content}</p>
                  </MessageContent>

                  <Actions className="mt-0.5">
                    <Action
                      label={isCopied ? "Copied" : "Copy"}
                      active={isCopied}
                      onClick={() => handleCopy(msg.id, msg.content)}
                    >
                      {isCopied ? (
                        <CheckIcon className="size-3.5" />
                      ) : (
                        <CopyIcon className="size-3.5" />
                      )}
                    </Action>
                    <Action
                      label="Helpful critique"
                      active={reaction === "up"}
                      onClick={() => handleReact(msg.id, "up")}
                    >
                      <ThumbsUpIcon className="size-3.5" />
                    </Action>
                    <Action
                      label="Not helpful"
                      active={reaction === "down"}
                      onClick={() => handleReact(msg.id, "down")}
                    >
                      <ThumbsDownIcon className="size-3.5" />
                    </Action>
                    <Action
                      label={`Skip ${persona.shortLabel} next turn`}
                      onClick={() => handleSkipPersona(persona.id)}
                    >
                      <SkipForwardIcon className="size-3.5" />
                    </Action>
                  </Actions>
                </Message>
              );
            }

            return null;
          })}

          {isLoading ? (
            <div className="flex items-center gap-2.5 rounded-2xl border border-subtle-border bg-subtle/60 px-4 py-2.5 text-xs font-medium text-brand-deep">
              <Loader2 className="h-4 w-4 animate-spin" />
              <span>Personas are typing in the group chat...</span>
            </div>
          ) : null}
          <div ref={bottomRef} />
        </ConversationContent>
        </Conversation>
        {mobileHeatmapOverlay}
      </div>

      <div className="relative px-4 pt-1 pb-3">
        {errorMessage ? (
          <div className="mb-2 flex items-center justify-between gap-2 rounded-xl border border-state-error/40 bg-state-error/10 px-3 py-1.5 text-xs text-state-error">
            <div className="flex items-center gap-2">
              <AlertCircle className="h-4 w-4 shrink-0" />
              <span>{errorMessage}</span>
            </div>
            <Button
              type="button"
              size="sm"
              variant="outline"
              onClick={onOpenProvider}
              className="h-7 rounded-xl border-state-error/40 bg-elevated text-xs text-copy-primary"
            >
              Switch Provider
            </Button>
          </div>
        ) : null}

        {showHint && nextHint ? (
          <div className="anim-popover-in absolute right-4 bottom-full z-20 mb-2 flex max-w-sm items-start justify-between gap-2 rounded-2xl border border-subtle-border bg-elevated px-3.5 py-2.5 text-xs text-copy-primary shadow-lg">
            <div className="flex items-start gap-2">
              <Lightbulb className="mt-0.5 h-3.5 w-3.5 shrink-0 text-brand-deep" />
              <div>
                <span className="font-semibold text-brand-deep">
                  Next Focus:{" "}
                </span>
                <span>{nextHint}</span>
              </div>
            </div>
            <button
              type="button"
              onClick={() => setShowHint(false)}
              aria-label="Close next focus hint"
              className="text-copy-muted hover:text-copy-primary"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          </div>
        ) : null}

        <div className="flex items-center gap-2 rounded-full border border-surface-border bg-surface py-1.5 pr-1.5 pl-4 shadow-sm">
          <textarea
            rows={1}
            placeholder="Ask Ducky"
            value={draftInput}
            onChange={(e) => onDraftChange(e.target.value)}
            onKeyDown={handleReplyKeyDown}
            disabled={isLoading}
            className="max-h-[120px] min-h-[36px] flex-1 resize-none bg-transparent py-1.5 text-sm text-copy-primary placeholder:text-copy-muted focus:outline-none"
          />

          <button
            type="button"
            onClick={onOpenProvider}
            className="hidden shrink-0 items-center gap-1 rounded-full px-2.5 py-1 text-xs font-medium text-copy-secondary transition hover:bg-elevated hover:text-copy-primary sm:inline-flex"
          >
            <span>{providerLabel}</span>
            <ChevronDown className="h-3.5 w-3.5 text-copy-muted" />
          </button>

          <button
            type="button"
            disabled={!nextHint}
            onClick={() => setShowHint((prev) => !prev)}
            aria-label="Show next focus hint"
            title="Next Focus hint"
            className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-full transition ${
              showHint
                ? "bg-subtle text-brand-deep"
                : "text-copy-secondary hover:bg-elevated hover:text-brand-deep disabled:opacity-35"
            }`}
          >
            <Lightbulb className="h-4 w-4" />
          </button>

          <button
            type="button"
            disabled={isLoading || !draftInput.trim()}
            onClick={onSubmit}
            aria-label="Send reply"
            className="anim-press flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-primary text-primary-foreground transition-colors hover:bg-primary/90 disabled:opacity-40"
          >
            {isLoading ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : (
              <ArrowUp className="h-4 w-4" />
            )}
          </button>
        </div>
      </div>
    </div>
  );
}
