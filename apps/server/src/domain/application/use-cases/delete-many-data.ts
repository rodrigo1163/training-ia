import { Injectable } from '@nestjs/common';
import { Either, left, right } from '@/core/either';
import { ResourceNotFoundError } from '@/core/errors/errors/resource-not-found-error';
import type { UniqueEntityId } from '@/core/entities/unique-entity-id';
import { DocumentRepository } from '../repositories/document-repository';
import { Uploader } from '../storage/uploader';
import { BotRepository } from '../repositories/bot-repository';

interface DeleteManyDataUseCaseRequest {
  botSlug: string;
  orgId: UniqueEntityId;
  documentIds: string[];
}

type DeleteManyDataUseCaseResponse = Either<ResourceNotFoundError, null>;

@Injectable()
export class DeleteManyDataUseCase {
  constructor(
    private readonly documents: DocumentRepository,
    private readonly storage: Uploader,
    private readonly bots: BotRepository,
  ) { }

  async execute({
    botSlug,
    orgId,
    documentIds,
  }: DeleteManyDataUseCaseRequest): Promise<DeleteManyDataUseCaseResponse> {
    const uniqueDocumentIds = [...new Set(documentIds)];

    if (uniqueDocumentIds.length === 0) {
      return left(new ResourceNotFoundError());
    }

    const bot = await this.bots.findBySlugAndOrgId(botSlug, orgId.toString());

    if (!bot) {
      return left(new ResourceNotFoundError());
    }

    const documents = await this.documents.findManyByIdsAndBotId(
      uniqueDocumentIds,
      bot.id.toString(),
    );

    if (documents.length !== uniqueDocumentIds.length) {
      return left(new ResourceNotFoundError());
    }

    await Promise.all(
      documents.flatMap((document) =>
        document.storageKey
          ? [this.storage.deleteObject({ key: document.storageKey })]
          : [],
      ),
    );

    if (bot.autoUpdateKnowledgeDescription) {
      documents[0]?.requestKnowledgeDescriptionUpdate();
    }

    await this.documents.deleteMany(documents);

    return right(null);
  }
}
