import {
  createDefaultChatConfig,
  InvalidChatConfigError,
  MAX_CHAT_MESSAGE_LIMIT,
  validateChatConfig,
  ChatConfig,
  type ChatConfigProps,
} from './chat-config';

function makeChatConfig(
  override: Partial<ChatConfigProps> = {},
): ChatConfigProps {
  return {
    ...createDefaultChatConfig().toObject(),
    ...override,
  };
}

describe('ChatConfig', () => {
  it('accepts a valid configuration', () => {
    expect(
      validateChatConfig(
        makeChatConfig({
          starterQuestions: ['How does it work?', 'What can you do?'],
          chatBackgroundColor: '#ffffff',
          temperature: 0.7,
          maxTokens: 1000,
          maxMessagesPerDay: 100,
          maxUserMessagesPerConversation: 20,
        }),
      ),
    ).toBeNull();
  });

  it('keeps style fields nullable by default', () => {
    expect(createDefaultChatConfig().toObject()).toMatchObject({
      chatWidth: null,
      chatHeight: null,
      chatRadius: null,
      messageRadius: null,
      chatShadow: null,
      floatingPosition: null,
      footerBackgroundColor: null,
      inputBackgroundColor: null,
      inputTextColor: null,
      starterQuestionsTextColor: null,
    });
  });

  it('accepts null as unlimited for both message limits', () => {
    expect(
      validateChatConfig(
        makeChatConfig({
          maxMessagesPerDay: null,
          maxUserMessagesPerConversation: null,
        }),
      ),
    ).toBeNull();
  });

  it('rejects more than three starter questions', () => {
    expect(
      validateChatConfig(
        makeChatConfig({
          starterQuestions: ['One', 'Two', 'Three', 'Four'],
        }),
      ),
    ).toBeInstanceOf(InvalidChatConfigError);
  });

  it('rejects duplicate starter questions after normalization', () => {
    expect(
      validateChatConfig(
        makeChatConfig({
          starterQuestions: ['How does it work?', '  how   does it work?  '],
        }),
      ),
    ).toMatchObject({ message: 'As perguntas iniciais devem ser únicas.' });
  });

  it('rejects invalid colors and numeric ranges', () => {
    expect(
      validateChatConfig(
        makeChatConfig({
          chatBackgroundColor: 'not-a-color',
        }),
      ),
    ).toMatchObject({
      message: 'chatBackgroundColor deve ser uma cor CSS válida.',
    });

    expect(
      validateChatConfig(
        makeChatConfig({
          temperature: 3,
        }),
      ),
    ).toMatchObject({ message: 'temperature deve ser entre 0 e 2.' });
  });

  it.each([
    'footerBackgroundColor',
    'inputBackgroundColor',
    'inputTextColor',
    'starterQuestionsTextColor',
  ] as const)('accepts a valid %s color', (field) => {
    expect(
      validateChatConfig(makeChatConfig({ [field]: 'rgba(17, 24, 39, 0.8)' })),
    ).toBeNull();
  });

  it.each([0, -1, 1.5, MAX_CHAT_MESSAGE_LIMIT + 1])(
    'rejects an invalid daily message limit: %s',
    (limit) => {
      expect(
        validateChatConfig(makeChatConfig({ maxMessagesPerDay: limit })),
      ).toMatchObject({
        message: `maxMessagesPerDay deve ser um número inteiro entre 1 e ${MAX_CHAT_MESSAGE_LIMIT}.`,
      });
    },
  );

  it.each([0, -1, 1.5, MAX_CHAT_MESSAGE_LIMIT + 1])(
    'rejects an invalid conversation message limit: %s',
    (limit) => {
      expect(
        validateChatConfig(
          makeChatConfig({ maxUserMessagesPerConversation: limit }),
        ),
      ).toMatchObject({
        message: `maxUserMessagesPerConversation deve ser um número inteiro entre 1 e ${MAX_CHAT_MESSAGE_LIMIT}.`,
      });
    },
  );

  it.each([
    ['chatWidth', 319],
    ['chatWidth', 601],
    ['chatHeight', 479],
    ['chatHeight', 801],
    ['chatRadius', -1],
    ['chatRadius', 33],
    ['messageRadius', -1],
    ['messageRadius', 25],
  ])('rejects an invalid style value: %s=%s', (field, value) => {
    expect(
      validateChatConfig(makeChatConfig({ [field]: value })),
    ).toBeInstanceOf(InvalidChatConfigError);
  });

  it('rejects unknown shadow and floating position values', () => {
    expect(
      validateChatConfig(makeChatConfig({ chatShadow: 'huge' as never })),
    ).toMatchObject({ message: 'chatShadow deve ser uma sombra válida.' });
    expect(
      validateChatConfig(makeChatConfig({ floatingPosition: 'top' as never })),
    ).toMatchObject({
      message: 'floatingPosition deve ser uma posição válida.',
    });
  });

  it('keeps its state independent from input and output objects', () => {
    const input = makeChatConfig({ starterQuestions: ['One'] });
    const config = ChatConfig.create(input);

    input.starterQuestions.push('Two');
    const output = config.toObject();
    output.starterQuestions.push('Three');

    expect(config.starterQuestions).toEqual(['One']);
    expect(config.equals(ChatConfig.create(config.toObject()))).toBe(true);
  });
});
