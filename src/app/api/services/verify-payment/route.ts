import { NextResponse } from 'next/server';
import { verifyRazorpaySignature } from '@/lib/razorpay';
import {
  calculatePayableBreakdown,
  findServicePackageById,
  TERMS_VERSION,
} from '@/lib/payments/config';
import {
  buildPaymentAuditProof,
  extractRequestMeta,
  recordAndNotifyPaymentProof,
} from '@/lib/payments/proof';
import { createClient } from '@/lib/supabase/server';

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const {
      razorpay_order_id,
      razorpay_payment_id,
      razorpay_signature,
      package_id,
      customer_name,
      customer_email,
      customer_phone,
      business_name,
      consent_accepted,
      terms_version,
    } = body ?? {};

    if (
      !razorpay_order_id ||
      !razorpay_payment_id ||
      !razorpay_signature ||
      !package_id
    ) {
      return NextResponse.json(
        { error: 'Missing required payment verification parameters.' },
        { status: 400 }
      );
    }

    if (consent_accepted !== true) {
      return NextResponse.json(
        { error: 'Consent acceptance is required for payment verification.' },
        { status: 400 }
      );
    }

    // 1. Verify HMAC-SHA256 signature
    const isValid = verifyRazorpaySignature(
      razorpay_order_id,
      razorpay_payment_id,
      razorpay_signature
    );

    if (!isValid) {
      console.error('Service payment signature verification failed:', {
        razorpay_order_id,
        razorpay_payment_id,
      });
      return NextResponse.json(
        { error: 'Payment verification failed. Invalid Razorpay signature.' },
        { status: 400 }
      );
    }

    // 2. Lookup authoritative package and breakdown
    const pkg = findServicePackageById(String(package_id));
    if (!pkg) {
      return NextResponse.json(
        { error: 'Package not found.' },
        { status: 404 }
      );
    }

    const breakdown = calculatePayableBreakdown(pkg.baseAmountInr);
    const reqMeta = extractRequestMeta(request);

    // Optional logged-in user association
    let userId: string | null = null;
    let accountId: string | null = null;
    try {
      const supabase = await createClient();
      const {
        data: { user },
      } = await supabase.auth.getUser();
      if (user) {
        userId = user.id;
        const { data: profile } = await supabase
          .from('profiles')
          .select('account_id')
          .eq('user_id', user.id)
          .single();
        accountId = profile?.account_id || null;
      }
    } catch {
      // Guest checkout is supported for service packages
    }

    // 3. Build audit proof
    const proof = buildPaymentAuditProof({
      serviceType: pkg.serviceType,
      packageId: pkg.id,
      packageName: pkg.name,
      razorpayPaymentId: String(razorpay_payment_id),
      razorpayOrderId: String(razorpay_order_id),
      customerName: String(customer_name || 'Customer'),
      customerEmail: String(customer_email || ''),
      customerPhone: String(customer_phone || ''),
      businessName: String(business_name || ''),
      baseAmount: breakdown.baseAmount,
      feeTaxBuffer: breakdown.platformFeeBuffer,
      totalPaid: breakdown.totalPayable,
      feePercent: breakdown.feePercent,
      gstOnFeePercent: breakdown.gstOnFeePercent,
      ipAddress: reqMeta.ipAddress,
      userAgent: reqMeta.userAgent,
      termsVersion: String(terms_version || TERMS_VERSION),
      metadata: {
        durationLabel: pkg.durationLabel || null,
        leadsCount: pkg.leadsCount || null,
      },
    });

    // 4. Persist DB + JSON/CSV & send auto-email invoice to user + admin
    const persistence = await recordAndNotifyPaymentProof(proof, {
      userId,
      accountId,
    });

    return NextResponse.json({
      success: true,
      message: `Payment verified! Your ${pkg.name} order is confirmed.`,
      proof,
      persistence,
    });
  } catch (err: unknown) {
    console.error('Service Razorpay verify-payment error:', err);
    const message = err instanceof Error ? err.message : 'Failed to verify payment.';
    return NextResponse.json(
      { error: message },
      { status: 500 }
    );
  }
}
