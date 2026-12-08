import { env } from "@/env";

export async function createBot(orgSlug: string, name: string): Promise<void> {
  const response = await fetch(
    `${env.VITE_API_URL}/organization/${encodeURIComponent(orgSlug)}/bots`,
    {
      body: JSON.stringify({ name }),
      credentials: "include",
      headers: { "Content-Type": "application/json" },
      method: "POST",
    },
  );

  if (!response.ok) {
    throw new Error(
      response.status === 409
        ? "Já existe um bot com este nome."
        : "Não foi possível criar o bot.",
    );
  }
}
