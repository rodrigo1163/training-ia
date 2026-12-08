import { beforeEach, describe, expect, it, vi } from 'vitest';
import { UniqueEntityId } from '@/core/entities/unique-entity-id'
import { makeBot } from '../../../../test/factories/make-bot';
import { makeOrganizationMember } from '../../../../test/factories/make-organization-member';
import { InMemoryBotRepository } from '../../../../test/repositories/in-memory-bot-repository';
import { InMemoryDocumentRepository } from '../../../../test/repositories/in-memory-document-repository';
import { DocumentExtractor, type ExtractDocumentInput } from '../content/document-extractor';
import type { OrganizationMember } from '../../enterprise/entities/organization-member';
import { UploadBotWebsiteUseCase } from './upload-bot-website';
import { InvalidDocumentTextError } from './errors/invalid-document-text-error';

describe('Upload bot website', () => {
  let documents: InMemoryDocumentRepository;
  let bots: InMemoryBotRepository;
  let extractor: DocumentExtractor & {
    calls: ExtractDocumentInput[];
    resultMarkdown: string;
  };
  let organizationMember: OrganizationMember;
  let sut: UploadBotWebsiteUseCase;

  beforeEach(() => {
    documents = new InMemoryDocumentRepository();
    bots = new InMemoryBotRepository();
    extractor = new (class extends DocumentExtractor {
      calls: ExtractDocumentInput[] = [];
      resultMarkdown = '# Site title\n\nUseful text';

      async markdown(input: ExtractDocumentInput) {
        this.calls.push(input);
        return { markdown: this.resultMarkdown };
      }
    })();
    organizationMember = makeOrganizationMember({
      orgId: new UniqueEntityId('organization-1'),
      userId: new UniqueEntityId('user-1'),
      role: 'owner',
    });
    bots.items.push(
      makeBot(
        { orgId: new UniqueEntityId('organization-1'), name: 'Support Bot' },
        new UniqueEntityId('bot-1'),
      ),
    );

    sut = new UploadBotWebsiteUseCase(documents, extractor, bots);
  });

  it('rejects a website without extractable text', async () => {
    extractor.resultMarkdown = '';
    vi.stubGlobal(
      'fetch',
      vi.fn().mockResolvedValue(new Response('<html><body></body></html>')),
    );

    const result = await sut.execute({
      botSlug: 'support-bot',
      orgId: organizationMember.orgId,
      url: 'https://example.com/empty',
    });

    expect(result.isLeft()).toBe(true);
    if (result.isRight()) throw new Error('Expected invalid document text');
    expect(result.value).toBeInstanceOf(InvalidDocumentTextError);
    expect(documents.items).toHaveLength(0);
  });

  it('stores extracted website content without uploading HTML', async () => {
    vi.stubGlobal(
      'fetch',
      vi.fn().mockResolvedValue(
        new Response(
          '<html><body><h1>Site title</h1><p>Useful text</p></body></html>',
          {
            headers: { 'content-type': 'text/html; charset=utf-8' },
            status: 200,
          },
        ),
      ),
    );

    const result = await sut.execute({
      botSlug: 'support-bot',
      orgId: organizationMember.orgId,
      url: 'https://example.com/docs',
    });

    expect(result.isRight()).toBe(true);
    if (result.isLeft()) throw result.value;

    const document = result.value.document;
    expect(document.name).toBe('https://example.com/docs');
    expect(document.sourceType).toBe('WEBSITE');
    expect(document.sourceUrl).toBe('https://example.com/docs');
    expect(document.storageKey).toBeUndefined();
    expect(document.contentType).toBe('text/html');
    expect(document.content?.markdown).toBe('# Site title\n\nUseful text');
    expect(document.content?.version).toBe(1);
    expect(document.domainEvents[0]).toMatchObject({ contentVersion: 1 });
    expect(extractor.calls[0]?.body.toString()).toContain('Site title');
  });

});
