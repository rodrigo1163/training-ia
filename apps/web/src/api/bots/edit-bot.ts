import { env } from "@/env";

import type { EditBotInput } from "./types";

export async function editBot(
  orgSlug: string,
  botSlug: string,
  input: EditBotInput,
): Promise<void> {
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
}
