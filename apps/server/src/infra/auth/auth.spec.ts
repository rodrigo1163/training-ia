import { locales } from '@better-auth/i18n';
import type { PrismaService } from '@/infra/database/prisma/prisma.service';
import { createAuth } from './auth';

describe('createAuth', () => {
  it('configures Better Auth errors to use Portuguese translations', () => {
    const auth = createAuth({} as PrismaService, {
      BETTER_AUTH_SECRET: 'a'.repeat(32),
      BETTER_AUTH_URL: 'http://localhost:3333',
      CLIENT_ORIGIN: 'http://localhost:3000',
    });

    const i18nPlugin = auth.options.plugins?.find(
      (plugin) => plugin.id === 'i18n',
    );

    expect(i18nPlugin).toBeDefined();
    expect(i18nPlugin?.options).toMatchObject({
      defaultLocale: 'pt',
      translations: {
        pt: locales.pt,
      },
    });
  });
});
