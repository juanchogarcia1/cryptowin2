
import 'dotenv/config';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { query } from './db.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

async function run(){
  const files = fs.readdirSync(path.join(__dirname,'migrations')).filter(f=>f.endsWith('.sql')).sort();
  for (const f of files){
    const sql = fs.readFileSync(path.join(__dirname,'migrations',f), 'utf-8');
    console.log('Running', f);
    await query(sql);
  }
  console.log('Done');
  process.exit(0);
}
run().catch(e=>{ console.error(e); process.exit(1); });
