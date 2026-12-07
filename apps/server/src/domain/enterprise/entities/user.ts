import { Entity } from '@/core/entities/entity';
import { UniqueEntityId } from '@/core/entities/unique-entity-id';
import type { Optional } from '@/core/types/optional';

export interface UserProps {
  name: string;
  email: string;
  emailVerified: boolean;
  image: string | null;
  createdAt: Date;
  updatedAt: Date;
}

export class User extends Entity<UserProps> {
  get name() {
    return this.props.name;
  }

  get email() {
    return this.props.email;
  }

  get emailVerified() {
    return this.props.emailVerified;
  }

  get image() {
    return this.props.image;
  }

  private touch() {
    this.props.updatedAt = new Date();
  }

  set image(image: string | null) {
    this.props.image = image;
    this.touch();
  }

  get createdAt() {
    return this.props.createdAt;
  }

  get updatedAt() {
    return this.props.updatedAt;
  }

  static create(
    props: Optional<UserProps, 'image' | 'createdAt' | 'updatedAt'>,
    id?: UniqueEntityId,
  ) {
    const createdAt = props.createdAt ?? new Date();

    return new User(
      {
        ...props,
        image: props.image ?? null,
        createdAt,
        updatedAt: props.updatedAt ?? createdAt,
      },
      id,
    );
  }
}
