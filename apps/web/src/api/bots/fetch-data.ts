import { env } from "@/env";

import type {
  FetchDataItem,
  FetchDataPayload,
  FetchDataQueryParams,
  FetchDataResponse,
} from "./types";

function isFetchDataType(value: unknown): value is FetchDataItem["type"] {
  return (
    value === "PDF" ||
    value === "TXT" ||
    value === "DOC" ||
    value === "DOCX" ||
    value === "WEBSITE" ||
    value === "TEXT"
  );
}

export async function fetchData(
  orgSlug: string,
  botSlug: string,
  params: FetchDataQueryParams,
): Promise<FetchDataResponse> {
  const searchParams = new URLSearchParams({
    page: String(params.page),
    pageSize: String(params.pageSize),
  });

  if (params.search.trim()) searchParams.set("search", params.search.trim());

  const response = await fetch(
    `${env.VITE_API_URL}/organization/${encodeURIComponent(orgSlug)}/bots/${encodeURIComponent(botSlug)}/fetch-data?${searchParams.toString()}`,
    { credentials: "include" },
  );

  if (!response.ok) throw new Error("Não foi possível carregar os dados do bot.");

  const payload = (await response.json()) as FetchDataPayload;

  if (!Array.isArray(payload.documents)) {
    throw new Error("O servidor retornou uma lista de dados inválida.");
  }
  if (typeof payload.totalSize !== "number") {
    throw new Error("O servidor retornou um tamanho total inválido.");
  }
  if (
    typeof payload.pagination?.page !== "number" ||
    typeof payload.pagination.pageSize !== "number" ||
    typeof payload.pagination.totalItems !== "number"
  ) {
    throw new Error("O servidor retornou uma paginação inválida.");
  }
  if (
    payload.documents.some(
      (document) =>
        typeof document.id !== "string" ||
        !isFetchDataType(document.type) ||
        typeof document.url !== "string" ||
        typeof document.status !== "string" ||
        typeof document.size !== "number" ||
        typeof document.lastUpdatedAt !== "string",
    )
  ) {
    throw new Error("O servidor retornou dados de documento inválidos.");
  }

  return {
    documents: payload.documents,
    totalSize: payload.totalSize,
    pagination: payload.pagination,
  };
}
