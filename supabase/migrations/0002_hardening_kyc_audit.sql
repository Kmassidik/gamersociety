-- GamerSociety.id Migration 0002: Merchant KYC, Append-Only Audit Logs, Support Tickets, Notifications, Auth Trigger & RPCs

-- 1. Auto-create public.profiles row on auth.users signup (Email or Google OAuth)
CREATE OR REPLACE FUNCTION public.handle_new_auth_user()
RETURNS TRIGGER LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE
  v_handle TEXT;
  v_name TEXT;
BEGIN
  v_handle := LOWER(REGEXP_REPLACE(SPLIT_PART(COALESCE(NEW.email, 'user'), '@', 1), '[^a-z0-9_]', '', 'g'))
    || '_' || SUBSTR(REPLACE(NEW.id::text, '-', ''), 1, 5);
  v_name := COALESCE(NEW.raw_user_meta_data->>'full_name', NEW.raw_user_meta_data->>'name', SPLIT_PART(COALESCE(NEW.email, 'Gamer'), '@', 1));
  INSERT INTO public.profiles (id, handle, name, role)
  VALUES (NEW.id, v_handle, v_name, 'gamer')
  ON CONFLICT (id) DO NOTHING;
  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;
CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE FUNCTION public.handle_new_auth_user();

-- 2. Extend profiles, providers, products & orders for full production parity
ALTER TABLE public.profiles
  ADD COLUMN IF NOT EXISTS avatar_url TEXT,
  ADD COLUMN IF NOT EXISTS last_seen_at TIMESTAMPTZ;

ALTER TABLE public.providers
  ADD COLUMN IF NOT EXISTS slug TEXT UNIQUE,
  ADD COLUMN IF NOT EXISTS priority INTEGER NOT NULL DEFAULT 1;

ALTER TABLE public.orders
  ADD COLUMN IF NOT EXISTS buyer_contact TEXT,
  ADD COLUMN IF NOT EXISTS xendit_refund_id TEXT,
  ADD COLUMN IF NOT EXISTS mayar_invoice_id TEXT,
  ADD COLUMN IF NOT EXISTS mayar_transaction_id TEXT,
  ADD COLUMN IF NOT EXISTS mayar_payment_link TEXT,
  ADD COLUMN IF NOT EXISTS mayar_external_id TEXT UNIQUE,
  ADD COLUMN IF NOT EXISTS invoice_number TEXT UNIQUE,
  ADD COLUMN IF NOT EXISTS expires_at TIMESTAMPTZ;

ALTER TABLE public.orders DROP CONSTRAINT IF EXISTS orders_status_check;
ALTER TABLE public.orders
  ADD CONSTRAINT orders_status_check
  CHECK (status IN ('pending', 'paid', 'processing', 'success', 'failed', 'refunded', 'expired'));

-- 3. Merchant / Creator KYC State Machine
CREATE TABLE IF NOT EXISTS public.merchants (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL UNIQUE REFERENCES public.profiles(id) ON DELETE CASCADE,
  store_name TEXT NOT NULL,
  kyc_status TEXT NOT NULL DEFAULT 'pending_kyc' CHECK (kyc_status IN ('unregistered','pending_kyc','approved','rejected')),
  id_card_number_hash TEXT,
  bank_code TEXT,
  bank_account_number TEXT,
  bank_account_holder TEXT,
  rejection_reason TEXT,
  reviewed_by UUID REFERENCES public.profiles(id),
  reviewed_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

ALTER TABLE public.products
  ADD COLUMN IF NOT EXISTS merchant_id UUID REFERENCES public.merchants(id) ON DELETE SET NULL;

-- 3b. Deduplicated Votes & Distributed Rate Limiter
CREATE TABLE IF NOT EXISTS public.content_votes (
  user_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  target_type TEXT NOT NULL CHECK (target_type IN ('hall_thread', 'meta_build')),
  target_id TEXT NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  PRIMARY KEY (user_id, target_type, target_id)
);

CREATE TABLE IF NOT EXISTS public.rate_limits (
  key TEXT PRIMARY KEY,
  count INTEGER NOT NULL DEFAULT 1,
  window_start TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- 4. Immutable Admin Audit Logs
CREATE TABLE IF NOT EXISTS public.admin_audit_logs (
  id BIGSERIAL PRIMARY KEY,
  actor_id UUID REFERENCES public.profiles(id),
  actor_email TEXT NOT NULL,
  action TEXT NOT NULL,
  target_type TEXT NOT NULL,
  target_id TEXT NOT NULL,
  diff_json JSONB NOT NULL DEFAULT '{}'::jsonb,
  ip_address TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- 5. ISO / Financial Ledger Hardening: Idempotency & Immutability
ALTER TABLE public.withdrawals
  ADD COLUMN IF NOT EXISTS idempotency_key TEXT UNIQUE;

CREATE UNIQUE INDEX IF NOT EXISTS idx_commission_ledger_idempotent
  ON public.commission_ledger(affiliate_id, kind, ref)
  WHERE ref IS NOT NULL;

CREATE OR REPLACE FUNCTION public.reject_immutable_mutation()
RETURNS TRIGGER LANGUAGE plpgsql AS $$
BEGIN
  RAISE EXCEPTION 'Table % is append-only; UPDATE and DELETE are forbidden.', TG_TABLE_NAME;
END;
$$;

DROP TRIGGER IF EXISTS trg_admin_audit_logs_immutable ON public.admin_audit_logs;
CREATE TRIGGER trg_admin_audit_logs_immutable
  BEFORE UPDATE OR DELETE ON public.admin_audit_logs
  FOR EACH ROW EXECUTE FUNCTION public.reject_immutable_mutation();

-- 6. Atomic Promo Code Redemption RPC (matches 0001_init.sql promo_codes columns)
CREATE OR REPLACE FUNCTION public.claim_promo_code(p_code TEXT)
RETURNS TABLE(percent_off INTEGER, max_discount INTEGER, min_spend INTEGER)
LANGUAGE plpgsql SECURITY DEFINER AS $$
BEGIN
  RETURN QUERY
  UPDATE public.promo_codes
  SET used_count = used_count + 1
  WHERE code = UPPER(TRIM(p_code))
    AND active = true
    AND used_count < usage_limit
    AND now() BETWEEN starts_at AND ends_at
  RETURNING promo_codes.percent_off, promo_codes.max_discount, promo_codes.min_spend;
END;
$$;

-- 7. Checkout Funnel Telemetry, Notifications & Support Tickets
CREATE TABLE IF NOT EXISTS public.analytics_events (
  id BIGSERIAL PRIMARY KEY,
  session_id TEXT NOT NULL,
  user_id UUID REFERENCES public.profiles(id) ON DELETE SET NULL,
  event_name TEXT NOT NULL,
  payload JSONB NOT NULL DEFAULT '{}'::jsonb,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS idx_analytics_events_name_time ON public.analytics_events(event_name, created_at DESC);

CREATE TABLE IF NOT EXISTS public.notifications (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  title TEXT NOT NULL,
  body TEXT NOT NULL,
  read_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS idx_notifications_user ON public.notifications(user_id, created_at DESC);

CREATE TABLE IF NOT EXISTS public.support_tickets (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES public.profiles(id) ON DELETE SET NULL,
  order_id TEXT REFERENCES public.orders(id) ON DELETE SET NULL,
  subject TEXT NOT NULL,
  message TEXT NOT NULL,
  status TEXT NOT NULL DEFAULT 'open' CHECK (status IN ('open', 'in_progress', 'resolved', 'closed')),
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- 8. Runtime Feature Flags
CREATE TABLE IF NOT EXISTS public.feature_flags (
  key TEXT PRIMARY KEY,
  enabled BOOLEAN NOT NULL DEFAULT true,
  description TEXT NOT NULL DEFAULT '',
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

INSERT INTO public.feature_flags(key, enabled, description) VALUES
  ('ppob_enabled', true, 'Aktifkan layanan PPOB (PLN, Pulsa, E-Wallet)'),
  ('ai_chat_enabled', false, 'Aktifkan AI Chat Assistant di storefront'),
  ('xendit_qris_enabled', true, 'Aktifkan metode pembayaran QRIS'),
  ('xendit_va_enabled', true, 'Aktifkan metode pembayaran Virtual Account')
ON CONFLICT (key) DO NOTHING;

-- 9. RLS for new tables
ALTER TABLE public.merchants ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.admin_audit_logs ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.analytics_events ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.notifications ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.support_tickets ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.feature_flags ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.content_votes ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.rate_limits ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "content_votes_self_manage" ON public.content_votes;
CREATE POLICY "content_votes_self_manage" ON public.content_votes
  FOR ALL USING (auth.uid() = user_id);

-- 10. Supabase Storage Buckets (idempotent)
INSERT INTO storage.buckets (id, name, public)
VALUES
  ('hall-media', 'hall-media', true),
  ('kyc-docs', 'kyc-docs', false)
ON CONFLICT (id) DO NOTHING;

DROP POLICY IF EXISTS "merchants_self_read" ON public.merchants;
CREATE POLICY "merchants_self_read" ON public.merchants
  FOR SELECT USING (auth.uid() = user_id);

DROP POLICY IF EXISTS "notifications_self_read" ON public.notifications;
CREATE POLICY "notifications_self_read" ON public.notifications
  FOR SELECT USING (auth.uid() = user_id);

DROP POLICY IF EXISTS "support_tickets_self_read" ON public.support_tickets;
CREATE POLICY "support_tickets_self_read" ON public.support_tickets
  FOR SELECT USING (auth.uid() = user_id);

DROP POLICY IF EXISTS "feature_flags_public_read" ON public.feature_flags;
CREATE POLICY "feature_flags_public_read" ON public.feature_flags
  FOR SELECT USING (true);
