import { UniqueEntityId } from '@/core/entities/unique-entity-id';
import { Bot } from './bot';

it('creates a bot with only its own aggregate state', () => {
  const bot = Bot.create({
    orgId: new UniqueEntityId('org-1'),
    name: 'Support bot',
  });

  expect(bot.name).toBe('Support bot');
  expect(bot.description).toBeNull();
  expect(bot.avatarUrl).toBeNull();
  expect(bot.maxMessagesPerDay).toBeNull();
  expect(bot.maxUserMessagesPerConversation).toBeNull();
  expect(bot.slug.value).toBe('support-bot');
  expect('style' in bot).toBe(false);
  expect('behavior' in bot).toBe(false);
});

it('updates avatar and message limits on the bot aggregate', () => {
  const bot = Bot.create({
    orgId: new UniqueEntityId('org-1'),
    name: 'Support bot',
  });

  bot.updateAvatar(
    'https://cdn.example.com/avatar.png',
    'chat-avatars/bot/avatar.png',
  );
  expect(bot.avatarUrl).toBe('https://cdn.example.com/avatar.png');
  expect(bot.avatarStorageKey).toBe('chat-avatars/bot/avatar.png');

  expect(
    bot.updateLimits({
      maxMessagesPerDay: 100,
      maxUserMessagesPerConversation: 20,
    }),
  ).toBeNull();
  expect(bot.maxMessagesPerDay?.value).toBe(100);
  expect(bot.maxUserMessagesPerConversation?.value).toBe(20);
});

it('rejects invalid message limits without changing the bot', () => {
  const bot = Bot.create({
    orgId: new UniqueEntityId('org-1'),
    name: 'Support bot',
  });

  expect(bot.updateLimits({ maxMessagesPerDay: 0 })).not.toBeNull();
  expect(bot.maxMessagesPerDay).toBeNull();
});
