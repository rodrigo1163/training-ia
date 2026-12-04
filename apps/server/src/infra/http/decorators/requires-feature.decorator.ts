import { SetMetadata } from '@nestjs/common';
import type { BillingFeature } from '@/domain/enterprise/value-objects/billing-plan';

export const REQUIRED_FEATURE_KEY = 'billing:required-feature';

export const RequiresFeature = (feature: BillingFeature) =>
  SetMetadata(REQUIRED_FEATURE_KEY, feature);
