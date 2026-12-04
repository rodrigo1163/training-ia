CREATE TYPE "BillingPlan" AS ENUM ('FREE', 'BASIC', 'STANDARD', 'PREMIUM', 'ENTERPRISE');
CREATE TYPE "BillingInterval" AS ENUM ('MONTH', 'YEAR');
CREATE TYPE "BillingSubscriptionStatus" AS ENUM ('TRIALING', 'ACTIVE', 'PAST_DUE', 'UNPAID', 'INCOMPLETE', 'INCOMPLETE_EXPIRED', 'PAUSED', 'CANCELED');
CREATE TYPE "CheckoutIntentStatus" AS ENUM ('OPEN', 'COMPLETED', 'EXPIRED', 'CANCELED');
CREATE TYPE "SourceReservationStatus" AS ENUM ('RESERVED', 'COMMITTED', 'RELEASED');
CREATE TYPE "BillingWebhookEventStatus" AS ENUM ('RECEIVED', 'PROCESSING', 'PROCESSED', 'FAILED');

CREATE TABLE "organization_billing" (
    "id" TEXT NOT NULL,
    "organizationId" TEXT NOT NULL,
    "stripeCustomerId" TEXT,
    "stripeSubscriptionId" TEXT,
    "contractedPlan" "BillingPlan",
    "billingInterval" "BillingInterval",
    "subscriptionStatus" "BillingSubscriptionStatus",
    "trialUsedAt" TIMESTAMP(3),
    "trialEndsAt" TIMESTAMP(3),
    "currentPeriodStart" TIMESTAMP(3),
    "currentPeriodEnd" TIMESTAMP(3),
    "cancelAtPeriodEnd" BOOLEAN NOT NULL DEFAULT false,
    "pastDueSince" TIMESTAMP(3),
    "gracePeriodEndsAt" TIMESTAMP(3),
    "quotaAnchorAt" TIMESTAMP(3) NOT NULL,
    "quotaAnchorDay" INTEGER NOT NULL,
    "lastStripeEventCreatedAt" TIMESTAMP(3),
    "activeCheckoutIntentId" TEXT,
    "activeCheckoutSessionId" TEXT,
    "activeCheckoutUrl" TEXT,
    "activeCheckoutPlan" "BillingPlan",
    "activeCheckoutInterval" "BillingInterval",
    "activeCheckoutExpiresAt" TIMESTAMP(3),
    "activeCheckoutIncludeTrial" BOOLEAN NOT NULL DEFAULT false,
    "activeCheckoutStatus" "CheckoutIntentStatus",
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "organization_billing_pkey" PRIMARY KEY ("id")
);

CREATE TABLE "organization_quota_period" (
    "id" TEXT NOT NULL,
    "organizationId" TEXT NOT NULL,
    "periodStart" TIMESTAMP(3) NOT NULL,
    "periodEnd" TIMESTAMP(3) NOT NULL,
    "messagesUsed" INTEGER NOT NULL DEFAULT 0,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "organization_quota_period_pkey" PRIMARY KEY ("id")
);

CREATE TABLE "source_quota_reservation" (
    "id" TEXT NOT NULL,
    "organizationId" TEXT NOT NULL,
    "quantity" INTEGER NOT NULL,
    "status" "SourceReservationStatus" NOT NULL DEFAULT 'RESERVED',
    "storageKeys" TEXT[] NOT NULL DEFAULT ARRAY[]::TEXT[],
    "expiresAt" TIMESTAMP(3) NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,
    "committedAt" TIMESTAMP(3),

    CONSTRAINT "source_quota_reservation_pkey" PRIMARY KEY ("id")
);

CREATE TABLE "billing_webhook_event" (
    "id" TEXT NOT NULL,
    "stripeEventId" TEXT NOT NULL,
    "type" TEXT NOT NULL,
    "objectId" TEXT,
    "organizationId" TEXT,
    "status" "BillingWebhookEventStatus" NOT NULL DEFAULT 'RECEIVED',
    "attempts" INTEGER NOT NULL DEFAULT 0,
    "lastError" TEXT,
    "receivedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "processedAt" TIMESTAMP(3),
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "billing_webhook_event_pkey" PRIMARY KEY ("id")
);

CREATE UNIQUE INDEX "organization_billing_organizationId_key" ON "organization_billing"("organizationId");
CREATE UNIQUE INDEX "organization_billing_stripeCustomerId_key" ON "organization_billing"("stripeCustomerId");
CREATE UNIQUE INDEX "organization_billing_stripeSubscriptionId_key" ON "organization_billing"("stripeSubscriptionId");
CREATE UNIQUE INDEX "organization_billing_activeCheckoutIntentId_key" ON "organization_billing"("activeCheckoutIntentId");
CREATE UNIQUE INDEX "organization_billing_activeCheckoutSessionId_key" ON "organization_billing"("activeCheckoutSessionId");
CREATE INDEX "organization_billing_subscriptionStatus_idx" ON "organization_billing"("subscriptionStatus");
CREATE INDEX "organization_billing_stripeCustomerId_idx" ON "organization_billing"("stripeCustomerId");

CREATE UNIQUE INDEX "organization_quota_period_organizationId_periodStart_periodEnd_key"
ON "organization_quota_period"("organizationId", "periodStart", "periodEnd");
CREATE INDEX "organization_quota_period_organizationId_periodEnd_idx"
ON "organization_quota_period"("organizationId", "periodEnd");

CREATE INDEX "source_quota_reservation_organizationId_status_idx"
ON "source_quota_reservation"("organizationId", "status");
CREATE INDEX "source_quota_reservation_expiresAt_status_idx"
ON "source_quota_reservation"("expiresAt", "status");

CREATE UNIQUE INDEX "billing_webhook_event_stripeEventId_key" ON "billing_webhook_event"("stripeEventId");
CREATE INDEX "billing_webhook_event_status_receivedAt_idx" ON "billing_webhook_event"("status", "receivedAt");
CREATE INDEX "billing_webhook_event_organizationId_receivedAt_idx" ON "billing_webhook_event"("organizationId", "receivedAt");

ALTER TABLE "organization_billing"
ADD CONSTRAINT "organization_billing_organizationId_fkey"
FOREIGN KEY ("organizationId") REFERENCES "organization"("id") ON DELETE CASCADE ON UPDATE CASCADE;

ALTER TABLE "organization_quota_period"
ADD CONSTRAINT "organization_quota_period_organizationId_fkey"
FOREIGN KEY ("organizationId") REFERENCES "organization_billing"("organizationId") ON DELETE CASCADE ON UPDATE CASCADE;

ALTER TABLE "source_quota_reservation"
ADD CONSTRAINT "source_quota_reservation_organizationId_fkey"
FOREIGN KEY ("organizationId") REFERENCES "organization_billing"("organizationId") ON DELETE CASCADE ON UPDATE CASCADE;

INSERT INTO "organization_billing" (
  "id",
  "organizationId",
  "quotaAnchorAt",
  "quotaAnchorDay",
  "updatedAt",
  "activeCheckoutIncludeTrial"
)
SELECT
  'organization-billing:' || "id",
  "id",
  CURRENT_TIMESTAMP,
  EXTRACT(DAY FROM CURRENT_TIMESTAMP)::INTEGER,
  CURRENT_TIMESTAMP,
  false
FROM "organization";
