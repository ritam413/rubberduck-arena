import * as React from "react";
import { cn } from "@/lib/utils";

export interface MessageProps extends React.ComponentProps<"div"> {
  from: "user" | "assistant";
}

export function Message({
  from,
  className,
  children,
  ...props
}: MessageProps) {
  return (
    <div
      data-slot="message"
      data-from={from}
      className={cn(
        "group flex w-full flex-col gap-2",
        from === "assistant" ? "items-start" : "items-end",
        className
      )}
      {...props}
    >
      {children}
    </div>
  );
}

export type MessageContentProps = React.ComponentProps<"div">;

export function MessageContent({
  className,
  children,
  ...props
}: MessageContentProps) {
  return (
    <div
      data-slot="message-content"
      className={cn(
        "max-w-[88%] rounded-2xl px-4 py-3 text-sm leading-relaxed",
        className
      )}
      {...props}
    >
      {children}
    </div>
  );
}
