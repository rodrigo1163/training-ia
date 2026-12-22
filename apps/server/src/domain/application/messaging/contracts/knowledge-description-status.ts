import { z } from 'zod';
import { knowledgeDescriptionStatuses } from '@/domain/enterprise/entities/knowledge-description-status';

export const KNOWLEDGE_DESCRIPTION_STATUS_CHANNEL =
  'bot.knowledge-description.status.updated';

export const knowledgeDescriptionStatusEventSchema = z
  .object({
    type: z.literal('bot.knowledge-description.status.updated'),
    botId: z.string().min(1),
    status: z.enum(knowledgeDescriptionStatuses),
    updatedAt: z.string().datetime(),
  })
  .strict();

export type KnowledgeDescriptionStatusEvent = z.infer<
  typeof knowledgeDescriptionStatusEventSchema
>;
export type { KnowledgeDescriptionStatus } from '@/domain/enterprise/entities/knowledge-description-status';
