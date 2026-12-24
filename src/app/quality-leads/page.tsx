'use client';

import { useState } from 'react';
import Link from 'next/link';
import {
  AlertCircle,
  Check,
  FileText,
  Shield,
  ShieldCheck,
  Sparkles,
  Target,
  Users,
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
  QUALITY_LEADS_PACKAGES,
  RAZORPAY_FEE_CONFIG,
  TERMS_VERSION,
  calculatePayableBreakdown,
  formatInr,
  type ServicePackage,
} from '@/lib/payments/config';
import type { PaymentAuditProof, PersistProofResult } from '@/lib/payments/proof';

export default function QualityLeadsPage() {
  const [selectedPackage, setSelectedPackage] = useState<ServicePackage | null>(null);
  const [referralCode, setReferralCode] = useState('');
  const [receiptProof, setReceiptProof] = useState<PaymentAuditProof | null>(null);
  const [receiptPersistence, setReceiptPersistence] = useState<PersistProofResult | null>(null);
  const [receiptOpen, setReceiptOpen] = useState(false);

  return (
    <PublicSiteShell activePath="/quality-leads">
      {/* Hero */}
      <section className="pt-14 pb-10 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto text-center">
        <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full border border-emerald-200 bg-emerald-50/90 text-emerald-800 text-xs font-semibold mb-5 shadow-xs">
          <Target className="h-3.5 w-3.5 text-emerald-600" />
          <span>₹15 / Lead Base Rate &bull; Transparent Fee Breakdown</span>
        </div>

        <h1 className="text-4xl sm:text-5xl font-black tracking-tight text-slate-900">
          Quality Leads{' '}
          <span className="bg-gradient-to-r from-emerald-600 via-teal-600 to-indigo-600 bg-clip-text text-transparent">
            Buying
          </span>
        </h1>

        <p className="mt-4 text-base sm:text-lg text-slate-600 max-w-3xl mx-auto leading-relaxed">
          Scale your outreach pipeline with Meta lead packs starting at ₹15/lead. Every checkout shows the exact Base Price + Razorpay Platform Fee &amp; Tax (GST) Buffer = Total Payable with downloadable PDF/email invoice and consent audit proof.
        </p>

        <div className="mt-7 flex flex-wrap items-center justify-center gap-3 text-xs font-semibold text-slate-700">
          <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-white border border-slate-200 shadow-xs">
            <Users className="h-3.5 w-3.5 text-emerald-600" />
            Packs from 100 to 1,500 leads
          </span>
          <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-white border border-slate-200 shadow-xs">
            <ShieldCheck className="h-3.5 w-3.5 text-purple-600" />
            Partial refund ONLY for undelivered leads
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
                className="px-5 py-2 text-sm font-semibold rounded-lg data-active:bg-emerald-600 data-active:text-white"
              >
                <Sparkles className="h-4 w-4 mr-1.5" />
                Lead Packages
              </TabsTrigger>
              <TabsTrigger
                value="policy"
                className="px-5 py-2 text-sm font-semibold rounded-lg data-active:bg-emerald-600 data-active:text-white"
              >
                <Shield className="h-4 w-4 mr-1.5" />
                Privacy Policy &amp; Refund Rules
              </TabsTrigger>
            </TabsList>
          </div>

          {/* Packages Tab */}
          <TabsContent value="packages" className="space-y-8">
            {/* Shareable Affiliate Checkout Link Generator Bar */}
            <div className="max-w-xl mx-auto rounded-2xl bg-white border border-emerald-200 p-4 shadow-xs flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
              <div className="text-left flex-1">
                <div className="text-xs font-bold text-emerald-900">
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
                  className="h-9 rounded-xl border-emerald-300 text-emerald-700 hover:bg-emerald-50 text-xs font-bold"
                >
                  All Links
                </Button>
              </Link>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {QUALITY_LEADS_PACKAGES.map((pkg) => {
                const breakdown = calculatePayableBreakdown(pkg.baseAmountInr);
                return (
                  <div
                    key={pkg.id}
                    className={`relative flex flex-col justify-between rounded-2xl bg-white border p-6 shadow-sm transition-all duration-200 hover:shadow-xl ${
                      pkg.highlight
                        ? 'border-emerald-500 ring-2 ring-emerald-500/20'
                        : 'border-slate-200 hover:border-emerald-300'
                    }`}
                  >
                    {pkg.badge && (
                      <Badge className="absolute -top-3 left-6 bg-gradient-to-r from-emerald-600 to-teal-600 text-white border-0 shadow-sm text-[11px] font-bold">
                        {pkg.badge}
                      </Badge>
                    )}

                    <div>
                      <div className="flex items-center justify-between mb-2">
                        <h2 className="text-xl font-extrabold text-slate-900">
                          {pkg.shortLabel}
                        </h2>
                        <span className="text-[11px] font-semibold px-2.5 py-0.5 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200">
                          ₹{pkg.pricePerLead}/lead
                        </span>
                      </div>
                      <p className="text-xs text-slate-600 leading-relaxed mb-4">
                        {pkg.description}
                      </p>

                      {/* Base + Fee/Tax Buffer Breakdown */}
                      <div className="rounded-xl bg-slate-50 border border-slate-200 p-4 mb-5 space-y-1.5 text-xs">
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
                          <span className="font-extrabold text-emerald-700 text-sm">
                            {formatInr(breakdown.totalPayable)}
                          </span>
                        </div>
                      </div>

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
                        <p className="text-[11px] text-emerald-900 bg-emerald-50 border border-emerald-200 rounded-lg px-2.5 py-2 leading-snug">
                          {pkg.note}
                        </p>
                      )}
                      <Button
                        onClick={() => setSelectedPackage(pkg)}
                        className={`w-full font-bold text-sm rounded-xl py-5 ${
                          pkg.highlight
                            ? 'bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-700 hover:to-teal-700 text-white shadow-md shadow-emerald-500/20'
                            : 'bg-slate-900 hover:bg-emerald-700 text-white'
                        }`}
                      >
                        Buy {pkg.shortLabel} &bull; {formatInr(breakdown.totalPayable)}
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
                    Shared Configurable Razorpay Settlement Fee &amp; Tax (GST) Buffer
                  </div>
                  <p className="mt-0.5 leading-relaxed">
                    All lead packs use our shared configurable settlement buffer ({RAZORPAY_FEE_CONFIG.platformFeePercent}% platform fee + {RAZORPAY_FEE_CONFIG.gstOnFeePercent}% GST on fee) so your payable amount is transparently broken down before checkout.
                  </p>
                </div>
              </div>
              <Link
                href="/terms-and-conditions"
                className="text-emerald-700 font-semibold hover:underline shrink-0"
              >
                Full Terms &rarr;
              </Link>
            </div>
          </TabsContent>

          {/* Privacy Policy & Refund Rules Tab */}
          <TabsContent value="policy">
            <div className="max-w-4xl mx-auto rounded-3xl bg-white border border-slate-200 p-8 sm:p-10 shadow-sm space-y-6 text-left text-sm text-slate-700 leading-relaxed">
              <div className="flex items-center justify-between flex-wrap gap-2 border-b border-slate-200 pb-4">
                <h2 className="text-2xl font-extrabold text-slate-900 flex items-center gap-2">
                  <Shield className="h-6 w-6 text-emerald-600" />
                  Quality Leads Buying — Privacy Policy &amp; Refund Rules
                </h2>
                <Badge className="bg-emerald-50 text-emerald-700 border-emerald-200 font-mono text-[11px]">
                  Terms {TERMS_VERSION}
                </Badge>
              </div>

              <div className="p-4 rounded-xl bg-amber-50 border border-amber-200 text-amber-950 flex items-start gap-3">
                <AlertCircle className="h-5 w-5 text-amber-600 shrink-0 mt-0.5" />
                <div>
                  <div className="font-bold">Lead Quality &amp; Refund Policy</div>
                  <p className="text-xs sm:text-sm mt-1">
                    Lead quality depends on <strong>Meta policies &amp; buyer behavior</strong>. There is <strong>NO refund if full leads are delivered</strong>. A <strong>partial refund applies ONLY for undelivered leads</strong>.
                  </p>
                </div>
              </div>

              <ul className="space-y-3 list-disc pl-5">
                <li>
                  <strong>Meta Policies &amp; Buyer Behavior:</strong> Conversion rates, response speed, intent, and purchasing decisions depend on Meta&apos;s advertising auction, platform policies, your follow-up process, and individual buyer behavior. No specific sales or revenue is guaranteed.
                </li>
                <li>
                  <strong>NO Refund After Full Delivery:</strong> Once the full ordered quantity of leads has been delivered to your designated channel (sheet/WhatsApp/CRM), the order is considered complete and strictly <strong>non-refundable</strong>.
                </li>
                <li>
                  <strong>Partial Refund for Undelivered Share Only:</strong> If any portion of your ordered lead count remains undelivered due to execution failure on our side, you are eligible for a pro-rata partial refund <strong>ONLY for the undelivered lead count</strong> (calculated at the base per-lead value of the undelivered share).
                </li>
                <li>
                  <strong>Razorpay Settlement Fee &amp; Tax (GST) Buffer:</strong> Checkout displays the Base Price + Razorpay Platform Fee &amp; Tax (GST) Buffer = Total Payable. Gateway settlement fees and taxes retained by third parties are non-refundable.
                </li>
                <li>
                  <strong>Strict Non-Refundable &amp; 7-Hour Exception Window:</strong> Once the leads sheet/delivery is granted or delivery is initiated, payments are <strong>strictly non-refundable</strong>. Refund/escalation requests must be raised <strong>within 7 hours of payment with proof</strong> and apply ONLY for a reasonable, verifiable non-delivery/no-access case (or verified undelivered lead balance if approved by admin). Change of mind, dissatisfaction, or post-delivery claims do not qualify.
                </li>
                <li>
                  <strong>Data Privacy &amp; Audit Proof:</strong> Every verified payment logs consent, Invoice #, Payment ID, Order ID, signature_verified, IST timestamp, IP address, User-Agent, package, base amount, fee/tax buffer, total paid, and policy_version {TERMS_VERSION}, and issues an auto-emailed + downloadable PDF invoice.
                </li>
              </ul>

              <div className="pt-4 border-t border-slate-200 flex flex-wrap gap-4 text-xs font-semibold">
                <Link href="/privacy-policy" className="text-emerald-700 hover:underline">
                  Read Full Main Privacy Policy &rarr;
                </Link>
                <Link href="/terms-and-conditions" className="text-emerald-700 hover:underline">
                  Read Full Terms &amp; Conditions &rarr;
                </Link>
                <Link href="/refund-policy" className="text-emerald-700 hover:underline">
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
