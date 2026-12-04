import { ResourceNotFoundError } from '@/core/errors/errors/resource-not-found-error';
import { FakeUploader } from '../../../../test/storage/fake-uploader';
import { GetPublicOrganizationLogoUseCase } from './get-public-organization-logo';

describe('GetPublicOrganizationLogoUseCase', () => {
  it('downloads a valid public organization logo key', async () => {
    const uploader = new FakeUploader();
    const body = Buffer.from('logo');
    await uploader.upload({
      key: 'organization-logos/org-1/logo.png',
      contentType: 'image/png',
      body,
    });

    const result = await new GetPublicOrganizationLogoUseCase(uploader).execute(
      'organization-logos/org-1/logo.png',
    );

    expect(result.isRight()).toBe(true);
    if (result.isLeft()) throw result.value;
    expect(result.value).toEqual({ body, contentType: 'image/png' });
  });

  it.each([undefined, 'other/file.png', 'organization-logos/org-1/missing.png'])(
    'rejects an invalid or missing logo key: %s',
    async (key) => {
      const uploader = new FakeUploader();
      const result = await new GetPublicOrganizationLogoUseCase(uploader).execute(key);

      expect(result.isLeft()).toBe(true);
      if (result.isRight()) throw new Error('Expected a missing logo error.');
      expect(result.value).toBeInstanceOf(ResourceNotFoundError);
    },
  );
});
