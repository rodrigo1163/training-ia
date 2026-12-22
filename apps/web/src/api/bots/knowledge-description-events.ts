import { env } from "@/env";
import type {
  KnowledgeDescriptionStatus,
  KnowledgeDescriptionStatusEvent,
} from "./types";

const statuses = new Set<KnowledgeDescriptionStatus>([
  "IDLE",
  "PROCESSING",
  "READY",
  "FAILED",
]);

export function createKnowledgeDescriptionEventSource(
  orgSlug: string,
  botSlug: string,
): EventSource {
  return new EventSource(
    `${env.VITE_API_URL}/organization/${encodeURIComponent(orgSlug)}/bots/${encodeURIComponent(botSlug)}/knowledge-description/events`,
    { withCredentials: true },
  );
}

export function parseKnowledgeDescriptionStatusEvent(
  data: string,
): KnowledgeDescriptionStatusEvent | null {
  let value: unknown;
  try {
    value = JSON.parse(data) as unknown;
  } catch {
    return null;
  }
  if (typeof value !== "object" || value === null) return null;
  const event = value as Record<string, unknown>;
  if (
    typeof event.botId !== "string" ||
    !statuses.has(event.status as KnowledgeDescriptionStatus) ||
    typeof event.updatedAt !== "string" ||
    !Number.isFinite(Date.parse(event.updatedAt))
  ) {
    return null;
  }
  return {
    botId: event.botId,
    status: event.status as KnowledgeDescriptionStatus,
    updatedAt: event.updatedAt,
  };
}
