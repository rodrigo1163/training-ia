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

  bot.avatarUrl = 'https://cdn.example.com/avatar.png';
  bot.avatarStorageKey = 'chat-avatars/bot/avatar.png';
  expect(bot.avatarUrl).toBe('https://cdn.example.com/avatar.png');
  expect(bot.avatarStorageKey).toBe('chat-avatars/bot/avatar.png');

  bot.maxMessagesPerDay = 100;
  bot.maxUserMessagesPerConversation = 20;
  expect(bot.maxMessagesPerDay).toBe(100);
  expect(bot.maxUserMessagesPerConversation).toBe(20);
});

it('clears message limits through their setters', () => {
  const bot = Bot.create({
    orgId: new UniqueEntityId('org-1'),
    name: 'Support bot',
  });

  bot.maxMessagesPerDay = 100;
  bot.maxUserMessagesPerConversation = 20;
  bot.maxMessagesPerDay = null;
  bot.maxUserMessagesPerConversation = null;

  expect(bot.maxMessagesPerDay).toBeNull();
  expect(bot.maxUserMessagesPerConversation).toBeNull();
});
