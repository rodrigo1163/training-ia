import { Controller, Get } from '@nestjs/common';

import { GetBillingPlansUseCase } from '@/domain/application/use-cases/get-billing-plans';

@Controller('billing')
export class GetBillingPlansController {
  constructor(private readonly getBillingPlans: GetBillingPlansUseCase) { }

  @Get('plans')
  async handle() {
    const { plans } = await this.getBillingPlans.execute();

    return { plans };
  }
}
