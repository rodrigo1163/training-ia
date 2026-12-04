import { Injectable } from '@nestjs/common';
import { EffectivePlanService } from './effective-plan-service';
import { QuotaRepository } from './quota-repository';

export class BillingQuotaExceededError extends Error {
  constructor(
    public readonly resource: 'bots' | 'sources' | 'messages',
    public readonly limit: number,
    public readonly used: number,
  ) {
    super(`A cota de ${resource} foi atingida.`);
    this.name = 'BillingQuotaExceededError';
  }
}

export class SourceReservationCommitError extends Error {
  constructor(cause: unknown) {
    super('Os documentos foram salvos, mas a reserva de fontes não foi confirmada.', { cause });
    this.name = 'SourceReservationCommitError';
  }
}

@Injectable()
export class QuotaService {
  constructor(
    private readonly quotas: QuotaRepository,
    private readonly effectivePlans: EffectivePlanService,
  ) {}

  async assertCanCreateBot(organizationId: string) {
    const plan = await this.effectivePlans.resolve(organizationId);
    const used = await this.quotas.countBots(organizationId);

    if (used >= plan.limits.maxBots) {
      throw new BillingQuotaExceededError('bots', plan.limits.maxBots, used);
    }

    return plan;
  }

  async reserveSources(input: {
    organizationId: string;
    quantity: number;
    storageKeys: string[];
    expiresAt: Date;
  }) {
    const plan = await this.effectivePlans.resolve(input.organizationId);
    return this.quotas.reserveSources({
      ...input,
      limit: plan.limits.maxSources,
    });
  }

  async withSourceReservation<T>(input: {
    organizationId: string;
    storageKeys: string[];
    operation: () => Promise<T>;
  }): Promise<T> {
    const reservationId = await this.reserveSources({
      organizationId: input.organizationId,
      quantity: input.storageKeys.length,
      storageKeys: input.storageKeys,
      expiresAt: new Date(Date.now() + 30 * 60 * 1000),
    });

    try {
      const result = await input.operation();
      try {
        await this.quotas.commitSourceReservation(reservationId, input.organizationId);
      } catch (error) {
        throw new SourceReservationCommitError(error);
      }
      return result;
    } catch (error) {
      if (!(error instanceof SourceReservationCommitError)) {
        await this.quotas.releaseSourceReservation(reservationId, input.organizationId);
      }
      throw error;
    }
  }

  async reserveMessage(input: {
    organizationId: string;
    clientMessageId: string;
    now?: Date;
  }) {
    const now = input.now ?? new Date();
    const plan = await this.effectivePlans.resolve(input.organizationId, now);
    return this.quotas.reserveMessage(
      input.organizationId,
      now,
      plan.limits.monthlyMessages,
      input.clientMessageId,
    );
  }

  async getUsage(organizationId: string, now = new Date()) {
    const plan = await this.effectivePlans.resolve(organizationId, now);
    const period = await this.quotas.getCurrentMessagePeriod(
      organizationId,
      now,
    );
    const [bots, sources] = await Promise.all([
      this.quotas.countBots(organizationId),
      this.quotas.countSources(organizationId),
    ]);

    return {
      plan,
      period,
      usage: {
        bots,
        sources,
        messages: period.messagesUsed,
      },
      available: {
        bots: Math.max(plan.limits.maxBots - bots, 0),
        sources: Math.max(plan.limits.maxSources - sources, 0),
        messages: Math.max(plan.limits.monthlyMessages - period.messagesUsed, 0),
      },
      exceeded: {
        bots: bots > plan.limits.maxBots,
        sources: sources > plan.limits.maxSources,
        messages: period.messagesUsed >= plan.limits.monthlyMessages,
      },
    };
  }
}
