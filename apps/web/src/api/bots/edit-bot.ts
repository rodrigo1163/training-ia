import { env } from "@/env";

import type { Bot, BotResponse, EditBotInput } from "./types";

export async function editBot(
  orgSlug: string,
  botSlug: string,
  input: EditBotInput,
): Promise<Bot> {
  const response = await fetch(
    `${env.VITE_API_URL}/organization/${encodeURIComponent(orgSlug)}/bots/${encodeURIComponent(botSlug)}`,
    {
      body: JSON.stringify(input),
      credentials: "include",
      headers: { "Content-Type": "application/json" },
      method: "PATCH",
    },
  );

  if (!response.ok) throw new Error("Não foi possível salvar as configurações do bot.");

  const payload = (await response.json()) as BotResponse;
  if (!payload.bot) throw new Error("O servidor retornou um bot inválido.");

  return payload.bot;
}
