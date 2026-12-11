"use client";

import Image from "next/image";
import { Info } from "lucide-react";
import { getModePersonas } from "@/lib/arena/personas";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { cn } from "@/lib/utils";
import { PERSONA_IDS, type ArenaModeId, type PersonaId } from "@/types/arena";

interface PersonaTogglesProps {
  arenaMode?: ArenaModeId;
  activePersonas: PersonaId[];
  onToggle: (id: PersonaId) => void;
  disabled?: boolean;
  showFreeTierTip?: boolean;
}

const DOT_RING: Record<PersonaId, string> = {
  kid: "ring-tangerine border-tangerine",
  engineer: "ring-deep-teal border-deep-teal",
  hunter: "ring-brand border-brand",
};

export function PersonaToggles({
  arenaMode,
  activePersonas,
  onToggle,
  disabled,
  showFreeTierTip,
}: PersonaTogglesProps) {
  const modePersonas = getModePersonas(arenaMode);

  return (
    <div className="flex items-center gap-1.5 rounded-full border border-surface-border bg-elevated/90 px-2 py-1 shadow-sm backdrop-blur-sm">
      {PERSONA_IDS.map((id) => {
        const persona = modePersonas[id];
        const isActive = activePersonas.includes(id);
        const isLastOne = isActive && activePersonas.length === 1;

        return (
          <Tooltip key={id}>
            <TooltipTrigger
              render={
                <button
                  type="button"
                  disabled={disabled || isLastOne}
                  onClick={() => onToggle(id)}
                  aria-label={`Toggle ${persona.name}`}
                  aria-pressed={isActive}
                  className={cn(
                    "anim-press relative h-7 w-7 overflow-hidden rounded-full border-2 transition-opacity",
                    isActive
                      ? `${DOT_RING[id]} ring-2 ring-offset-1 ring-offset-elevated opacity-100`
                      : "border-surface-border opacity-40 grayscale hover:opacity-75"
                  )}
                />
              }
            >
              <Image
                src={persona.avatarUrl}
                alt={persona.name}
                width={28}
                height={28}
                className="h-full w-full object-cover"
              />
            </TooltipTrigger>
            <TooltipContent className="rounded-xl bg-twilight text-xs text-elevated">
              <p className="font-semibold">
                {persona.name} ({isActive ? "Active" : "Off"})
              </p>
              <p className="opacity-80">{persona.role}</p>
            </TooltipContent>
          </Tooltip>
        );
      })}
      <Tooltip>
        <TooltipTrigger
          render={
            <button
              type="button"
              aria-label="Reply & skip tips"
              className="ml-0.5 flex h-7 w-7 items-center justify-center rounded-full border border-surface-border bg-base text-brand-deep transition hover:bg-subtle"
            />
          }
        >
          <Info className="h-3.5 w-3.5" />
        </TooltipTrigger>
        <TooltipContent
          side="bottom"
          align="end"
          className="max-w-xs rounded-xl bg-twilight p-2.5 text-xs leading-relaxed text-elevated"
        >
          {showFreeTierTip ? (
            <p>
              <strong>Free-tier tip:</strong> Reply to all active personas in one
              message before hitting Send to save calls. Type{" "}
              <code className="font-mono font-semibold text-brand">
                skip {modePersonas.kid.skipAliases[0]}
              </code>
              ,{" "}
              <code className="font-mono font-semibold text-brand">
                skip {modePersonas.engineer.skipAliases[0]}
              </code>
              , or{" "}
              <code className="font-mono font-semibold text-brand">
                skip {modePersonas.hunter.skipAliases[0]}
              </code>{" "}
              to bypass one.
            </p>
          ) : (
            <p>
              Type{" "}
              <code className="font-mono font-semibold text-brand">
                skip &lt;persona&gt;
              </code>{" "}
              to bypass a critic for one turn.
            </p>
          )}
        </TooltipContent>
      </Tooltip>
    </div>
  );
}
