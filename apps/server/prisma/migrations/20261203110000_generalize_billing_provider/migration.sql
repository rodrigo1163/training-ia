CREATE TYPE "PaymentProviderType" AS ENUM ('STRIPE', 'MERCADO_PAGO', 'ASAAS');

ALTER TABLE "organization_billing"
  RENAME COLUMN "stripeCustomerId" TO "externalCustomerId";
ALTER TABLE "organization_billing"
  RENAME COLUMN "stripeSubscriptionId" TO "externalSubscriptionId";
ALTER TABLE "organization_billing"
  RENAME COLUMN "lastStripeEventCreatedAt" TO "lastProviderEventCreatedAt";
ALTER TABLE "organization_billing"
  RENAME COLUMN "activeCheckoutSessionId" TO "activeCheckoutExternalId";

ALTER TABLE "organization_billing"
  ADD COLUMN "provider" "PaymentProviderType",
  ADD COLUMN "activeCheckoutProvider" "PaymentProviderType";

UPDATE "organization_billing"
SET "provider" = 'STRIPE'
WHERE "externalCustomerId" IS NOT NULL OR "externalSubscriptionId" IS NOT NULL;

UPDATE "organization_billing"
SET "activeCheckoutProvider" = 'STRIPE'
WHERE "activeCheckoutIntentId" IS NOT NULL;

DROP INDEX "organization_billing_stripeCustomerId_key";
DROP INDEX "organization_billing_stripeSubscriptionId_key";
DROP INDEX "organization_billing_stripeCustomerId_idx";
DROP INDEX "organization_billing_activeCheckoutSessionId_key";

CREATE UNIQUE INDEX "organization_billing_provider_externalCustomerId_key"
  ON "organization_billing"("provider", "externalCustomerId");
CREATE UNIQUE INDEX "organization_billing_provider_externalSubscriptionId_key"
  ON "organization_billing"("provider", "externalSubscriptionId");
CREATE INDEX "organization_billing_provider_externalCustomerId_idx"
  ON "organization_billing"("provider", "externalCustomerId");
CREATE UNIQUE INDEX "organization_billing_activeCheckoutExternalId_key"
  ON "organization_billing"("activeCheckoutExternalId");

ALTER TABLE "billing_webhook_event"
  RENAME COLUMN "stripeEventId" TO "externalEventId";
ALTER TABLE "billing_webhook_event"
  ADD COLUMN "provider" "PaymentProviderType" NOT NULL DEFAULT 'STRIPE';
ALTER TABLE "billing_webhook_event"
  ALTER COLUMN "provider" DROP DEFAULT;

DROP INDEX "billing_webhook_event_stripeEventId_key";
CREATE UNIQUE INDEX "billing_webhook_event_provider_externalEventId_key"
  ON "billing_webhook_event"("provider", "externalEventId");
