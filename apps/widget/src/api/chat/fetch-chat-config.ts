import type { ChatConfig } from "../../types/chat";

export async function fetchChatConfig(
  apiUrl: string,
  deploymentKey: string,
  conversationId?: string,
): Promise<ChatConfig> {
  const query = conversationId
    ? `?conversationId=${encodeURIComponent(conversationId)}`
    : "";
  const response = await fetch(
    `${apiUrl.replace(/\/$/, "")}/public/chat/${encodeURIComponent(deploymentKey)}/config${query}`,
    { cache: "no-store" },
  );

  if (!response.ok) throw new Error("Não foi possível carregar a configuração do chat.");

  const payload = (await response.json()) as { config?: ChatConfig };
  if (!payload.config) {
    throw new Error("O backend retornou uma configuração de chat inválida.");
  }

  return payload.config;
}
