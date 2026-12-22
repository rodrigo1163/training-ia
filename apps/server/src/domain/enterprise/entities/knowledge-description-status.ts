export const knowledgeDescriptionStatuses = [
  'IDLE',
  'PROCESSING',
  'READY',
  'FAILED',
] as const;

export type KnowledgeDescriptionStatus =
  (typeof knowledgeDescriptionStatuses)[number];
