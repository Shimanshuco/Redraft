const path = require('node:path');
const { z } = require('zod');

require('dotenv').config({ path: path.join(__dirname, '../../.env'), quiet: true });

const flag = (fallback) =>
  z.enum(['true', 'false', '']).default(fallback).transform((value) => (value || fallback) === 'true');
const optional = z.string().trim().default('');
const secret = z.string().trim().min(32, 'must be a random value with at least 32 characters');

const envSchema = z.object({
  NODE_ENV: z.enum(['development', 'test', 'production']).default('development'),
  PORT: z.coerce.number().int().default(4000),
  CLIENT_URL: z.string().trim().default('http://localhost:5173'),
  TRUST_PROXY: z.coerce.number().int().min(0).default(0),
  JWT_SECRET: secret,
  ENCRYPTION_KEY: z.string().trim().regex(/^[0-9a-f]{64}$/i, 'must be 64 hex characters (32 random bytes)'),
  DATABASE_URL: optional,
  DATABASE_CA_FILE: optional,
  SUPABASE_URL: optional,
  SUPABASE_ANON_KEY: optional,
  SUPABASE_SERVICE_ROLE_KEY: optional,
  ADMIN_NAME: z.string().trim().default('Administrator'),
  ADMIN_EMAIL: optional,
  ADMIN_PASSWORD: optional,
  SEED_SAMPLE_SOURCES: flag('false'),
  OPENAI_API_KEY: optional,
  OPENAI_MODEL: z.string().trim().default('gpt-6-luna'),
  LINKEDIN_CLIENT_ID: optional,
  LINKEDIN_CLIENT_SECRET: optional,
  LINKEDIN_REDIRECT_URI: optional,
  LINKEDIN_API_VERSION: z.string().trim().regex(/^\d{6}$/, 'must look like 202609').default('202609'),
  LINKEDIN_ENABLE_ORGANIZATIONS: flag('false'),
  ENABLE_SCHEDULER: flag('true'),
  COLLECTION_CRON: z.string().trim().default('0 9 * * *'),
  CRON_TIMEZONE: z.string().trim().default('Asia/Kolkata'),
  JOB_SECRET: optional,
});

const parsed = envSchema.safeParse(process.env);
if (!parsed.success) {
  console.error('The settings in backend/.env are not valid:');
  parsed.error.issues.forEach((issue) => console.error(`  ${issue.path.join('.')}: ${issue.message}`));
  process.exit(1);
}

const env = parsed.data;
const isProduction = env.NODE_ENV === 'production';

if (isProduction && !env.DATABASE_URL) {
  console.error('DATABASE_URL is required in production. The local database is only for development.');
  process.exit(1);
}

const clientUrls = env.CLIENT_URL.split(',').map((url) => url.trim().replace(/\/+$/, '')).filter(Boolean);
const mainClientUrl = clientUrls[0];

module.exports = {
  ...env,
  isProduction,
  clientUrls,
  mainClientUrl,
  linkedinRedirectUri: env.LINKEDIN_REDIRECT_URI || `${mainClientUrl}/api/linkedin/callback`,
  useSupabaseAuth: Boolean(env.SUPABASE_URL && env.SUPABASE_ANON_KEY && env.SUPABASE_SERVICE_ROLE_KEY),
  hasOpenAI: Boolean(env.OPENAI_API_KEY),
  hasLinkedIn: Boolean(env.LINKEDIN_CLIENT_ID && env.LINKEDIN_CLIENT_SECRET),
};
