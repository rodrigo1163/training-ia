import { randomUUID } from 'node:crypto';
import { Injectable } from '@nestjs/common';
import { UniqueEntityId } from '@/core/entities/unique-entity-id';
import {
  Organization,
  type OrganizationProps,
} from '../../src/domain/enterprise/entities/organization';
import { PrismaOrganizationMapper } from '../../src/infra/database/prisma/mappers/prisma-organization-mapper';
import { PrismaService } from '../../src/infra/database/prisma/prisma.service';
import { InMemoryOrganizationRepository } from '../repositories/in-memory-organization-repository';

export function makeOrganization(
  override: Partial<OrganizationProps> = {},
  id?: UniqueEntityId,
) {
  const suffix = randomUUID();

  return Organization.create(
    {
      name: `Organization ${suffix}`,
      slug: `organization-${suffix}`,
      ...override,
    },
    id,
  );
}

export function makeOrganizations() {
  const organizations = new InMemoryOrganizationRepository();
  organizations.items.push(
    makeOrganization({ slug: 'organization-1' }, new UniqueEntityId('org-1')),
  );

  return organizations;
}

@Injectable()
export class OrganizationFactory {
  constructor(private readonly prisma: PrismaService) {}

  async makePrismaOrganization(
    data: Partial<OrganizationProps> = {},
    id?: UniqueEntityId,
  ): Promise<Organization> {
    const organization = makeOrganization(data, id);

    await this.prisma.organization.create({
      data: PrismaOrganizationMapper.toPrisma(organization),
    });

    return organization;
  }
}
