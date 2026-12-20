CREATE TYPE "BotTheme" AS ENUM ('LIGHT', 'DARK');

CREATE TABLE "bot_style" (
  "botId" TEXT NOT NULL,
  "inputPlaceholder" TEXT,
  "submitButtonText" TEXT,
  "showMessageTimestamps" BOOLEAN NOT NULL DEFAULT false,
  "starterQuestions" TEXT[] NOT NULL DEFAULT ARRAY[]::TEXT[],
  "initialMessage" TEXT,
  "headerStatusText" TEXT,
  "launcherSize" INTEGER,
  "launcherIcon" TEXT,
  "chatBorderWidth" INTEGER,
  "chatFontFamily" TEXT,
  "chatMessageFontSize" TEXT,
  "chatWidth" INTEGER,
  "chatHeight" INTEGER,
  "chatRadius" INTEGER,
  "messageRadius" INTEGER,
  "chatShadow" TEXT,
  "floatingPosition" TEXT,
  "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "updatedAt" TIMESTAMP(3) NOT NULL,
  CONSTRAINT "bot_style_pkey" PRIMARY KEY ("botId")
);

CREATE TABLE "bot_behavior" (
  "botId" TEXT NOT NULL,
  "personality" "BotPersonality" NOT NULL DEFAULT 'NEUTRAL',
  "language" TEXT NOT NULL DEFAULT 'pt-BR',
  "systemMessage" TEXT,
  "generateStarterQuestionsAfterResponse" BOOLEAN NOT NULL DEFAULT false,
  "model" TEXT,
  "temperature" DOUBLE PRECISION,
  "maxTokens" INTEGER,
  "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "updatedAt" TIMESTAMP(3) NOT NULL,
  CONSTRAINT "bot_behavior_pkey" PRIMARY KEY ("botId")
);

CREATE TABLE "bot_color_palette" (
  "botId" TEXT NOT NULL,
  "theme" "BotTheme" NOT NULL,
  "chatBackgroundColor" TEXT,
  "headerFooterBackgroundColor" TEXT,
  "footerBackgroundColor" TEXT,
  "inputBackgroundColor" TEXT,
  "inputTextColor" TEXT,
  "starterQuestionsTextColor" TEXT,
  "assistantMessageBackgroundColor" TEXT,
  "assistantMessageTextColor" TEXT,
  "userMessageBackgroundColor" TEXT,
  "userMessageTextColor" TEXT,
  "launcherBackgroundColor" TEXT,
  "chatBorderColor" TEXT,
  "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "updatedAt" TIMESTAMP(3) NOT NULL,
  CONSTRAINT "bot_color_palette_pkey" PRIMARY KEY ("botId", "theme")
);

INSERT INTO "bot_style" (
  "botId", "inputPlaceholder", "submitButtonText", "showMessageTimestamps",
  "starterQuestions", "initialMessage", "headerStatusText", "chatWidth",
  "chatHeight", "chatRadius", "messageRadius", "chatShadow", "floatingPosition",
  "launcherSize", "launcherIcon", "chatBorderWidth", "chatFontFamily", "chatMessageFontSize",
  "createdAt", "updatedAt"
)
SELECT "id", "inputPlaceholder", "submitButtonText", "showMessageTimestamps",
  "starterQuestions", "initialMessage", "headerStatusText", "chatWidth",
  "chatHeight", "chatRadius", "messageRadius", "chatShadow", "floatingPosition",
  NULLIF("style" #>> '{launcherSize}', '')::INTEGER,
  "style" #>> '{launcherIcon}',
  NULLIF("style" #>> '{chatBorderWidth}', '')::INTEGER,
  "style" #>> '{chatFontFamily}',
  "style" #>> '{chatMessageFontSize}',
  "createdAt", "updatedAt"
FROM "bot";

INSERT INTO "bot_behavior" (
  "botId", "personality", "language", "systemMessage",
  "generateStarterQuestionsAfterResponse", "model", "temperature", "maxTokens",
  "createdAt", "updatedAt"
)
SELECT "id", "personality", "language", "systemMessage",
  "generateStarterQuestionsAfterResponse", "model", "temperature", "maxTokens",
  "createdAt", "updatedAt"
FROM "bot";

INSERT INTO "bot_color_palette" (
  "botId", "theme", "chatBackgroundColor", "headerFooterBackgroundColor",
  "footerBackgroundColor", "inputBackgroundColor", "inputTextColor",
  "starterQuestionsTextColor", "assistantMessageBackgroundColor",
  "assistantMessageTextColor", "userMessageBackgroundColor", "userMessageTextColor",
  "launcherBackgroundColor", "chatBorderColor", "createdAt", "updatedAt"
)
SELECT "id", theme,
  COALESCE("style" #>> ARRAY['colors', lower(theme::text), 'chatBackgroundColor'], "chatBackgroundColor"),
  COALESCE("style" #>> ARRAY['colors', lower(theme::text), 'headerFooterBackgroundColor'], "headerFooterBackgroundColor"),
  COALESCE("style" #>> ARRAY['colors', lower(theme::text), 'footerBackgroundColor'], "footerBackgroundColor"),
  COALESCE("style" #>> ARRAY['colors', lower(theme::text), 'inputBackgroundColor'], "inputBackgroundColor"),
  COALESCE("style" #>> ARRAY['colors', lower(theme::text), 'inputTextColor'], "inputTextColor"),
  COALESCE("style" #>> ARRAY['colors', lower(theme::text), 'starterQuestionsTextColor'], "starterQuestionsTextColor"),
  COALESCE("style" #>> ARRAY['colors', lower(theme::text), 'assistantMessageBackgroundColor'], "assistantMessageBackgroundColor"),
  "style" #>> ARRAY['colors', lower(theme::text), 'assistantMessageTextColor'],
  COALESCE("style" #>> ARRAY['colors', lower(theme::text), 'userMessageBackgroundColor'], "userMessageBackgroundColor"),
  "style" #>> ARRAY['colors', lower(theme::text), 'userMessageTextColor'],
  "style" #>> ARRAY['colors', lower(theme::text), 'launcherBackgroundColor'],
  "style" #>> ARRAY['colors', lower(theme::text), 'chatBorderColor'],
  "createdAt", "updatedAt"
FROM "bot"
CROSS JOIN (VALUES ('LIGHT'::"BotTheme"), ('DARK'::"BotTheme")) AS themes(theme);

ALTER TABLE "bot_style" ADD CONSTRAINT "bot_style_botId_fkey"
  FOREIGN KEY ("botId") REFERENCES "bot"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "bot_behavior" ADD CONSTRAINT "bot_behavior_botId_fkey"
  FOREIGN KEY ("botId") REFERENCES "bot"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "bot_color_palette" ADD CONSTRAINT "bot_color_palette_botId_fkey"
  FOREIGN KEY ("botId") REFERENCES "bot_style"("botId") ON DELETE CASCADE ON UPDATE CASCADE;

ALTER TABLE "bot" DROP COLUMN "personality",
  DROP COLUMN "language",
  DROP COLUMN "systemMessage",
  DROP COLUMN "inputPlaceholder",
  DROP COLUMN "submitButtonText",
  DROP COLUMN "showMessageTimestamps",
  DROP COLUMN "starterQuestions",
  DROP COLUMN "generateStarterQuestionsAfterResponse",
  DROP COLUMN "initialMessage",
  DROP COLUMN "headerStatusText",
  DROP COLUMN "style",
  DROP COLUMN "chatBackgroundColor",
  DROP COLUMN "headerFooterBackgroundColor",
  DROP COLUMN "footerBackgroundColor",
  DROP COLUMN "inputBackgroundColor",
  DROP COLUMN "inputTextColor",
  DROP COLUMN "starterQuestionsTextColor",
  DROP COLUMN "assistantMessageBackgroundColor",
  DROP COLUMN "userMessageBackgroundColor",
  DROP COLUMN "chatWidth",
  DROP COLUMN "chatHeight",
  DROP COLUMN "chatRadius",
  DROP COLUMN "messageRadius",
  DROP COLUMN "chatShadow",
  DROP COLUMN "floatingPosition",
  DROP COLUMN "model",
  DROP COLUMN "temperature",
  DROP COLUMN "maxTokens";
