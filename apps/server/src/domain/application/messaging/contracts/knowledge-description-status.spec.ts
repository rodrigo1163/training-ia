import { knowledgeDescriptionStatusEventSchema } from './knowledge-description-status';

describe('Knowledge description status event contract', () => {
  it.each(['IDLE', 'PROCESSING', 'READY', 'FAILED'] as const)(
    'accepts %s status events',
    (status) => {
      expect(
        knowledgeDescriptionStatusEventSchema.safeParse({
          type: 'bot.knowledge-description.status.updated',
          botId: 'bot-1',
          status,
          updatedAt: '2026-12-21T12:00:00.000Z',
        }).success,
      ).toBe(true);
    },
  );

  it('rejects malformed status events', () => {
    expect(
      knowledgeDescriptionStatusEventSchema.safeParse({
        type: 'bot.knowledge-description.status.updated',
        botId: '',
        status: 'PENDING',
        updatedAt: 'not-a-date',
      }).success,
    ).toBe(false);
  });
});
