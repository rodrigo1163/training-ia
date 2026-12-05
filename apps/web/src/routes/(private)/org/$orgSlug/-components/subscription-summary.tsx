import type { BillingPlanCode } from "@/api/billing/types";

import { useBillingQuery } from "../-hooks/use-organization-billing";
import { SubscriptionSummaryError } from "./subscription-summary-error";
import { SubscriptionSummarySkeleton } from "./subscription-summary-skeleton";

const planNames: Record<BillingPlanCode, string> = {
  free: "Plano gratuito",
  basic: "Plano básico",
  standard: "Plano padrão",
  premium: "Plano premium",
  enterprise: "Plano empresarial",
};

export function SubscriptionSummary({ orgSlug }: { orgSlug: string }) {
  const billingQuery = useBillingQuery(orgSlug);

  if (billingQuery.isPending) {
    return <SubscriptionSummarySkeleton />;
  }

  if (billingQuery.isError || !billingQuery.data) {
    return (
      <SubscriptionSummaryError onRetry={() => void billingQuery.refetch()} />
    );
  }

  const billing = billingQuery.data;

  return (
    <section
      aria-label="Resumo da assinatura"
      className="rounded-xl border border-sidebar-border bg-background p-4"
    >
      <p className="text-sm font-semibold">
        {planNames[billing.effectivePlan]}
      </p>
      <div className="mt-3 space-y-3">
        <UsageBar
          label="respostas"
          limit={billing.limits.monthlyMessages}
          used={billing.usage.messages}
        />
        <UsageBar
          label="bot"
          limit={billing.limits.maxBots}
          used={billing.usage.bots}
        />
        <UsageBar
          label="fontes"
          limit={billing.limits.maxSources}
          used={billing.usage.sources}
        />
      </div>
    </section>
  );
}

function UsageBar({
  label,
  limit,
  used,
}: {
  label: string;
  limit: number;
  used: number;
}) {
  const percentage = limit === 0 ? 100 : Math.min((used / limit) * 100, 100);
  const valueLabel = `${used}/${limit} ${label}`;

  return (
    <div>
      <div className="text-xs text-foreground">{valueLabel}</div>
      <div
        aria-label={valueLabel}
        aria-valuemax={limit}
        aria-valuemin={0}
        aria-valuenow={used}
        className="mt-1.5 h-2 overflow-hidden rounded-full bg-muted"
        role="progressbar"
      >
        <div
          className="h-full rounded-full bg-primary"
          style={{ width: `${percentage}%` }}
        />
      </div>
    </div>
  );
}
