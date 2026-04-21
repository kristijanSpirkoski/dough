import { drizzle } from 'drizzle-orm/postgres-js';
import postgres from 'postgres';
import * as schema from './schema';

const client = postgres({
  host: 'aws-0-eu-west-1.pooler.supabase.com',
  port: 6543,
  database: 'postgres',
  username: 'postgres.emqnvejhmbnoexgbfkbj',
  password: process.env.SUPABASE_PASSWORD || '',
  ssl: 'require',
});

export const db = drizzle(client, { schema });
