import { MaxMessagesPerDay } from './max-messages-per-day';

describe('MaxMessagesPerDay', () => {
  it('creates a valid daily message limit', () => {
    const limit = MaxMessagesPerDay.create(100);

    expect(limit.value).toBe(100);
    expect(limit.isValid()).toBe(true);
    expect(limit.error).toBeNull();
  });

  it('rejects values outside the allowed range', () => {
    const limit = MaxMessagesPerDay.create(0);

    expect(limit.isValid()).toBe(false);
    expect(limit.error).not.toBeNull();
  });
});
