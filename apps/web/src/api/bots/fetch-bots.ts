import { env } from "@/env";

import type { Bot, BotsResponse } from "./types";

export async function fetchBots(orgSlug: string): Promise<Bot[]> {
  const response = await fetch(
    `${env.VITE_API_URL}/organization/${encodeURIComponent(orgSlug)}/bots`,
    { credentials: "include" },
  );

  if (!response.ok) throw new Error("Não foi possível carregar os bots.");

  const payload = (await response.json()) as BotsResponse;
  if (!Array.isArray(payload.bots)) {
    throw new Error("O servidor retornou uma lista de bots inválida.");
  }

  return payload.bots;
}
