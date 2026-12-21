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

  set personality(personality: BotPersonality) {
    this.props.personality = personality;
  }

  get language() {
    return this.props.language;
  }

  set language(language: string) {
    this.props.language = language;
  }

  get systemMessage() {
    return this.props.systemMessage;
  }

  set systemMessage(systemMessage: string | null) {
    this.props.systemMessage = systemMessage;
  }

  get generateStarterQuestionsAfterResponse() {
    return this.props.generateStarterQuestionsAfterResponse;
  }

  set generateStarterQuestionsAfterResponse(
    generateStarterQuestionsAfterResponse: boolean,
  ) {
    this.props.generateStarterQuestionsAfterResponse =
      generateStarterQuestionsAfterResponse;
  }

  get model() {
    return this.props.model;
  }

  set model(model: string | null) {
    this.props.model = model;
  }

  get temperature() {
    return this.props.temperature;
  }

  set temperature(temperature: number | null) {
    this.props.temperature = temperature;
  }

  get maxTokens() {
    return this.props.maxTokens;
  }

  set maxTokens(maxTokens: number | null) {
    this.props.maxTokens = maxTokens;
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
