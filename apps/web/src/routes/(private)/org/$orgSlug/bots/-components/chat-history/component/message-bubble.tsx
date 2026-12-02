import { BotIcon, UserIcon } from "lucide-react";

import type { ChatHistoryMessage } from "@/api/bots/types";

import { formatTime } from "../helpers/chat-history-formatters";
import { ChatMarkdown } from "./chat-markdown";

export function MessageBubble({ message }: { message: ChatHistoryMessage }) {
  const isUser = message.role === "USER";
  const content =
    message.content.trim() ||
    (message.status === "FAILED"
      ? (message.errorMessage ?? "Não foi possível gerar a resposta.")
      : message.status === "PENDING" || message.status === "STREAMING"
        ? "Gerando resposta..."
        : "Sem conteúdo");

  return (
    <div
      className={`flex min-w-0 gap-2 ${isUser ? "justify-end" : "justify-start"}`}
    >
      {!isUser && (
        <span className="mt-1 flex size-7 shrink-0 items-center justify-center rounded-full bg-primary/10 text-primary">
          <BotIcon aria-hidden="true" className="size-3.5" />
        </span>
      )}
      <div
        className={`max-w-[82%] rounded-2xl px-3 py-2 text-sm shadow-xs sm:px-4 sm:py-2.5 ${
          isUser
            ? "rounded-br-sm bg-primary text-primary-foreground"
            : "rounded-bl-sm bg-muted"
        } ${message.status === "FAILED" ? "border border-destructive/40" : ""}`}
      >
        <ChatMarkdown content={content} />
        <span
          className={`mt-1 block text-[10px] ${
            isUser ? "text-primary-foreground/70" : "text-muted-foreground"
          }`}
        >
          {formatTime(message.createdAt)}
        </span>
      </div>
      {isUser && (
        <span className="mt-1 flex size-7 shrink-0 items-center justify-center rounded-full bg-muted text-muted-foreground">
          <UserIcon aria-hidden="true" className="size-3.5" />
        </span>
      )}
    </div>
  );
}
