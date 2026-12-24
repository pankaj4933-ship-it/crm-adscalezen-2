import { createClient, type SupabaseClient } from '@supabase/supabase-js';
import {
  BUSINESS_INFO,
  RAZORPAY_FEE_CONFIG,
  TERMS_VERSION,
  formatInr,
  type PaidServiceType,
} from './config';
import type { InvoiceData } from './pdf-invoice';

export interface PaymentAuditProof {
  proofId: string;
  invoiceNumber: string;
  serviceType: PaidServiceType;
  packageId: string;
  packageName: string;
  razorpayPaymentId: string;
  razorpayOrderId: string;
  customerName: string;
  customerEmail: string;
  customerPhone: string;
  businessName: string;
  baseAmount: number;
  feeTaxBuffer: number;
  totalPaid: number;
  feePercent: number;
  gstOnFeePercent: number;
  currency: 'INR';
  consentAccepted: true;
  signatureVerified: boolean;
  policyVersion: string;
  termsVersion: string;
  istTimestamp: string;
  isoTimestamp: string;
  ipAddress: string;
  userAgent: string;
  metadata?: Record<string, unknown>;
}

export interface PersistProofResult {
  dbSaved: boolean;
  dbError?: string;
  jsonCsvSaved: boolean;
  jsonCsvError?: string;
  emailStatus: 'sent' | 'skipped_unconfigured' | 'failed';
  emailError?: string;
}

export function formatIstTimestamp(date: Date = new Date()): string {
  return (
    new Intl.DateTimeFormat('en-IN', {
      timeZone: 'Asia/Kolkata',
      year: 'numeric',
      month: 'short',
      day: '2-digit',
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit',
      hour12: true,
    }).format(date) + ' IST'
  );
}

export function extractRequestMeta(request: Request): {
  ipAddress: string;
  userAgent: string;
} {
  const cfIp = request.headers.get('cf-connecting-ip');
  const forwarded = request.headers.get('x-forwarded-for');
  const realIp = request.headers.get('x-real-ip');

  const rawIp =
    cfIp ||
    (forwarded ? forwarded.split(',')[0].trim() : null) ||
    realIp ||
    'unknown';

  const userAgent = request.headers.get('user-agent') || 'unknown';
  return {
    ipAddress: rawIp.slice(0, 128),
    userAgent: userAgent.slice(0, 500),
  };
}

export function buildPaymentAuditProof(input: {
  serviceType: PaidServiceType;
  packageId: string;
  packageName: string;
  razorpayPaymentId: string;
  razorpayOrderId: string;
  customerName?: string;
  customerEmail?: string;
  customerPhone?: string;
  businessName?: string;
  baseAmount: number;
  feeTaxBuffer: number;
  totalPaid: number;
  feePercent?: number;
  gstOnFeePercent?: number;
  ipAddress: string;
  userAgent: string;
  termsVersion?: string;
  metadata?: Record<string, unknown>;
}): PaymentAuditProof {
  const now = new Date();
  const shortSuffix = input.razorpayPaymentId
    .replace(/[^a-zA-Z0-9]/g, '')
    .slice(-6)
    .toUpperCase();
  const datePart = now
    .toISOString()
    .slice(0, 10)
    .replace(/-/g, '');

  return {
    proofId: `PRF-${datePart}-${shortSuffix || Date.now().toString().slice(-6)}`,
    invoiceNumber: `ASZ-${datePart}-${shortSuffix || Date.now().toString().slice(-6)}`,
    serviceType: input.serviceType,
    packageId: input.packageId,
    packageName: input.packageName,
    razorpayPaymentId: input.razorpayPaymentId,
    razorpayOrderId: input.razorpayOrderId,
    customerName: (input.customerName || 'Customer').trim(),
    customerEmail: (input.customerEmail || '').trim(),
    customerPhone: (input.customerPhone || '').trim(),
    businessName: (input.businessName || '').trim(),
    baseAmount: input.baseAmount,
    feeTaxBuffer: input.feeTaxBuffer,
    totalPaid: input.totalPaid,
    feePercent: input.feePercent ?? RAZORPAY_FEE_CONFIG.platformFeePercent,
    gstOnFeePercent: input.gstOnFeePercent ?? RAZORPAY_FEE_CONFIG.gstOnFeePercent,
    currency: 'INR',
    consentAccepted: true,
    signatureVerified: true,
    policyVersion: input.termsVersion || TERMS_VERSION,
    termsVersion: input.termsVersion || TERMS_VERSION,
    istTimestamp: formatIstTimestamp(now),
    isoTimestamp: now.toISOString(),
    ipAddress: input.ipAddress,
    userAgent: input.userAgent,
    metadata: input.metadata || {},
  };
}

export function proofToInvoiceData(proof: PaymentAuditProof): InvoiceData {
  return {
    invoiceNumber: proof.invoiceNumber,
    proofId: proof.proofId,
    serviceType: proof.serviceType,
    packageName: proof.packageName,
    razorpayPaymentId: proof.razorpayPaymentId,
    razorpayOrderId: proof.razorpayOrderId,
    customerName: proof.customerName,
    customerEmail: proof.customerEmail,
    customerPhone: proof.customerPhone,
    businessName: proof.businessName,
    baseAmount: proof.baseAmount,
    feeTaxBuffer: proof.feeTaxBuffer,
    feePercent: proof.feePercent,
    gstOnFeePercent: proof.gstOnFeePercent,
    totalPaid: proof.totalPaid,
    currency: proof.currency,
    istTimestamp: proof.istTimestamp,
    ipAddress: proof.ipAddress,
    userAgent: proof.userAgent,
    termsVersion: proof.termsVersion,
    policyVersion: proof.policyVersion,
    signatureVerified: proof.signatureVerified,
    consentAccepted: proof.consentAccepted,
  };
}

export function csvEscape(value: unknown): string {
  const str = String(value ?? '');
  if (/[",\n\r]/.test(str)) {
    return `"${str.replace(/"/g, '""')}"`;
  }
  return str;
}

export const PROOF_CSV_HEADERS = [
  'proof_id',
  'invoice_number',
  'service_type',
  'package_id',
  'package_name',
  'razorpay_payment_id',
  'razorpay_order_id',
  'customer_name',
  'customer_email',
  'customer_phone',
  'business_name',
  'base_amount_inr',
  'fee_tax_buffer_inr',
  'total_paid_inr',
  'currency',
  'consent_accepted',
  'signature_verified',
  'policy_version',
  'terms_version',
  'ist_timestamp',
  'iso_timestamp',
  'ip_address',
  'user_agent',
] as const;

export function proofToCsvRow(proof: PaymentAuditProof): string {
  return [
    proof.proofId,
    proof.invoiceNumber,
    proof.serviceType,
    proof.packageId,
    proof.packageName,
    proof.razorpayPaymentId,
    proof.razorpayOrderId,
    proof.customerName,
    proof.customerEmail,
    proof.customerPhone,
    proof.businessName,
    proof.baseAmount,
    proof.feeTaxBuffer,
    proof.totalPaid,
    proof.currency,
    proof.consentAccepted,
    proof.signatureVerified,
    proof.policyVersion,
    proof.termsVersion,
    proof.istTimestamp,
    proof.isoTimestamp,
    proof.ipAddress,
    proof.userAgent,
  ]
    .map(csvEscape)
    .join(',');
}

export function proofsToCsv(proofs: PaymentAuditProof[]): string {
  return [PROOF_CSV_HEADERS.join(','), ...proofs.map(proofToCsvRow)].join('\n');
}

function getServiceRoleClient(): SupabaseClient | null {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!url || !serviceKey) return null;
  return createClient(url, serviceKey, {
    auth: { persistSession: false, autoRefreshToken: false },
  });
}

async function saveProofToDatabase(
  proof: PaymentAuditProof,
  meta?: { userId?: string | null; accountId?: string | null }
): Promise<{ saved: boolean; error?: string }> {
  const admin = getServiceRoleClient();
  if (!admin) {
    return { saved: false, error: 'Supabase service role credentials not configured' };
  }

  try {
    const { error } = await admin.from('payment_audit_proofs').upsert(
      {
        proof_id: proof.proofId,
        invoice_number: proof.invoiceNumber,
        service_type: proof.serviceType,
        package_id: proof.packageId,
        package_name: proof.packageName,
        razorpay_payment_id: proof.razorpayPaymentId,
        razorpay_order_id: proof.razorpayOrderId,
        customer_name: proof.customerName,
        customer_email: proof.customerEmail,
        customer_phone: proof.customerPhone || null,
        business_name: proof.businessName || null,
        base_amount: proof.baseAmount,
        fee_tax_buffer: proof.feeTaxBuffer,
        total_paid: proof.totalPaid,
        fee_percent: proof.feePercent,
        gst_percent: proof.gstOnFeePercent,
        currency: proof.currency,
        consent_accepted: proof.consentAccepted,
        signature_verified: proof.signatureVerified,
        policy_version: proof.policyVersion,
        terms_version: proof.termsVersion,
        ist_timestamp: proof.istTimestamp,
        ip_address: proof.ipAddress,
        user_agent: proof.userAgent,
        user_id: meta?.userId || null,
        account_id: meta?.accountId || null,
        raw_proof: proof,
      },
      { onConflict: 'razorpay_payment_id' }
    );

    if (error) {
      return { saved: false, error: error.message };
    }
    return { saved: true };
  } catch (err: unknown) {
    return { saved: false, error: err instanceof Error ? err.message : 'Database insert error' };
  }
}

/**
 * Persists JSON & CSV proof files when running on a writable Node.js filesystem.
 * Safely skips on edge/serverless runtimes (like Cloudflare Workers) without failing checkout.
 */
async function saveProofToJsonCsvFiles(
  proof: PaymentAuditProof
): Promise<{ saved: boolean; error?: string }> {
  try {
    const fsModuleName = 'node:fs/promises';
    const pathModuleName = 'node:path';
    const fs = await import(/* webpackIgnore: true */ fsModuleName);
    const path = await import(/* webpackIgnore: true */ pathModuleName);

    const dir = path.join(process.cwd(), 'data', 'payment-proofs');
    await fs.mkdir(dir, { recursive: true });

    const jsonPath = path.join(dir, 'proofs.json');
    const csvPath = path.join(dir, 'proofs.csv');

    let existing: PaymentAuditProof[] = [];
    try {
      const content = await fs.readFile(jsonPath, 'utf-8');
      const parsed = JSON.parse(content);
      if (Array.isArray(parsed)) existing = parsed;
    } catch {
      existing = [];
    }

    const deduped = existing.filter(
      (item) => item.razorpayPaymentId !== proof.razorpayPaymentId
    );
    deduped.push(proof);
    await fs.writeFile(jsonPath, JSON.stringify(deduped, null, 2), 'utf-8');

    const csvContent = proofsToCsv(deduped) + '\n';
    await fs.writeFile(csvPath, csvContent, 'utf-8');

    return { saved: true };
  } catch (err: unknown) {
    return {
      saved: false,
      error: err instanceof Error ? err.message : 'Filesystem unavailable in current runtime',
    };
  }
}

function buildInvoiceEmailHtml(proof: PaymentAuditProof): string {
  const serviceDisplay =
    proof.serviceType === 'meta_ads_setup'
      ? 'Meta Ads Setup Service (One-Time)'
      : proof.serviceType === 'quality_leads'
      ? 'Quality Leads Buying'
      : 'CRM Subscription';

  return `
  <div style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Arial, sans-serif; max-width: 620px; margin: 0 auto; border: 1px solid #e2e8f0; border-radius: 12px; overflow: hidden; color: #0f172a;">
    <div style="background: linear-gradient(135deg, #2e1065, #312e81); padding: 24px 28px; color: #ffffff;">
      <h1 style="margin: 0; font-size: 22px;">AdScale Zen — Payment Receipt &amp; Invoice</h1>
      <p style="margin: 6px 0 0; font-size: 13px; color: #ddd6fe;">Invoice: ${proof.invoiceNumber} &bull; Proof ID: ${proof.proofId}</p>
    </div>
    <div style="padding: 24px 28px; font-size: 14px; line-height: 1.55;">
      <p style="margin-top: 0;">Hi <strong>${proof.customerName}</strong>,</p>
      <p>Thank you for your payment. Your transaction has been verified via Razorpay and recorded with your consent &amp; audit proof.</p>
      <table style="width: 100%; border-collapse: collapse; margin: 18px 0; font-size: 13px;">
        <tr><td style="padding: 8px 0; border-bottom: 1px solid #e2e8f0; color: #64748b;">Service</td><td style="padding: 8px 0; border-bottom: 1px solid #e2e8f0; text-align: right; font-weight: 600;">${serviceDisplay}</td></tr>
        <tr><td style="padding: 8px 0; border-bottom: 1px solid #e2e8f0; color: #64748b;">Package</td><td style="padding: 8px 0; border-bottom: 1px solid #e2e8f0; text-align: right; font-weight: 600;">${proof.packageName}</td></tr>
        <tr><td style="padding: 8px 0; border-bottom: 1px solid #e2e8f0; color: #64748b;">Base Price</td><td style="padding: 8px 0; border-bottom: 1px solid #e2e8f0; text-align: right;">${formatInr(proof.baseAmount)}</td></tr>
        <tr><td style="padding: 8px 0; border-bottom: 1px solid #e2e8f0; color: #64748b;">Platform Fee &amp; Tax (GST) Buffer (${proof.feePercent}% + ${proof.gstOnFeePercent}% GST)</td><td style="padding: 8px 0; border-bottom: 1px solid #e2e8f0; text-align: right;">${formatInr(proof.feeTaxBuffer)}</td></tr>
        <tr><td style="padding: 10px 0; font-weight: 700; font-size: 15px;">Total Paid</td><td style="padding: 10px 0; text-align: right; font-weight: 700; font-size: 15px; color: #059669;">${formatInr(proof.totalPaid)}</td></tr>
      </table>
      <div style="background: #f8fafc; border: 1px solid #e2e8f0; border-radius: 8px; padding: 14px; font-size: 12px; color: #334155;">
        <div style="font-weight: 700; margin-bottom: 6px; color: #0f172a;">Audit &amp; Consent Proof</div>
        <div><strong>Payment ID:</strong> ${proof.razorpayPaymentId}</div>
        <div><strong>Order ID:</strong> ${proof.razorpayOrderId}</div>
        <div><strong>IST Timestamp:</strong> ${proof.istTimestamp}</div>
        <div><strong>IP Address:</strong> ${proof.ipAddress}</div>
        <div><strong>Signature Verified:</strong> ${proof.signatureVerified ? 'YES (HMAC-SHA256)' : 'NO'}</div>
        <div><strong>Policy Version:</strong> ${proof.policyVersion} (Explicit consent accepted)</div>
        <div style="word-break: break-word;"><strong>User-Agent:</strong> ${proof.userAgent}</div>
      </div>
      <p style="font-size: 12px; color: #64748b; margin-top: 18px;">
        Need help? Contact us at <a href="mailto:${BUSINESS_INFO.email}" style="color: #6d28d9;">${BUSINESS_INFO.email}</a> or WhatsApp/Call <a href="tel:+919166763655" style="color: #6d28d9;">${BUSINESS_INFO.phone}</a>.
      </p>
    </div>
  </div>`;
}

async function sendInvoiceEmails(
  proof: PaymentAuditProof
): Promise<{ status: 'sent' | 'skipped_unconfigured' | 'failed'; error?: string }> {
  const recipients = Array.from(
    new Set(
      [proof.customerEmail, BUSINESS_INFO.adminNotifyEmail]
        .map((e) => e.trim())
        .filter((e) => e && e.includes('@'))
    )
  );

  if (recipients.length === 0) {
    return { status: 'skipped_unconfigured', error: 'No valid recipient email' };
  }

  const subject = `Invoice ${proof.invoiceNumber} — ${proof.packageName} (${formatInr(proof.totalPaid)})`;
  const html = buildInvoiceEmailHtml(proof);

  // 1) Resend API (works natively in Cloudflare Workers + Node.js)
  const resendApiKey = process.env.RESEND_API_KEY?.trim();
  const fromEmail =
    process.env.INVOICE_FROM_EMAIL?.trim() ||
    `AdScale Zen <onboarding@resend.dev>`;

  if (resendApiKey) {
    try {
      const res = await fetch('https://api.resend.com/emails', {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${resendApiKey}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          from: fromEmail,
          to: recipients,
          reply_to: BUSINESS_INFO.email,
          subject,
          html,
        }),
      });
      if (!res.ok) {
        const text = await res.text();
        return { status: 'failed', error: `Resend error: ${text}` };
      }
      return { status: 'sent' };
    } catch (err: unknown) {
      return { status: 'failed', error: err instanceof Error ? err.message : 'Resend fetch failed' };
    }
  }

  // 2) Optional generic webhook relay (e.g., Zapier / Make / n8n / Cloudflare Email Worker)
  const webhookUrl = process.env.INVOICE_EMAIL_WEBHOOK_URL?.trim();
  if (webhookUrl) {
    try {
      const res = await fetch(webhookUrl, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          to: recipients,
          subject,
          html,
          proof,
        }),
      });
      if (!res.ok) {
        const text = await res.text();
        return { status: 'failed', error: `Webhook error: ${text}` };
      }
      return { status: 'sent' };
    } catch (err: unknown) {
      return { status: 'failed', error: err instanceof Error ? err.message : 'Email webhook failed' };
    }
  }

  return {
    status: 'skipped_unconfigured',
    error: 'Set RESEND_API_KEY or INVOICE_EMAIL_WEBHOOK_URL to enable auto-email delivery',
  };
}

export async function recordAndNotifyPaymentProof(
  proof: PaymentAuditProof,
  meta?: { userId?: string | null; accountId?: string | null }
): Promise<PersistProofResult> {
  const [dbRes, fsRes, emailRes] = await Promise.all([
    saveProofToDatabase(proof, meta),
    saveProofToJsonCsvFiles(proof),
    sendInvoiceEmails(proof),
  ]);

  if (!dbRes.saved) {
    console.warn('Payment proof DB save warning:', dbRes.error);
  }
  if (!fsRes.saved) {
    console.info('Payment proof JSON/CSV file save skipped:', fsRes.error);
  }
  if (emailRes.status !== 'sent') {
    console.info('Payment invoice email status:', emailRes.status, emailRes.error);
  }

  return {
    dbSaved: dbRes.saved,
    dbError: dbRes.error,
    jsonCsvSaved: fsRes.saved,
    jsonCsvError: fsRes.error,
    emailStatus: emailRes.status,
    emailError: emailRes.error,
  };
}
