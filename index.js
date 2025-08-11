
import 'dotenv/config';
import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import { router as auth } from './routes/auth.js';
import { router as referrals } from './routes/referrals.js';
import { router as payments } from './routes/payments.js';
import { router as boards } from './routes/boards.js';
import { router as admin } from './routes/admin.js';

const app = express();
app.use(helmet());
app.use(cors({ origin: process.env.CORS_ORIGIN?.split(',') || '*'}));
app.use(express.json());

app.get('/health', (_req,res)=> res.json({ ok:true, time:new Date().toISOString() }));

app.use('/auth', auth);
app.use('/referrals', referrals);
app.use('/payments', payments);
app.use('/boards', boards);
app.use('/admin', admin);

// 404
app.use((req,res)=> res.status(404).json({ error:'Not found' }));

const port = process.env.PORT || 4000;
app.listen(port, ()=> console.log(`CryptoWin API listening on :${port}`));
