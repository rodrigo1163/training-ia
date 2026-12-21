import { MaxUserMessagesPerConversation } from './max-user-messages-per-conversation';

describe('MaxUserMessagesPerConversation', () => {
  it('creates a valid conversation message limit', () => {
    const limit = MaxUserMessagesPerConversation.create(20);

    expect(limit.value).toBe(20);
    expect(limit.isValid()).toBe(true);
    expect(limit.error).toBeNull();
  });

  it('rejects values outside the allowed range', () => {
    const limit = MaxUserMessagesPerConversation.create(1_000_001);

    expect(limit.isValid()).toBe(false);
    expect(limit.error).not.toBeNull();
  });
});
