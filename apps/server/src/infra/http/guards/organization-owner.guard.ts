import { CanActivate, ExecutionContext, ForbiddenException, Injectable } from '@nestjs/common';
import type { OrganizationRequest } from './organization.guard';

@Injectable()
export class OrganizationOwnerGuard implements CanActivate {
  canActivate(context: ExecutionContext) {
    const request = context.switchToHttp().getRequest<OrganizationRequest>();
    if (request.organizationMember?.role !== 'owner') {
      throw new ForbiddenException({
        code: 'billing_owner_required',
        message: 'Somente o proprietário da organização pode gerenciar billing.',
      });
    }
    return true;
  }
}
