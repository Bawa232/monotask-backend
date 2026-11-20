import {drizzle} from "drizzle-orm/node-postgres";
import {Pool} from 'pg';

const pool = new Pool({
    connectionString: process.env.DATABASE_URL,
    connectionTimeoutMillis: 1000 * 60 * 15,
    max: 10
});


export const db = drizzle(pool);