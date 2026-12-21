import { Injectable } from '@nestjs/common';
import { Either, left, right } from '@/core/either';
import { BotRepository } from '../repositories/bot-repository';
import { BotDeploymentRepository } from '../repositories/bot-deployment-repository';
import { PublicChatNotFoundError } from './errors/public-chat-errors';
import type { BotDetails } from '../../enterprise/entities/value-objects/bot-details';
import { ChatRepository } from '../repositories/chat-repository';
import { GeneratedStarterQuestionRepository } from '../repositories/generated-starter-question-repository';
import { selectStarterQuestions } from './select-starter-questions';

type GetPublicChatConfigUseCaseResponse = Either<
  PublicChatNotFoundError,
  { bot: BotDetails; starterQuestions: string[] }
>;

@Injectable()
export class GetPublicChatConfigUseCase {
  constructor(
    private readonly deployments: BotDeploymentRepository,
    private readonly bots: BotRepository,
    private readonly chats: ChatRepository,
    private readonly generatedQuestions: GeneratedStarterQuestionRepository,
  ) {}

  async execute({
    deploymentKey,
    conversationId,
  }: {
    deploymentKey: string;
    conversationId?: string;
  }): Promise<GetPublicChatConfigUseCaseResponse> {
    const deployment = await this.deployments.findByPublicKey(deploymentKey);

    if (!deployment || deployment.status !== 'ACTIVE') {
      return left(new PublicChatNotFoundError());
    }

    const bot = await this.bots.findDetailsById(deployment.botId.toString());

    if (!bot) {
      return left(new PublicChatNotFoundError());
    }

    if (conversationId !== undefined) {
      const conversation = await this.chats.findConversationByIdAndDeploymentId(
        conversationId,
        deployment.id.toString(),
      );

      if (!conversation) {
        return left(new PublicChatNotFoundError());
      }
    }

    const generatedQuestions =
      await this.generatedQuestions.findByBotIdForConversation(
        bot.id.toString(),
        conversationId,
      );

    return right({
      bot,
      starterQuestions: selectStarterQuestions({
        configuredQuestions: bot.style.starterQuestions,
        generatedQuestions,
      }),
    });
  }
}
