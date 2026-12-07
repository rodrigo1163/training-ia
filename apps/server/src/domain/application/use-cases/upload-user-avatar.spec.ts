import { UserRepository } from '../repositories/user-repository';
import { User } from '../../enterprise/entities/user';
import { UniqueEntityId } from '@/core/entities/unique-entity-id';
import { FakeUploader } from '../../../../test/storage/fake-uploader';
import { InvalidAvatarFileError } from './errors/invalid-avatar-file-error';
import { UploadUserAvatarUseCase } from './upload-user-avatar';

function makePng(width: number, height: number): Buffer {
  const body = Buffer.alloc(33);
  body.set([137, 80, 78, 71, 13, 10, 26, 10], 0);
  body.writeUInt32BE(13, 8);
  body.write('IHDR', 12, 'ascii');
  body.writeUInt32BE(width, 16);
  body.writeUInt32BE(height, 20);
  return body;
}

class FakeUserRepository extends UserRepository {
  public requests: User[] = [];
  public user = User.create(
    {
      name: 'User',
      email: 'user@example.com',
      emailVerified: true,
    },
    new UniqueEntityId('user-1'),
  );

  async findById(userId: string) {
    if (userId !== this.user.id.toString()) {
      return null;
    }

    return this.user;
  }

  async update(user: User) {
    this.requests.push(user);
  }
}

describe('Upload user avatar', () => {
  it.each([
    ['an unsupported MIME type', 'image/gif', makePng(128, 128), 33],
    ['an oversized file', 'image/png', makePng(128, 128), 2 * 1024 * 1024 + 1],
    [
      'a body whose size does not match the declared size',
      'image/png',
      makePng(128, 128),
      32,
    ],
  ])(
    'rejects %s before uploading or updating the profile',
    async (_case, fileType, body, size) => {
      const uploader = new FakeUploader();
      const userRepository = new FakeUserRepository();
      const useCase = new UploadUserAvatarUseCase(uploader, userRepository);

      const result = await useCase.execute({
        body,
        fileType,
        size,
        userId: 'user-1',
      });

      expect(result.isLeft()).toBe(true);
      if (result.isLeft())
        expect(result.value).toBeInstanceOf(InvalidAvatarFileError);
      expect(uploader.uploads).toHaveLength(0);
      expect(userRepository.requests).toHaveLength(0);
    },
  );

  it('uploads the validated file and saves its public URL in the user profile', async () => {
    const uploader = new FakeUploader();
    const userRepository = new FakeUserRepository();
    const useCase = new UploadUserAvatarUseCase(uploader, userRepository);
    const body = makePng(128, 128);

    const result = await useCase.execute({
      body,
      fileType: 'image/png',
      size: body.length,
      userId: 'user-1',
    });

    expect(result.isRight()).toBe(true);
    expect(uploader.uploads[0]).toMatchObject({
      body,
      contentType: 'image/png',
      key: expect.stringMatching(/^user-avatars\/user-1\/[\da-f-]+\.png$/),
    });
    expect(userRepository.requests[0]?.id.toString()).toBe('user-1');
    expect(userRepository.requests[0]?.image).toEqual(
      expect.stringContaining('user-avatars/user-1/'),
    );
    if (result.isRight()) {
      expect(result.value.imageUrl).toBe(userRepository.requests[0]?.image);
    }
  });
});
