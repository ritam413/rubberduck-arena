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
  Mic,
  SkipForwardIcon,
  Square,
  ThumbsDownIcon,
  ThumbsUpIcon,
  X,
} from "lucide-react";
import {
  formatDuration,
  MAX_RECORDING_SECONDS,
  useVoiceInput,
} from "@/hooks/useVoiceInput";
import { Action, Actions } from "@/components/ui/actions";
import {
  Conversation,
  ConversationContent,
} from "@/components/ui/conversation";
import { Message, MessageContent } from "@/components/ui/message";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { ARENA_MODES, getArenaMode } from "@/lib/arena/personas";
import { ARENA_MODE_IDS, type ArenaModeId, type ChatMessage, type PersonaId } from "@/types/arena";

interface ChatArenaProps {
  arenaMode: ArenaModeId;
  topic: string;
  draftInput: string;
  messages: ChatMessage[];
  providerLabel: string;
  nextHint: string;
  isLoading: boolean;
  errorMessage: string | null;
  mobileHeatmapOverlay?: React.ReactNode;
  onArenaModeChange: (mode: ArenaModeId) => void;
  onTopicChange: (topic: string) => void;
  onDraftChange: (draft: string) => void;
  onSubmit: () => void;
  onOpenProvider: () => void;
}

export function ChatArena({
  arenaMode,
  topic,
  draftInput,
  messages,
  providerLabel,
  nextHint,
  isLoading,
  errorMessage,
  mobileHeatmapOverlay,
  onArenaModeChange,
  onTopicChange,
  onDraftChange,
  onSubmit,
  onOpenProvider,
}: ChatArenaProps) {
  const modeConfig = getArenaMode(arenaMode);
  const modePersonas = modeConfig.personas;
  const bottomRef = useRef<HTMLDivElement | null>(null);
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [reactions, setReactions] = useState<Record<string, "up" | "down">>({});
  const [showHint, setShowHint] = useState(false);

  const {
    isRecording,
    elapsedSeconds,
    voiceError,
    toggleRecording,
  } = useVoiceInput({
    draftInput,
    onDraftChange,
  });

  const activeError = voiceError || errorMessage;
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
    const alias = modePersonas[personaId].skipAliases[0] ?? personaId;
    const directive = `skip ${alias}`;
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
        <div className="flex h-full min-h-0 flex-col justify-between gap-2.5 overflow-hidden px-4 py-2 sm:gap-4 sm:py-4">
        <div className="flex min-h-0 flex-1 flex-col gap-2.5 sm:gap-4">
          <div className="shrink-0">
            <h2 className="font-display text-xl leading-tight text-copy-primary sm:text-3xl">
              Think you understand a concept? Teach it to the Arena.
            </h2>
            <p className="mt-1 line-clamp-2 text-xs text-copy-secondary sm:line-clamp-none sm:text-sm">
              Pick a preset or enter your own topic, write a quick explanation,
              and defend it in a live group chat with 3 skeptical personas.
            </p>
          </div>

          <div className="shrink-0 space-y-1.5 sm:space-y-2">
            <div className="flex items-center justify-between gap-2">
              <span className="text-[11px] font-semibold uppercase tracking-wider text-copy-muted sm:text-xs">
                Audience Mode
              </span>
              <span className="hidden text-[11px] text-copy-muted sm:inline">
                {modeConfig.description}
              </span>
            </div>
            <div className="flex gap-1.5 overflow-x-auto pb-1 sm:flex-wrap sm:overflow-visible sm:pb-0">
              {ARENA_MODE_IDS.map((id) => {
                const cfg = ARENA_MODES[id];
                const isSelected = id === arenaMode;
                return (
                  <button
                    key={id}
                    type="button"
                    onClick={() => onArenaModeChange(id)}
                    aria-pressed={isSelected}
                    className={`shrink-0 whitespace-nowrap rounded-xl border px-2.5 py-1 text-xs font-semibold transition sm:px-3 sm:py-1.5 ${
                      isSelected
                        ? "border-brand bg-subtle text-brand-deep shadow-xs"
                        : "border-surface-border bg-elevated text-copy-secondary hover:border-brand/60 hover:bg-subtle/50 hover:text-copy-primary"
                    }`}
                  >
                    {cfg.shortLabel}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="shrink-0 space-y-1.5 sm:space-y-2">
            <span className="text-[11px] font-semibold uppercase tracking-wider text-copy-muted sm:text-xs">
              Quick Presets
            </span>
            <div className="flex gap-2 overflow-x-auto pb-1 sm:flex-wrap sm:overflow-visible sm:pb-0">
              {modeConfig.presetTopics.map((preset) => (
                <button
                  key={preset.title}
                  type="button"
                  onClick={() => {
                    onTopicChange(preset.title);
                    onDraftChange(preset.starterExplanation);
                  }}
                  className="inline-flex shrink-0 items-center gap-1 whitespace-nowrap rounded-xl border border-surface-border bg-elevated px-2.5 py-1 text-xs font-semibold text-copy-primary transition hover:border-brand hover:bg-subtle hover:text-brand-deep sm:px-3 sm:py-1.5"
                >
                  <span>{preset.title}</span>
                  <ArrowUpRight aria-hidden="true" className="h-3.5 w-3.5 opacity-60" />
                </button>
              ))}
            </div>
          </div>

          <div className="flex min-h-0 flex-1 flex-col gap-2.5 sm:gap-3">
            <div className="shrink-0">
              <label
                htmlFor="arena-topic-input"
                className="mb-1 block text-xs font-semibold text-copy-secondary"
              >
                Concept / Topic
              </label>
              <Input
                id="arena-topic-input"
                placeholder="e.g., How HTTPS & TLS Handshake Work"
                value={topic}
                onChange={(e) => onTopicChange(e.target.value)}
                className="h-9 rounded-xl border-surface-border bg-elevated text-sm sm:h-10"
              />
            </div>
            <div className="flex min-h-0 flex-1 flex-col">
              <label
                htmlFor="arena-explanation-input"
                className="mb-1 block shrink-0 text-xs font-semibold text-copy-secondary"
              >
                Your Initial Explanation
              </label>
              <div className="flex min-h-0 flex-1 flex-col justify-between rounded-2xl border border-surface-border bg-elevated px-3.5 pt-2.5 pb-2 shadow-xs transition focus-within:border-brand sm:pt-3">
                <textarea
                  id="arena-explanation-input"
                  rows={2}
                  placeholder="Explain the concept in plain English as if you're teaching it..."
                  value={draftInput}
                  onChange={(e) => onDraftChange(e.target.value)}
                  onKeyDown={handleStarterKeyDown}
                  disabled={isLoading}
                  aria-invalid={Boolean(activeError)}
                  aria-describedby={activeError ? "arena-starter-error" : undefined}
                  className="min-h-0 w-full flex-1 resize-none bg-transparent text-sm leading-relaxed text-copy-primary placeholder:text-copy-muted focus:outline-none"
                />
                <div className="mt-1.5 flex items-center justify-between gap-2 border-t border-surface-border/60 pt-2">
                  <span className="hidden text-[11px] text-copy-muted sm:inline">
                    <kbd className="rounded border border-surface-border bg-surface px-1.5 py-0.5 font-mono text-[10px]">
                      Ctrl/Cmd + Enter
                    </kbd>{" "}
                    to send
                  </span>
                  <div
                    role="status"
                    aria-live="polite"
                    className="flex min-w-0 flex-1 items-center justify-end gap-2 sm:flex-initial"
                  >
                    {isRecording ? (
                      <span className="inline-flex shrink-0 items-center gap-1.5 whitespace-nowrap rounded-full bg-state-error/10 px-2.5 py-1 font-mono text-[11px] font-semibold tabular-nums text-state-error">
                        <span
                          aria-hidden="true"
                          className="h-1.5 w-1.5 shrink-0 animate-pulse rounded-full bg-state-error"
                        />
                        {formatDuration(elapsedSeconds)} /{" "}
                        {formatDuration(MAX_RECORDING_SECONDS)}
                      </span>
                    ) : null}
                    <button
                      type="button"
                      disabled={isLoading}
                      onClick={toggleRecording}
                      aria-pressed={isRecording}
                      aria-label={
                        isRecording ? "Stop voice recording" : "Start voice input"
                      }
                      title={
                        isRecording ? "Stop voice input" : "Speak your explanation"
                      }
                      className={`flex h-9 shrink-0 items-center justify-center gap-1 whitespace-nowrap rounded-full px-2.5 text-xs font-medium transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand/60 disabled:opacity-40 ${
                        isRecording
                          ? "bg-state-error/15 text-state-error hover:bg-state-error/25"
                          : "text-copy-secondary hover:bg-surface hover:text-brand-deep"
                      }`}
                    >
                      {isRecording ? (
                        <Square aria-hidden="true" className="h-3.5 w-3.5 fill-current" />
                      ) : (
                        <Mic aria-hidden="true" className="h-4 w-4" />
                      )}
                    </button>
                    <button
                      type="button"
                      disabled={
                        isLoading ||
                        isRecording ||
                        !topic.trim() ||
                        !draftInput.trim()
                      }
                      onClick={onSubmit}
                      aria-label="Enter the Arena"
                      title="Enter the Arena"
                      className="anim-press flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-primary text-primary-foreground transition-colors hover:bg-primary/90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand/60 disabled:opacity-40"
                    >
                      {isLoading ? (
                        <Loader2 aria-hidden="true" className="h-4 w-4 animate-spin" />
                      ) : (
                        <ArrowUp aria-hidden="true" className="h-4 w-4" />
                      )}
                    </button>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>

        <div className="space-y-3 pb-2">
          {activeError ? (
            <div
              id="arena-starter-error"
              role="alert"
              className="flex items-center justify-between gap-2 rounded-xl border border-state-error/40 bg-state-error/10 px-3 py-2 text-xs text-state-error"
            >
              <div className="flex items-center gap-2">
                <AlertCircle aria-hidden="true" className="h-4 w-4 shrink-0" />
                <span>{activeError}</span>
              </div>
              <Button
                type="button"
                size="sm"
                variant="outline"
                onClick={onOpenProvider}
                className="h-7 shrink-0 rounded-xl border-state-error/40 bg-elevated text-xs text-copy-primary"
              >
                Provider
              </Button>
            </div>
          ) : null}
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
                        .map((id) => modePersonas[id].shortLabel)
                        .join(", ")}
                    </span>
                  ) : null}
                </Message>
              );
            }

            if (msg.role === "persona" && msg.personaId) {
              const persona = modePersonas[msg.personaId];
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
        {activeError ? (
          <div
            id="arena-reply-error"
            role="alert"
            className="mb-2 flex items-center justify-between gap-2 rounded-xl border border-state-error/40 bg-state-error/10 px-3 py-1.5 text-xs text-state-error"
          >
            <div className="flex items-center gap-2">
              <AlertCircle aria-hidden="true" className="h-4 w-4 shrink-0" />
              <span>{activeError}</span>
            </div>
            <Button
              type="button"
              size="sm"
              variant="outline"
              onClick={onOpenProvider}
              className="h-7 shrink-0 rounded-xl border-state-error/40 bg-elevated text-xs text-copy-primary"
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

        <div className="flex items-center gap-1.5 rounded-full border border-surface-border bg-surface py-1.5 pr-1.5 pl-4 shadow-sm focus-within:border-brand sm:gap-2">
          <textarea
            rows={1}
            aria-label="Reply to the Arena"
            aria-invalid={Boolean(activeError)}
            aria-describedby={activeError ? "arena-reply-error" : undefined}
            placeholder="Ask Ducky"
            value={draftInput}
            onChange={(e) => onDraftChange(e.target.value)}
            onKeyDown={handleReplyKeyDown}
            disabled={isLoading}
            className="max-h-[120px] min-h-[36px] min-w-0 flex-1 resize-none bg-transparent py-1.5 text-sm text-copy-primary placeholder:text-copy-muted focus:outline-none"
          />

          <button
            type="button"
            onClick={onOpenProvider}
            className="hidden shrink-0 items-center gap-1 rounded-full px-2.5 py-1 text-xs font-medium text-copy-secondary transition hover:bg-elevated hover:text-copy-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand/60 sm:inline-flex"
          >
            <span>{providerLabel}</span>
            <ChevronDown aria-hidden="true" className="h-3.5 w-3.5 text-copy-muted" />
          </button>

          <button
            type="button"
            disabled={!nextHint}
            onClick={() => setShowHint((prev) => !prev)}
            aria-expanded={showHint}
            aria-label="Show next focus hint"
            title="Next Focus hint"
            className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-full transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand/60 ${
              showHint
                ? "bg-subtle text-brand-deep"
                : "text-copy-secondary hover:bg-elevated hover:text-brand-deep disabled:opacity-35"
            }`}
          >
            <Lightbulb aria-hidden="true" className="h-4 w-4" />
          </button>

          {isRecording ? (
            <span
              role="status"
              aria-live="polite"
              className="inline-flex shrink-0 items-center gap-1 whitespace-nowrap rounded-full bg-state-error/10 px-2 py-0.5 font-mono text-[11px] font-semibold tabular-nums text-state-error"
            >
              <span
                aria-hidden="true"
                className="h-1.5 w-1.5 shrink-0 animate-pulse rounded-full bg-state-error"
              />
              <span>{formatDuration(elapsedSeconds)}</span>
              <span className="hidden sm:inline">
                /{formatDuration(MAX_RECORDING_SECONDS)}
              </span>
            </span>
          ) : null}

          <button
            type="button"
            disabled={isLoading}
            onClick={toggleRecording}
            aria-pressed={isRecording}
            aria-label={
              isRecording ? "Stop voice recording" : "Start voice input"
            }
            title={isRecording ? "Stop voice input" : "Voice input"}
            className={`flex h-9 shrink-0 items-center justify-center gap-1 whitespace-nowrap rounded-full px-2 transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand/60 disabled:opacity-40 ${
              isRecording
                ? "bg-state-error/15 text-state-error hover:bg-state-error/25"
                : "text-copy-secondary hover:bg-elevated hover:text-brand-deep"
            }`}
          >
            {isRecording ? (
              <Square aria-hidden="true" className="h-3.5 w-3.5 fill-current" />
            ) : (
              <Mic aria-hidden="true" className="h-4 w-4" />
            )}
          </button>

          <button
            type="button"
            disabled={isLoading || isRecording || !draftInput.trim()}
            onClick={onSubmit}
            aria-label="Send reply"
            className="anim-press flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-primary text-primary-foreground transition-colors hover:bg-primary/90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand/60 disabled:opacity-40"
          >
            {isLoading ? (
              <Loader2 aria-hidden="true" className="h-4 w-4 animate-spin" />
            ) : (
              <ArrowUp aria-hidden="true" className="h-4 w-4" />
            )}
          </button>
        </div>
      </div>
    </div>
  );
}
