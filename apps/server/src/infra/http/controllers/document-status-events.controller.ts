import {
  BadRequestException,
  Controller,
  MessageEvent,
  NotFoundException,
  Param,
  Sse,
  UseGuards,
} from '@nestjs/common'
import { Observable } from 'rxjs'

import { GetBotUseCase } from '@/domain/application/use-cases/get-bot'
import { ResourceNotFoundError } from '@/core/errors/errors/resource-not-found-error'
import type { OrganizationMember } from '@/domain/enterprise/entities/organization-member'
import { OrganizationMemberContext } from '@/infra/http/decorators/organization-member.decorator'
import { OrganizationGuard } from '@/infra/http/guards/organization.guard'
import { DocumentStatusEventHub } from '@/domain/application/messaging/document-status-events'

@Controller('organization/:orgSlug/bots/:botSlug/fetch-data')
@UseGuards(OrganizationGuard)
export class DocumentStatusEventsController {
  constructor(
    private readonly getBot: GetBotUseCase,
    private readonly statusEvents: DocumentStatusEventHub,
  ) {}

  @Sse('events')
  async handle(
    @Param('botSlug') botSlug: string,
    @OrganizationMemberContext() organizationMember: OrganizationMember,
  ): Promise<Observable<MessageEvent>> {
    const { orgId } = organizationMember

    const result = await this.getBot.execute({
      botSlug,
      orgId,
    })

    if (result.isLeft()) {
      const error = result.value

      switch (error.constructor) {
        case ResourceNotFoundError:
          throw new NotFoundException(error.message)
        default:
          throw new BadRequestException(error.message)
      }
    }

    const botId = result.value.bot.id.toString()

    return new Observable<MessageEvent>((subscriber) => {
      const unsubscribe = this.statusEvents.subscribe(botId, (event) => {
        subscriber.next({
          type: event.type,
          data: event,
        })
      })

      subscriber.next({
        type: 'connected',
        data: { botId },
      })

      const heartbeat = setInterval(() => {
        subscriber.next({
          type: 'heartbeat',
          data: {},
        })
      }, 25_000)

      return () => {
        clearInterval(heartbeat)
        unsubscribe()
      }
    })
  }
}
