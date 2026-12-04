import { describe, expect, it, vi } from 'vitest';

import { UniqueEntityId } from '@/core/entities/unique-entity-id';
import { OrganizationMember } from '@/domain/enterprise/entities/organization-member';

import { BillingEventsController } from './billing-events.controller';

describe('BillingEventsController', () => {
  it('emits connected, forwards billing updates and cleans up the subscription', () => {
    let listener: ((event: never) => void) | undefined;
    const unsubscribe = vi.fn();
    const hub = {
      subscribe: vi.fn((_organizationId: string, callback: (event: never) => void) => {
        listener = callback;
        return unsubscribe;
      }),
    };
    const controller = new BillingEventsController(hub as never);
    const received: unknown[] = [];
    const subscription = controller
      .handle(
        'acme',
        OrganizationMember.create({
          orgId: new UniqueEntityId('org-1'),
          userId: new UniqueEntityId('user-1'),
          role: 'owner',
        }),
      )
      .subscribe((event) => received.push(event));

    expect(hub.subscribe).toHaveBeenCalledWith('org-1', expect.any(Function));
    expect(received[0]).toEqual({
      type: 'connected',
      data: { organizationId: 'org-1' },
    });

    const event = { type: 'billing.updated', data: { organizationId: 'org-1' } };
    listener?.(event as never);
    expect(received[1]).toEqual({
      type: 'billing.updated',
      data: event,
    });

    subscription.unsubscribe();
    expect(unsubscribe).toHaveBeenCalledOnce();
  });
});
