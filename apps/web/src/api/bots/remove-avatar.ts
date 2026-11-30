import { env } from "@/env";

import type { Bot, BotResponse } from "./types";

export async function removeAvatar(
  orgSlug: string,
  botSlug: string,
): Promise<Bot> {
  const response = await fetch(
    `${env.VITE_API_URL}/organization/${encodeURIComponent(orgSlug)}/bots/${encodeURIComponent(botSlug)}/avatar`,
    { credentials: "include", method: "DELETE" },
  );

  if (!response.ok) {
    const payload = (await response.json().catch(() => null)) as {
      message?: string;
    } | null;
    throw new Error(payload?.message ?? "Não foi possível remover o avatar.");
  }

  const payload = (await response.json()) as BotResponse;
  if (!payload.bot) throw new Error("O servidor retornou um bot inválido.");
  return payload.bot;
}
