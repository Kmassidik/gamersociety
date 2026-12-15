-- GamerSociety.id — Production Postgres Schema (0001_init.sql)
-- Strict RBAC, Row Level Security (RLS), and Append-Only Commission Ledger

create extension if not exists pgcrypto;

-- 1. Profiles (linked 1:1 to auth.users)
create table if not exists public.profiles (
	id uuid primary key references auth.users(id) on delete cascade,
	handle text unique not null,
	name text not null,
	bio text not null default '',
	role text not null default 'gamer' check (role in ('gamer', 'creator', 'ops', 'admin')),
	favorite_games text[] not null default '{}',
	social_links jsonb not null default '{}'::jsonb,
	banned boolean not null default false,
	created_at timestamptz not null default now(),
	updated_at timestamptz not null default now()
);

-- 2. User Login Telemetry (for DAU/MAU Analytics)
create table if not exists public.user_login_events (
	id uuid primary key default gen_random_uuid(),
	user_id uuid not null references public.profiles(id) on delete cascade,
	provider text not null default 'google',
	user_agent text,
	created_at timestamptz not null default now()
);
create index if not exists idx_login_events_created on public.user_login_events(created_at desc);
create index if not exists idx_login_events_user on public.user_login_events(user_id, created_at desc);

-- 3. Pluggable Suppliers / Providers (encrypted API keys)
create table if not exists public.providers (
	id text primary key,
	name text not null,
	kind text not null check (kind in ('manual', 'h2h_webhook')),
	endpoint_url text,
	encrypted_api_key text,
	masked_key text,
	active boolean not null default true,
	created_at timestamptz not null default now()
);

-- 4. Games Catalog
create table if not exists public.games (
	id text primary key,
	slug text unique not null,
	name text not null,
	publisher text not null,
	requires_zone boolean not null default false,
	img text not null,
	active boolean not null default true
);

-- 5. Products (Top Up & PPOB)
create table if not exists public.products (
	id text primary key,
	kind text not null check (kind in ('topup', 'ppob')),
	game_slug text references public.games(slug),
	game_name text,
	requires_zone boolean not null default false,
	provider_id text not null references public.providers(id),
	provider_sku text not null,
	name text not null,
	category text not null,
	base_price integer not null check (base_price >= 0),
	markup integer not null check (markup >= 0),
	old_price integer,
	save_badge text not null default 'Instan',
	rating_label text not null default '9.8/10',
	img text not null,
	active boolean not null default true
);

-- 6. Promo Codes
create table if not exists public.promo_codes (
	code text primary key,
	percent_off integer not null check (percent_off between 1 and 90),
	max_discount integer not null check (max_discount >= 0),
	min_spend integer not null check (min_spend >= 0),
	starts_at timestamptz not null,
	ends_at timestamptz not null,
	usage_limit integer not null check (usage_limit >= 1),
	used_count integer not null default 0 check (used_count >= 0),
	active boolean not null default true
);

-- 7. Orders (Idempotent + Xendit)
create table if not exists public.orders (
	id text primary key,
	idempotency_key text unique,
	user_id uuid references public.profiles(id),
	product_id text not null references public.products(id),
	product_name text not null,
	provider_id text not null references public.providers(id),
	target_id text not null,
	target_zone text,
	base_price integer not null,
	markup integer not null,
	discount integer not null default 0,
	payment_fee integer not null default 0,
	total_price integer not null,
	promo_code text,
	referral_code text,
	payment_method text not null check (payment_method in ('QRIS', 'EWALLET', 'VA')),
	status text not null default 'pending' check (status in ('pending', 'paid', 'processing', 'success', 'failed', 'refunded')),
	xendit_invoice_id text,
	xendit_invoice_url text,
	sn_receipt text,
	failure_reason text,
	created_at timestamptz not null default now(),
	paid_at timestamptz,
	fulfilled_at timestamptz
);
create index if not exists idx_orders_user on public.orders(user_id, created_at desc);
create index if not exists idx_orders_status on public.orders(status, created_at desc);

-- 8. Order Events (Append-Only Audit Trail)
create table if not exists public.order_events (
	id uuid primary key default gen_random_uuid(),
	order_id text not null references public.orders(id) on delete cascade,
	type text not null,
	detail text not null,
	created_at timestamptz not null default now()
);

-- 9. Affiliates
create table if not exists public.affiliates (
	id text primary key,
	user_id uuid references public.profiles(id),
	handle text unique not null,
	name text not null,
	channel text not null,
	code text unique not null,
	tier text not null default 'starter',
	rate_bps integer not null default 500 check (rate_bps between 0 and 2000),
	pin_hash text not null,
	pin_failures integer not null default 0,
	pin_locked_until timestamptz,
	is_pro boolean not null default false,
	pro_expires_at timestamptz,
	created_at timestamptz not null default now()
);

-- 10. Affiliate Daily Aggregates
create table if not exists public.affiliate_daily (
	affiliate_id text not null references public.affiliates(id) on delete cascade,
	day date not null,
	clicks integer not null default 0,
	conversions integer not null default 0,
	gmv integer not null default 0,
	primary key (affiliate_id, day)
);

-- 11. Commission Ledger (STRICTLY APPEND-ONLY — ISO / Audit Law)
create table if not exists public.commission_ledger (
	id text primary key,
	affiliate_id text not null references public.affiliates(id),
	kind text not null check (kind in ('earning', 'adjustment', 'withdrawal', 'reversal')),
	amount integer not null,
	ref text not null,
	created_at timestamptz not null default now()
);
create index if not exists idx_ledger_affiliate on public.commission_ledger(affiliate_id, created_at desc);

create or replace function public.prevent_ledger_mutation()
returns trigger language plpgsql as $$
begin
	raise exception 'commission_ledger is strictly append-only; UPDATE and DELETE are forbidden';
end;
$$;

drop trigger if exists trg_commission_ledger_immutable on public.commission_ledger;
create trigger trg_commission_ledger_immutable
	before update or delete on public.commission_ledger
	for each row execute function public.prevent_ledger_mutation();

-- 12. Payout Accounts & Withdrawals
create table if not exists public.payout_accounts (
	id text primary key,
	affiliate_id text not null references public.affiliates(id) on delete cascade,
	method text not null check (method in ('bank', 'ewallet')),
	bank_or_ewallet text not null,
	account_no text not null,
	account_holder text not null,
	created_at timestamptz not null default now()
);

create table if not exists public.withdrawals (
	id text primary key,
	affiliate_id text not null references public.affiliates(id),
	account_id text not null references public.payout_accounts(id),
	channel text not null check (channel in ('kilat', 'reguler')),
	amount integer not null check (amount >= 50000),
	fee integer not null check (fee >= 0),
	status text not null default 'processing',
	reference text unique not null,
	xendit_payout_id text,
	created_at timestamptz not null default now()
);

-- 13. Community Hall & Meta Builds
create table if not exists public.hall_threads (
	id text primary key,
	game text not null,
	tags text[] not null default '{}',
	author text not null,
	title text not null,
	body text not null,
	media_url text,
	votes integer not null default 0,
	hidden boolean not null default false,
	reports text[] not null default '{}',
	created_at timestamptz not null default now()
);

create table if not exists public.hall_comments (
	id text primary key,
	thread_id text not null references public.hall_threads(id) on delete cascade,
	author text not null,
	body text not null,
	created_at timestamptz not null default now()
);

create table if not exists public.meta_builds (
	id text primary key,
	game text not null,
	patch text not null,
	mode text not null default 'Ranked',
	role text not null,
	rank_range text not null default 'Mythic+',
	tier text not null check (tier in ('S+', 'S', 'A', 'B')),
	win_rate_pct numeric(5,2) not null default 50.0,
	sample_matches integer not null default 0,
	source text not null default 'Community Verified',
	title text not null,
	equipment text[] not null default '{}',
	spell text not null default '',
	emblem text not null default '',
	author text not null,
	votes integer not null default 0,
	status text not null default 'review' check (status in ('draft', 'review', 'published', 'rejected')),
	reject_reason text,
	created_at timestamptz not null default now()
);

create table if not exists public.creator_videos (
	id text primary key,
	affiliate_id text not null references public.affiliates(id) on delete cascade,
	provider text not null check (provider in ('youtube', 'tiktok')),
	url text not null,
	title text not null,
	published_at timestamptz not null default now()
);

-- ============================================================================
-- Row Level Security (RLS) Policies
-- ============================================================================
alter table public.profiles enable row level security;
alter table public.user_login_events enable row level security;
alter table public.providers enable row level security;
alter table public.games enable row level security;
alter table public.products enable row level security;
alter table public.promo_codes enable row level security;
alter table public.orders enable row level security;
alter table public.order_events enable row level security;
alter table public.affiliates enable row level security;
alter table public.affiliate_daily enable row level security;
alter table public.commission_ledger enable row level security;
alter table public.payout_accounts enable row level security;
alter table public.withdrawals enable row level security;
alter table public.hall_threads enable row level security;
alter table public.hall_comments enable row level security;
alter table public.meta_builds enable row level security;
alter table public.creator_videos enable row level security;

-- Public read policies for catalog & community
create policy "Public read active games" on public.games for select using (active = true);
create policy "Public read active products" on public.products for select using (active = true);
create policy "Public read visible hall threads" on public.hall_threads for select using (hidden = false);
create policy "Public read hall comments" on public.hall_comments for select using (true);
create policy "Public read published meta builds" on public.meta_builds for select using (status = 'published');

-- Authenticated user policies (own data only)
create policy "Users read own profile" on public.profiles for select using (auth.uid() = id);
create policy "Users update own profile" on public.profiles for update using (auth.uid() = id);
create policy "Users read own orders" on public.orders for select using (auth.uid() = user_id);
create policy "Users read own affiliate" on public.affiliates for select using (auth.uid() = user_id);
create policy "Users read own ledger" on public.commission_ledger for select using (
	exists (select 1 from public.affiliates a where a.id = affiliate_id and a.user_id = auth.uid())
);
create policy "Users manage own payout accounts" on public.payout_accounts for all using (
	exists (select 1 from public.affiliates a where a.id = affiliate_id and a.user_id = auth.uid())
);
create policy "Users read own withdrawals" on public.withdrawals for select using (
	exists (select 1 from public.affiliates a where a.id = affiliate_id and a.user_id = auth.uid())
);
