"use client";

import { useRef } from "react";
import Image from "next/image";
import gsap from "gsap";
import { useGSAP } from "@gsap/react";
import { Flame, X } from "lucide-react";

if (typeof window !== "undefined") {
  gsap.registerPlugin(useGSAP);
}
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { getModePersonas } from "@/lib/arena/personas";
import type { ArenaModeId, HeatmapConcept, HeatmapStatus } from "@/types/arena";

interface HeatmapPanelProps {
  open: boolean;
  arenaMode?: ArenaModeId;
  heatmap: HeatmapConcept[];
  onClose?: () => void;
}

const STATUS_STYLE: Record<
  HeatmapStatus,
  { label: string; badgeClass: string; barClass: string }
> = {
  confused: {
    label: "Confused",
    badgeClass: "bg-state-error/15 text-state-error border-state-error/30",
    barClass: "[&>div]:bg-state-error",
  },
  shaky: {
    label: "Shaky",
    badgeClass: "bg-tangerine/15 text-state-warning border-tangerine/40",
    barClass: "[&>div]:bg-tangerine",
  },
  solid: {
    label: "Solid",
    badgeClass: "bg-state-success-bg text-state-success border-state-success/30",
    barClass: "[&>div]:bg-state-success",
  },
};

export function HeatmapPanel({ open, arenaMode, heatmap, onClose }: HeatmapPanelProps) {
  const modePersonas = getModePersonas(arenaMode);
  const panelRef = useRef<HTMLElement>(null);
  const hasInitialized = useRef(false);

  useGSAP(
    () => {
      const panel = panelRef.current;
      if (!panel) return;

      gsap.killTweensOf(panel);

      if (!hasInitialized.current) {
        hasInitialized.current = true;
        if (!open) {
          gsap.set(panel, {
            xPercent: 100,
            autoAlpha: 0,
            force3D: true,
          });
          return;
        }
        gsap.fromTo(
          panel,
          { xPercent: 100, autoAlpha: 1 },
          {
            xPercent: 0,
            autoAlpha: 1,
            duration: 0.45,
            ease: "power3.out",
            force3D: true,
          }
        );
        return;
      }

      if (open) {
        gsap.fromTo(
          panel,
          { xPercent: 100, autoAlpha: 1 },
          {
            xPercent: 0,
            autoAlpha: 1,
            duration: 0.45,
            ease: "power3.out",
            force3D: true,
          }
        );

        const cards = gsap.utils.toArray<HTMLElement>(".heatmap-card");
        if (cards.length > 0) {
          gsap.killTweensOf(cards);
          gsap.fromTo(
            cards,
            { x: 24, opacity: 0 },
            {
              x: 0,
              opacity: 1,
              duration: 0.3,
              stagger: 0.04,
              delay: 0.12,
              ease: "power3.out",
              force3D: true,
              clearProps: "transform",
            }
          );
        }
      } else {
        gsap.to(panel, {
          xPercent: 100,
          autoAlpha: 1,
          duration: 0.32,
          ease: "power3.inOut",
          force3D: true,
          onComplete: () => {
            gsap.set(panel, { autoAlpha: 0 });
          },
        });
      }
    },
    { scope: panelRef, dependencies: [open] }
  );

  return (
    <aside
      ref={panelRef}
      aria-hidden={!open}
      className="flex h-full min-h-0 flex-col border-y border-surface-border bg-elevated/95 shadow-2xl backdrop-blur-md will-change-transform sm:border-y-0 sm:border-l"
    >
      <div className="flex shrink-0 items-center justify-between border-b border-surface-border px-4 py-3">
        <div className="flex items-center gap-2 font-display text-lg text-copy-primary">
          <Flame className="h-4 w-4 text-state-warning" />
          <span>Confusion Heatmap</span>
        </div>
        {onClose ? (
          <Button
            type="button"
            variant="ghost"
            size="icon"
            onClick={onClose}
            aria-label="Close Confusion Heatmap"
            className="h-7 w-7 rounded-xl text-copy-muted hover:bg-surface hover:text-copy-primary"
          >
            <X className="h-4 w-4" />
          </Button>
        ) : null}
      </div>

      <div className="min-h-0 flex-1 overflow-y-auto p-4">
        {heatmap.length === 0 ? (
          <div className="flex h-64 flex-col items-center justify-center gap-2 rounded-2xl border border-dashed border-surface-border bg-base/60 p-6 text-center">
            <Flame className="h-8 w-8 text-copy-faint" />
            <p className="text-sm font-medium text-copy-secondary">
              No concepts mapped yet
            </p>
            <p className="text-xs text-copy-muted">
              Once the 3 personas critique your explanation, 4–6 sub-concepts
              will light up here.
            </p>
          </div>
        ) : (
          <div className="space-y-3">
            {heatmap.map((item) => {
              const style = STATUS_STYLE[item.status];
              return (
                <div
                  key={item.id}
                  className="heatmap-card rounded-xl border border-surface-border bg-base p-3"
                >
                  <div className="mb-1.5 flex items-start justify-between gap-2">
                    <span className="text-sm font-semibold text-copy-primary">
                      {item.concept}
                    </span>
                    <Badge
                      variant="outline"
                      className={`shrink-0 rounded-xl text-[11px] font-semibold ${style.badgeClass}`}
                    >
                      {style.label} · {item.clarity}%
                    </Badge>
                  </div>
                  <Progress
                    value={item.clarity}
                    className={`mb-2 h-1.5 bg-surface ${style.barClass}`}
                  />
                  <p className="text-xs leading-relaxed text-copy-secondary">
                    {item.note}
                  </p>
                  {item.flaggedBy && item.flaggedBy.length > 0 ? (
                    <div className="mt-2 flex items-center gap-1.5">
                      <span className="text-[10px] font-medium text-copy-muted">
                        Flagged by
                      </span>
                      <div className="flex items-center gap-1">
                        {item.flaggedBy.map((pid) => {
                          const p = modePersonas[pid];
                          if (!p) return null;
                          return (
                            <Tooltip key={pid}>
                              <TooltipTrigger
                                render={
                                  <span className="inline-flex items-center gap-1 rounded-full border border-surface-border bg-elevated px-1.5 py-0.5 text-[10px] font-semibold text-copy-secondary" />
                                }
                              >
                                <Image
                                  src={p.avatarUrl}
                                  alt={p.name}
                                  width={14}
                                  height={14}
                                  className="h-3.5 w-3.5 rounded-full"
                                />
                                <span>{p.shortLabel}</span>
                              </TooltipTrigger>
                              <TooltipContent className="rounded-xl bg-twilight text-xs text-elevated">
                                {p.name}
                              </TooltipContent>
                            </Tooltip>
                          );
                        })}
                      </div>
                    </div>
                  ) : null}
                </div>
              );
            })}
          </div>
        )}
      </div>
    </aside>
  );
}
