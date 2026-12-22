import { env } from "@/env";

export async function editKnowledgeDescriptionSetting(
  orgSlug: string,
  botSlug: string,
  autoUpdateKnowledgeDescription: boolean,
): Promise<void> {
  const response = await fetch(
    `${env.VITE_API_URL}/organization/${encodeURIComponent(orgSlug)}/bots/${encodeURIComponent(botSlug)}/settings/knowledge-description`,
    {
      body: JSON.stringify({ autoUpdateKnowledgeDescription }),
      credentials: "include",
      headers: { "Content-Type": "application/json" },
      method: "PATCH",
    },
  );
  if (!response.ok)
    throw new Error("Não foi possível salvar a configuração da descrição.");
}
