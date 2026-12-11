"use client";

import { useEffect, useState } from "react";
import { Flame } from "lucide-react";
import { ChatArena } from "@/components/arena/ChatArena";
import { HeatmapPanel } from "@/components/arena/HeatmapPanel";
import { PersonaToggles } from "@/components/arena/PersonaToggles";
import { Progress } from "@/components/ui/progress";
import { Navbar } from "@/components/arena/Navbar";
import { ProviderModal } from "@/components/arena/ProviderModal";
import {
  exportSessionToMarkdown,
  loadSessions,
  saveSession,
} from "@/lib/storage/session-store";
import {
  PERSONA_IDS,
  type ArenaModeId,
  type ArenaSession,
  type ArenaTurnResponse,
  type ChatMessage,
  type HeatmapConcept,
  type PersonaId,
  type ProviderConfig,
} from "@/types/arena";

export default function HomePage() {
  const [sessionId, setSessionId] = useState<string>("");
  const [arenaMode, setArenaMode] = useState<ArenaModeId>("engineer");
  const [topic, setTopic] = useState("");
  const [draftInput, setDraftInput] = useState("");
  const [activePersonas, setActivePersonas] = useState<PersonaId[]>([
    ...PERSONA_IDS,
  ]);
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [heatmap, setHeatmap] = useState<HeatmapConcept[]>([]);
  const [masteryScore, setMasteryScore] = useState(0);
  const [nextHint, setNextHint] = useState("");

  const [provider, setProvider] = useState<ProviderConfig>({ mode: "demo" });
  const [demoRemaining, setDemoRemaining] = useState(5);
  const [providerModalOpen, setProviderModalOpen] = useState(false);

  const [isLoading, setIsLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [heatmapOpen, setHeatmapOpen] = useState(false);

  useEffect(() => {
    const saved = loadSessions();
    if (saved.length > 0) {
      const latest = saved[0];
      setSessionId(latest.id);
      setArenaMode(latest.arenaMode ?? "engineer");
      setTopic(latest.topic);
      setActivePersonas(latest.activePersonas);
      setMessages(latest.messages);
      setHeatmap(latest.heatmap);
      setMasteryScore(latest.masteryScore);
      setNextHint(latest.nextHint);
    } else {
      setSessionId(crypto.randomUUID());
    }

    fetch("/api/health")
      .then((res) => res.json())
      .then((data: { demoRemaining?: number }) => {
        if (typeof data.demoRemaining === "number") {
          setDemoRemaining(data.demoRemaining);
        }
      })
      .catch(() => {});
  }, []);

  const persistCurrentSession = (
    nextMessages: ChatMessage[],
    nextHeatmap: HeatmapConcept[],
    nextScore: number,
    nextTip: string
  ) => {
    if (!topic.trim() || nextMessages.length === 0) return;
    const session: ArenaSession = {
      id: sessionId,
      topic: topic.trim(),
      arenaMode,
      activePersonas,
      messages: nextMessages,
      heatmap: nextHeatmap,
      masteryScore: nextScore,
      nextHint: nextTip,
      updatedAt: new Date().toISOString(),
    };
    saveSession(session);
  };

  const handleTogglePersona = (id: PersonaId) => {
    setActivePersonas((prev) => {
      if (prev.includes(id)) {
        if (prev.length === 1) return prev;
        return prev.filter((p) => p !== id);
      }
      return [...prev, id];
    });
  };

  const handleSubmit = async () => {
    const trimmedTopic = topic.trim();
    const trimmedMessage = draftInput.trim();
    if (!trimmedTopic || !trimmedMessage || isLoading) return;

    setErrorMessage(null);
    setIsLoading(true);

    try {
      const res = await fetch("/api/arena", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          topic: trimmedTopic,
          userMessage: trimmedMessage,
          arenaMode,
          activePersonas,
          history: messages.map((m) => ({
            role: m.role,
            personaId: m.personaId,
            content: m.content,
          })),
          currentHeatmap: heatmap,
          provider,
        }),
      });

      const data = (await res.json()) as Partial<ArenaTurnResponse> & {
        error?: string;
        code?: string;
        skippedPersonas?: PersonaId[];
        demoRemaining?: number;
      };

      if (typeof data.demoRemaining === "number") {
        setDemoRemaining(data.demoRemaining);
      }

      if (!res.ok) {
        setErrorMessage(data.error || "Request failed. Please try again.");
        if (data.code === "FREE_TIER_LIMIT_REACHED") {
          setProviderModalOpen(true);
        }
        return;
      }

      const now = new Date().toISOString();
      const userMsg: ChatMessage = {
        id: crypto.randomUUID(),
        role: "user",
        content: trimmedMessage,
        timestamp: now,
        skippedPersonas: data.skippedPersonas,
      };

      const personaMsgs: ChatMessage[] = (data.replies || []).map((reply) => ({
        id: crypto.randomUUID(),
        role: "persona",
        personaId: reply.personaId,
        content: reply.message,
        timestamp: now,
      }));

      const nextMessages = [...messages, userMsg, ...personaMsgs];
      const nextHeatmap = data.heatmap || heatmap;
      const nextScore =
        typeof data.masteryScore === "number" ? data.masteryScore : masteryScore;
      const nextTip = data.nextHint || "";

      setMessages(nextMessages);
      setHeatmap(nextHeatmap);
      setMasteryScore(nextScore);
      setNextHint(nextTip);
      setDraftInput("");

      persistCurrentSession(nextMessages, nextHeatmap, nextScore, nextTip);
    } catch {
      setErrorMessage("Network error calling /api/arena.");
    } finally {
      setIsLoading(false);
    }
  };

  const handleExport = () => {
    const markdown = exportSessionToMarkdown({
      id: sessionId,
      topic: topic.trim() || "Untitled Topic",
      arenaMode,
      activePersonas,
      messages,
      heatmap,
      masteryScore,
      nextHint,
      updatedAt: new Date().toISOString(),
    });
    const blob = new Blob([markdown], { type: "text/markdown;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `rubberduck-${(topic || "session")
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")}.md`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleNewSession = () => {
    setSessionId(crypto.randomUUID());
    setTopic("");
    setDraftInput("");
    setMessages([]);
    setHeatmap([]);
    setMasteryScore(0);
    setNextHint("");
    setErrorMessage(null);
  };

  const masteryBarColor =
    masteryScore >= 75
      ? "[&>div]:bg-state-success"
      : masteryScore >= 45
        ? "[&>div]:bg-tangerine"
        : "[&>div]:bg-state-error";

  const masteryTextColor =
    masteryScore === 0
      ? "text-copy-muted"
      : masteryScore >= 75
        ? "text-state-success"
        : masteryScore >= 45
          ? "text-state-warning"
          : "text-state-error";

  return (
    <div className="flex h-dvh flex-col overflow-hidden bg-base">
      <Navbar
        topic={topic}
        provider={provider}
        demoRemaining={demoRemaining}
        canExport={messages.length > 0}
        onOpenProvider={() => setProviderModalOpen(true)}
        onExport={handleExport}
        onNewSession={handleNewSession}
      />

      <main className="relative flex min-h-0 flex-1 overflow-hidden">
        <div className="relative flex min-h-0 min-w-0 flex-1 flex-col pt-12">
          <div className="absolute top-2.5 right-3 z-30 flex items-center gap-1.5 sm:right-4 sm:gap-2">
            <PersonaToggles
              arenaMode={arenaMode}
              activePersonas={activePersonas}
              onToggle={handleTogglePersona}
              disabled={isLoading}
              showFreeTierTip
            />
            <button
              type="button"
              onClick={() => setHeatmapOpen((prev) => !prev)}
              aria-expanded={heatmapOpen}
              aria-label="Toggle Hints"
              className={`anim-press flex h-8 items-center gap-1.5 rounded-full border px-2.5 text-xs font-semibold shadow-sm backdrop-blur-sm transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand/60 sm:h-9 sm:px-3 ${
                heatmapOpen
                  ? "border-brand bg-subtle text-brand-deep"
                  : "border-surface-border bg-elevated/90 text-copy-primary hover:bg-subtle hover:text-brand-deep"
              }`}
            >
              <Flame aria-hidden="true" className="h-3.5 w-3.5 shrink-0 text-state-warning" />
              <span>Hints</span>
              {heatmap.length > 0 ? (
                <span className="rounded-full bg-surface px-1.5 py-0.5 font-mono text-[10px] text-copy-secondary">
                  {heatmap.length}
                </span>
              ) : null}
            </button>
          </div>

          <div className="mx-auto flex w-full max-w-3xl shrink-0 items-center gap-3 px-4 pb-1">
            <span className="shrink-0 text-xs font-semibold tracking-wide text-copy-secondary uppercase">
              Master Score
            </span>
            <Progress
              value={masteryScore}
              aria-label="Mastery score"
              className={`h-2 flex-1 bg-surface ${masteryBarColor}`}
            />
            <span
              className={`shrink-0 font-mono text-xs font-bold ${masteryTextColor}`}
            >
              {masteryScore}%
            </span>
          </div>

          <div className="mx-auto min-h-0 w-full max-w-3xl flex-1">
            <ChatArena
              arenaMode={arenaMode}
              topic={topic}
              draftInput={draftInput}
              messages={messages}
              providerLabel={
                provider.mode === "demo"
                  ? `Free Demo ${demoRemaining}/5`
                  : provider.mode === "openrouter"
                    ? provider.openRouterModel || "OpenRouter Auto"
                    : provider.ollamaModel || "qwen2.5:14b"
              }
              nextHint={nextHint}
              isLoading={isLoading}
              errorMessage={errorMessage}
              mobileHeatmapOverlay={
                <div
                  className={`absolute inset-0 z-20 overflow-hidden sm:hidden ${
                    heatmapOpen ? "pointer-events-auto" : "pointer-events-none"
                  }`}
                >
                  <HeatmapPanel
                    open={heatmapOpen}
                    arenaMode={arenaMode}
                    heatmap={heatmap}
                    onClose={() => setHeatmapOpen(false)}
                  />
                </div>
              }
              onArenaModeChange={setArenaMode}
              onTopicChange={setTopic}
              onDraftChange={setDraftInput}
              onSubmit={handleSubmit}
              onOpenProvider={() => setProviderModalOpen(true)}
            />
          </div>
        </div>

        <div
          className={`absolute inset-y-0 right-0 z-40 hidden w-96 overflow-hidden sm:block ${
            heatmapOpen ? "pointer-events-auto" : "pointer-events-none"
          }`}
        >
          <HeatmapPanel
            open={heatmapOpen}
            arenaMode={arenaMode}
            heatmap={heatmap}
            onClose={() => setHeatmapOpen(false)}
          />
        </div>

        {!heatmapOpen ? (
          <button
            type="button"
            onClick={() => setHeatmapOpen(true)}
            aria-label="Open Hints"
            title="Open Hints"
            className="hidden h-full w-5 shrink-0 cursor-pointer items-center justify-center border-l border-surface-border/50 bg-transparent text-copy-faint transition hover:w-7 hover:bg-surface/60 hover:text-state-warning sm:flex"
          >
            <Flame className="h-3.5 w-3.5" />
          </button>
        ) : null}
      </main>

      <ProviderModal
        open={providerModalOpen}
        onOpenChange={setProviderModalOpen}
        provider={provider}
        demoRemaining={demoRemaining}
        onChange={setProvider}
      />
    </div>
  );
}
