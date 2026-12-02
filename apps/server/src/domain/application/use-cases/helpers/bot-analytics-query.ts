import { InvalidBotAnalyticsQueryError } from '../errors/invalid-bot-analytics-query-error';
import type { OrganizationMember } from '../../../enterprise/entities/organization-member';

export interface BotAnalyticsRequest {
  organizationMember: OrganizationMember;
  botSlug: string;
  from: string;
  to: string;
  timezone: string;
}

export function validateBotAnalyticsQuery(input: {
  from: string;
  to: string;
  timezone: string;
}) {
  const from = parseDateOnly(input.from);
  const to = parseDateOnly(input.to);

  if (!from || !to || from.getTime() > to.getTime()) {
    return new InvalidBotAnalyticsQueryError(
      'The start date must be before or equal to the end date.',
    );
  }

  if (!isValidTimeZone(input.timezone)) {
    return new InvalidBotAnalyticsQueryError(
      'The provided timezone is invalid.',
    );
  }

  return null;
}

function parseDateOnly(value: string): Date | null {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return null;

  const [year, month, day] = value.split('-').map(Number);
  const date = new Date(Date.UTC(year, month - 1, day));

  if (
    date.getUTCFullYear() !== year ||
    date.getUTCMonth() !== month - 1 ||
    date.getUTCDate() !== day
  ) {
    return null;
  }

  return date;
}

function isValidTimeZone(timezone: string) {
  try {
    new Intl.DateTimeFormat('en-US', { timeZone: timezone }).format();
    return true;
  } catch {
    return false;
  }
}
