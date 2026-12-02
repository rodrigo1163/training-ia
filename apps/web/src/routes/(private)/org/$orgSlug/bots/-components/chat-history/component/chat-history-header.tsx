export function ChatHistoryHeader({ totalItems }: { totalItems: number }) {
  return (
    <div className="flex h-14 shrink-0 items-center justify-between border-b px-3 sm:h-16 sm:px-4">
      <div>
        <h2 className="text-sm font-semibold">Histórico</h2>
        <p className="text-xs text-muted-foreground">Conversas recentes</p>
      </div>
      <span className="rounded-full bg-muted px-2 py-0.5 text-xs text-muted-foreground">
        {totalItems}
      </span>
    </div>
  );
}
