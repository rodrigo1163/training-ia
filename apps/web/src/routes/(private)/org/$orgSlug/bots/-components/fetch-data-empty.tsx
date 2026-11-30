import {
  TableCell,
  TableRow,
} from "@training-ia/ui/components/ui/table";

type FetchDataEmptyMode = "search" | "collection" | "page";

type FetchDataEmptyProps = {
  mode: FetchDataEmptyMode;
  layout: "table" | "cards";
};

const messages: Record<FetchDataEmptyMode, string> = {
  search: "Nenhum documento encontrado.",
  collection: "Nenhum documento adicionado ainda.",
  page: "Nenhum documento nesta página.",
};

export function FetchDataEmpty({
  layout,
  mode,
}: FetchDataEmptyProps) {
  const message = messages[mode];

  if (layout === "table") {
    return (
      <TableRow>
        <TableCell className="h-24 text-center text-muted-foreground" colSpan={5}>
          {message}
        </TableCell>
      </TableRow>
    );
  }

  return (
    <div className="flex min-h-24 items-center justify-center rounded-lg border border-dashed p-4 text-center text-sm text-muted-foreground">
      {message}
    </div>
  );
}
