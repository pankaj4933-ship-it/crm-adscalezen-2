import { NextResponse } from 'next/server';
import { createRazorpayOrder, RAZORPAY_KEY_ID } from '@/lib/razorpay';
import {
  calculatePayableBreakdown,
  findServicePackageById,
  TERMS_VERSION,
} from '@/lib/payments/config';
import { extractRequestMeta } from '@/lib/payments/proof';

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const {
      package_id,
      customer_name,
      customer_email,
      customer_phone,
      business_name,
      consent_accepted,
      terms_version,
    } = body ?? {};

    // Enforce mandatory consent checkbox server-side as well
    if (consent_accepted !== true) {
      return NextResponse.json(
        {
          error:
            'You must agree to the Terms & Conditions and Privacy Policy before proceeding to payment.',
        },
        { status: 400 }
      );
    }

    if (!package_id || typeof package_id !== 'string') {
      return NextResponse.json(
        { error: 'Valid package_id is required.' },
        { status: 400 }
      );
    }

    const pkg = findServicePackageById(package_id);
    if (!pkg) {
      return NextResponse.json(
        { error: 'Selected package not found.' },
        { status: 404 }
      );
    }

    const cleanName = String(customer_name || '').trim();
    const cleanEmail = String(customer_email || '').trim();
    const cleanPhone = String(customer_phone || '').trim();
    const cleanBusiness = String(business_name || '').trim();

    if (!cleanName || cleanName.length < 2) {
      return NextResponse.json(
        { error: 'Please enter your full name.' },
        { status: 400 }
      );
    }

    if (!cleanEmail || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleanEmail)) {
      return NextResponse.json(
        { error: 'Please enter a valid email address for your invoice.' },
        { status: 400 }
      );
    }

    if (!cleanPhone || cleanPhone.replace(/\D/g, '').length < 10) {
      return NextResponse.json(
        { error: 'Please enter a valid WhatsApp / phone number.' },
        { status: 400 }
      );
    }

    // Server-side authoritative pricing calculation
    const breakdown = calculatePayableBreakdown(pkg.baseAmountInr);
    const reqMeta = extractRequestMeta(request);
    const receipt = `svc_${pkg.id.replace(/[^a-zA-Z0-9]/g, '').slice(0, 12)}_${Date.now()}`;

    const order = await createRazorpayOrder(breakdown.totalPayable, receipt, {
      service_type: pkg.serviceType,
      package_id: pkg.id,
      package_name: pkg.name,
      base_amount_inr: String(breakdown.baseAmount),
      fee_tax_buffer_inr: String(breakdown.platformFeeBuffer),
      total_payable_inr: String(breakdown.totalPayable),
      customer_name: cleanName.slice(0, 100),
      customer_email: cleanEmail.slice(0, 120),
      customer_phone: cleanPhone.slice(0, 30),
      business_name: cleanBusiness.slice(0, 100),
      consent_accepted: 'true',
      terms_version: String(terms_version || TERMS_VERSION).slice(0, 40),
      consent_ip: reqMeta.ipAddress.slice(0, 64),
    });

    return NextResponse.json({
      order_id: order.id,
      amount: order.amount,
      currency: order.currency,
      key_id: RAZORPAY_KEY_ID,
      package: pkg,
      breakdown,
      terms_version: TERMS_VERSION,
      customer: {
        name: cleanName,
        email: cleanEmail,
        phone: cleanPhone,
        business_name: cleanBusiness,
      },
    });
  } catch (err: unknown) {
    console.error('Service Razorpay create-order error:', err);
    const message = err instanceof Error ? err.message : 'Failed to create payment order.';
    return NextResponse.json(
      { error: message },
      { status: 500 }
    );
  }
}
