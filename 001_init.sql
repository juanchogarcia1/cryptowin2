
-- Users
create table if not exists users (
  id uuid primary key default gen_random_uuid(),
  email text unique not null,
  password_hash text not null,
  name text,
  created_at timestamptz not null default now()
);

-- Referrals tree
create table if not exists referrals (
  user_id uuid primary key references users(id) on delete cascade,
  sponsor_id uuid references users(id) on delete set null,
  depth int not null default 0
);

-- Boards progression (12 levels)
create table if not exists board_progress (
  user_id uuid references users(id) on delete cascade,
  level int not null check(level between 1 and 12),
  completed boolean not null default false,
  completed_at timestamptz,
  primary key (user_id, level)
);

-- Transactions
create table if not exists transactions (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references users(id) on delete set null,
  type text not null check (type in ('deposit','withdraw','commission','reinvestment')),
  amount_usdt numeric(18,6) not null,
  fee_usdt numeric(18,6) not null default 0,
  tx_ref text,           -- hash tron u otro id
  meta jsonb,
  created_at timestamptz not null default now()
);

-- Payouts 25% (mesas pares)
create table if not exists payouts (
  user_id uuid references users(id) on delete cascade,
  level int not null,
  amount_usdt numeric(18,6) not null,
  created_at timestamptz not null default now(),
  primary key (user_id, level)
);

-- Admin messages
create table if not exists admin_messages (
  id uuid primary key default gen_random_uuid(),
  subject text not null,
  body text not null,
  created_at timestamptz not null default now()
);
