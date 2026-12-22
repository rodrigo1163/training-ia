CREATE TYPE "KnowledgeDescriptionStatus" AS ENUM ('IDLE', 'PROCESSING', 'READY', 'FAILED');

ALTER TABLE "bot"
ADD COLUMN "knowledgeDescriptionStatus" "KnowledgeDescriptionStatus" NOT NULL DEFAULT 'IDLE',
ADD COLUMN "knowledgeDescriptionStatusUpdatedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
ADD COLUMN "knowledgeDescriptionExecutionId" TEXT;
