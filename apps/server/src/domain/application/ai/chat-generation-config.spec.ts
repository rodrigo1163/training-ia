import {
  CHAT_MODEL_CATALOG,
  DEFAULT_CHAT_MODEL_ID,
  STARTER_QUESTIONS_MODEL_ID,
} from '@training-ia/contracts';
import { validateChatGenerationConfig } from './chat-generation-config';

describe('chat model catalog', () => {
  it('defines the primary and suggestions models', () => {
    expect(DEFAULT_CHAT_MODEL_ID).toBe('anthropic/claude-sonnet-4.6');
    expect(STARTER_QUESTIONS_MODEL_ID).toBe('anthropic/claude-haiku-5.5');
    expect(CHAT_MODEL_CATALOG).toHaveLength(2);
  });

  it('validates a model configuration against the catalog', () => {
    expect(
      validateChatGenerationConfig({
        model: 'anthropic/claude-sonnet-4.6',
        temperature: 0.7,
        maxTokens: 1_000,
      }),
    ).toBeNull();
  });

  it('accepts null model as the catalog default', () => {
    expect(
      validateChatGenerationConfig({ model: null, temperature: null, maxTokens: null }),
    ).toBeNull();
  });

  it('rejects models outside the catalog', () => {
    expect(
      validateChatGenerationConfig({
        model: 'provider/unknown-model',
        temperature: null,
        maxTokens: null,
      }),
    ).toMatchObject({
      message: 'model deve ser um dos modelos de chat permitidos.',
    });
  });

  it('rejects the suggestions model as a primary chat model', () => {
    expect(
      validateChatGenerationConfig({
        model: STARTER_QUESTIONS_MODEL_ID,
        temperature: null,
        maxTokens: null,
      }),
    ).toMatchObject({
      message: 'model deve ser um dos modelos de chat permitidos.',
    });
  });
});
