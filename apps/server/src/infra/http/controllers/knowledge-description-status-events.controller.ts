import {
  BadRequestException,
  Controller,
  MessageEvent,
  NotFoundException,
  Param,
  Sse,
  UseGuards,
} from '@nestjs/common';
import { Observable } from 'rxjs';
import { GetBotUseCase } from '@/domain/application/use-cases/get-bot';
import { ResourceNotFoundError } from '@/core/errors/errors/resource-not-found-error';
import type { OrganizationMember } from '@/domain/enterprise/entities/organization-member';
import { KnowledgeDescriptionStatusEventHub } from '@/domain/application/messaging/knowledge-description-status-events';
import { OrganizationMemberContext } from '@/infra/http/decorators/organization-member.decorator';
import { OrganizationGuard } from '@/infra/http/guards/organization.guard';

@Controller('organization/:orgSlug/bots/:botSlug/knowledge-description')
@UseGuards(OrganizationGuard)
export class KnowledgeDescriptionStatusEventsController {
  constructor(
    private readonly getBot: GetBotUseCase,
    private readonly statusEvents: KnowledgeDescriptionStatusEventHub,
  ) {}

  @Sse('events')
  async handle(
    @Param('botSlug') botSlug: string,
    @OrganizationMemberContext() organizationMember: OrganizationMember,
  ): Promise<Observable<MessageEvent>> {
    const lookup = await this.getBot.execute({
      botSlug,
      orgId: organizationMember.orgId,
    });
    if (lookup.isLeft()) {
      const error = lookup.value;
      switch (error.constructor) {
        case ResourceNotFoundError:
          throw new NotFoundException(error.message);
        default:
          throw new BadRequestException(error.message);
      }
    }
    const botId = lookup.value.bot.id.toString();

    return new Observable<MessageEvent>((subscriber) => {
      let unsubscribe = () => {};
      let closed = false;

      void (async () => {
        unsubscribe = this.statusEvents.subscribe(botId, (event) => {
          subscriber.next({ type: event.type, data: event });
        });

        const current = await this.getBot.execute({
          botSlug,
          orgId: organizationMember.orgId,
        });
        if (closed) return;
        if (current.isLeft()) return;
        subscriber.next({
          type: 'connected',
          data: {
            botId,
            status: current.value.bot.knowledgeDescriptionStatus,
            updatedAt:
              current.value.bot.knowledgeDescriptionStatusUpdatedAt.toISOString(),
          },
        });
      })();

      const heartbeat = setInterval(() => {
        subscriber.next({ type: 'heartbeat', data: {} });
      }, 25_000);

      return () => {
        closed = true;
        clearInterval(heartbeat);
        unsubscribe();
      };
    });
  }
}
