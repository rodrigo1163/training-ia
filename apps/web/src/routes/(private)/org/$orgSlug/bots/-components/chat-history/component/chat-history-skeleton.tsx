import { Skeleton } from "@training-ia/ui/components/ui/skeleton";

function ConversationListSkeleton() {
  return (
    <div className="space-y-1 p-2">
      {Array.from({ length: 7 }, (_, index) => (
        <div className="flex items-start gap-3 rounded-lg p-3" key={index}>
          <Skeleton className="size-10 shrink-0 rounded-full" />
          <div className="min-w-0 flex-1 space-y-2">
            <div className="flex justify-between gap-2">
              <Skeleton className="h-4 w-28" />
              <Skeleton className="h-3 w-12" />
            </div>
            <Skeleton className="h-3 w-full" />
          </div>
        </div>
      ))}
    </div>
  );
}

export function ChatMessagesSkeleton() {
  return (
    <div className="flex flex-1 flex-col justify-end gap-4 p-5">
      <Skeleton className="h-12 w-3/4 self-start rounded-2xl" />
      <Skeleton className="h-14 w-2/3 self-end rounded-2xl" />
      <Skeleton className="h-16 w-4/5 self-start rounded-2xl" />
      <Skeleton className="h-12 w-1/2 self-end rounded-2xl" />
    </div>
  );
}

export function ChatHistorySkeleton() {
  return (
    <div
      aria-label="Carregando histórico de conversas"
      className="grid h-[min(40rem,calc(100dvh-16rem))] min-h-0 w-full min-w-0 grid-cols-1 grid-rows-[minmax(10rem,35%)_minmax(0,1fr)] overflow-hidden rounded-lg border bg-card md:grid-cols-[minmax(0,2fr)_minmax(0,3fr)] md:grid-rows-1 lg:grid-cols-[minmax(0,1fr)_minmax(0,3fr)]"
    >
      <aside className="flex min-h-0 min-w-0 flex-col border-b md:border-b-0 md:border-r">
        <div className="flex h-14 shrink-0 items-center justify-between border-b px-3 sm:h-16 sm:px-4">
          <div>
            <h2 className="text-sm font-semibold">Histórico</h2>
            <p className="text-xs text-muted-foreground">Conversas recentes</p>
          </div>
          <Skeleton className="h-5 w-10 rounded-full" />
        </div>
        <div className="min-h-0 flex-1 overflow-hidden">
          <ConversationListSkeleton />
        </div>
      </aside>
      <section className="flex min-h-0 min-w-0 flex-col">
        <div className="flex h-14 shrink-0 items-center gap-3 border-b px-3 sm:h-16 sm:px-4">
          <Skeleton className="size-9 rounded-full" />
          <div className="space-y-2">
            <Skeleton className="h-4 w-32" />
            <Skeleton className="h-3 w-20" />
          </div>
        </div>
        <ChatMessagesSkeleton />
      </section>
    </div>
  );
}
