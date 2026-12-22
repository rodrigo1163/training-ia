import { z } from 'zod';

export const KNOWLEDGE_DESCRIPTION_QUEUE = 'bot.knowledge-description';
export const knowledgeDescriptionMessageSchema = z
  .object({
    botId: z.string().min(1),
  })
  .strict();
export type KnowledgeDescriptionMessage = z.infer<
  typeof knowledgeDescriptionMessageSchema
>;
