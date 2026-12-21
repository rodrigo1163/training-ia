import { env } from "@/env";

export async function editBotMaxMessagesPerDay(
  orgSlug: string,
  botSlug: string,
  value: number | null,
): Promise<void> {
  const response = await fetch(
    `${env.VITE_API_URL}/organization/${encodeURIComponent(orgSlug)}/bots/${encodeURIComponent(botSlug)}/settings/max-messages-per-day`,
    {
      body: JSON.stringify({ value }),
      credentials: "include",
      headers: { "Content-Type": "application/json" },
      method: "PATCH",
    },
  );

  if (!response.ok) {
    throw new Error("Não foi possível salvar o limite diário do bot.");
  }
}
