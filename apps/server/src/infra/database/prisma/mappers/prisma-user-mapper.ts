import { UniqueEntityId } from '@/core/entities/unique-entity-id';
import { User } from '@/domain/enterprise/entities/user';
import type {
  Prisma,
  User as PrismaUser,
} from '../../../../../prisma/generated/prisma/client';

export class PrismaUserMapper {
  static toDomain(raw: PrismaUser): User {
    return User.create(
      {
        name: raw.name,
        email: raw.email,
        emailVerified: raw.emailVerified,
        image: raw.image,
        createdAt: raw.createdAt,
        updatedAt: raw.updatedAt,
      },
      new UniqueEntityId(raw.id),
    );
  }

  static toPrismaUpdate(user: User): Prisma.UserUncheckedUpdateInput {
    return {
      name: user.name,
      email: user.email,
      emailVerified: user.emailVerified,
      image: user.image,
      updatedAt: user.updatedAt,
    };
  }
}
