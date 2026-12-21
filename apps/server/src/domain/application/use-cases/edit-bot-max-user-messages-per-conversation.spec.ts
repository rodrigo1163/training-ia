import { UniqueEntityId } from '@/core/entities/unique-entity-id';
import { makeBot } from '../../../../test/factories/make-bot';
import { InMemoryBotRepository } from '../../../../test/repositories/in-memory-bot-repository';
import { EditBotMaxUserMessagesPerConversationUseCase } from './edit-bot-max-user-messages-per-conversation';

it('updates the bot conversation message limit without changing the daily limit', async () => {
  const bots = new InMemoryBotRepository();
  const bot = makeBot({
    orgId: new UniqueEntityId('org-1'),
    maxMessagesPerDay: 100,
    maxUserMessagesPerConversation: 10,
  });
  bots.items.push(bot);

  const result = await new EditBotMaxUserMessagesPerConversationUseCase(
    bots,
  ).execute({
    botSlug: bot.slug.value,
    orgId: new UniqueEntityId('org-1'),
    value: 20,
  });

  expect(result.isRight()).toBe(true);
  expect(bots.items[0]?.maxMessagesPerDay).toBe(100);
  expect(bots.items[0]?.maxUserMessagesPerConversation).toBe(20);
});

it('clears the bot conversation message limit', async () => {
  const bots = new InMemoryBotRepository();
  const bot = makeBot({
    orgId: new UniqueEntityId('org-1'),
    maxUserMessagesPerConversation: 10,
  });
  bots.items.push(bot);

  const result = await new EditBotMaxUserMessagesPerConversationUseCase(
    bots,
  ).execute({
    botSlug: bot.slug.value,
    orgId: new UniqueEntityId('org-1'),
    value: null,
  });

  expect(result.isRight()).toBe(true);
  expect(bots.items[0]?.maxUserMessagesPerConversation).toBeNull();
});

it('returns not found when the bot does not belong to the organization', async () => {
  const bots = new InMemoryBotRepository();
  const bot = makeBot({ orgId: new UniqueEntityId('org-1') });
  bots.items.push(bot);

  const result = await new EditBotMaxUserMessagesPerConversationUseCase(
    bots,
  ).execute({
    botSlug: bot.slug.value,
    orgId: new UniqueEntityId('org-2'),
    value: 20,
  });

  expect(result.isLeft()).toBe(true);
});

it('persists the value when called outside the HTTP controller', async () => {
  const bots = new InMemoryBotRepository();
  const bot = makeBot({ orgId: new UniqueEntityId('org-1') });
  bots.items.push(bot);

  const result = await new EditBotMaxUserMessagesPerConversationUseCase(
    bots,
  ).execute({
    botSlug: bot.slug.value,
    orgId: new UniqueEntityId('org-1'),
    value: 0,
  });

  expect(result.isRight()).toBe(true);
  expect(bots.items[0]?.maxUserMessagesPerConversation).toBe(0);
});
