CREATE TYPE "DocumentSourceType" AS ENUM ('FILE', 'WEBSITE', 'TEXT');

ALTER TABLE "document"
  ADD COLUMN "sourceType" "DocumentSourceType" NOT NULL DEFAULT 'FILE',
  ADD COLUMN "sourceUrl" TEXT,
  ALTER COLUMN "storageKey" DROP NOT NULL;
