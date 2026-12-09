"use client";

import * as React from "react";
import { cn } from "@/lib/utils";

export type ConversationProps = React.ComponentProps<"div">;

export function Conversation({
  className,
  children,
  ...props
}: ConversationProps) {
  return (
    <div
      data-slot="conversation"
      className={cn("relative flex min-h-0 flex-1 flex-col overflow-hidden", className)}
      {...props}
    >
      {children}
    </div>
  );
}

export type ConversationContentProps = React.ComponentProps<"div">;

export function ConversationContent({
  className,
  children,
  ...props
}: ConversationContentProps) {
  return (
    <div
      data-slot="conversation-content"
      role="log"
      aria-label="Conversation messages"
      className={cn("flex-1 space-y-5 overflow-y-auto px-4 py-4 sm:px-5", className)}
      {...props}
    >
      {children}
    </div>
  );
}
