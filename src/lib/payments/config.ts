export type PaidServiceType = 'meta_ads_setup' | 'quality_leads' | 'subscription';

export const TERMS_VERSION = 'v2.0-2026-12';

export const BUSINESS_INFO = {
  brandName: 'AdScale Zen',
  tagline: 'Digital Growth • Automation • WhatsApp Solutions',
  founder: 'Pankaj Swami',
  email: 'adscalezenonline@gmail.com',
  phone: '+91 9166763655',
  website: 'https://adscalezen.online',
  adminNotifyEmail:
    process.env.ADMIN_INVOICE_EMAIL || 'adscalezenonline@gmail.com',
} as const;

export interface FeeBufferConfig {
  /** Razorpay platform fee percentage (e.g. 2.0 for 2%) */
  platformFeePercent: number;
  /** GST percentage applied on top of Razorpay platform fee (e.g. 18.0 for 18%) */
  gstOnFeePercent: number;
  /** Calculation mode: gross_up ensures seller receives full base amount after fee+tax deduction */
  mode: 'gross_up' | 'additive';
  /** Rounding mode for total payable in INR */
  rounding: 'ceil' | 'round';
  /** Label shown to customers in price breakdowns */
  label: string;
}

function parseEnvPercent(value: string | undefined, fallback: number): number {
  if (!value) return fallback;
  const parsed = Number(value);
  if (!Number.isFinite(parsed) || parsed < 0 || parsed > 25) return fallback;
  return parsed;
}

/**
 * Single shared configurable Razorpay platform fee + tax (GST) buffer config
 * used across Meta Ads Setup Service, Quality Leads Buying, and Subscriptions.
 *
 * Defaults: 2% Razorpay fee + 18% GST on fee = 2.36% effective rate (gross-up, ceil).
 * Matches:
 *   599 -> 614, 999 -> 1024, 1499 -> 1536, 1199 -> 1228
 *   1500 -> 1537, 4500 -> 4609, 6000 -> 6146, 10500 -> 10754, 15000 -> 15363, 22000 -> 22532
 */
export const RAZORPAY_FEE_CONFIG: FeeBufferConfig = {
  platformFeePercent: parseEnvPercent(
    process.env.NEXT_PUBLIC_RAZORPAY_PLATFORM_FEE_PERCENT,
    2.0
  ),
  gstOnFeePercent: parseEnvPercent(
    process.env.NEXT_PUBLIC_RAZORPAY_GST_ON_FEE_PERCENT,
    18.0
  ),
  mode: 'gross_up',
  rounding: 'ceil',
  label: 'Razorpay Platform Fee & Tax (GST) Buffer',
};

export interface PayableBreakdown {
  baseAmount: number;
  platformFeeBuffer: number;
  totalPayable: number;
  effectiveRatePercent: number;
  feePercent: number;
  gstOnFeePercent: number;
  currency: 'INR';
  label: string;
}

export function calculatePayableBreakdown(
  baseAmountInr: number,
  config: FeeBufferConfig = RAZORPAY_FEE_CONFIG
): PayableBreakdown {
  const base = Math.max(0, Math.round(baseAmountInr));
  const feeRate = config.platformFeePercent / 100;
  const gstRate = config.gstOnFeePercent / 100;
  const effectiveRate = feeRate * (1 + gstRate);

  const rawTotal =
    config.mode === 'gross_up' && effectiveRate < 1
      ? base / (1 - effectiveRate)
      : base * (1 + effectiveRate);

  const totalPayable =
    config.rounding === 'ceil' ? Math.ceil(rawTotal) : Math.round(rawTotal);

  const platformFeeBuffer = Math.max(0, totalPayable - base);

  return {
    baseAmount: base,
    platformFeeBuffer,
    totalPayable,
    effectiveRatePercent: Number((effectiveRate * 100).toFixed(2)),
    feePercent: config.platformFeePercent,
    gstOnFeePercent: config.gstOnFeePercent,
    currency: 'INR',
    label: config.label,
  };
}

export function formatInr(amount: number): string {
  return `₹${Math.round(amount).toLocaleString('en-IN')}`;
}

export interface ServicePackage {
  id: string;
  serviceType: Exclude<PaidServiceType, 'subscription'>;
  name: string;
  shortLabel: string;
  durationLabel?: string;
  leadsCount?: number;
  pricePerLead?: number;
  baseAmountInr: number;
  badge?: string;
  highlight?: boolean;
  description: string;
  features: string[];
  note?: string;
}

export const META_ADS_SETUP_PACKAGES: ServicePackage[] = [
  {
    id: 'meta-setup-7d',
    serviceType: 'meta_ads_setup',
    name: '7 Days Meta Ads Setup',
    shortLabel: '7 Days Setup',
    durationLabel: '7 Days',
    baseAmountInr: 599,
    description:
      'Quick one-time campaign setup ideal for testing an offer, creative, or local audience.',
    features: [
      'One-time Meta Ads campaign & ad set setup',
      'Audience targeting & placement configuration',
      '1 ad creative & copy structure setup',
      'Runs for 7 days duration (no recurring management)',
      'Pixel / Conversion event check (if available)',
    ],
    note: 'One-time setup only. Ad spend budget is paid directly by you to Meta.',
  },
  {
    id: 'meta-setup-15d',
    serviceType: 'meta_ads_setup',
    name: '15 Days Meta Ads Setup',
    shortLabel: '15 Days Setup',
    durationLabel: '15 Days',
    baseAmountInr: 999,
    badge: 'Popular',
    highlight: true,
    description:
      'Balanced one-time setup structured for a 15-day campaign run with stronger testing foundation.',
    features: [
      'One-time Meta Ads campaign & ad set setup',
      'Multi-audience targeting structure',
      'Up to 2 ad creatives & copy setup',
      'Lead form / WhatsApp click objective setup',
      'Runs for 15 days duration (no recurring management)',
    ],
    note: 'One-time setup only. No ongoing daily management included.',
  },
  {
    id: 'meta-setup-monthly',
    serviceType: 'meta_ads_setup',
    name: 'Monthly Meta Ads Setup',
    shortLabel: 'Monthly Setup',
    durationLabel: '1 Month',
    baseAmountInr: 1499,
    badge: 'Full Month',
    description:
      'Comprehensive one-time setup configured to run smoothly for a full 30-day schedule.',
    features: [
      'Complete one-time Meta Ads campaign architecture',
      'Detailed audience & retargeting setup foundation',
      'Up to 3 ad creatives & copy configuration',
      'Lead form / WhatsApp / Traffic objective setup',
      'Runs for 1 month duration (no recurring management)',
    ],
    note: 'One-time setup only. You control and fund your own Meta ad budget.',
  },
  {
    id: 'meta-setup-lifetime',
    serviceType: 'meta_ads_setup',
    name: 'Lifetime Meta Ads Setup',
    shortLabel: 'Lifetime Setup',
    durationLabel: 'Lifetime',
    baseAmountInr: 1199,
    badge: 'Best Value',
    description:
      'Permanent one-time campaign setup you own and keep running anytime with your own ad budget.',
    features: [
      'One-time evergreen Meta Ads setup inside your account',
      'Reusable campaign & audience template structure',
      'Ad creative & copy framework handover',
      'You add & control your own Meta ad budget',
      'No recurring agency management fee',
    ],
    note: 'User adds own ad budget directly to Meta. One-time setup only.',
  },
];

export const QUALITY_LEADS_PACKAGES: ServicePackage[] = [
  {
    id: 'leads-100',
    serviceType: 'quality_leads',
    name: '100 Quality Leads Pack',
    shortLabel: '100 Leads',
    leadsCount: 100,
    pricePerLead: 15,
    baseAmountInr: 1500,
    description: 'Starter pack to validate your sales funnel and WhatsApp follow-up flow.',
    features: [
      '100 targeted Meta lead submissions (₹15/lead)',
      'Delivered to your sheet / dashboard / WhatsApp',
      'Standard duplicate filtering before handover',
      'Partial refund ONLY for undelivered leads',
    ],
  },
  {
    id: 'leads-300',
    serviceType: 'quality_leads',
    name: '300 Quality Leads Pack',
    shortLabel: '300 Leads',
    leadsCount: 300,
    pricePerLead: 15,
    baseAmountInr: 4500,
    description: 'Consistent lead flow for active sales teams and growing affiliate businesses.',
    features: [
      '300 targeted Meta lead submissions (₹15/lead)',
      'Delivered in organized batches',
      'Standard duplicate filtering before handover',
      'Partial refund ONLY for undelivered leads',
    ],
  },
  {
    id: 'leads-400',
    serviceType: 'quality_leads',
    name: '400 Quality Leads Pack',
    shortLabel: '400 Leads',
    leadsCount: 400,
    pricePerLead: 15,
    baseAmountInr: 6000,
    badge: 'Popular',
    highlight: true,
    description: 'Balanced volume pack designed for steady daily calling and WhatsApp outreach.',
    features: [
      '400 targeted Meta lead submissions (₹15/lead)',
      'Priority batch delivery schedule',
      'Standard duplicate filtering before handover',
      'Partial refund ONLY for undelivered leads',
    ],
  },
  {
    id: 'leads-700',
    serviceType: 'quality_leads',
    name: '700 Quality Leads Pack',
    shortLabel: '700 Leads',
    leadsCount: 700,
    pricePerLead: 15,
    baseAmountInr: 10500,
    description: 'High-volume acquisition pack for teams scaling conversions across campaigns.',
    features: [
      '700 targeted Meta lead submissions (₹15/lead)',
      'Priority batch delivery & tracking summary',
      'Standard duplicate filtering before handover',
      'Partial refund ONLY for undelivered leads',
    ],
  },
  {
    id: 'leads-1000',
    serviceType: 'quality_leads',
    name: '1,000 Quality Leads Pack',
    shortLabel: '1,000 Leads',
    leadsCount: 1000,
    pricePerLead: 15,
    baseAmountInr: 15000,
    badge: 'Scale Pack',
    description: 'Full-scale pipeline pack built for high-capacity sales and outreach operations.',
    features: [
      '1,000 targeted Meta lead submissions (₹15/lead)',
      'Dedicated batch delivery coordination',
      'Standard duplicate filtering before handover',
      'Partial refund ONLY for undelivered leads',
    ],
  },
  {
    id: 'leads-1500',
    serviceType: 'quality_leads',
    name: '1,500 Quality Leads Pack',
    shortLabel: '1,500 Leads',
    leadsCount: 1500,
    pricePerLead: 15,
    baseAmountInr: 22000,
    badge: 'Best Value',
    description: 'Bulk pack with ₹500 bundle savings vs standard ₹22,500 (₹15/lead base rate).',
    features: [
      '1,500 targeted Meta lead submissions (₹500 bundle off)',
      'Priority dedicated batch delivery',
      'Standard duplicate filtering before handover',
      'Partial refund ONLY for undelivered leads',
    ],
    note: 'Standard rate ₹15/lead (₹22,500) discounted to ₹22,000 base for 1,500-lead bulk order.',
  },
];

export const ALL_SERVICE_PACKAGES: ServicePackage[] = [
  ...META_ADS_SETUP_PACKAGES,
  ...QUALITY_LEADS_PACKAGES,
];

export function findServicePackageById(id: string): ServicePackage | undefined {
  return ALL_SERVICE_PACKAGES.find((pkg) => pkg.id === id);
}
