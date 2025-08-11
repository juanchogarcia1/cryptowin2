
import { Router } from 'express';
import { query } from '../db.js';
import { v4 as uuidv4 } from 'uuid';

export const router = Router();

// Create a deposit intent (assign address/memo in real life)
router.post('/deposit-intent', async (req,res)=>{
  const { userId, amount } = req.body;
  if (!userId || !amount) return res.status(400).json({ error:'Missing userId/amount' });
  // Demo: record intent (no blockchain)
  await query(`insert into transactions (id,user_id,type,amount_usdt,fee_usdt,tx_ref,meta)
               values ($1,$2,'deposit',$3,$4,$5,$6)`,
               [uuidv4(), userId, amount, amount*0.05, null, { network:'TRC20' }]);
  res.json({ ok:true, note:'Intent created. In production assign TRC20 address/memo.' });
});

// Webhook placeholder for TRON confirmations
router.post('/tron/webhook', async (req,res)=>{
  // TODO: validate signature and parse tx; find user by memo/ref; mark confirmed; credit balance
  res.json({ ok:true });
});

// Withdrawal request
router.post('/withdraw', async (req,res)=>{
  const { userId, amount, address } = req.body;
  if (!userId || !amount || !address) return res.status(400).json({ error:'Missing userId/amount/address' });
  if (amount < 10) return res.status(400).json({ error:'Minimum withdrawal is 10 USDT' });
  await query(`insert into transactions (id,user_id,type,amount_usdt,fee_usdt,tx_ref,meta)
               values ($1,$2,'withdraw',$3,$4,$5,$6)`,
               [uuidv4(), userId, amount, amount*0.05, null, { address }]);
  res.json({ ok:true, note:'Withdrawal requested (demo). In production, queue a job to send on-chain.' });
});
