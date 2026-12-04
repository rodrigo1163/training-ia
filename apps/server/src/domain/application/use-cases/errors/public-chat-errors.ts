import type { UseCaseError } from '@/core/errors/use-case-error';
import { CHAT_LIMIT_ERROR_CODES, type ChatLimitErrorCode } from '@training-ia/contracts';

export class PublicChatNotFoundError extends Error implements UseCaseError {
  constructor() { super('Publicação do chat ou conversa não encontrada.'); }
}

export class OriginNotAllowedError extends Error implements UseCaseError {
  constructor() { super('Esta origem não tem permissão para usar o chatbot.'); }
}

export class InvalidStarterQuestionError extends Error implements UseCaseError {
  constructor() { super('A solicitação de pergunta inicial é inválida.'); }
}

export class DuplicateChatMessageError extends Error implements UseCaseError {
  constructor() { super('Esta mensagem do cliente já foi enviada.'); }
}

export class ConversationBusyError extends Error implements UseCaseError {
  constructor() { super('A conversa já possui uma resposta em andamento.'); }
}

export class ChatLimitReachedError extends Error implements UseCaseError {
  constructor(
    readonly code: ChatLimitErrorCode,
    message: string,
  ) {
    super(message);
  }
}

export class ChatDailyMessageLimitReachedError extends ChatLimitReachedError {
  constructor() {
    super(
      CHAT_LIMIT_ERROR_CODES.daily,
      'Este bot atingiu o limite diário de mensagens. Tente novamente amanhã.',
    );
  }
}

export class ChatConversationMessageLimitReachedError extends ChatLimitReachedError {
  constructor() {
    super(
      CHAT_LIMIT_ERROR_CODES.conversation,
      'Esta conversa atingiu o limite de mensagens. Inicie uma nova conversa para continuar.',
    );
  }
}

export class ChatMonthlyMessageLimitReachedError extends Error {
  constructor() {
    super('A organização atingiu a quota mensal de mensagens do plano atual.');
    this.name = 'ChatMonthlyMessageLimitReachedError';
  }
}
