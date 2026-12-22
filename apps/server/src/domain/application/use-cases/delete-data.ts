import { Injectable } from '@nestjs/common';
import { Either, left, right } from '@/core/either';
import { ResourceNotFoundError } from '@/core/errors/errors/resource-not-found-error';
import type { UniqueEntityId } from '@/core/entities/unique-entity-id';
import { DocumentRepository } from '../repositories/document-repository';
import { Uploader } from '../storage/uploader';
import { BotRepository } from '../repositories/bot-repository';

interface DeleteDataUseCaseRequest {
  botSlug: string;
  orgId: UniqueEntityId;
  documentId: string;
}

type DeleteDataUseCaseResponse = Either<ResourceNotFoundError, null>;

@Injectable()
export class DeleteDataUseCase {
  constructor(
    private readonly documents: DocumentRepository,
    private readonly storage: Uploader,
    private readonly bots: BotRepository,
  ) { }

  async execute({
    botSlug,
    orgId,
    documentId,
  }: DeleteDataUseCaseRequest): Promise<DeleteDataUseCaseResponse> {
    const bot = await this.bots.findBySlugAndOrgId(botSlug, orgId.toString());

    if (!bot) {
      return left(new ResourceNotFoundError());
    }

    const document = await this.documents.findByIdAndBotId(
      documentId,
      bot.id.toString(),
    );

    if (!document) {
      return left(new ResourceNotFoundError());
    }

    if (document.storageKey) {
      await this.storage.deleteObject({ key: document.storageKey });
    }

    if (bot.autoUpdateKnowledgeDescription) {
      document.requestKnowledgeDescriptionUpdate();
    }

    await this.documents.delete(document);

    return right(null);
  }
}
