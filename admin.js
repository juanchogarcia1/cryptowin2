
import { Router } from 'express';
import { query } from '../db.js';

export const router = Router();

router.post('/message', async (req,res)=>{
  const { subject, body } = req.body;
  if (!subject || !body) return res.status(400).json({ error:'Missing subject/body' });
  await query('insert into admin_messages (subject, body) values ($1,$2)', [subject, body]);
  res.json({ ok:true });
});
