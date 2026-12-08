import {
  Controller,
  MessageEvent,
  Param,
  Sse,
  UseGuards,
} from '@nestjs/common';
import { Observable } from 'rxjs';

import { BillingEventHub } from '@/domain/application/messaging/billing-events';
import type { OrganizationMember } from '@/domain/enterprise/entities/organization-member';

import { OrganizationMemberContext } from '../decorators/organization-member.decorator';
import { OrganizationGuard } from '../guards/organization.guard';

@Controller('organization/:orgSlug/billing')
@UseGuards(OrganizationGuard)
export class BillingEventsController {
  constructor(private readonly billingEvents: BillingEventHub) { }

  @Sse('events')
  handle(
    @Param('orgSlug') _orgSlug: string,
    @OrganizationMemberContext() organizationMember: OrganizationMember,
  ): Observable<MessageEvent> {
    const organizationId = organizationMember.orgId.toString();

    return new Observable<MessageEvent>((subscriber) => {
      const unsubscribe = this.billingEvents.subscribe(
        organizationId,
        (event) => {
          subscriber.next({
            type: event.type,
            data: event,
          });
        },
      );

      subscriber.next({
        type: 'connected',
        data: { organizationId },
      });

      const heartbeat = setInterval(() => {
        subscriber.next({
          type: 'heartbeat',
          data: {},
        });
      }, 25_000);

      return () => {
        clearInterval(heartbeat);
        unsubscribe();
      };
    });
  }
}
