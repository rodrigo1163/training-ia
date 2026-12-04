import { NestFactory } from '@nestjs/core'
import { AppModule } from './app.module';
import { EnvService } from '@/infra/env/env.service'
import { configureCors } from '@/infra/http/cors'
import { BillingQuotaExceptionFilter } from '@/infra/http/filters/billing-quota-exception.filter';

async function bootstrap() {
  const app = await NestFactory.create(AppModule, { rawBody: true });
  app.useGlobalFilters(new BillingQuotaExceptionFilter());
  app.enableShutdownHooks();
  const envService = app.get(EnvService)
  const port = envService.get('PORT')
  const host = envService.get('HOST')
  const origin = envService.get('CLIENT_ORIGIN')

  configureCors(app, origin)

  await app.listen(port, host);
}
bootstrap();
