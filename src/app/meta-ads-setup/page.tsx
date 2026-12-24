'use client';

import { useState } from 'react';
import Link from 'next/link';
import {
  AlertCircle,
  Check,
  Clock,
  FileText,
  Megaphone,
  Shield,
  ShieldCheck,
  Sparkles,
  Wallet,
} from 'lucide-react';
import { PublicSiteShell } from '@/components/marketing/public-site-shell';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Input } from '@/components/ui/input';
import { CopyCheckoutLinkButton } from '@/components/payments/copy-checkout-link-button';
import { ServiceCheckoutDialog } from '@/components/payments/service-checkout-dialog';
import { PaymentReceiptDialog } from '@/components/payments/payment-receipt-dialog';
import {
  META_ADS_SETUP_PACKAGES,
  RAZORPAY_FEE_CONFIG,
  TERMS_VERSION,
  calculatePayableBreakdown,
  formatInr,
  type ServicePackage,
} from '@/lib/payments/config';
import type { PaymentAuditProof, PersistProofResult } from '@/lib/payments/proof';

export default function MetaAdsSetupPage() {
  const [selectedPackage, setSelectedPackage] = useState<ServicePackage | null>(null);
  const [referralCode, setReferralCode] = useState('');
  const [receiptProof, setReceiptProof] = useState<PaymentAuditProof | null>(null);
  const [receiptPersistence, setReceiptPersistence] = useState<PersistProofResult | null>(null);
  const [receiptOpen, setReceiptOpen] = useState(false);

  return (
    <PublicSiteShell activePath="/meta-ads-setup">
      {/* Hero */}
      <section className="pt-14 pb-10 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto text-center">
        <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full border border-purple-200 bg-purple-50/90 text-purple-700 text-xs font-semibold mb-5 shadow-xs">
          <Megaphone className="h-3.5 w-3.5 text-purple-600" />
          <span>One-Time Setup Only &bull; NO Recurring Management</span>
        </div>

        <h1 className="text-4xl sm:text-5xl font-black tracking-tight text-slate-900">
          Meta Ads{' '}
          <span className="bg-gradient-to-r from-purple-600 via-indigo-600 to-blue-600 bg-clip-text text-transparent">
            Setup Service
          </span>
        </h1>

        <p className="mt-4 text-base sm:text-lg text-slate-600 max-w-3xl mx-auto leading-relaxed">
          Get your Facebook &amp; Instagram ad campaign professionally structured as a one-time setup. Choose your duration (7 days, 15 days, 1 month, or lifetime) — you control and add your own ad budget directly in Meta.
        </p>

        {/* Key Transparency Pills */}
        <div className="mt-7 flex flex-wrap items-center justify-center gap-3 text-xs font-semibold text-slate-700">
          <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-white border border-slate-200 shadow-xs">
            <Clock className="h-3.5 w-3.5 text-purple-600" />
            Runs for selected duration (7d / 15d / 1m / Lifetime)
          </span>
          <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-white border border-slate-200 shadow-xs">
            <Wallet className="h-3.5 w-3.5 text-emerald-600" />
            User adds own ad budget directly to Meta
          </span>
          <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-white border border-slate-200 shadow-xs">
            <FileText className="h-3.5 w-3.5 text-indigo-600" />
            Auto PDF/Email Invoice + Audit Proof
          </span>
        </div>
      </section>

      {/* Main Content with Tabs */}
      <main className="pb-24 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto">
        <Tabs defaultValue="packages" className="w-full space-y-8">
          <div className="flex justify-center">
            <TabsList className="bg-white border border-slate-200 p-1 rounded-xl shadow-xs h-auto">
              <TabsTrigger
                value="packages"
                className="px-5 py-2 text-sm font-semibold rounded-lg data-active:bg-purple-600 data-active:text-white"
              >
                <Sparkles className="h-4 w-4 mr-1.5" />
                Setup Packages
              </TabsTrigger>
              <TabsTrigger
                value="policy"
                className="px-5 py-2 text-sm font-semibold rounded-lg data-active:bg-purple-600 data-active:text-white"
              >
                <Shield className="h-4 w-4 mr-1.5" />
                Privacy Policy &amp; Terms
              </TabsTrigger>
            </TabsList>
          </div>

          {/* Packages Tab */}
          <TabsContent value="packages" className="space-y-8">
            {/* Shareable Affiliate Checkout Link Generator Bar */}
            <div className="max-w-xl mx-auto rounded-2xl bg-white border border-purple-200 p-4 shadow-xs flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
              <div className="text-left flex-1">
                <div className="text-xs font-bold text-purple-900">
                  Affiliate / Shareable Checkout Link Generator
                </div>
                <div className="text-[11px] text-slate-500">
                  Optional referral code add karein, phir kisi bhi card par &ldquo;Copy Checkout Link&rdquo; dabayein.
                </div>
              </div>
              <Input
                value={referralCode}
                onChange={(e) => setReferralCode(e.target.value)}
                placeholder="Ref Code (optional)"
                className="sm:w-40 h-9 rounded-xl bg-slate-50 border-slate-300 text-xs font-semibold text-slate-900"
              />
              <Link href="/payment-links" className="shrink-0">
                <Button
                  type="button"
                  variant="outline"
                  className="h-9 rounded-xl border-purple-300 text-purple-700 hover:bg-purple-50 text-xs font-bold"
                >
                  All Links
                </Button>
              </Link>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-6">
              {META_ADS_SETUP_PACKAGES.map((pkg) => {
                const breakdown = calculatePayableBreakdown(pkg.baseAmountInr);
                return (
                  <div
                    key={pkg.id}
                    className={`relative flex flex-col justify-between rounded-2xl bg-white border p-6 shadow-sm transition-all duration-200 hover:shadow-xl ${
                      pkg.highlight
                        ? 'border-purple-500 ring-2 ring-purple-500/20'
                        : 'border-slate-200 hover:border-purple-300'
                    }`}
                  >
                    {pkg.badge && (
                      <Badge className="absolute -top-3 left-6 bg-gradient-to-r from-purple-600 to-indigo-600 text-white border-0 shadow-sm text-[11px] font-bold">
                        {pkg.badge}
                      </Badge>
                    )}

                    <div>
                      <div className="flex items-center justify-between mb-2">
                        <h2 className="text-lg font-extrabold text-slate-900">
                          {pkg.shortLabel}
                        </h2>
                        <span className="text-[11px] font-semibold px-2 py-0.5 rounded-full bg-slate-100 text-slate-600 border border-slate-200">
                          {pkg.durationLabel}
                        </span>
                      </div>
                      <p className="text-xs text-slate-600 leading-relaxed mb-4">
                        {pkg.description}
                      </p>

                      {/* Base + Fee/Tax Buffer Breakdown */}
                      <div className="rounded-xl bg-slate-50 border border-slate-200 p-3.5 mb-5 space-y-1.5 text-xs">
                        <div className="flex items-baseline justify-between">
                          <span className="text-slate-600">Base Price</span>
                          <span className="text-xl font-black text-slate-900">
                            {formatInr(breakdown.baseAmount)}
                          </span>
                        </div>
                        <div className="flex items-center justify-between text-slate-600">
                          <span>Platform Fee + GST Buffer</span>
                          <span className="font-semibold">
                            +{formatInr(breakdown.platformFeeBuffer)}
                          </span>
                        </div>
                        <div className="flex items-center justify-between pt-2 border-t border-slate-200">
                          <span className="font-bold text-slate-900">Total Payable</span>
                          <span className="font-extrabold text-purple-700 text-sm">
                            {formatInr(breakdown.totalPayable)}
                          </span>
                        </div>
                      </div>

                      {/* Features */}
                      <ul className="space-y-2 text-xs text-slate-700 mb-5">
                        {pkg.features.map((feat, idx) => (
                          <li key={idx} className="flex items-start gap-2">
                            <Check className="h-3.5 w-3.5 text-emerald-600 shrink-0 mt-0.5" />
                            <span>{feat}</span>
                          </li>
                        ))}
                      </ul>
                    </div>

                    <div className="space-y-2.5 pt-2">
                      {pkg.note && (
                        <p className="text-[11px] text-amber-800 bg-amber-50 border border-amber-200 rounded-lg px-2.5 py-2 leading-snug">
                          {pkg.note}
                        </p>
                      )}
                      <Button
                        onClick={() => setSelectedPackage(pkg)}
                        className={`w-full font-bold text-sm rounded-xl py-5 ${
                          pkg.highlight
                            ? 'bg-gradient-to-r from-purple-600 to-indigo-600 hover:from-purple-700 hover:to-indigo-700 text-white shadow-md shadow-purple-500/20'
                            : 'bg-slate-900 hover:bg-purple-700 text-white'
                        }`}
                      >
                        Buy Now &bull; {formatInr(breakdown.totalPayable)}
                      </Button>
                      <CopyCheckoutLinkButton packageId={pkg.id} referralCode={referralCode} />
                    </div>
                  </div>
                );
              })}
            </div>

            {/* Fee Transparency Bar */}
            <div className="rounded-2xl bg-white border border-slate-200 p-5 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 text-xs text-slate-600">
              <div className="flex items-start gap-3">
                <ShieldCheck className="h-5 w-5 text-emerald-600 shrink-0 mt-0.5" />
                <div>
                  <div className="font-bold text-slate-900">
                    Transparent Razorpay Platform Fee &amp; Tax (GST) Buffer Disclosure
                  </div>
                  <p className="mt-0.5 leading-relaxed">
                    Every setup package displays the exact Base Price plus a configurable Razorpay payment gateway buffer ({RAZORPAY_FEE_CONFIG.platformFeePercent}% platform fee + {RAZORPAY_FEE_CONFIG.gstOnFeePercent}% GST on fee, ~{((RAZORPAY_FEE_CONFIG.platformFeePercent / 100) * (1 + RAZORPAY_FEE_CONFIG.gstOnFeePercent / 100) * 100).toFixed(2)}% gross-up) = Total Payable.
                  </p>
                </div>
              </div>
              <Link
                href="/terms-and-conditions"
                className="text-purple-700 font-semibold hover:underline shrink-0"
              >
                Full Terms &rarr;
              </Link>
            </div>
          </TabsContent>

          {/* Privacy Policy & Service Terms Tab */}
          <TabsContent value="policy">
            <div className="max-w-4xl mx-auto rounded-3xl bg-white border border-slate-200 p-8 sm:p-10 shadow-sm space-y-6 text-left text-sm text-slate-700 leading-relaxed">
              <div className="flex items-center justify-between flex-wrap gap-2 border-b border-slate-200 pb-4">
                <h2 className="text-2xl font-extrabold text-slate-900 flex items-center gap-2">
                  <Shield className="h-6 w-6 text-purple-600" />
                  Meta Ads Setup Service — Privacy Policy &amp; Terms
                </h2>
                <Badge className="bg-purple-50 text-purple-700 border-purple-200 font-mono text-[11px]">
                  Terms {TERMS_VERSION}
                </Badge>
              </div>

              <div className="p-4 rounded-xl bg-amber-50 border border-amber-200 text-amber-950 flex items-start gap-3">
                <AlertCircle className="h-5 w-5 text-amber-600 shrink-0 mt-0.5" />
                <div>
                  <div className="font-bold">Important Scope Notice</div>
                  <p className="text-xs sm:text-sm mt-1">
                    This is strictly a <strong>one-time Meta Ads Setup Service only</strong>. There is <strong>NO recurring or ongoing daily ad management</strong> included. Your setup runs for the selected duration (7 days, 15 days, 1 month, or lifetime).
                  </p>
                </div>
              </div>

              <ul className="space-y-3 list-disc pl-5">
                <li>
                  <strong>One-Time Setup Only:</strong> Our team configures the campaign structure, targeting, placements, and initial creatives once. Ongoing optimization, daily monitoring, and scaling changes are not part of this package.
                </li>
                <li>
                  <strong>Duration Coverage:</strong> Each setup is structured for your chosen duration (7 days / 15 days / 1 month / lifetime). For Lifetime Setup, you receive a reusable setup inside your account and <strong>must add your own Meta ad budget</strong> directly to Meta.
                </li>
                <li>
                  <strong>Ad Spend Exclusion:</strong> Meta advertising budget is billed directly by Meta to your payment method and is completely separate from our setup fee.
                </li>
                <li>
                  <strong>Platform Fee &amp; Tax (GST) Buffer:</strong> Checkout shows a transparent breakdown of Base Price + Razorpay Platform Fee &amp; Tax (GST) Buffer = Total Payable.
                </li>
                <li>
                  <strong>Strict Non-Refundable &amp; 7-Hour Exception Window:</strong> Once access to services, API credentials/endpoints, or setup is granted/initiated, payments are <strong>strictly non-refundable</strong>. Refund/escalation requests must be raised <strong>within 7 hours of payment with proof</strong> and apply ONLY for a reasonable, verifiable non-delivery/no-access case. Change of mind, dissatisfaction, or post-delivery claims do not qualify.
                </li>
                <li>
                  <strong>Data &amp; Audit Proof:</strong> On every verified payment, we store an audit proof (Invoice #, Payment ID, Order ID, signature_verified, IST timestamp, IP address, User-Agent, package, base amount, fee/tax buffer, total paid, and policy_version {TERMS_VERSION}) and issue a downloadable PDF &amp; email invoice.
                </li>
              </ul>

              <div className="pt-4 border-t border-slate-200 flex flex-wrap gap-4 text-xs font-semibold">
                <Link href="/privacy-policy" className="text-purple-700 hover:underline">
                  Read Full Main Privacy Policy &rarr;
                </Link>
                <Link href="/terms-and-conditions" className="text-purple-700 hover:underline">
                  Read Full Terms &amp; Conditions &rarr;
                </Link>
                <Link href="/refund-policy" className="text-purple-700 hover:underline">
                  Read Refund Policy &rarr;
                </Link>
              </div>
            </div>
          </TabsContent>
        </Tabs>
      </main>

      <ServiceCheckoutDialog
        pkg={selectedPackage}
        onClose={() => setSelectedPackage(null)}
        onSuccess={(proof, persistence) => {
          setReceiptProof(proof);
          setReceiptPersistence(persistence);
          setReceiptOpen(true);
        }}
      />

      <PaymentReceiptDialog
        open={receiptOpen}
        onOpenChange={setReceiptOpen}
        proof={receiptProof}
        persistence={receiptPersistence}
      />
    </PublicSiteShell>
  );
}
