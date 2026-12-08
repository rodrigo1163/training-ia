import { env } from "@/env";

export async function removeAvatar(
  orgSlug: string,
  botSlug: string,
): Promise<void> {
  const response = await fetch(
    `${env.VITE_API_URL}/organization/${encodeURIComponent(orgSlug)}/bots/${encodeURIComponent(botSlug)}/avatar`,
    { credentials: "include", method: "DELETE" },
  );

  if (!response.ok) {
    const payload = (await response.json().catch(() => null)) as {
      message?: string;
    } | null;
    throw new Error(payload?.message ?? "Não foi possível remover o avatar.");
  }
}
