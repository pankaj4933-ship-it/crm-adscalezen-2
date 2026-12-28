import { formatInr } from './config';
import type { PaymentAuditProof } from './proof';

export const ADMIN_WHATSAPP_NUMBER = '919166763655';

/**
 * Builds a pre-filled WhatsApp click-to-chat URL containing the verified
 * payment slip & audit proof details so the customer can send it directly
 * to +91 9166763655 immediately after Razorpay payment verification.
 */
export function buildWhatsAppPaymentSlipUrl(proof: PaymentAuditProof): string {
  const serviceTitle =
    proof.serviceType === 'meta_ads_setup'
      ? 'Meta Ads Setup Service'
      : proof.serviceType === 'quality_leads'
      ? 'Quality Leads Buying'
      : 'CRM Subscription';

  const lines = [
    '✅ *PAYMENT VERIFIED — ADSCALE ZEN*',
    '',
    `🧾 *Invoice #:* ${proof.invoiceNumber}`,
    `🔐 *Proof ID:* ${proof.proofId}`,
    `📦 *Service:* ${serviceTitle}`,
    `🏷️ *Package:* ${proof.packageName}`,
    '',
    `👤 *Name:* ${proof.customerName}`,
    `📧 *Email:* ${proof.customerEmail}`,
    `📱 *WhatsApp:* ${proof.customerPhone || 'Not provided'}`,
    ...(proof.businessName ? [`🤝 *Ref / Note:* ${proof.businessName}`] : []),
    '',
    `💰 *Base Price:* ${formatInr(proof.baseAmount)}`,
    `🧾 *Fee & GST Buffer:* ${formatInr(proof.feeTaxBuffer)}`,
    `💳 *Total Paid:* ${formatInr(proof.totalPaid)}`,
    '',
    `🆔 *Payment ID:* ${proof.razorpayPaymentId}`,
    `🛒 *Order ID:* ${proof.razorpayOrderId}`,
    `🕒 *Time (IST):* ${proof.istTimestamp}`,
    `📜 *Policy Version:* ${proof.policyVersion || proof.termsVersion} (Agreed & Verified)`,
  ];

  return `https://wa.me/${ADMIN_WHATSAPP_NUMBER}?text=${encodeURIComponent(
    lines.join('\n')
  )}`;
}
