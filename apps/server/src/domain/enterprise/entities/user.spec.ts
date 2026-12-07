import { UniqueEntityId } from '@/core/entities/unique-entity-id';
import { User } from './user';

describe('User', () => {
  it('creates a user with nullable image and timestamps', () => {
    const user = User.create(
      {
        name: 'User',
        email: 'user@example.com',
        emailVerified: true,
      },
      new UniqueEntityId('user-1'),
    );

    expect(user.id.toString()).toBe('user-1');
    expect(user.image).toBeNull();
    expect(user.createdAt).toBeInstanceOf(Date);
    expect(user.updatedAt).toEqual(user.createdAt);
  });

  it('updates the image and timestamp', () => {
    const updatedAt = new Date('2026-01-01T00:00:00.000Z');
    const user = User.create({
      name: 'User',
      email: 'user@example.com',
      emailVerified: true,
      updatedAt,
    });

    user.image = 'https://example.com/avatar.png';

    expect(user.image).toBe('https://example.com/avatar.png');
    expect(user.updatedAt.getTime()).toBeGreaterThan(updatedAt.getTime());
  });
});
