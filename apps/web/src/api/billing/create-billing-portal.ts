import { env } from '@/env';

export async function createBillingPortal(orgSlug: string): Promise<string> {
  const response = await fetch(
    `${env.VITE_API_URL}/organization/${encodeURIComponent(orgSlug)}/billing/portal`,
    { credentials: 'include', method: 'POST' },
  );

  if (!response.ok) {
    const payload = (await response.json().catch(() => null)) as
      | { message?: string | string[] }
      | null;
    const message = Array.isArray(payload?.message)
      ? payload.message.join(' ')
      : payload?.message;
    throw new Error(message ?? 'Não foi possível abrir o Customer Portal.');
  }

  const payload = (await response.json()) as {
    portal?: { url?: unknown };
  };
  if (typeof payload.portal?.url !== 'string') {
    throw new Error('O servidor retornou um portal inválido.');
  }

  return payload.portal.url;
}
