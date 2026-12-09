import { BotStyle, InvalidBotStyleError } from './bot-style';

describe('BotStyle', () => {
  it('keeps validated colors independent from input and serialized copies', () => {
    const input = BotStyle.createDefault().toContract();
    input.colors.light.chatBackgroundColor = '#123456';

    const style = BotStyle.create(input);
    expect(style.isValid()).toBe(true);
    input.colors.light.chatBackgroundColor = 'invalid';

    const output = style.toContract();
    output.colors.light.chatBackgroundColor = 'invalid';

    expect(style.toContract().colors.light.chatBackgroundColor).toBe('#123456');
    const sameStyle = BotStyle.create(style.toContract());
    expect(sameStyle.isValid()).toBe(true);
    expect(style.equals(sameStyle)).toBe(true);
  });

  it('rejects invalid values when creating the value object', () => {
    const input = BotStyle.createDefault().toContract();
    input.launcherSize = 49;

    const style = BotStyle.create(input);
    expect(style).toBeInstanceOf(BotStyle);
    expect(style.isValid()).toBe(false);
    expect(style.error).toBeInstanceOf(InvalidBotStyleError);
  });

  it('exposes fields through getters without exposing mutable colors', () => {
    const style = BotStyle.createDefault();
    const colors = style.colors;
    colors.light.chatBackgroundColor = '#123456';

    expect(style.colors.light.chatBackgroundColor).toBeNull();
    expect(style.launcherSize).toBeNull();
  });
});
