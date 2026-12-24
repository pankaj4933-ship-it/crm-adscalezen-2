import { describe, expect, it } from 'vitest';
import {
  META_ADS_SETUP_PACKAGES,
  QUALITY_LEADS_PACKAGES,
  calculatePayableBreakdown,
} from './config';
import {
  buildPaymentAuditProof,
  proofToInvoiceData,
  proofsToCsv,
} from './proof';
import { generateInvoicePdfBytes } from './pdf-invoice';

describe('calculatePayableBreakdown', () => {
  it('matches exact expected payables for Meta Ads Setup Service packages', () => {
    const expected: Record<string, { base: number; payable: number }> = {
      'meta-setup-7d': { base: 599, payable: 614 },
      'meta-setup-15d': { base: 999, payable: 1024 },
      'meta-setup-monthly': { base: 1499, payable: 1536 },
      'meta-setup-lifetime': { base: 1199, payable: 1228 },
    };

    for (const pkg of META_ADS_SETUP_PACKAGES) {
      const bd = calculatePayableBreakdown(pkg.baseAmountInr);
      expect(bd.baseAmount).toBe(expected[pkg.id].base);
      expect(bd.totalPayable).toBe(expected[pkg.id].payable);
      expect(bd.platformFeeBuffer).toBe(bd.totalPayable - bd.baseAmount);
    }
  });

  it('matches exact expected payables for Quality Leads Buying packages', () => {
    const expected: Record<string, { base: number; payable: number }> = {
      'leads-100': { base: 1500, payable: 1537 },
      'leads-300': { base: 4500, payable: 4609 },
      'leads-400': { base: 6000, payable: 6146 },
      'leads-700': { base: 10500, payable: 10754 },
      'leads-1000': { base: 15000, payable: 15363 },
      'leads-1500': { base: 22000, payable: 22532 },
    };

    for (const pkg of QUALITY_LEADS_PACKAGES) {
      const bd = calculatePayableBreakdown(pkg.baseAmountInr);
      expect(bd.baseAmount).toBe(expected[pkg.id].base);
      expect(bd.totalPayable).toBe(expected[pkg.id].payable);
      expect(bd.platformFeeBuffer).toBe(bd.totalPayable - bd.baseAmount);
    }
  });
});

describe('payment proof & PDF invoice', () => {
  it('builds valid audit proof, CSV row, and PDF 1.4 bytes', () => {
    const proof = buildPaymentAuditProof({
      serviceType: 'meta_ads_setup',
      packageId: 'meta-setup-7d',
      packageName: '7 Days Meta Ads Setup',
      razorpayPaymentId: 'pay_TEST123456',
      razorpayOrderId: 'order_TEST987654',
      customerName: 'Test Buyer',
      customerEmail: 'buyer@example.com',
      customerPhone: '+91 9876543210',
      baseAmount: 599,
      feeTaxBuffer: 15,
      totalPaid: 614,
      ipAddress: '203.0.113.10',
      userAgent: 'Mozilla/5.0 TestAgent',
    });

    expect(proof.consentAccepted).toBe(true);
    expect(proof.signatureVerified).toBe(true);
    expect(proof.policyVersion).toBe('v2.0-2026-12');
    expect(proof.istTimestamp).toContain('IST');

    const csv = proofsToCsv([proof]);
    expect(csv).toContain('signature_verified');
    expect(csv).toContain('policy_version');
    expect(csv).toContain('v2.0-2026-12');
    expect(csv).toContain('pay_TEST123456');
    expect(csv).toContain('order_TEST987654');
    expect(csv).toContain('203.0.113.10');

    const pdfBytes = generateInvoicePdfBytes(proofToInvoiceData(proof));
    const header = new TextDecoder().decode(pdfBytes.slice(0, 8));
    expect(header).toBe('%PDF-1.4');
    const tail = new TextDecoder().decode(pdfBytes.slice(-16));
    expect(tail).toContain('%%EOF');
  });
});
