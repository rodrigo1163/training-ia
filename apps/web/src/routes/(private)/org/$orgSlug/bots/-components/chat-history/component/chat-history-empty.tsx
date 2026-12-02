import { MessageCircleIcon } from "lucide-react";

type ChatHistoryEmptyMode = "conversations" | "messages" | "selection";

const emptyContent: Record<
  ChatHistoryEmptyMode,
  { title: string; description: string }
> = {
  conversations: {
    title: "Nenhuma conversa encontrada",
    description:
      "As conversas do chat aparecerão aqui quando houver atividade.",
  },
  messages: {
    title: "Nenhuma mensagem encontrada",
    description: "Esta conversa ainda não possui mensagens disponíveis.",
  },
  selection: {
    title: "Selecione uma conversa",
    description:
      "Escolha uma conversa na lista para visualizar suas mensagens.",
  },
};

export function ChatHistoryEmpty({ mode }: { mode: ChatHistoryEmptyMode }) {
  const content = emptyContent[mode];

  return (
    <div className="flex min-h-40 flex-1 flex-col items-center justify-center gap-2 p-6 text-center">
      <MessageCircleIcon
        aria-hidden="true"
        className="size-8 text-muted-foreground/60"
      />
      <p className="text-sm font-medium">{content.title}</p>
      <p className="max-w-xs text-sm text-muted-foreground">
        {content.description}
      </p>
    </div>
  );
}
