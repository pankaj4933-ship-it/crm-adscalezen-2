-- Migration 046: Payment Consent & Audit Proofs table
-- Stores immutable audit proof for every verified paid transaction across:
--   meta_ads_setup, quality_leads, and subscription plans.

CREATE TABLE IF NOT EXISTS public.payment_audit_proofs (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  proof_id text NOT NULL,
  invoice_number text NOT NULL,
  service_type text NOT NULL CHECK (service_type IN ('meta_ads_setup', 'quality_leads', 'subscription')),
  package_id text NOT NULL,
  package_name text NOT NULL,
  razorpay_payment_id text NOT NULL UNIQUE,
  razorpay_order_id text NOT NULL,
  customer_name text NOT NULL,
  customer_email text NOT NULL,
  customer_phone text,
  business_name text,
  base_amount numeric(12, 2) NOT NULL,
  fee_tax_buffer numeric(12, 2) NOT NULL DEFAULT 0,
  total_paid numeric(12, 2) NOT NULL,
  fee_percent numeric(6, 3) NOT NULL DEFAULT 2.000,
  gst_percent numeric(6, 3) NOT NULL DEFAULT 18.000,
  currency text NOT NULL DEFAULT 'INR',
  consent_accepted boolean NOT NULL DEFAULT true,
  signature_verified boolean NOT NULL DEFAULT true,
  policy_version text NOT NULL DEFAULT 'v2.0-2026-12',
  terms_version text NOT NULL,
  ist_timestamp text NOT NULL,
  ip_address text,
  user_agent text,
  user_id uuid REFERENCES auth.users(id) ON DELETE SET NULL,
  account_id uuid,
  raw_proof jsonb NOT NULL DEFAULT '{}'::jsonb,
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_payment_audit_proofs_service_type
  ON public.payment_audit_proofs (service_type);

CREATE INDEX IF NOT EXISTS idx_payment_audit_proofs_created_at
  ON public.payment_audit_proofs (created_at DESC);

CREATE INDEX IF NOT EXISTS idx_payment_audit_proofs_order_id
  ON public.payment_audit_proofs (razorpay_order_id);

CREATE INDEX IF NOT EXISTS idx_payment_audit_proofs_email
  ON public.payment_audit_proofs (customer_email);

ALTER TABLE public.payment_audit_proofs ENABLE ROW LEVEL SECURITY;

-- Users can read their own proofs when signed in
DROP POLICY IF EXISTS "Users can view own payment proofs" ON public.payment_audit_proofs;
CREATE POLICY "Users can view own payment proofs"
  ON public.payment_audit_proofs
  FOR SELECT
  TO authenticated
  USING (
    auth.uid() = user_id
    OR EXISTS (
      SELECT 1 FROM public.profiles p
      WHERE p.user_id = auth.uid() AND p.is_super_admin = true
    )
  );
