import { env } from "@/env";

export async function deleteBot(
  orgSlug: string,
  botSlug: string,
): Promise<void> {
  const response = await fetch(
    `${env.VITE_API_URL}/organization/${encodeURIComponent(orgSlug)}/bots/${encodeURIComponent(botSlug)}`,
    { credentials: "include", method: "DELETE" },
  );

  if (!response.ok) {
    throw new Error(
      response.status === 409
        ? "Remova os PDFs antes de excluir este bot."
        : "Não foi possível excluir o bot.",
    );
  }
}
