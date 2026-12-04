import { ResourceNotFoundError } from '@/core/errors/errors/resource-not-found-error';
import { FakeUploader } from '../../../../test/storage/fake-uploader';
import { GetPublicUserAvatarUseCase } from './get-public-user-avatar';

describe('GetPublicUserAvatarUseCase', () => {
  it('downloads a valid public avatar key', async () => {
    const uploader = new FakeUploader();
    const body = Buffer.from('avatar');
    await uploader.upload({
      key: 'user-avatars/user-1/avatar.webp',
      contentType: 'image/webp',
      body,
    });

    const result = await new GetPublicUserAvatarUseCase(uploader).execute(
      'user-avatars/user-1/avatar.webp',
    );

    expect(result.isRight()).toBe(true);
    if (result.isLeft()) throw result.value;
    expect(result.value).toEqual({ body, contentType: 'image/webp' });
  });

  it.each([undefined, 'other/file.webp', 'user-avatars/user-1/missing.webp'])(
    'rejects an invalid or missing avatar key: %s',
    async (key) => {
      const uploader = new FakeUploader();
      const result = await new GetPublicUserAvatarUseCase(uploader).execute(key);

      expect(result.isLeft()).toBe(true);
      if (result.isRight()) throw new Error('Expected a missing avatar error.');
      expect(result.value).toBeInstanceOf(ResourceNotFoundError);
    },
  );
});
