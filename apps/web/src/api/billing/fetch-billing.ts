import { env } from '@/env';

import { billingResponseSchema, type Billing } from './types';

export async function fetchBilling(orgSlug: string): Promise<Billing> {
  const response = await fetch(
    `${env.VITE_API_URL}/organization/${encodeURIComponent(orgSlug)}/billing`,
    { credentials: 'include' },
  );

  if (!response.ok) {
    throw new Error('Não foi possível carregar o billing.');
  }

  const parsed = billingResponseSchema.safeParse(await response.json());
  if (!parsed.success) {
    throw new Error('O servidor retornou um billing inválido.');
  }

  return parsed.data.billing;
}
