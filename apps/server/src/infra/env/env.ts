import z from 'zod';

export const envSchema = z.object({
  NODE_ENV: z
    .enum(['development', 'production', 'test'])
    .default('development'),
  DATABASE_URL: z.string().url().startsWith('postgresql://'),
  REDIS_URL: z.string().url().startsWith('redis://'),
  RABBITMQ_URL: z.string().url().startsWith('amqp://'),
  OPENROUTER_API_KEY: z.string().min(1),
  CLOUDFLARE_ACCOUNT_ID: z.string().min(1),
  AWS_BUCKET_NAME: z.string().min(1),
  AWS_ACCESS_KEY_ID: z.string().min(1),
  AWS_SECRET_ACCESS_KEY: z.string().min(1),
  PUBLIC_STORAGE_URL: z.preprocess(
    (value) => (value === '' ? undefined : value),
    z.url().optional(),
  ),
  HOST: z.string().default('0.0.0.0'),
  PORT: z.coerce.number().int().positive().default(3333),
  BETTER_AUTH_SECRET: z.string().min(32),
  BETTER_AUTH_URL: z.url(),
  CLIENT_ORIGIN: z.url(),
  STRIPE_SECRET_KEY: z.preprocess(
    (value) => (value === '' ? undefined : value),
    z.string().min(1).optional(),
  ),
  STRIPE_WEBHOOK_SECRET: z.preprocess(
    (value) => (value === '' ? undefined : value),
    z.string().min(1).optional(),
  ),
  STRIPE_API_VERSION: z.preprocess(
    (value) => (value === '' ? undefined : value),
    z.string().min(1).optional(),
  ),
  STRIPE_CHECKOUT_SUCCESS_URL: z.url().default('http://localhost:3000/billing'),
  STRIPE_CHECKOUT_CANCEL_URL: z.url().default('http://localhost:3000/billing'),
  STRIPE_PORTAL_RETURN_URL: z.url().default('http://localhost:3000/billing'),
  STRIPE_PAST_DUE_GRACE_DAYS: z.coerce.number().int().positive().default(3),
  STRIPE_PRICE_FREE_MONTH: z.string().default(''),
  STRIPE_PRICE_FREE_YEAR: z.string().default(''),
  STRIPE_PRICE_BASIC_MONTH: z.string().default(''),
  STRIPE_PRICE_BASIC_YEAR: z.string().default(''),
  STRIPE_PRICE_STANDARD_MONTH: z.string().default(''),
  STRIPE_PRICE_STANDARD_YEAR: z.string().default(''),
  STRIPE_PRICE_PREMIUM_MONTH: z.string().default(''),
  STRIPE_PRICE_PREMIUM_YEAR: z.string().default(''),
  STRIPE_PRICE_ENTERPRISE_MONTH: z.string().default(''),
  STRIPE_PRICE_ENTERPRISE_YEAR: z.string().default(''),
});

export type Env = z.infer<typeof envSchema>;
