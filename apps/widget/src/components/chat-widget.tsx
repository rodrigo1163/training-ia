import { MessageScroller } from "@shadcn/react/message-scroller";
import Markdown from "react-markdown";
import { useEffect, useState } from "react";
import { Button } from "@training-ia/ui/components/ui/button";
import { Input } from "@training-ia/ui/components/ui/input";
import { useChatWidget } from "../hooks/use-chat-widget";
import { getReadableForeground } from "@training-ia/ui/helpers/chat-colors";
import { canClearConversation } from "../helpers/chat-state";
import { resolveActiveTheme } from "../helpers/chat-config";
import type { ChatTheme, ChatWidgetProps } from "../types/chat";

const chatShadowValues: Record<
  "none" | "sm" | "md" | "lg" | "2xl",
  string
> = {
  none: "none",
  sm: "0 1px 2px 0 rgb(0 0 0 / 0.05)",
  md: "0 4px 6px -1px rgb(0 0 0 / 0.1), 0 2px 4px -2px rgb(0 0 0 / 0.1)",
  lg: "0 10px 15px -3px rgb(0 0 0 / 0.1), 0 4px 6px -4px rgb(0 0 0 / 0.1)",
  "2xl": "0 25px 50px -12px rgb(0 0 0 / 0.25)",
};

function ChatAvatar({
  className,
  url,
}: {
  className?: string;
  url: string | null;
}) {
  const [hasError, setHasError] = useState(false);

  if (!url || hasError) return "🤖";

  return (
    <img
      alt=""
      className={className}
      onError={() => setHasError(true)}
      src={url}
    />
  );
}

export function ChatWidget(props: ChatWidgetProps) {
  const {
    handleClearConversation,
    handleSendMessage,
    handleStarterQuestion,
    handleStopMessage,
    input,
    isInline,
    isOpen,
    loadingMessage,
    mode,
    config,
    setInput,
    setIsOpen,
    state,
  } = useChatWidget(props);
  const { onFloatingPositionChange } = props;
  const [systemTheme, setSystemTheme] = useState<ChatTheme>(() =>
    typeof window !== "undefined" &&
    typeof window.matchMedia === "function" &&
    window.matchMedia("(prefers-color-scheme: dark)").matches
      ? "dark"
      : "light",
  );

  useEffect(() => {
    if (
      mode === "test" ||
      typeof window === "undefined" ||
      typeof window.matchMedia !== "function"
    ) {
      return;
    }

    const mediaQuery = window.matchMedia("(prefers-color-scheme: dark)");
    const updateTheme = (event: MediaQueryListEvent) =>
      setSystemTheme(event.matches ? "dark" : "light");
    setSystemTheme(mediaQuery.matches ? "dark" : "light");
    mediaQuery.addEventListener("change", updateTheme);

    return () => mediaQuery.removeEventListener("change", updateTheme);
  }, [mode]);

  const activeTheme = resolveActiveTheme(
    mode,
    props.previewTheme,
    systemTheme,
  );
  const style = config.style;
  const colors = style.colors[activeTheme];
  const chatForeground = getReadableForeground(colors.chatBackgroundColor);
  const headerForeground = getReadableForeground(
    colors.headerFooterBackgroundColor,
    "#ffffff",
  );
  const footerBackground =
    colors.footerBackgroundColor ?? colors.headerFooterBackgroundColor;
  const footerForeground = getReadableForeground(
    footerBackground,
    headerForeground,
    colors.chatBackgroundColor,
  );
  const inputForeground = getReadableForeground(
    colors.inputBackgroundColor,
    headerForeground,
    footerBackground,
  );
  const suggestionsForeground =
    colors.starterQuestionsTextColor ?? chatForeground;
  const assistantForeground =
    colors.assistantMessageTextColor ??
    getReadableForeground(colors.assistantMessageBackgroundColor);
  const userForeground =
    colors.userMessageTextColor ??
    getReadableForeground(colors.userMessageBackgroundColor, "#ffffff");
  const actionBackground =
    colors.userMessageBackgroundColor ?? colors.headerFooterBackgroundColor;
  const actionForeground = getReadableForeground(actionBackground, "#ffffff");
  const launcherForeground = getReadableForeground(
    colors.launcherBackgroundColor,
    "#ffffff",
  );
  const panelShadow = chatShadowValues[style.chatShadow];
  const messageFontSize =
    style.chatMessageFontSize === "sm"
      ? "13px"
      : style.chatMessageFontSize === "lg"
        ? "16px"
        : "14px";
  const border =
    style.chatBorderWidth > 0
      ? `${style.chatBorderWidth}px solid ${colors.chatBorderColor}`
      : undefined;
  const panelStyle = {
    boxSizing: "border-box" as const,
    backgroundColor: colors.chatBackgroundColor,
    color: chatForeground,
    width: `${style.chatWidth}px`,
    maxWidth: "100%",
    height: isInline
      ? `min(${style.chatHeight}px, calc(100dvh - 12rem))`
      : `${style.chatHeight}px`,
    minHeight: isInline ? "360px" : undefined,
    borderRadius: `${style.chatRadius}px`,
    boxShadow: panelShadow,
    border,
    fontFamily:
      style.chatFontFamily === "serif"
        ? 'ui-serif, Georgia, Cambria, "Times New Roman", Times, serif'
        : style.chatFontFamily === "mono"
          ? 'ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, "Liberation Mono", monospace'
          : 'ui-sans-serif, system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif',
  };

  useEffect(() => {
    if (!isInline) onFloatingPositionChange?.(style.floatingPosition);
  }, [style.floatingPosition, isInline, onFloatingPositionChange]);

  return (
    <div
      className={`${activeTheme === "dark" ? "dark " : ""}${
        isInline
          ? "flex w-full justify-center font-sans"
          : `flex flex-col font-sans ${
              style.floatingPosition === "bottom-left"
                ? "items-start"
                : "items-end"
            }`
      }`}
    >
      {isOpen && (
        <section
          className={`${isInline ? "" : "mb-4"} flex flex-col overflow-hidden`}
          style={panelStyle}
        >
          <header
            className="flex items-center gap-3 px-4 py-3.5"
            style={{
              backgroundColor: colors.headerFooterBackgroundColor,
              color: headerForeground,
            }}
          >
            <div
              className="grid size-9 place-items-center rounded-full text-lg"
              style={{
                backgroundColor:
                  headerForeground === "#ffffff"
                    ? "rgb(255 255 255 / 0.15)"
                    : "rgb(0 0 0 / 0.12)",
              }}
            >
              <ChatAvatar
                className="size-full rounded-full object-cover"
                key={config.avatarUrl ?? "fallback"}
                url={config.avatarUrl}
              />
            </div>
            <div className="flex flex-1 flex-col gap-1">
              <strong className="text-sm font-semibold">
                {config.assistantName}
              </strong>
              {config.headerStatusText && (
                <span className="text-xs opacity-70">
                  {config.headerStatusText}
                </span>
              )}
            </div>
            {canClearConversation(mode, state.errorCode) && (
              <Button
                type="button"
                className="rounded-md hover:bg-black/10 hover:text-inherit focus-visible:ring-[3px] focus-visible:ring-current/50"
                variant="ghost"
                size="sm"
                onClick={handleClearConversation}
                disabled={state.messages.length <= 1 && !state.isGenerating}
                style={{
                  color: headerForeground,
                }}
              >
                Limpar
              </Button>
            )}
            {!isInline && (
              <Button
                type="button"
                className="rounded-md hover:bg-black/10 hover:text-inherit focus-visible:ring-[3px] focus-visible:ring-current/50"
                variant="ghost"
                size="icon"
                onClick={() => setIsOpen(false)}
                aria-label="Fechar conversa"
                style={{
                  color: headerForeground,
                }}
              >
                ✕
              </Button>
            )}
          </header>

          <MessageScroller.Provider
            autoScroll
            defaultScrollPosition="end"
            scrollPreviousItemPeek={48}
          >
            <MessageScroller.Root className="relative flex min-h-0 flex-1 flex-col overflow-hidden">
              <MessageScroller.Viewport
                className="flex min-h-0 flex-1 flex-col overflow-y-auto data-[pending-scroll]:invisible"
                aria-label="Mensagens da conversa"
              >
                <MessageScroller.Content className="flex min-h-full flex-col gap-3 p-4">
                  {state.messages.map((message) => (
                    <MessageScroller.Item
                      key={message.id}
                      className={`flex w-full ${message.role === "user" ? "justify-end" : "justify-start"}`}
                      messageId={message.id}
                      scrollAnchor={message.role === "user"}
                    >
                      <div
                        className={`flex w-full items-end gap-2 ${message.role === "user" ? "justify-end" : "justify-start"}`}
                      >
                        {message.role === "assistant" && (
                          <div className="grid size-6 shrink-0 place-items-center overflow-hidden rounded-full bg-black/10 text-sm">
                            <ChatAvatar
                              className="size-full object-cover"
                              key={config.avatarUrl ?? "fallback"}
                              url={config.avatarUrl}
                            />
                          </div>
                        )}
                        <div
                          className={`max-w-[85%] border px-3 py-3 [overflow-wrap:anywhere] [&_a]:underline [&_a]:underline-offset-2 [&_code]:rounded [&_code]:bg-black/10 [&_code]:px-1 [&_code]:py-0.5 [&_h1]:mb-2 [&_h1]:font-semibold [&_h2]:mb-2 [&_h2]:font-semibold [&_li]:my-0.5 [&_ol]:my-2 [&_ol]:list-decimal [&_ol]:pl-5 [&_p]:m-0 [&_p+p]:mt-2 [&_pre]:my-2 [&_pre]:overflow-x-auto [&_pre]:rounded [&_pre]:bg-black/10 [&_pre]:p-2 [&_strong]:font-semibold [&_ul]:my-2 [&_ul]:list-disc [&_ul]:pl-5 ${message.role === "assistant" && !message.content && state.isGenerating ? "border-0 bg-transparent" : ""}`}
                          style={{
                            borderRadius: `${style.messageRadius}px`,
                            fontSize: messageFontSize,
                            lineHeight: style.chatMessageFontSize === "md" ? "24px" : "1.5",
                            borderColor:
                              message.failed
                                ? "#fca5a5"
                                : message.content
                                ? colors.chatBorderColor
                                : undefined,
                            backgroundColor:
                              message.failed
                                ? "#fef2f2"
                                : message.content
                                ? message.role === "user"
                                  ? colors.userMessageBackgroundColor
                                  : colors.assistantMessageBackgroundColor
                                : undefined,
                            color:
                              message.failed
                                ? "#b91c1c"
                                : message.content
                                ? message.role === "user"
                                  ? userForeground
                                  : assistantForeground
                                : undefined,
                          }}
                        >
                          {message.content ? (
                            message.role === "assistant" ? (
                              <Markdown skipHtml>{message.content}</Markdown>
                            ) : (
                              message.content
                            )
                          ) : state.isGenerating ? (
                            <div
                              className="flex min-w-28 flex-col items-start gap-1"
                              aria-live="polite"
                              aria-label={loadingMessage}
                            >
                              <div
                                className="flex items-center gap-1"
                                aria-hidden="true"
                              >
                                <span className="size-1.5 animate-bounce rounded-full bg-current" />
                                <span className="size-1.5 animate-bounce rounded-full bg-current [animation-delay:150ms]" />
                                <span className="size-1.5 animate-bounce rounded-full bg-current [animation-delay:300ms]" />
                              </div>
                              <span
                                className="text-[11px] opacity-70"
                                style={{ color: chatForeground }}
                              >
                                {loadingMessage}
                              </span>
                            </div>
                          ) : (
                            message.stopped && (
                              <span
                                className="text-xs opacity-70"
                                style={{ color: chatForeground }}
                              >
                                Resposta interrompida.
                              </span>
                            )
                          )}
                          {message.stopped &&
                            message.content &&
                            message.content !== "Resposta interrompida." && (
                              <span
                                className="mt-2 block text-xs opacity-70"
                                style={{ color: chatForeground }}
                              >
                                Resposta interrompida.
                              </span>
                            )}
                          {config.showMessageTimestamps &&
                            message.createdAt && (
                              <span className="mt-2 block text-xs opacity-70">
                                {new Date(message.createdAt).toLocaleTimeString(
                                  undefined,
                                  {
                                    hour: "numeric",
                                    minute: "2-digit",
                                    hour12: true,
                                  },
                                )}
                              </span>
                            )}
                        </div>
                      </div>
                    </MessageScroller.Item>
                  ))}
                </MessageScroller.Content>
              </MessageScroller.Viewport>
            </MessageScroller.Root>
          </MessageScroller.Provider>

          {state.starterQuestions.some(Boolean) && !state.isGenerating && (
            <div
              className="flex flex-wrap gap-2 border-t px-3 py-2"
              style={{
                borderColor: colors.chatBorderColor,
                backgroundColor: colors.chatBackgroundColor,
                color: suggestionsForeground,
              }}
            >
              {state.starterQuestions.map((question, slot) =>
                question ? (
                  <Button
                    className="h-auto whitespace-normal border px-2 py-1 text-left text-xs hover:text-inherit"
                    disabled={state.isGenerating}
                    key={`starter-question-${slot}`}
                    onClick={() => void handleStarterQuestion(question, slot)}
                    type="button"
                    variant="outline"
                    style={{
                      backgroundColor: "transparent",
                      color: suggestionsForeground,
                      borderColor: colors.chatBorderColor,
                    }}
                  >
                    {question}
                  </Button>
                ) : null,
              )}
            </div>
          )}

          <form
            className="flex gap-2 border-t p-3"
            onSubmit={handleSendMessage}
            style={{
              backgroundColor: footerBackground,
              color: footerForeground,
              borderColor: colors.chatBorderColor,
            }}
          >
            <Input
              type="text"
              className="chat-widget-input h-10 min-w-0 flex-1 rounded-md border px-3 text-sm placeholder:text-inherit focus-visible:ring-[3px] focus-visible:ring-current/50"
              placeholder={config.inputPlaceholder}
              aria-label="Sua mensagem"
              value={input}
              onChange={(event) => setInput(event.target.value)}
              style={{
                backgroundColor: colors.inputBackgroundColor,
                color: colors.inputTextColor ?? inputForeground,
                borderColor: colors.chatBorderColor,
              }}
            />
            <Button
              type={state.isGenerating ? "button" : "submit"}
              className="h-10 rounded-md px-4 hover:opacity-90 focus-visible:ring-[3px] focus-visible:ring-current/50"
              disabled={!state.isGenerating && !input.trim()}
              onClick={state.isGenerating ? handleStopMessage : undefined}
              aria-label={
                state.isGenerating ? "Parar de gerar resposta" : "Enviar mensagem"
              }
              style={{
                backgroundColor: actionBackground,
                color: actionForeground,
                outlineColor: actionForeground,
              }}
            >
              {state.isGenerating ? (
                <svg
                  aria-hidden="true"
                  className="size-4"
                  fill="currentColor"
                  viewBox="0 0 16 16"
                >
                  <rect height="10" rx="1" width="10" x="3" y="3" />
                </svg>
              ) : (
                config.submitButtonText
              )}
            </Button>
          </form>
          <footer
            className="px-2 py-2 text-center text-[11px]"
            style={{
              backgroundColor: footerBackground,
              color: footerForeground,
            }}
          >
            Desenvolvido com seu chatbot
          </footer>
        </section>
      )}

      {!isInline && (
        <Button
          type="button"
          className="rounded-full border-0 text-2xl shadow-xl transition-all hover:-translate-y-px hover:opacity-90 focus-visible:ring-[3px] focus-visible:ring-current/50"
          style={{
            width: `${style.launcherSize}px`,
            height: `${style.launcherSize}px`,
            backgroundColor: colors.launcherBackgroundColor,
            color: launcherForeground,
          }}
          size="icon"
          onClick={() => setIsOpen((previous) => !previous)}
          aria-label={isOpen ? "Fechar chatbot" : "Abrir chatbot"}
          aria-expanded={isOpen}
        >
          {isOpen ? "✕" : "💬"}
        </Button>
      )}
    </div>
  );
}
