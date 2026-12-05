import { env } from '@/env';

import type { BillingInterval, BillingPlanCode } from './types';

const paidPlanCodes: readonly BillingPlanCode[] = [
  'basic',
  'standard',
  'premium',
  'enterprise',
];

export interface CreateBillingCheckoutResponse {
  url: string;
  reused: boolean;
}

export async function createBillingCheckout(
  orgSlug: string,
  plan: BillingPlanCode,
  interval: BillingInterval,
): Promise<CreateBillingCheckoutResponse> {
  if (!paidPlanCodes.includes(plan)) {
    throw new Error('Selecione um plano pago para iniciar o checkout.');
  }

  const response = await fetch(
    `${env.VITE_API_URL}/organization/${encodeURIComponent(orgSlug)}/billing/checkout`,
    {
      body: JSON.stringify({ plan, interval }),
      credentials: 'include',
      headers: { 'Content-Type': 'application/json' },
      method: 'POST',
    },
  );

  if (!response.ok) {
    const payload = (await response.json().catch(() => null)) as
      | { message?: string | string[] }
      | null;
    const message = Array.isArray(payload?.message)
      ? payload.message.join(' ')
      : payload?.message;
    throw new Error(message ?? 'Não foi possível iniciar o checkout.');
  }

  const payload = (await response.json()) as {
    checkout?: Partial<CreateBillingCheckoutResponse>;
  };
  const checkout = payload.checkout;
  if (
    typeof checkout?.url !== 'string' ||
    typeof checkout.reused !== 'boolean'
  ) {
    throw new Error('O servidor retornou um checkout inválido.');
  }

  return checkout as CreateBillingCheckoutResponse;
}
