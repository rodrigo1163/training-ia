import type { User } from '../../enterprise/entities/user';

export abstract class UserRepository {
  abstract findById(userId: string): Promise<User | null>;
  abstract update(user: User): Promise<void>;
}
