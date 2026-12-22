import type { BotStyle, ChatModelId } from "@training-ia/contracts";

export type {
  BotStyle,
  ChatColorPalette,
  ChatTheme,
} from "@training-ia/contracts";

export const botPersonalities = [
  "NEUTRAL",
  "PROFESSIONAL",
  "FRIENDLY",
  "CONCISE",
  "DETAILED",
  "EMPATHETIC",
  "PLAYFUL",
  "TECHNICAL",
  "EDUCATIONAL",
] as const;

export const botLanguages = ["pt-BR"] as const;

export type BotPersonality = (typeof botPersonalities)[number];

export type Bot = {
  id: string;
  name: string;
  description: string | null;
  autoUpdateKnowledgeDescription: boolean;
  knowledgeDescriptionStatus: KnowledgeDescriptionStatus;
  knowledgeDescriptionStatusUpdatedAt: string;
  personality: BotPersonality;
  language: string;
  systemMessage: string | null;
  avatarUrl: string | null;
  maxMessagesPerDay: number | null;
  maxUserMessagesPerConversation: number | null;
  behavior?: BotBehavior;
  chatConfig: ChatConfig;
  style: BotStyle;
  slug: string;
  documentCount: number;
  createdAt: string;
};

export type KnowledgeDescriptionStatus =
  "IDLE" | "PROCESSING" | "READY" | "FAILED";
export type KnowledgeDescriptionStatusEvent = {
  botId: string;
  status: KnowledgeDescriptionStatus;
  updatedAt: string;
};

export type ChatConfig = {
  avatarUrl: string | null;
  inputPlaceholder: string | null;
  submitButtonText: string | null;
  showMessageTimestamps: boolean;
  starterQuestions: string[];
  generateStarterQuestionsAfterResponse: boolean;
  initialMessage: string | null;
  assistantName: string | null;
  headerStatusText: string | null;
  model: ChatModelId | null;
  temperature: number | null;
  maxTokens: number | null;
  maxMessagesPerDay: number | null;
  maxUserMessagesPerConversation: number | null;
};

export type ChatWidgetConfig = Omit<
  ChatConfig,
  | "model"
  | "temperature"
  | "maxTokens"
  | "maxMessagesPerDay"
  | "maxUserMessagesPerConversation"
> & { style: BotStyle };

export type ChatConfigPatch = Partial<
  Omit<ChatConfig, "maxMessagesPerDay" | "maxUserMessagesPerConversation">
> & { style?: BotStyle };
export type BotStyleUpdate = Partial<BotStyle> & {
  inputPlaceholder?: string | null;
  submitButtonText?: string | null;
  showMessageTimestamps?: boolean;
  starterQuestions?: string[];
  initialMessage?: string | null;
  headerStatusText?: string | null;
};
export type BotBehavior = {
  personality: BotPersonality;
  language: string;
  systemMessage: string | null;
  generateStarterQuestionsAfterResponse: boolean;
  model: ChatModelId | null;
  temperature: number | null;
  maxTokens: number | null;
};
export type BotBehaviorUpdate = Partial<BotBehavior>;
export type ChatConfigResponse = { bot?: Bot };

export type EditBotInput = {
  name: string;
  description: string | null;
  personality: BotPersonality;
  language: string;
  systemMessage: string | null;
};

export type BotResponse = { bot?: Bot };
export type BotsResponse = { bots?: Bot[] };

export type BotDeployment = {
  id: string;
  publicKey: string;
  status: "ACTIVE" | "INACTIVE";
  allowedOrigins: string[];
  createdAt: string;
  updatedAt: string | null;
};

export type EditDeploymentInput = {
  allowedOrigins?: string[];
  status?: BotDeployment["status"];
};

export type DeploymentResponse = { deployment: BotDeployment | null };

export type FetchDataItem = {
  id: string;
  type: "PDF" | "TXT" | "DOC" | "DOCX" | "WEBSITE" | "TEXT";
  url: string;
  status: "PENDING" | "PROCESSING" | "READY" | "FAILED";
  size: number;
  lastUpdatedAt: string;
};

export type FetchDataDetails = {
  id: string;
  type: FetchDataItem["type"];
  title: string;
  sourceUrl: string | null;
  downloadUrl: string | null;
  status: FetchDataItem["status"];
  lastUpdatedAt: string;
  markdown: string;
};

export type FetchDataPagination = {
  page: number;
  pageSize: number;
  totalItems: number;
};

export type FetchDataResponse = {
  documents: FetchDataItem[];
  totalSize: number;
  pagination: FetchDataPagination;
};

export type FetchDataQueryParams = {
  page: number;
  pageSize: number;
  search: string;
};

export type FetchDataPayload = {
  documents?: FetchDataItem[];
  totalSize?: number;
  pagination?: FetchDataPagination;
};

export type UploadFileResponse = {
  documentId?: string;
};

export type DocumentStatusUpdatedEvent = {
  documentId: string;
  status: "READY" | "FAILED";
  updatedAt: string;
};

export type ChatHistoryMessage = {
  id: string;
  conversationId: string;
  role: "USER" | "ASSISTANT";
  status: "PENDING" | "STREAMING" | "COMPLETED" | "FAILED";
  content: string;
  model: string | null;
  errorCode: string | null;
  errorMessage: string | null;
  createdAt: string;
  updatedAt: string | null;
};

export type ChatHistoryConversation = {
  id: string;
  origin: string;
  userMessageCount: number;
  lastMessageAt: string;
  createdAt: string;
  updatedAt: string | null;
  lastMessage: ChatHistoryMessage | null;
};

export type ChatHistoryPagination = {
  page: number;
  pageSize: number;
  totalItems: number;
};

export type ChatHistoryConversationsResponse = {
  conversations: ChatHistoryConversation[];
  pagination: ChatHistoryPagination;
};

export type ChatHistoryMessagesResponse = {
  messages: ChatHistoryMessage[];
  pagination: ChatHistoryPagination;
};
