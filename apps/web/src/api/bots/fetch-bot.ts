import { env } from "@/env";

import type { Bot, BotResponse } from "./types";

export async function fetchBot(
  orgSlug: string,
  botSlug: string,
): Promise<Bot> {
  const response = await fetch(
    `${env.VITE_API_URL}/organization/${encodeURIComponent(orgSlug)}/bots/${encodeURIComponent(botSlug)}`,
    { credentials: "include" },
  );

  if (!response.ok) throw new Error("Não foi possível carregar o bot.");

  const payload = (await response.json()) as BotResponse;
  if (!payload.bot) throw new Error("O servidor retornou um bot inválido.");

  return payload.bot;
}
