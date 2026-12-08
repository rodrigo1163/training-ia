import { env } from "@/env";

import type { FetchDataDetails } from "./types";

function isFetchDataType(value: unknown): value is FetchDataDetails["type"] {
  return (
    value === "PDF" ||
    value === "TXT" ||
    value === "DOC" ||
    value === "DOCX" ||
    value === "WEBSITE" ||
    value === "TEXT"
  );
}

function isFetchDataStatus(
  value: unknown,
): value is FetchDataDetails["status"] {
  return (
    value === "PENDING" ||
    value === "PROCESSING" ||
    value === "READY" ||
    value === "FAILED"
  );
}

export async function fetchDataDetails(
  orgSlug: string,
  botSlug: string,
  documentId: string,
): Promise<FetchDataDetails> {
  const response = await fetch(
    `${env.VITE_API_URL}/organization/${encodeURIComponent(orgSlug)}/bots/${encodeURIComponent(botSlug)}/fetch-data/${encodeURIComponent(documentId)}`,
    { credentials: "include" },
  );

  if (!response.ok) throw new Error("Não foi possível carregar os detalhes do documento.");

  const payload = (await response.json()) as {
    document?: Partial<FetchDataDetails>;
  };
  const document = payload.document;
  if (
    !document ||
    typeof document.id !== "string" ||
    typeof document.title !== "string" ||
    typeof document.markdown !== "string" ||
    !(document.sourceUrl === null || typeof document.sourceUrl === "string") ||
    !(document.downloadUrl === null || typeof document.downloadUrl === "string") ||
    !isFetchDataType(document.type) ||
    !isFetchDataStatus(document.status) ||
    typeof document.lastUpdatedAt !== "string"
  ) {
    throw new Error("O servidor retornou detalhes de documento inválidos.");
  }

  return {
    ...document,
    markdown: document.markdown,
    downloadUrl: document.downloadUrl
      ? `${env.VITE_API_URL}${document.downloadUrl}`
      : null,
  } as FetchDataDetails;
}
