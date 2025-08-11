
import pg from 'pg';
const { Pool } = pg;

export const pool = new Pool({
  connectionString: process.env.DATABASE_URL,
  ssl: process.env.PGSSL==='1' ? { rejectUnauthorized: false } : false
});

export async function query(q, params){
  const c = await pool.connect();
  try {
    const r = await c.query(q, params);
    return r;
  } finally {
    c.release();
  }
}
