import { env } from '@/env';
import type { BotBehaviorUpdate } from './types';

export async function editBotBehavior(orgSlug: string, botSlug: string, patch: BotBehaviorUpdate): Promise<void> {
  const response = await fetch(`${env.VITE_API_URL}/organization/${encodeURIComponent(orgSlug)}/bots/${encodeURIComponent(botSlug)}/behavior`, {
    body: JSON.stringify(patch), credentials: 'include', headers: { 'Content-Type': 'application/json' }, method: 'PATCH',
  });
  if (!response.ok) {
    const payload = (await response.json().catch(() => null)) as { message?: string } | null;
    throw new Error(payload?.message ?? 'Não foi possível salvar o comportamento do bot.');
  }
}
