export interface ChatConfig {
  avatarUrl: string | null;
  avatarStorageKey: string | null;
  inputPlaceholder: string | null;
  submitButtonText: string | null;
  showMessageTimestamps: boolean;
  starterQuestions: string[];
  generateStarterQuestionsAfterResponse: boolean;
  initialMessage: string | null;
  headerStatusText: string | null;
  chatBackgroundColor: string | null;
  headerFooterBackgroundColor: string | null;
  footerBackgroundColor: string | null;
  inputBackgroundColor: string | null;
  inputTextColor: string | null;
  starterQuestionsTextColor: string | null;
  assistantMessageBackgroundColor: string | null;
  userMessageBackgroundColor: string | null;
  chatWidth: number | null;
  chatHeight: number | null;
  chatRadius: number | null;
  messageRadius: number | null;
  chatShadow: ChatShadow | null;
  floatingPosition: FloatingPosition | null;
  model: string | null;
  temperature: number | null;
  maxTokens: number | null;
  maxMessagesPerDay: number | null;
  maxUserMessagesPerConversation: number | null;
}

export const chatShadows = ['none', 'sm', 'md', 'lg', '2xl'] as const;
export type ChatShadow = (typeof chatShadows)[number];

export const floatingPositions = ['bottom-right', 'bottom-left'] as const;
export type FloatingPosition = (typeof floatingPositions)[number];

export const CHAT_STYLE_LIMITS = {
  chatWidth: { min: 320, max: 600 },
  chatHeight: { min: 480, max: 800 },
  chatRadius: { min: 0, max: 32 },
  messageRadius: { min: 0, max: 24 },
} as const;

export type ChatConfigPatch = Partial<ChatConfig>;

export const MAX_CHAT_MESSAGE_LIMIT = 1_000_000;

const nullableTextMaxLengths = {
  inputPlaceholder: 120,
  submitButtonText: 40,
  initialMessage: 2000,
  headerStatusText: 120,
  model: 200,
} as const;

const colorFields = [
  'chatBackgroundColor',
  'headerFooterBackgroundColor',
  'footerBackgroundColor',
  'inputBackgroundColor',
  'inputTextColor',
  'starterQuestionsTextColor',
  'assistantMessageBackgroundColor',
  'userMessageBackgroundColor',
] as const;

const colorPattern =
  /^(?:#[\da-f]{3,4}|#[\da-f]{6}(?:[\da-f]{2})?|rgba?\(\s*(?:\d{1,3}%?)\s*,\s*(?:\d{1,3}%?)\s*,\s*(?:\d{1,3}%?)(?:\s*,\s*(?:\d*\.\d+|\d+(?:\.\d+)?%?))?\s*\)|hsla?\(\s*-?\d+(?:\.\d+)?\s*,\s*\d+(?:\.\d+)?%\s*,\s*\d+(?:\.\d+)?%(?:\s*,\s*(?:\d*\.\d+|\d+(?:\.\d+)?%?))?\s*\))$/i;

export function isAvatarStorageKey(value: string): boolean {
  return /^chat-avatars\/[A-Za-z0-9_-]+\/[A-Za-z0-9_-]+\.(?:png|jpe?g|webp)$/.test(
    value,
  );
}

export class InvalidChatConfigError extends Error {
  constructor(message: string) {
    super(message);
  }
}

function validateNullableText(
  field: string,
  value: unknown,
  maxLength: number,
): InvalidChatConfigError | null {
  if (value !== null && typeof value !== 'string') {
    return new InvalidChatConfigError(`${field} deve ser uma string ou nulo.`);
  }

  if (typeof value === 'string' && value.length > maxLength) {
    return new InvalidChatConfigError(
      `${field} deve ter no máximo ${maxLength} caracteres.`,
    );
  }

  return null;
}

function validateNullableNumber(
  field: string,
  value: unknown,
  options: { integer?: boolean; min: number; max: number },
): InvalidChatConfigError | null {
  if (value === null) return null;

  if (
    typeof value !== 'number' ||
    !Number.isFinite(value) ||
    (options.integer && !Number.isInteger(value)) ||
    value < options.min ||
    value > options.max
  ) {
    const integerMessage = options.integer ? ' um número inteiro' : '';
    return new InvalidChatConfigError(
      `${field} deve ser${integerMessage} entre ${options.min} e ${options.max}.`,
    );
  }

  return null;
}

export function validateChatConfig(
  config: ChatConfig,
): InvalidChatConfigError | null {
  if (
    config.avatarStorageKey !== null &&
    !isAvatarStorageKey(config.avatarStorageKey)
  ) {
    return new InvalidChatConfigError('avatarStorageKey é inválido.');
  }

  if (config.avatarUrl !== null) {
    const error = validateNullableText('avatarUrl', config.avatarUrl, 2000);
    if (error) return error;

    try {
      new URL(config.avatarUrl);
    } catch {
      return new InvalidChatConfigError('avatarUrl deve ser uma URL válida.');
    }
  }

  for (const [field, maxLength] of Object.entries(nullableTextMaxLengths)) {
    const error = validateNullableText(
      field,
      config[field as keyof typeof nullableTextMaxLengths],
      maxLength,
    );
    if (error) return error;
  }

  for (const field of colorFields) {
    const value = config[field];

    if (
      value !== null &&
      (typeof value !== 'string' || !colorPattern.test(value))
    ) {
      return new InvalidChatConfigError(`${field} deve ser uma cor CSS válida.`);
    }
  }

  for (const [field, limits] of Object.entries(CHAT_STYLE_LIMITS)) {
    const error = validateNullableNumber(
      field,
      config[field as keyof typeof CHAT_STYLE_LIMITS],
      { integer: true, min: limits.min, max: limits.max },
    );
    if (error) return error;
  }

  if (config.chatShadow !== null && !chatShadows.includes(config.chatShadow)) {
    return new InvalidChatConfigError('chatShadow deve ser uma sombra válida.');
  }

  if (
    config.floatingPosition !== null &&
    !floatingPositions.includes(config.floatingPosition)
  ) {
    return new InvalidChatConfigError(
      'floatingPosition deve ser uma posição válida.',
    );
  }

  if (typeof config.showMessageTimestamps !== 'boolean') {
    return new InvalidChatConfigError(
      'showMessageTimestamps deve ser um booleano.',
    );
  }

  if (typeof config.generateStarterQuestionsAfterResponse !== 'boolean') {
    return new InvalidChatConfigError(
      'generateStarterQuestionsAfterResponse deve ser um booleano.',
    );
  }

  if (
    !Array.isArray(config.starterQuestions) ||
    config.starterQuestions.length > 3
  ) {
    return new InvalidChatConfigError(
      'As perguntas iniciais devem conter no máximo três itens.',
    );
  }

  const normalizedQuestions: string[] = [];
  for (const question of config.starterQuestions) {
    if (typeof question !== 'string' || question.trim().length === 0) {
      return new InvalidChatConfigError('As perguntas iniciais não podem estar vazias.');
    }

    if (question.trim().length > 120) {
      return new InvalidChatConfigError(
        'As perguntas iniciais devem ter no máximo 120 caracteres.',
      );
    }

    normalizedQuestions.push(
      question.toLocaleLowerCase().replace(/\s+/g, ' ').trim(),
    );
  }

  if (new Set(normalizedQuestions).size !== normalizedQuestions.length) {
    return new InvalidChatConfigError('As perguntas iniciais devem ser únicas.');
  }

  const temperatureError = validateNullableNumber(
    'temperature',
    config.temperature,
    {
      min: 0,
      max: 2,
    },
  );
  if (temperatureError) return temperatureError;

  const maxTokensError = validateNullableNumber('maxTokens', config.maxTokens, {
    integer: true,
    min: 1,
    max: 200_000,
  });
  if (maxTokensError) return maxTokensError;

  const maxMessagesPerDayError = validateNullableNumber(
    'maxMessagesPerDay',
    config.maxMessagesPerDay,
    {
      integer: true,
      min: 1,
      max: MAX_CHAT_MESSAGE_LIMIT,
    },
  );
  if (maxMessagesPerDayError) return maxMessagesPerDayError;

  return validateNullableNumber(
    'maxUserMessagesPerConversation',
    config.maxUserMessagesPerConversation,
    {
      integer: true,
      min: 1,
      max: MAX_CHAT_MESSAGE_LIMIT,
    },
  );
}

export function createDefaultChatConfig(): ChatConfig {
  return {
    avatarUrl: null,
    avatarStorageKey: null,
    inputPlaceholder: null,
    submitButtonText: null,
    showMessageTimestamps: false,
    starterQuestions: [],
    generateStarterQuestionsAfterResponse: false,
    initialMessage: null,
    headerStatusText: null,
    chatBackgroundColor: null,
    headerFooterBackgroundColor: null,
    footerBackgroundColor: null,
    inputBackgroundColor: null,
    inputTextColor: null,
    starterQuestionsTextColor: null,
    assistantMessageBackgroundColor: null,
    userMessageBackgroundColor: null,
    chatWidth: null,
    chatHeight: null,
    chatRadius: null,
    messageRadius: null,
    chatShadow: null,
    floatingPosition: null,
    model: null,
    temperature: null,
    maxTokens: null,
    maxMessagesPerDay: null,
    maxUserMessagesPerConversation: null,
  };
}

const nullableTextFields = [
  'avatarUrl',
  'inputPlaceholder',
  'submitButtonText',
  'initialMessage',
  'headerStatusText',
  'chatBackgroundColor',
  'headerFooterBackgroundColor',
  'footerBackgroundColor',
  'inputBackgroundColor',
  'inputTextColor',
  'starterQuestionsTextColor',
  'assistantMessageBackgroundColor',
  'userMessageBackgroundColor',
  'model',
] as const;

export function normalizeChatConfigPatch(
  patch: ChatConfigPatch,
): ChatConfigPatch {
  const normalized = Object.fromEntries(
    Object.entries(patch).filter(([, value]) => value !== undefined),
  ) as ChatConfigPatch;

  for (const field of nullableTextFields) {
    const value = normalized[field];

    if (typeof value === 'string') {
      normalized[field] = value.trim() === '' ? null : value.trim();
    }
  }

  if (normalized.starterQuestions) {
    normalized.starterQuestions = normalized.starterQuestions.map((question) =>
      question.trim(),
    );
  }

  return normalized;
}
