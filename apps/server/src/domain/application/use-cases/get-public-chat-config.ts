import { Injectable } from '@nestjs/common';
import { Either, left, right } from '@/core/either';
import { BotRepository } from '../repositories/bot-repository';
import { BotDeploymentRepository } from '../repositories/bot-deployment-repository';
import { PublicChatNotFoundError } from './errors/public-chat-errors';
import type { Bot } from '../../enterprise/entities/bot';
import { ChatRepository } from '../repositories/chat-repository';
import { GeneratedStarterQuestionRepository } from '../repositories/generated-starter-question-repository';
import { selectStarterQuestions } from './select-starter-questions';
import { EffectivePlanService } from '../billing/effective-plan-service';

type GetPublicChatConfigUseCaseResponse = Either<
  PublicChatNotFoundError,
  { bot: Bot; starterQuestions: string[] }
>;

@Injectable()
export class GetPublicChatConfigUseCase {
  constructor(
    private readonly deployments: BotDeploymentRepository,
    private readonly bots: BotRepository,
    private readonly chats: ChatRepository,
    private readonly generatedQuestions: GeneratedStarterQuestionRepository,
    private readonly effectivePlans?: EffectivePlanService,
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

    const bot = await this.bots.findById(deployment.botId.toString());

    if (!bot) return left(new PublicChatNotFoundError());

    if (this.effectivePlans) {
      const plan = await this.effectivePlans.resolve(bot.orgId.toString());
      const eligibleBots = (
        await this.bots.findManyByOrgId(bot.orgId.toString())
      )
        .sort(
          (leftBot, rightBot) =>
            leftBot.createdAt.getTime() - rightBot.createdAt.getTime(),
        )
        .slice(0, plan.limits.maxBots);
      if (!eligibleBots.some((eligibleBot) => eligibleBot.id.equals(bot.id))) {
        return left(new PublicChatNotFoundError());
      }
    }

    if (conversationId !== undefined) {
      const conversation = await this.chats.findConversationByIdAndDeploymentId(
        conversationId,
        deployment.id.toString(),
      );

      if (!conversation) return left(new PublicChatNotFoundError());
    }

    const generatedQuestions =
      await this.generatedQuestions.findByBotIdForConversation(
        bot.id.toString(),
        conversationId,
      );

    return right({
      bot,
      starterQuestions: selectStarterQuestions({
        configuredQuestions: bot.chatConfig.starterQuestions,
        generatedQuestions,
      }),
    });
  }
}
