
import { Router } from 'express';
import { query } from '../db.js';

export const router = Router();

// Depth counts per user: number of users at exact depth n under that user
router.get('/depth/:userId', async (req,res)=>{
  const { userId } = req.params;
  // NOTE: For demo, a simple recursive CTE to compute depth levels up to 12
  const sql = `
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
    select depth, count(*)-1 as count -- exclude root
    from tree
    group by depth
    order by depth;
  `;
  const r = await query(sql, [userId]);
  res.json(r.rows);
});
