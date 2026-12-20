import { env } from '@/env';
import type { BotSettingsUpdate } from './types';

export async function editBotSettings(orgSlug: string, botSlug: string, patch: BotSettingsUpdate): Promise<void> {
  const response = await fetch(`${env.VITE_API_URL}/organization/${encodeURIComponent(orgSlug)}/bots/${encodeURIComponent(botSlug)}/settings`, {
    body: JSON.stringify(patch), credentials: 'include', headers: { 'Content-Type': 'application/json' }, method: 'PATCH',
  });
  if (!response.ok) throw new Error('Não foi possível salvar os limites do bot.');
}
