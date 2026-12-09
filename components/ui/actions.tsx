"use client";

import * as React from "react";
import { Button } from "@/components/ui/button";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { cn } from "@/lib/utils";

export type ActionsProps = React.ComponentProps<"div">;

export function Actions({ className, children, ...props }: ActionsProps) {
  return (
    <div
      data-slot="actions"
      className={cn("flex items-center gap-1", className)}
      {...props}
    >
      {children}
    </div>
  );
}

export interface ActionProps extends React.ComponentProps<typeof Button> {
  label: string;
  active?: boolean;
}

export function Action({
  label,
  active,
  className,
  children,
  ...props
}: ActionProps) {
  return (
    <Tooltip>
      <TooltipTrigger
        render={
          <Button
            type="button"
            variant="ghost"
            size="icon"
            aria-label={label}
            className={cn(
              "h-7 w-7 rounded-xl text-copy-muted hover:bg-surface hover:text-copy-primary",
              active &&
                "bg-subtle text-brand-deep hover:bg-subtle hover:text-brand-deep",
              className
            )}
            {...props}
          />
        }
      >
        {children}
      </TooltipTrigger>
      <TooltipContent className="rounded-xl bg-twilight text-xs text-elevated">
        {label}
      </TooltipContent>
    </Tooltip>
  );
}
