import { useCallback, useEffect, useState } from 'react';
import { CheckCircle2Icon, LoaderCircleIcon } from 'lucide-react';

import { Button } from '@training-ia/ui/components/ui/button';
import type { BillingInterval, BillingPlan } from '@/api/billing/types';

import {
  useBillingPlansQuery,
  useBillingQuery,
  useCreateBillingCheckoutMutation,
  useCreateBillingPortalMutation,
} from '../-hooks/use-billing';
import { useBillingEvents } from '../-hooks/use-billing-events';
import { BillingPageError } from './billing-page-error';
import { BillingPageSkeleton } from './billing-page-skeleton';
import { BillingPlanCard } from './billing-plan-card';

const statusNames: Record<string, string> = {
  active: 'Ativa',
  canceled: 'Cancelada',
  incomplete: 'Incompleta',
  incomplete_expired: 'Expirada',
  past_due: 'Pagamento pendente',
  paused: 'Pausada',
  trialing: 'Em período de teste',
  unpaid: 'Não paga',
};

export function BillingPage({
  orgSlug,
  organizationId,
  checkoutState,
}: {
  orgSlug: string;
  organizationId: string;
  checkoutState?: 'success' | 'cancelled';
}) {
  const billingQuery = useBillingQuery(orgSlug);
  const plansQuery = useBillingPlansQuery();
  const checkoutMutation = useCreateBillingCheckoutMutation(orgSlug);
  const portalMutation = useCreateBillingPortalMutation(orgSlug);
  const [interval, setBillingInterval] = useState<BillingInterval>('month');
  const [isConfirming, setIsConfirming] = useState(checkoutState === 'success');

  const handleBillingUpdated = useCallback(() => {
    setIsConfirming(false);
  }, []);

  useBillingEvents({
    onBillingUpdated: handleBillingUpdated,
    orgSlug,
    organizationId,
  });

  useEffect(() => {
    setIsConfirming(checkoutState === 'success');
  }, [checkoutState]);

  useEffect(() => {
    if (billingQuery.data?.contractedPlan) {
      setIsConfirming(false);
    }
  }, [billingQuery.data?.contractedPlan]);

  if (billingQuery.isPending || plansQuery.isPending) {
    return <BillingPageSkeleton />;
  }

  if (billingQuery.isError || !billingQuery.data) {
    return <BillingPageError onRetry={() => void billingQuery.refetch()} />;
  }

  if (plansQuery.isError) {
    return <BillingPageError onRetry={() => void plansQuery.refetch()} />;
  }

  if (plansQuery.data.length === 0) {
    return <BillingPageError onRetry={() => void plansQuery.refetch()} />;
  }

  const billing = billingQuery.data;
  const plans = plansQuery.data;
  const hasSubscription = billing.contractedPlan !== null;

  const handleCheckout = async (plan: BillingPlan['code']) => {
    try {
      const result = await checkoutMutation.mutateAsync({ interval, plan });
      window.location.assign(result.url);
    } catch {
      // The mutation error is rendered below.
    }
  };

  const handlePortal = async () => {
    try {
      const url = await portalMutation.mutateAsync();
      window.location.assign(url);
    } catch {
      // The mutation error is rendered below.
    }
  };

  return (
    <main className="mx-auto w-full max-w-7xl py-4">
      <header>
        <p className="mb-2 text-xs font-semibold uppercase tracking-wide text-muted-foreground">
          Organização
        </p>
        <h1 className="text-2xl font-semibold tracking-tight">Billing</h1>
        <p className="mt-2 text-sm text-muted-foreground">
          Gerencie seu plano, uso e assinatura.
        </p>
      </header>

      {checkoutState === 'cancelled' && (
        <div className="mt-6 rounded-lg border border-border bg-muted/40 p-4 text-sm">
          O checkout foi cancelado. Nenhuma alteração foi feita na assinatura.
        </div>
      )}
      {isConfirming && (
        <div className="mt-6 flex items-start gap-3 rounded-lg border border-primary/30 bg-primary/5 p-4 text-sm">
          <LoaderCircleIcon className="mt-0.5 size-4 shrink-0 animate-spin text-primary" />
          <div>
            <p className="font-medium">Confirmando assinatura</p>
            <p className="mt-1 text-muted-foreground">
              Estamos aguardando a confirmação do pagamento. Esta tela será atualizada automaticamente.
            </p>
          </div>
        </div>
      )}
      {checkoutMutation.isError && (
        <p className="mt-4 text-sm text-destructive">{checkoutMutation.error.message}</p>
      )}
      {portalMutation.isError && (
        <p className="mt-4 text-sm text-destructive">{portalMutation.error.message}</p>
      )}

      <section className="mt-8 rounded-xl border border-border bg-card p-5 shadow-sm sm:p-6">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
          <div>
            <h2 className="text-lg font-semibold">Sua assinatura</h2>
            <div className="mt-2 flex flex-wrap items-center gap-2 text-sm text-muted-foreground">
              <span className="font-medium text-foreground">
                {billing.effectivePlan}
              </span>
              {billing.status && (
                <span className="rounded-full bg-muted px-2 py-0.5 text-xs">
                  {statusNames[billing.status] ?? billing.status}
                </span>
              )}
              {billing.cancellation.scheduled && (
                <span className="text-destructive">Cancelamento agendado</span>
              )}
            </div>
          </div>
          {billing.canManageBilling && hasSubscription && (
            <Button
              disabled={portalMutation.isPending}
              onClick={() => void handlePortal()}
              type="button"
              variant="outline"
            >
              {portalMutation.isPending && <LoaderCircleIcon className="animate-spin" />}
              Gerenciar assinatura
            </Button>
          )}
        </div>
        <div className="mt-5 grid gap-3 sm:grid-cols-3">
          <UsageItem
            label="Bots"
            used={billing.usage.bots}
            limit={billing.limits.maxBots}
            exceeded={billing.exceeded.bots}
          />
          <UsageItem
            label="Fontes"
            used={billing.usage.sources}
            limit={billing.limits.maxSources}
            exceeded={billing.exceeded.sources}
          />
          <UsageItem
            label="Mensagens"
            used={billing.usage.messages}
            limit={billing.limits.monthlyMessages}
            exceeded={billing.exceeded.messages}
          />
        </div>
      </section>

      <section className="mt-8">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h2 className="text-lg font-semibold">Planos</h2>
            <p className="mt-1 text-sm text-muted-foreground">
              Escolha o plano que melhor atende sua organização.
            </p>
          </div>
          <div className="inline-flex w-fit rounded-lg border border-border p-1">
            {(['month', 'year'] as const).map((value) => (
              <Button
                className="h-8 px-3"
                key={value}
                onClick={() => setBillingInterval(value)}
                type="button"
                variant={interval === value ? 'default' : 'ghost'}
              >
                {value === 'month' ? 'Mensal' : 'Anual'}
              </Button>
            ))}
          </div>
        </div>
        <div className="mt-5 grid gap-4 md:grid-cols-2 xl:grid-cols-5">
          {plans.map((plan) => (
            <BillingPlanCard
              canManageBilling={billing.canManageBilling}
              currentPlan={billing.effectivePlan}
              hasSubscription={hasSubscription}
              interval={interval}
              isPending={checkoutMutation.isPending}
              key={plan.code}
              onCheckout={(selectedPlan) => void handleCheckout(selectedPlan)}
              plan={plan}
            />
          ))}
        </div>
      </section>

      {billing.trial.endsAt && (
        <p className="mt-6 flex items-center gap-2 text-sm text-muted-foreground">
          <CheckCircle2Icon className="size-4 text-primary" />
          Seu período de teste termina em {formatDate(billing.trial.endsAt)}.
        </p>
      )}
    </main>
  );
}

function UsageItem({
  label,
  used,
  limit,
  exceeded,
}: {
  label: string;
  used: number;
  limit: number;
  exceeded: boolean;
}) {
  const percentage = limit === 0 ? 100 : Math.min((used / limit) * 100, 100);

  return (
    <div className="rounded-lg border border-border p-4">
      <div className="flex items-center justify-between gap-3 text-sm">
        <span className="text-muted-foreground">{label}</span>
        <span className={exceeded ? 'font-medium text-destructive' : 'font-medium'}>
          {used} / {limit}
        </span>
      </div>
      <div className="mt-3 h-2 overflow-hidden rounded-full bg-muted">
        <div
          className={`h-full rounded-full ${exceeded ? 'bg-destructive' : 'bg-primary'}`}
          style={{ width: `${percentage}%` }}
        />
      </div>
    </div>
  );
}

function formatDate(value: string) {
  return new Intl.DateTimeFormat('pt-BR', { dateStyle: 'medium' }).format(
    new Date(value),
  );
}
