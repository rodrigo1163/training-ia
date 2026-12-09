import { UniqueEntityId } from '@/core/entities/unique-entity-id';
import { BotDeployment } from './bot-deployment';
import { AllowedOriginsList } from './value-objects/allowed-origins-list';

describe('BotDeployment', () => {
  it('normalizes allowed origins and applies defaults', () => {
    const deployment = BotDeployment.create({
      botId: new UniqueEntityId('bot-1'),
      publicKey: 'public-key',
      allowedOrigins: AllowedOriginsList.create([
        'https://app.example.com/path',
        'https://app.example.com',
      ]),
    });

    expect(deployment.status).toBe('ACTIVE');
    expect(deployment.allowedOrigins.getItems()).toEqual([
      'https://app.example.com',
    ]);
    expect(deployment.createdAt).toBeInstanceOf(Date);
  });

  it('validates origins when they are edited', () => {
    const deployment = BotDeployment.create({
      botId: new UniqueEntityId('bot-1'),
      publicKey: 'public-key',
      allowedOrigins: AllowedOriginsList.create(['https://app.example.com']),
    });

    expect(() => {
      deployment.allowedOrigins = AllowedOriginsList.create([
        'ftp://app.example.com',
      ]);
    }).toThrow();
  });

  it('updates allowed origins when they are edited', () => {
    const deployment = BotDeployment.create({
      botId: new UniqueEntityId('bot-1'),
      publicKey: 'public-key',
      allowedOrigins: AllowedOriginsList.create([
        'https://keep.example.com',
        'https://remove.example.com',
      ]),
    });

    deployment.allowedOrigins = AllowedOriginsList.create([
      'https://keep.example.com',
      'https://new.example.com',
    ]);

    expect(deployment.allowedOrigins.getItems()).toEqual([
      'https://keep.example.com',
      'https://new.example.com',
    ]);
  });

  it('allows any origin when no allowed origins are configured', () => {
    const deployment = BotDeployment.create({
      botId: new UniqueEntityId('bot-1'),
      publicKey: 'public-key',
    });

    expect(deployment.allowedOrigins.getItems()).toEqual([]);
    expect(deployment.isOriginAllowed('https://app.example.com')).toBe(true);
  });

  it('restricts access when allowed origins are configured', () => {
    const deployment = BotDeployment.create({
      botId: new UniqueEntityId('bot-1'),
      publicKey: 'public-key',
      allowedOrigins: AllowedOriginsList.create(['https://app.example.com']),
    });

    expect(deployment.isOriginAllowed('https://app.example.com')).toBe(true);
    expect(deployment.isOriginAllowed('https://other.example.com')).toBe(
      false,
    );
  });
});
