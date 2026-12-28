'use client';

import { useState } from 'react';
import Link from 'next/link';
import {
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  Loader2,
  Mail,
  Megaphone,
  Phone,
  ShieldCheck,
  Target,
  User,
} from 'lucide-react';
import { toast } from 'sonner';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import {
  TERMS_VERSION,
  calculatePayableBreakdown,
  formatInr,
  type ServicePackage,
} from '@/lib/payments/config';
import type { PaymentAuditProof, PersistProofResult } from '@/lib/payments/proof';
import { buildWhatsAppPaymentSlipUrl } from '@/lib/payments/whatsapp-slip';
import { ConsentCheckbox } from './consent-checkbox';
import { PaymentReceiptDialog } from './payment-receipt-dialog';

interface RazorpayHandlerResponse {
  razorpay_order_id: string;
  razorpay_payment_id: string;
  razorpay_signature: string;
}

interface RazorpayFailureResponse {
  error?: { description?: string };
}

interface RazorpayInstance {
  on: (event: string, handler: (resp: RazorpayFailureResponse) => void) => void;
  open: () => void;
}

interface WindowWithRazorpay extends Window {
  Razorpay?: new (options: Record<string, unknown>) => RazorpayInstance;
}

function loadRazorpayScript(): Promise<boolean> {
  return new Promise((resolve) => {
    if (typeof window !== 'undefined' && (window as WindowWithRazorpay).Razorpay) {
      resolve(true);
      return;
    }
    const script = document.createElement('script');
    script.src = 'https://checkout.razorpay.com/v1/checkout.js';
    script.async = true;
    script.onload = () => resolve(true);
    script.onerror = () => resolve(false);
    document.body.appendChild(script);
  });
}

interface ServiceCheckoutViewProps {
  pkg: ServicePackage;
  referralCode?: string;
}

export function ServiceCheckoutView({ pkg, referralCode }: ServiceCheckoutViewProps) {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [consentChecked, setConsentChecked] = useState(false);
  const [consentError, setConsentError] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [receiptProof, setReceiptProof] = useState<PaymentAuditProof | null>(null);
  const [receiptPersistence, setReceiptPersistence] = useState<PersistProofResult | null>(null);
  const [receiptOpen, setReceiptOpen] = useState(false);

  const breakdown = calculatePayableBreakdown(pkg.baseAmountInr);
  const isMetaAds = pkg.serviceType === 'meta_ads_setup';
  const backHref = isMetaAds ? '/meta-ads-setup' : '/quality-leads';
  const backLabel = isMetaAds ? 'Back to Meta Ads Setup' : 'Back to Quality Leads';

  const handlePay = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!consentChecked) {
      setConsentError(true);
      toast.error('Please agree to Terms & Service before paying.');
      return;
    }
    if (!name.trim() || name.trim().length < 2) {
      toast.error('Please enter your Full Name.');
      return;
    }
    if (!email.trim() || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      toast.error('Please enter a valid Email Address.');
      return;
    }
    if (!phone.trim() || phone.replace(/\D/g, '').length < 10) {
      toast.error('Please enter a valid 10-digit WhatsApp Number.');
      return;
    }

    setSubmitting(true);
    try {
      const sdkLoaded = await loadRazorpayScript();
      if (!sdkLoaded) {
        toast.error('Could not load Razorpay checkout SDK. Check your connection.');
        setSubmitting(false);
        return;
      }

      const orderRes = await fetch('/api/services/create-order', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          package_id: pkg.id,
          customer_name: name.trim(),
          customer_email: email.trim(),
          customer_phone: phone.trim(),
          business_name: referralCode ? `Ref: ${referralCode.trim()}` : '',
          consent_accepted: true,
          terms_version: TERMS_VERSION,
        }),
      });

      const orderData = await orderRes.json();
      if (!orderRes.ok) {
        toast.error(orderData.error || 'Could not initiate payment order.');
        setSubmitting(false);
        return;
      }

      const options = {
        key: orderData.key_id,
        amount: orderData.amount,
        currency: orderData.currency,
        name: 'AdScale Zen',
        description: `${pkg.name}${referralCode ? ` (Ref: ${referralCode.trim()})` : ''}`,
        order_id: orderData.order_id,
        prefill: {
          name: name.trim(),
          email: email.trim(),
          contact: phone.trim(),
        },
        theme: { color: '#6d28d9' },
        handler: async (response: RazorpayHandlerResponse) => {
          const verifying = toast.loading('Verifying payment & generating PDF invoice...');
          try {
            const verifyRes = await fetch('/api/services/verify-payment', {
              method: 'POST',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify({
                razorpay_order_id: response.razorpay_order_id,
                razorpay_payment_id: response.razorpay_payment_id,
                razorpay_signature: response.razorpay_signature,
                package_id: pkg.id,
                customer_name: name.trim(),
                customer_email: email.trim(),
                customer_phone: phone.trim(),
                business_name: referralCode ? `Ref: ${referralCode.trim()}` : '',
                consent_accepted: true,
                terms_version: TERMS_VERSION,
              }),
            });

            const verifyData = await verifyRes.json();
            toast.dismiss(verifying);

            if (!verifyRes.ok) {
              toast.error(verifyData.error || 'Payment verification failed.');
              setSubmitting(false);
              return;
            }

            setReceiptProof(verifyData.proof);
            setReceiptPersistence(verifyData.persistence);
            setReceiptOpen(true);

            if (verifyData.proof) {
              const waUrl = buildWhatsAppPaymentSlipUrl(verifyData.proof);
              const win = window.open(waUrl, '_blank', 'noopener,noreferrer');
              if (!win) {
                window.location.href = waUrl;
              }
            }
          } catch {
            toast.dismiss(verifying);
            toast.error('Network error while verifying payment.');
          } finally {
            setSubmitting(false);
          }
        },
        modal: {
          ondismiss: () => setSubmitting(false),
        },
      };

      const RazorpayCtor = (window as WindowWithRazorpay).Razorpay;
      if (!RazorpayCtor) {
        toast.error('Razorpay checkout SDK failed to initialize.');
        setSubmitting(false);
        return;
      }
      const rzp = new RazorpayCtor(options);
      rzp.on('payment.failed', (resp: RazorpayFailureResponse) => {
        toast.error(resp?.error?.description || 'Payment failed or was cancelled.');
        setSubmitting(false);
      });
      rzp.open();
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : 'Error starting Razorpay checkout.';
      toast.error(message);
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#f3ecfa] py-6 px-4 sm:py-10 sm:px-6 flex flex-col items-center font-sans text-slate-900">
      {/* Top Heading */}
      <div className="w-full max-w-[440px] mb-5 text-center">
        <Link
          href={backHref}
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-purple-800 hover:text-purple-950 mb-3"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          {backLabel}
        </Link>
        <h1 className="text-3xl sm:text-4xl font-black tracking-tight text-slate-950">
          Checkout
        </h1>
      </div>

      {/* Main Mobile-First Checkout Card */}
      <form
        onSubmit={handlePay}
        className="w-full max-w-[440px] rounded-3xl bg-white p-5 sm:p-6 shadow-xl shadow-purple-900/10 border border-purple-100 space-y-5"
      >
        {/* Visual Banner */}
        <div
          className={`relative rounded-2xl p-5 text-white overflow-hidden ${
            isMetaAds
              ? 'bg-gradient-to-br from-indigo-950 via-purple-900 to-violet-700'
              : 'bg-gradient-to-br from-slate-900 via-teal-900 to-emerald-700'
          }`}
        >
          <div className="absolute -right-8 -top-8 w-32 h-32 rounded-full bg-white/10 blur-2xl" />
          <div className="relative flex items-center justify-between gap-3">
            <div className="flex items-center gap-3">
              <div className="h-12 w-12 rounded-xl bg-white/15 border border-white/20 shadow-md shrink-0 flex items-center justify-center">
                {isMetaAds ? (
                  <Megaphone className="h-6 w-6 text-white" />
                ) : (
                  <Target className="h-6 w-6 text-white" />
                )}
              </div>
              <div>
                <div className="text-[11px] font-bold uppercase tracking-wider text-white/80">
                  AdScale Zen
                </div>
                <div className="text-sm font-extrabold leading-tight">
                  {isMetaAds ? 'Meta Ads Setup Service' : 'Quality Leads Buying'}
                </div>
              </div>
            </div>
            <div className="h-9 w-9 rounded-xl bg-white/15 flex items-center justify-center shrink-0">
              {isMetaAds ? (
                <Megaphone className="h-5 w-5 text-white" />
              ) : (
                <Target className="h-5 w-5 text-white" />
              )}
            </div>
          </div>

          <div className="relative mt-4 flex items-center justify-between text-xs text-white/90 pt-3 border-t border-white/15">
            <span>{pkg.durationLabel ? `Duration: ${pkg.durationLabel}` : `${pkg.leadsCount?.toLocaleString('en-IN')} Leads Pack`}</span>
            <span className="font-bold bg-white/20 px-2.5 py-0.5 rounded-full">
              Verified Checkout
            </span>
          </div>
        </div>

        {/* Package Title */}
        <div className="text-left">
          <h2 className="text-xl sm:text-2xl font-black text-purple-950 leading-tight">
            {pkg.name}
          </h2>
          <p className="mt-1 text-xs sm:text-sm text-slate-600 leading-relaxed">
            {pkg.description}
          </p>
        </div>

        {/* Referral Code (shown automatically if ?ref= is provided) */}
        {referralCode && (
          <div className="space-y-1.5">
            <Label className="text-xs font-bold text-slate-700">Referral Code</Label>
            <div className="rounded-xl bg-slate-100 border border-slate-200 px-3.5 py-2.5 text-sm font-bold text-slate-800 tracking-wide">
              {referralCode}
            </div>
            <p className="text-[11px] font-semibold text-emerald-700">
              Affiliate referral code applied
            </p>
          </div>
        )}

        {/* Clear High-Contrast Buyer Details */}
        <div className="space-y-4">
          <div className="space-y-1.5">
            <Label
              htmlFor="co-name"
              className="text-sm font-bold text-slate-900 flex items-center gap-1.5"
            >
              <User className="h-4 w-4 text-purple-700" />
              Full Name <span className="text-red-500">*</span>
            </Label>
            <Input
              id="co-name"
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Enter your full name"
              className="h-12 rounded-xl bg-white border-2 border-slate-300 text-slate-900 placeholder:text-slate-400 text-[15px] font-medium focus-visible:border-purple-600 focus-visible:ring-purple-200"
            />
          </div>

          <div className="space-y-1.5">
            <Label
              htmlFor="co-email"
              className="text-sm font-bold text-slate-900 flex items-center gap-1.5"
            >
              <Mail className="h-4 w-4 text-purple-700" />
              Email Address <span className="text-red-500">*</span>
            </Label>
            <Input
              id="co-email"
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="Enter your email address"
              className="h-12 rounded-xl bg-white border-2 border-slate-300 text-slate-900 placeholder:text-slate-400 text-[15px] font-medium focus-visible:border-purple-600 focus-visible:ring-purple-200"
            />
          </div>

          <div className="space-y-1.5">
            <Label
              htmlFor="co-phone"
              className="text-sm font-bold text-slate-900 flex items-center gap-1.5"
            >
              <Phone className="h-4 w-4 text-purple-700" />
              WhatsApp Number <span className="text-red-500">*</span>
            </Label>
            <Input
              id="co-phone"
              type="tel"
              required
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              placeholder="Enter 10-digit WhatsApp number"
              className="h-12 rounded-xl bg-white border-2 border-slate-300 text-slate-900 placeholder:text-slate-400 text-[15px] font-medium focus-visible:border-purple-600 focus-visible:ring-purple-200"
            />
          </div>
        </div>

        {/* Price Summary */}
        <div className="pt-2 border-t border-slate-200 space-y-1.5 text-sm">
          <div className="flex items-center justify-between text-slate-700">
            <span>Package Price</span>
            <span className="font-semibold text-slate-900">{formatInr(breakdown.baseAmount)}</span>
          </div>
          <div className="flex items-center justify-between text-slate-700 text-xs sm:text-sm">
            <span>Convenience Fee &amp; GST Buffer</span>
            <span className="font-semibold text-slate-900">
              {formatInr(breakdown.platformFeeBuffer)}
            </span>
          </div>
          <div className="flex items-center justify-between pt-2 text-lg font-black text-slate-950">
            <span>Total:</span>
            <span>{formatInr(breakdown.totalPayable)}</span>
          </div>
        </div>

        {/* Payment Method Card (Razorpay) */}
        <div className="relative rounded-2xl border-2 border-indigo-900 bg-indigo-50/40 p-3.5 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <CheckCircle2 className="h-5 w-5 text-indigo-900 shrink-0" />
            <div>
              <div className="text-sm font-black text-indigo-950 tracking-tight">Razorpay</div>
              <div className="text-[11px] font-medium text-slate-600">
                UPI, Cards, NetBanking &amp; Wallets
              </div>
            </div>
          </div>
          <ShieldCheck className="h-5 w-5 text-emerald-600 shrink-0" />
        </div>

        {/* Short Mandatory Consent Checkbox */}
        <ConsentCheckbox
          id={`checkout-consent-${pkg.id}`}
          checked={consentChecked}
          onCheckedChange={(checked) => {
            setConsentChecked(checked);
            if (checked) setConsentError(false);
          }}
          variant="light"
          error={consentError}
        />

        {/* Primary CTA matching reference style */}
        <Button
          type="submit"
          disabled={submitting || !consentChecked}
          className="w-full h-13 rounded-2xl bg-amber-400 hover:bg-amber-300 text-slate-950 font-black text-base border-2 border-amber-500/50 shadow-lg shadow-amber-400/25 gap-2 transition-all disabled:opacity-50 disabled:cursor-not-allowed"
        >
          {submitting ? (
            <Loader2 className="h-5 w-5 animate-spin" />
          ) : null}
          <span>Make a Payment</span>
          {!submitting && <ArrowRight className="h-5 w-5" />}
        </Button>

        {/* Compact Support Footer */}
        <p className="text-[11px] text-center text-slate-500">
          Need help?{' '}
          <a href="mailto:adscalezenonline@gmail.com" className="text-purple-700 font-semibold hover:underline">
            adscalezenonline@gmail.com
          </a>{' '}
          &bull;{' '}
          <a href="tel:+919166763655" className="text-purple-700 font-semibold hover:underline">
            +91 9166763655
          </a>
        </p>
      </form>

      <PaymentReceiptDialog
        open={receiptOpen}
        onOpenChange={setReceiptOpen}
        proof={receiptProof}
        persistence={receiptPersistence}
      />

      {/* Floating WhatsApp Support Button (matching reference layout) */}
      <a
        href={`https://wa.me/919166763655?text=${encodeURIComponent(
          `Hello, I need help with checkout for ${pkg.name}`
        )}`}
        target="_blank"
        rel="noopener noreferrer"
        aria-label="WhatsApp Support"
        className="fixed bottom-5 right-5 z-40 h-12 w-12 rounded-full bg-emerald-500 hover:bg-emerald-600 text-white shadow-xl shadow-emerald-600/30 flex items-center justify-center transition-transform hover:scale-105"
      >
        <Phone className="h-5 w-5" />
      </a>
    </div>
  );
}
