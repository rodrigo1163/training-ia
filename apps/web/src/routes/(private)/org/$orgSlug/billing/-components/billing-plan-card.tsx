import { CheckIcon, CrownIcon } from 'lucide-react';

import { Button } from '@training-ia/ui/components/ui/button';

import type {
  BillingInterval,
  BillingPlan,
  BillingPlanCode,
} from '@/api/billing/types';

const planNames: Record<BillingPlanCode, string> = {
  free: 'Free',
  basic: 'Basic',
  standard: 'Standard',
  premium: 'Premium',
  enterprise: 'Enterprise',
};

const featureNames: Record<string, string> = {
  ai_model: 'Modelos de IA',
  remove_branding: 'Remove a marca Training IA',
  priority_support: 'Suporte prioritário',
};

export function BillingPlanCard({
  plan,
  interval,
  currentPlan,
  hasSubscription,
  canManageBilling,
  isPending,
  onCheckout,
}: {
  plan: BillingPlan;
  interval: BillingInterval;
  currentPlan: BillingPlanCode;
  hasSubscription: boolean;
  canManageBilling: boolean;
  isPending: boolean;
  onCheckout: (plan: BillingPlanCode) => void;
}) {
  const isFeatured = plan.code === 'standard';
  const isCurrent = hasSubscription && plan.code === currentPlan;
  const price = plan.prices[interval];
  const formattedPrice = new Intl.NumberFormat('pt-BR', {
    currency: price.currency,
    minimumFractionDigits: 0,
    style: 'currency',
  }).format(price.amount / 100);

  return (
    <article
      className={`relative flex flex-col rounded-xl border bg-card p-5 shadow-sm ${
        isFeatured
          ? 'border-primary ring-2 ring-primary/20'
          : 'border-border'
      }`}
    >
      {isFeatured && (
        <span className="absolute -top-3 left-4 inline-flex items-center gap-1 rounded-full bg-primary px-3 py-1 text-xs font-semibold text-primary-foreground">
          <CrownIcon className="size-3" /> Recomendado
        </span>
      )}
      <div>
        <h3 className="text-lg font-semibold">{planNames[plan.code]}</h3>
        <p className="mt-1 text-sm text-muted-foreground">
          {plan.code === 'free'
            ? 'Para começar'
            : 'Mais recursos para sua organização'}
        </p>
      </div>
      <div className="mt-5 min-h-16">
        <p className="text-3xl font-semibold tracking-tight">
          {plan.code === 'free' ? 'Grátis' : formattedPrice}
        </p>
        {plan.code !== 'free' && (
          <p className="mt-1 text-xs text-muted-foreground">
            por {interval === 'month' ? 'mês' : 'ano'}
            {interval === 'year' && plan.annualDiscountPercent > 0
              ? ` · ${plan.annualDiscountPercent}% de desconto`
              : null}
          </p>
        )}
      </div>
      <ul className="mt-5 flex-1 space-y-3 border-t border-border pt-5 text-sm">
        <li className="flex gap-2">
          <CheckIcon className="mt-0.5 size-4 shrink-0 text-primary" />
          {plan.limits.maxBots} {plan.limits.maxBots === 1 ? 'bot' : 'bots'}
        </li>
        <li className="flex gap-2">
          <CheckIcon className="mt-0.5 size-4 shrink-0 text-primary" />
          {plan.limits.maxSources} fontes
        </li>
        <li className="flex gap-2">
          <CheckIcon className="mt-0.5 size-4 shrink-0 text-primary" />
          {plan.limits.monthlyMessages} mensagens/mês
        </li>
        {plan.features.map((feature) => (
          <li className="flex gap-2" key={feature}>
            <CheckIcon className="mt-0.5 size-4 shrink-0 text-primary" />
            {featureNames[feature] ?? feature}
          </li>
        ))}
      </ul>
      {plan.code === 'free' ? (
        <Button className="mt-6" disabled type="button" variant="outline">
          {currentPlan === 'free' ? 'Plano atual' : 'Incluído'}
        </Button>
      ) : (
        <Button
          className="mt-6"
          disabled={!canManageBilling || hasSubscription || isPending}
          onClick={() => onCheckout(plan.code)}
          type="button"
          variant={isCurrent ? 'outline' : 'default'}
        >
          {isCurrent
            ? 'Plano atual'
            : hasSubscription
              ? 'Gerencie sua assinatura'
              : 'Escolher plano'}
        </Button>
      )}
    </article>
  );
}
