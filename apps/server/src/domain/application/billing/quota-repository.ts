export interface QuotaPeriod {
  id: string;
  organizationId: string;
  periodStart: Date;
  periodEnd: Date;
  messagesUsed: number;
}

export abstract class QuotaRepository {
  abstract getCurrentMessagePeriod(
    organizationId: string,
    now: Date,
  ): Promise<QuotaPeriod>;

  abstract reserveMessage(
    organizationId: string,
    now: Date,
    limit: number,
    clientMessageId: string,
  ): Promise<QuotaPeriod>;

  abstract countBots(organizationId: string): Promise<number>;

  abstract countSources(organizationId: string): Promise<number>;

  abstract countReservedSources(organizationId: string): Promise<number>;

  abstract reserveSources(input: {
    organizationId: string;
    quantity: number;
    limit: number;
    storageKeys: string[];
    expiresAt: Date;
  }): Promise<string>;

  abstract commitSourceReservation(
    reservationId: string,
    organizationId: string,
  ): Promise<void>;

  abstract releaseSourceReservation(
    reservationId: string,
    organizationId: string,
  ): Promise<void>;

  abstract releaseExpiredSourceReservations(now: Date): Promise<void>;
}
