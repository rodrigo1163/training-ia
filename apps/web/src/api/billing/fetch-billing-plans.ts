import { env } from '@/env';

import {
  billingPlansResponseSchema,
  type BillingPlan,
} from './types';

export async function fetchBillingPlans(): Promise<BillingPlan[]> {
  const response = await fetch(`${env.VITE_API_URL}/billing/plans`, {
    credentials: 'include',
  });

  if (!response.ok) {
    throw new Error('Não foi possível carregar os planos.');
  }

  const parsed = billingPlansResponseSchema.safeParse(await response.json());
  if (!parsed.success) {
    throw new Error('O servidor retornou um catálogo de planos inválido.');
  }

  return parsed.data.plans;
}
