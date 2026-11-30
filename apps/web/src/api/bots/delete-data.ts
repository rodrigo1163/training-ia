import { env } from "@/env";

export async function deleteData(
  orgSlug: string,
  botSlug: string,
  documentId: string,
): Promise<void> {
  const response = await fetch(
    `${env.VITE_API_URL}/organization/${encodeURIComponent(orgSlug)}/bots/${encodeURIComponent(botSlug)}/fetch-data/${encodeURIComponent(documentId)}`,
    { credentials: "include", method: "DELETE" },
  );

  if (!response.ok) throw new Error("Não foi possível excluir o documento.");
}
