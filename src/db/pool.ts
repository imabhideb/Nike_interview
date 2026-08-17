import { Pool } from 'pg';
import { env } from '../config/env';
export const pool = new Pool({ connectionString: env.DATABASE_URL, max: env.DB_POOL_MAX });
