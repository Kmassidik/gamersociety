-- GamerSociety.id Migration 0002: Merchant KYC, Append-Only Ledger, Audit Logs, Analytics & Feature Flags

-- 1. Merchant / Creator KYC State Machine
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

-- 2. Immutable Admin Audit Logs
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

-- 3. ISO / Financial Ledger Hardening: Idempotency & Immutability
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

DROP TRIGGER IF EXISTS trg_commission_ledger_immutable ON public.commission_ledger;
CREATE TRIGGER trg_commission_ledger_immutable
  BEFORE UPDATE OR DELETE ON public.commission_ledger
  FOR EACH ROW EXECUTE FUNCTION public.reject_immutable_mutation();

DROP TRIGGER IF EXISTS trg_admin_audit_logs_immutable ON public.admin_audit_logs;
CREATE TRIGGER trg_admin_audit_logs_immutable
  BEFORE UPDATE OR DELETE ON public.admin_audit_logs
  FOR EACH ROW EXECUTE FUNCTION public.reject_immutable_mutation();

-- 4. Atomic Promo Code Redemption RPC (prevents race conditions on usage_limit)
CREATE OR REPLACE FUNCTION public.claim_promo_code(p_code TEXT)
RETURNS TABLE(discount_type TEXT, discount_value BIGINT, min_spend BIGINT)
LANGUAGE plpgsql SECURITY DEFINER AS $$
BEGIN
  RETURN QUERY
  UPDATE public.promo_codes
  SET used_count = used_count + 1
  WHERE code = UPPER(TRIM(p_code))
    AND active = true
    AND used_count < usage_limit
    AND now() BETWEEN starts_at AND ends_at
  RETURNING promo_codes.discount_type, promo_codes.discount_value, promo_codes.min_spend;
END;
$$;

-- 5. DAU/MAU Auth Events & Checkout Funnel Telemetry
CREATE TABLE IF NOT EXISTS public.auth_events (
  id BIGSERIAL PRIMARY KEY,
  user_id UUID REFERENCES public.profiles(id) ON DELETE SET NULL,
  event_type TEXT NOT NULL CHECK (event_type IN ('login','signup','logout')),
  provider TEXT NOT NULL DEFAULT 'password',
  ip_address TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS idx_auth_events_created_at ON public.auth_events(created_at DESC);

CREATE TABLE IF NOT EXISTS public.analytics_events (
  id BIGSERIAL PRIMARY KEY,
  session_id TEXT NOT NULL,
  user_id UUID REFERENCES public.profiles(id) ON DELETE SET NULL,
  event_name TEXT NOT NULL,
  payload JSONB NOT NULL DEFAULT '{}'::jsonb,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS idx_analytics_events_name_time ON public.analytics_events(event_name, created_at DESC);

-- 6. Runtime Feature Flags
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

-- 7. RLS for new tables
ALTER TABLE public.merchants ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.admin_audit_logs ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.feature_flags ENABLE ROW LEVEL SECURITY;

CREATE POLICY "merchants_self_read" ON public.merchants
  FOR SELECT USING (auth.uid() = user_id);

CREATE POLICY "feature_flags_public_read" ON public.feature_flags
  FOR SELECT USING (true);
