import { ChevronLeftIcon, ChevronRightIcon } from "lucide-react";

import type {
  ChatHistoryPagination as ChatHistoryPaginationData,
} from "@/api/bots/types";
import { Button } from "@training-ia/ui/components/ui/button";

export function ChatHistoryPagination({
  pagination,
  onPageChange,
}: {
  pagination: ChatHistoryPaginationData;
  onPageChange: (page: number) => void;
}) {
  const totalPages = Math.max(
    1,
    Math.ceil(pagination.totalItems / pagination.pageSize),
  );

  return (
    <div className="flex flex-wrap items-center justify-between gap-2 border-t px-3 py-2 text-xs text-muted-foreground">
      <span className="shrink-0">
        {pagination.totalItems} {pagination.totalItems === 1 ? "item" : "itens"}
      </span>
      {totalPages > 1 && (
        <div className="flex items-center gap-1">
          <Button
            aria-label="Página anterior"
            disabled={pagination.page === 1}
            onClick={() => onPageChange(pagination.page - 1)}
            size="icon-xs"
            type="button"
            variant="ghost"
          >
            <ChevronLeftIcon aria-hidden="true" />
          </Button>
          <span className="min-w-10 text-center">
            {pagination.page}/{totalPages}
          </span>
          <Button
            aria-label="Próxima página"
            disabled={pagination.page === totalPages}
            onClick={() => onPageChange(pagination.page + 1)}
            size="icon-xs"
            type="button"
            variant="ghost"
          >
            <ChevronRightIcon aria-hidden="true" />
          </Button>
        </div>
      )}
    </div>
  );
}
