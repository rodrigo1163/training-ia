import { readFile } from 'node:fs/promises';
import { basename, resolve } from 'node:path';
import type { PrismaService } from '../../../src/infra/database/prisma/prisma.service';
import type { R2TestStorage } from './r2-test-storage';
import type request from 'supertest';

type TestAgent = ReturnType<typeof request.agent>;

const pdfFileName = 'document.pdf';
const pdfFilePath = resolve(process.cwd(), 'test/e2e/fixtures', pdfFileName);

export async function readPdfFixture(): Promise<Buffer> {
  return readFile(pdfFilePath);
}

interface UploadPdfInput {
  agent: TestAgent;
  botSlug: string;
  orgSlug: string;
  prisma: PrismaService;
  storage: R2TestStorage;
}

export interface UploadedPdfFixture {
  body: Buffer;
  text: string;
  documentId: string;
  fileName: string;
  storageKey: string;
}

export async function uploadPdfFixture({
  agent,
  botSlug,
  orgSlug,
  prisma,
  storage,
}: UploadPdfInput): Promise<UploadedPdfFixture> {
  const body = await readPdfFixture();
  const text = 'Texto extraído do PDF de teste.';
  const response = await agent
    .post(`/organization/${orgSlug}/bots/${botSlug}/upload-file`)
    .attach('file', body, {
      filename: basename(pdfFilePath),
      contentType: 'application/pdf',
    })
    .expect(201);

  const documentId = response.body.documentId as string;
  const document = await prisma.document.findUniqueOrThrow({
    where: { id: documentId },
  });

  if (!document.storageKey) {
    throw new Error('Uploaded PDF has no storage key.');
  }

  storage.track(document.storageKey);

  return {
    body,
    text,
    documentId,
    fileName: pdfFileName,
    storageKey: document.storageKey,
  };
}
