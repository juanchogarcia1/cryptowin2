
import { Router } from 'express';
import { query } from '../db.js';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { v4 as uuidv4 } from 'uuid';

export const router = Router();

function tokenFor(u){
  return jwt.sign({ uid: u.id, email: u.email }, process.env.JWT_SECRET || 'dev', { expiresIn:'7d' });
}

router.post('/register', async (req,res)=>{
  const { email, password, name, sponsorEmail } = req.body;
  if (!email || !password) return res.status(400).json({ error:'Missing email/password' });
  const hash = await bcrypt.hash(password, 10);
  const u = await query('insert into users (id,email,password_hash,name) values ($1,$2,$3,$4) returning id,email', [uuidv4(), email, hash, name||null]);
  const user = u.rows[0];
  // referrals
  let sponsor = null;
  if (sponsorEmail){
    const r = await query('select id from users where email=$1', [sponsorEmail]);
    sponsor = r.rows[0]?.id || null;
  }
  await query('insert into referrals (user_id, sponsor_id, depth) values ($1,$2,$3)', [user.id, sponsor, 0]);
  // initialize boards
  for (let lvl=1; lvl<=12; lvl++){
    await query('insert into board_progress (user_id, level, completed) values ($1,$2,false)', [user.id, lvl]);
  }
  res.json({ token: tokenFor(user) });
});

router.post('/login', async (req,res)=>{
  const { email, password } = req.body;
  const r = await query('select * from users where email=$1', [email]);
  const u = r.rows[0];
  if (!u) return res.status(401).json({ error:'Invalid credentials' });
  const ok = await bcrypt.compare(password, u.password_hash);
  if (!ok) return res.status(401).json({ error:'Invalid credentials' });
  res.json({ token: tokenFor(u) });
});
