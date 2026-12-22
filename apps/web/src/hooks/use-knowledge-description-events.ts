import { useQueryClient } from "@tanstack/react-query";
import { useEffect } from "react";
import {
  createKnowledgeDescriptionEventSource,
  parseKnowledgeDescriptionStatusEvent,
} from "@/api/bots/knowledge-description-events";
import type { Bot } from "@/api/bots/types";
import { botQueryKey } from "./use-bots";

export function useKnowledgeDescriptionEvents({
  orgSlug,
  botSlug,
  botId,
}: {
  orgSlug: string;
  botSlug: string;
  botId: string;
}) {
  const queryClient = useQueryClient();

  useEffect(() => {
    const source = createKnowledgeDescriptionEventSource(orgSlug, botSlug);
    const handleStatus = (message: MessageEvent<string>) => {
      const event = parseKnowledgeDescriptionStatusEvent(message.data);
      if (!event || event.botId !== botId) return;
      const key = botQueryKey(orgSlug, botSlug);
      let accepted = false;
      queryClient.setQueryData<Bot>(key, (current) => {
        if (
          !current ||
          Date.parse(event.updatedAt) <
            Date.parse(current.knowledgeDescriptionStatusUpdatedAt)
        )
          return current;
        accepted = true;
        return {
          ...current,
          knowledgeDescriptionStatus: event.status,
          knowledgeDescriptionStatusUpdatedAt: event.updatedAt,
        };
      });
      if (accepted) void queryClient.invalidateQueries({ queryKey: key });
    };

    source.addEventListener("connected", handleStatus);
    source.addEventListener(
      "bot.knowledge-description.status.updated",
      handleStatus,
    );
    return () => source.close();
  }, [botId, botSlug, orgSlug, queryClient]);
}
