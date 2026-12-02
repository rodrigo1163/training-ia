import { getRouteApi } from "@tanstack/react-router";
import { useCallback, useEffect, useRef, useState } from "react";

import { Button } from "@training-ia/ui/components/ui/button";
import { env } from "@/env";
import {
  useDeploymentMutation,
  useDeploymentQuery,
} from "@/hooks/use-deployment";
import type { ChatTheme, ChatWidgetConfig } from "@/api/bots/types";

import { DeploymentError } from "./deployment-error";
import { DeploymentSkeleton } from "./deployment-skeleton";

const WIDGET_SCRIPT_URL = env.VITE_WIDGET_SCRIPT_URL;
const botDetailsRouteApi = getRouteApi(
  "/(private)/org/$orgSlug/bots/$botSlug",
);

function ChatUnavailable({
  action,
  description,
  title,
}: {
  action?: { label: string; onClick: () => void };
  description: string;
  title: string;
}) {
  return (
    <div className="flex min-h-[32rem] flex-col items-center justify-center gap-2 rounded-lg border border-dashed bg-card px-6 text-center">
      <h2 className="font-medium">{title}</h2>
      <p className="max-w-md text-sm text-muted-foreground">{description}</p>
      {action && (
        <Button className="mt-2" onClick={action.onClick} type="button">
          {action.label}
        </Button>
      )}
    </div>
  );
}

export function BotChat({
  onOpenEmbed,
  chatConfig,
  previewTheme,
}: {
  onOpenEmbed: () => Promise<void>;
  chatConfig: ChatWidgetConfig;
  previewTheme: ChatTheme;
}) {
  const { orgSlug, botSlug } = botDetailsRouteApi.useParams();
  const containerRef = useRef<HTMLDivElement>(null);
  const chatConfigRef = useRef(chatConfig);
  const previewThemeRef = useRef(previewTheme);
  const [widgetScriptStatus, setWidgetScriptStatus] = useState<{
    deploymentKey: string;
    attempt: number;
    status: "loading" | "loaded" | "error";
  } | null>(null);
  const [scriptAttempt, setScriptAttempt] = useState(0);
  const query = useDeploymentQuery(orgSlug, botSlug);
  const publishMutation = useDeploymentMutation(orgSlug, botSlug);
  const autoPublishAttemptRef = useRef<string | null>(null);
  const deploymentIdentity = `${orgSlug}/${botSlug}`;
  const deploymentKey = query.data?.publicKey;
  const deploymentStatus = query.data?.status;

  const publishWithoutOriginRestrictions = useCallback(() => {
    autoPublishAttemptRef.current = deploymentIdentity;
    publishMutation.mutate({ action: "publish", allowedOrigins: [] });
  }, [deploymentIdentity, publishMutation.mutate]);

  chatConfigRef.current = chatConfig;
  previewThemeRef.current = previewTheme;

  useEffect(() => {
    if (
      query.isPending ||
      query.isError ||
      query.data ||
      autoPublishAttemptRef.current === deploymentIdentity
    ) {
      return;
    }

    publishWithoutOriginRestrictions();
  }, [
    deploymentIdentity,
    publishWithoutOriginRestrictions,
    query.data,
    query.isError,
    query.isPending,
  ]);

  useEffect(() => {
    const container = containerRef.current;
    if (!container || !deploymentKey || deploymentStatus !== "ACTIVE") return;

    let cancelled = false;

    const script = document.createElement("script");
    script.type = "module";
    script.async = true;
    script.src = WIDGET_SCRIPT_URL;
    script.id = deploymentKey;
    script.setAttribute("open", "true");
    script.setAttribute("displayMode", "inline");
    script.setAttribute("mode", "test");

    const mountWidget = () => {
      if (cancelled) return;

      window.dispatchEvent(
        new CustomEvent("training-ia:mount-chat-widget", {
          detail: {
            script,
            chatConfig: chatConfigRef.current,
            mode: "test",
            previewTheme: previewThemeRef.current,
          },
        }),
      );
      setWidgetScriptStatus({
        deploymentKey,
        attempt: scriptAttempt,
        status: "loaded",
      });
    };
    const handleScriptError = () => {
      if (cancelled) return;

      setWidgetScriptStatus({
        deploymentKey,
        attempt: scriptAttempt,
        status: "error",
      });
    };

    script.addEventListener("load", mountWidget, { once: true });
    script.addEventListener("error", handleScriptError, { once: true });
    container.appendChild(script);

    return () => {
      cancelled = true;
      script.removeEventListener("load", mountWidget);
      script.removeEventListener("error", handleScriptError);
      window.dispatchEvent(
        new CustomEvent("training-ia:unmount-chat-widget", {
          detail: {
            deploymentKey,
            script,
          },
        }),
      );
      script.remove();
    };
  }, [deploymentKey, deploymentStatus, scriptAttempt]);

  useEffect(() => {
    if (!deploymentKey || deploymentStatus !== "ACTIVE") return;

    window.dispatchEvent(
      new CustomEvent("training-ia:update-chat-widget", {
        detail: { chatConfig, deploymentKey, previewTheme },
      }),
    );
  }, [chatConfig, deploymentKey, deploymentStatus, previewTheme]);

  if (
    query.isPending ||
    (!query.data && !query.isError && !publishMutation.isError)
  ) {
    return <DeploymentSkeleton variant="chat" />;
  }

  if (query.isError && !query.data) {
    return (
      <DeploymentError
        onOpenEmbed={onOpenEmbed}
        onRetry={() => void query.refetch()}
      />
    );
  }

  if (!query.data && publishMutation.isError) {
    return (
      <DeploymentError
        onOpenEmbed={onOpenEmbed}
        onRetry={publishWithoutOriginRestrictions}
      />
    );
  }

  if (!query.data) return <DeploymentSkeleton variant="chat" />;

  if (query.data.status !== "ACTIVE") {
    return (
      <ChatUnavailable
        action={{ label: "Gerenciar publicação", onClick: onOpenEmbed }}
        description="Reative o bot em Incorporação para começar a testar conversas."
        title="O chatbot está inativo"
      />
    );
  }

  const currentScriptStatus =
    widgetScriptStatus &&
    widgetScriptStatus.deploymentKey === deploymentKey &&
    widgetScriptStatus.attempt === scriptAttempt
      ? widgetScriptStatus.status
      : "loading";
  const isWidgetScriptLoading = currentScriptStatus === "loading";
  const isWidgetScriptError = currentScriptStatus === "error";

  return (
    <div className="relative min-h-[32rem] w-full min-w-0">
      <div
        aria-hidden={isWidgetScriptError || undefined}
        className={
          isWidgetScriptError ? "hidden" : "min-h-[32rem] w-full min-w-0"
        }
        ref={containerRef}
      />
      {isWidgetScriptLoading && (
        <div aria-live="polite" className="absolute inset-0" role="status">
          <span className="sr-only">Carregando pré-visualização do chat.</span>
          <DeploymentSkeleton variant="chat" />
        </div>
      )}
      {isWidgetScriptError && (
        <div className="absolute inset-0">
          <ChatUnavailable
            action={{
              label: "Tentar novamente",
              onClick: () => setScriptAttempt((attempt) => attempt + 1),
            }}
            description="Não foi possível carregar a pré-visualização do chat. Verifique sua conexão e tente novamente."
            title="Não foi possível carregar a pré-visualização do chat"
          />
        </div>
      )}
    </div>
  );
}
