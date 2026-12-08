import { env } from "@/env";

export async function publishDeployment(
  orgSlug: string,
  botSlug: string,
  allowedOrigins?: string[],
): Promise<void> {
  const response = await fetch(
    `${env.VITE_API_URL}/organization/${encodeURIComponent(orgSlug)}/bots/${encodeURIComponent(botSlug)}/deployment`,
    {
      body: JSON.stringify({ allowedOrigins }),
      credentials: "include",
      headers: { "Content-Type": "application/json" },
      method: "POST",
    },
  );

  if (!response.ok) throw new Error("Não foi possível salvar a publicação do bot.");
}
