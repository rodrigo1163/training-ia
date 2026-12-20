import { ValueObject } from '@/core/entities/value-object';

export const botPersonalities = [
  'NEUTRAL',
  'PROFESSIONAL',
  'FRIENDLY',
  'CONCISE',
  'DETAILED',
  'EMPATHETIC',
  'PLAYFUL',
  'TECHNICAL',
  'EDUCATIONAL',
] as const;

export type BotPersonality = (typeof botPersonalities)[number];

export interface BotBehaviorProps {
  personality: BotPersonality;
  language: string;
  systemMessage: string | null;
  generateStarterQuestionsAfterResponse: boolean;
  model: string | null;
  temperature: number | null;
  maxTokens: number | null;
}

export class BotBehavior extends ValueObject<BotBehaviorProps> {
  get personality() {
    return this.props.personality;
  }

  get language() {
    return this.props.language;
  }

  get systemMessage() {
    return this.props.systemMessage;
  }

  get generateStarterQuestionsAfterResponse() {
    return this.props.generateStarterQuestionsAfterResponse;
  }

  get model() {
    return this.props.model;
  }

  get temperature() {
    return this.props.temperature;
  }

  get maxTokens() {
    return this.props.maxTokens;
  }

  static create(props: BotBehaviorProps) {
    return new BotBehavior(props);
  }

  static createDefault() {
    return BotBehavior.create({
      personality: 'NEUTRAL',
      language: 'pt-BR',
      systemMessage: null,
      generateStarterQuestionsAfterResponse: false,
      model: null,
      temperature: null,
      maxTokens: null,
    });
  }
}
