ALTER TABLE "bot"
  ADD COLUMN "style" JSONB NOT NULL DEFAULT '{}'::jsonb;

UPDATE "bot"
SET "style" = jsonb_build_object(
  'colors', jsonb_build_object(
    'light', jsonb_build_object(
      'chatBackgroundColor', "chatBackgroundColor",
      'headerFooterBackgroundColor', "headerFooterBackgroundColor",
      'footerBackgroundColor', "footerBackgroundColor",
      'inputBackgroundColor', "inputBackgroundColor",
      'inputTextColor', "inputTextColor",
      'starterQuestionsTextColor', "starterQuestionsTextColor",
      'assistantMessageBackgroundColor', "assistantMessageBackgroundColor",
      'assistantMessageTextColor', null,
      'userMessageBackgroundColor', "userMessageBackgroundColor",
      'userMessageTextColor', null,
      'launcherBackgroundColor', null,
      'chatBorderColor', null
    ),
    'dark', jsonb_build_object(
      'chatBackgroundColor', "chatBackgroundColor",
      'headerFooterBackgroundColor', "headerFooterBackgroundColor",
      'footerBackgroundColor', "footerBackgroundColor",
      'inputBackgroundColor', "inputBackgroundColor",
      'inputTextColor', "inputTextColor",
      'starterQuestionsTextColor', "starterQuestionsTextColor",
      'assistantMessageBackgroundColor', "assistantMessageBackgroundColor",
      'assistantMessageTextColor', null,
      'userMessageBackgroundColor', "userMessageBackgroundColor",
      'userMessageTextColor', null,
      'launcherBackgroundColor', null,
      'chatBorderColor', null
    )
  ),
  'avatarUrl', "avatarUrl",
  'launcherSize', null,
  'launcherIcon', null,
  'chatBorderWidth', null,
  'chatFontFamily', null,
  'chatMessageFontSize', null,
  'chatWidth', "chatWidth",
  'chatHeight', "chatHeight",
  'chatRadius', "chatRadius",
  'messageRadius', "messageRadius",
  'chatShadow', "chatShadow",
  'floatingPosition', "floatingPosition"
);
