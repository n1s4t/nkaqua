import pg from 'pg';
import { readFileSync } from 'node:fs';

export function database() {
  const url = new URL(process.env.POSTGRES_URL);
  url.searchParams.delete('sslmode');
  return new pg.Client({
    connectionString: url.toString(),
    connectionTimeoutMillis: 15000,
    ssl: { rejectUnauthorized: true, ca: readFileSync(process.env.SUPABASE_CA_FILE || '.work/supabase-ca.crt', 'utf8') },
  });
}
