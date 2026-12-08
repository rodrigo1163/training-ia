import type { Organization } from '../../enterprise/entities/organization';

export abstract class OrganizationRepository {
  abstract findById(id: string): Promise<Organization | null>;

  abstract findBySlug(slug: string): Promise<Organization | null>;

  abstract update(organization: Organization): Promise<void>;
}
