export interface QuotaPeriod {
  id: string;
  orgId: string;
  periodStart: Date;
  periodEnd: Date;
  messagesUsed: number;
}

export abstract class QuotaRepository {
  abstract getCurrentMessagePeriod(
    orgId: string,
    now: Date,
  ): Promise<QuotaPeriod>;

  abstract reserveMessage(
    orgId: string,
    now: Date,
    limit: number,
    clientMessageId: string,
  ): Promise<QuotaPeriod>;

  abstract countBots(orgId: string): Promise<number>;

  abstract countSources(orgId: string): Promise<number>;

  abstract countReservedSources(orgId: string): Promise<number>;

  abstract reserveSources(input: {
    orgId: string;
    quantity: number;
    limit: number;
    storageKeys: string[];
    expiresAt: Date;
  }): Promise<string>;

  abstract commitSourceReservation(
    reservationId: string,
    orgId: string,
  ): Promise<void>;

  abstract releaseSourceReservation(
    reservationId: string,
    orgId: string,
  ): Promise<void>;

  abstract releaseExpiredSourceReservations(now: Date): Promise<void>;
}
