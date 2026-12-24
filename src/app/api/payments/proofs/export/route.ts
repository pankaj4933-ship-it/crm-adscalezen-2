import { NextResponse } from 'next/server';
import { createClient } from '@/lib/supabase/server';
import { proofsToCsv, type PaymentAuditProof } from '@/lib/payments/proof';

export async function GET(request: Request) {
  const supabase = await createClient();

  const {
    data: { user },
    error: authErr,
  } = await supabase.auth.getUser();

  if (authErr || !user) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  const { data: profile } = await supabase
    .from('profiles')
    .select('is_super_admin')
    .eq('user_id', user.id)
    .single();

  if (!profile?.is_super_admin) {
    return NextResponse.json(
      { error: 'Forbidden: Super admin access required.' },
      { status: 403 }
    );
  }

  const { searchParams } = new URL(request.url);
  const format = (searchParams.get('format') || 'json').toLowerCase();

  const { data: rows, error } = await supabase
    .from('payment_audit_proofs')
    .select('*')
    .order('created_at', { ascending: false })
    .limit(1000);

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  interface ProofDbRow {
    proof_id: string;
    invoice_number: string;
    service_type: PaymentAuditProof['serviceType'];
    package_id: string;
    package_name: string;
    razorpay_payment_id: string;
    razorpay_order_id: string;
    customer_name: string;
    customer_email: string;
    customer_phone: string | null;
    business_name: string | null;
    base_amount: number | string;
    fee_tax_buffer: number | string;
    total_paid: number | string;
    fee_percent: number | string;
    gst_percent: number | string;
    currency: 'INR' | null;
    signature_verified: boolean | null;
    policy_version: string | null;
    terms_version: string;
    ist_timestamp: string;
    created_at: string;
    ip_address: string | null;
    user_agent: string | null;
  }

  const proofs: PaymentAuditProof[] = ((rows || []) as ProofDbRow[]).map((row) => ({
    proofId: row.proof_id,
    invoiceNumber: row.invoice_number,
    serviceType: row.service_type,
    packageId: row.package_id,
    packageName: row.package_name,
    razorpayPaymentId: row.razorpay_payment_id,
    razorpayOrderId: row.razorpay_order_id,
    customerName: row.customer_name,
    customerEmail: row.customer_email,
    customerPhone: row.customer_phone || '',
    businessName: row.business_name || '',
    baseAmount: Number(row.base_amount),
    feeTaxBuffer: Number(row.fee_tax_buffer),
    totalPaid: Number(row.total_paid),
    feePercent: Number(row.fee_percent),
    gstOnFeePercent: Number(row.gst_percent),
    currency: row.currency || 'INR',
    consentAccepted: true,
    signatureVerified: row.signature_verified !== false,
    policyVersion: row.policy_version || row.terms_version,
    termsVersion: row.terms_version,
    istTimestamp: row.ist_timestamp,
    isoTimestamp: row.created_at,
    ipAddress: row.ip_address || 'unknown',
    userAgent: row.user_agent || 'unknown',
  }));

  if (format === 'csv') {
    const csv = proofsToCsv(proofs);
    return new NextResponse(csv, {
      status: 200,
      headers: {
        'Content-Type': 'text/csv; charset=utf-8',
        'Content-Disposition': `attachment; filename="payment-audit-proofs-${new Date()
          .toISOString()
          .slice(0, 10)}.csv"`,
      },
    });
  }

  return NextResponse.json({ count: proofs.length, proofs });
}
