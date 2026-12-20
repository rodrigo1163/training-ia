import { env } from '@/env';
import type { BotStyleUpdate } from './types';

export async function editBotStyle(orgSlug: string, botSlug: string, patch: BotStyleUpdate): Promise<void> {
  const response = await fetch(`${env.VITE_API_URL}/organization/${encodeURIComponent(orgSlug)}/bots/${encodeURIComponent(botSlug)}/style`, {
    body: JSON.stringify(patch), credentials: 'include', headers: { 'Content-Type': 'application/json' }, method: 'PATCH',
  });
  if (!response.ok) throw new Error('Não foi possível salvar o estilo do bot.');
}
