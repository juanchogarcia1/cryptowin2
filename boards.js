
import { Router } from 'express';
import { query } from '../db.js';

export const router = Router();

// Returns required people by level (2^level), current depth counts, and completion status
router.get('/status/:userId', async (req,res)=>{
  const { userId } = req.params;
  const rDepth = await query(`
    with recursive tree as (
      select r.user_id, r.sponsor_id, 0 as depth
      from referrals r
      where r.user_id = $1
      union all
      select r.user_id, r.sponsor_id, t.depth + 1
      from referrals r
      join tree t on r.sponsor_id = t.user_id
      where t.depth < 12
    )
    select depth, count(*)-1 as count
    from tree group by depth order by depth;
  `, [userId]);
  const depth = Array.from({length:13}).map((_,i)=> rDepth.rows.find(x=>x.depth===i)?.count || 0);

  const rProg = await query('select level, completed from board_progress where user_id=$1 order by level', [userId]);
  const prog = rProg.rows;

  const out = [];
  for (let lvl=1; lvl<=12; lvl++){
    const req = Math.pow(2, lvl); // required at that depth
    const have = depth[lvl] || 0;
    const missing = Math.max(0, req - have);
    const completed = prog.find(p=>p.level===lvl)?.completed || false;
    out.push({ level:lvl, required:req, have, missing, completed });
  }
  res.json(out);
});
