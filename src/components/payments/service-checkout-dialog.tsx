'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import {
  ArrowRight,
  Copy,
  ExternalLink,
  Loader2,
  Mail,
  Phone,
  ShieldCheck,
  User,
} from 'lucide-react';
import { toast } from 'sonner';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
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

interface ServiceCheckoutDialogProps {
  pkg: ServicePackage | null;
  onClose: () => void;
  onSuccess: (proof: PaymentAuditProof, persistence: PersistProofResult) => void;
}

export function ServiceCheckoutDialog({
  pkg,
  onClose,
  onSuccess,
}: ServiceCheckoutDialogProps) {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [consentChecked, setConsentChecked] = useState(false);
  const [consentError, setConsentError] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (pkg) {
      setConsentChecked(false);
      setConsentError(false);
    }
  }, [pkg]);

  if (!pkg) return null;

  const breakdown = calculatePayableBreakdown(pkg.baseAmountInr);
  const sharePath = `/checkout/${pkg.id}`;

  const handleCopyShareLink = async () => {
    const fullUrl =
      typeof window !== 'undefined'
        ? `${window.location.origin}${sharePath}`
        : `https://adscalezen.online${sharePath}`;
    try {
      await navigator.clipboard.writeText(fullUrl);
      toast.success('Checkout link copied!');
    } catch {
      toast.error('Could not copy link.');
    }
  };

  const handlePay = async () => {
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
        description: `${pkg.name} (Base ${formatInr(breakdown.baseAmount)} + Fee/GST Buffer ${formatInr(breakdown.platformFeeBuffer)})`,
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

            onClose();
            onSuccess(verifyData.proof, verifyData.persistence);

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
    <Dialog open={Boolean(pkg)} onOpenChange={(open) => !open && !submitting && onClose()}>
      <DialogContent className="w-[calc(100%-1.5rem)] max-w-md rounded-2xl bg-white text-slate-900 border-slate-200 p-5 sm:p-6 max-h-[92vh] overflow-y-auto shadow-2xl">
        <DialogHeader className="text-left space-y-1">
          <div className="flex items-center justify-between gap-2 pr-6">
            <DialogTitle className="flex items-center gap-2 text-lg sm:text-xl font-extrabold text-slate-900">
              <ShieldCheck className="h-5 w-5 text-purple-600 shrink-0" />
              Checkout
            </DialogTitle>
            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={handleCopyShareLink}
                className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-slate-50 px-2 py-1 text-[11px] font-semibold text-slate-700 hover:bg-purple-50 hover:text-purple-700 hover:border-purple-200 transition-colors"
                title="Copy shareable checkout link"
              >
                <Copy className="h-3 w-3" />
                Copy Link
              </button>
              <Link
                href={sharePath}
                target="_blank"
                className="inline-flex items-center justify-center rounded-lg border border-slate-200 bg-slate-50 p-1 text-slate-600 hover:bg-purple-50 hover:text-purple-700 hover:border-purple-200 transition-colors"
                title="Open full checkout page"
              >
                <ExternalLink className="h-3.5 w-3.5" />
              </Link>
            </div>
          </div>
          <DialogDescription className="text-sm font-semibold text-purple-800">
            {pkg.name}
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-4 py-1">
          {/* Clear Customer Billing Form */}
          <div className="space-y-3.5">
            <div className="space-y-1.5">
              <Label
                htmlFor="svc-name"
                className="text-sm font-bold text-slate-900 flex items-center gap-1.5"
              >
                <User className="h-3.5 w-3.5 text-purple-600" />
                Full Name <span className="text-red-500">*</span>
              </Label>
              <Input
                id="svc-name"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Enter your full name"
                className="h-11 rounded-xl bg-white border-2 border-slate-300 text-slate-900 placeholder:text-slate-400 text-sm font-medium focus-visible:border-purple-600 focus-visible:ring-purple-200"
              />
            </div>

            <div className="space-y-1.5">
              <Label
                htmlFor="svc-email"
                className="text-sm font-bold text-slate-900 flex items-center gap-1.5"
              >
                <Mail className="h-3.5 w-3.5 text-purple-600" />
                Email Address <span className="text-red-500">*</span>
              </Label>
              <Input
                id="svc-email"
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="Enter your email address"
                className="h-11 rounded-xl bg-white border-2 border-slate-300 text-slate-900 placeholder:text-slate-400 text-sm font-medium focus-visible:border-purple-600 focus-visible:ring-purple-200"
              />
            </div>

            <div className="space-y-1.5">
              <Label
                htmlFor="svc-phone"
                className="text-sm font-bold text-slate-900 flex items-center gap-1.5"
              >
                <Phone className="h-3.5 w-3.5 text-purple-600" />
                WhatsApp Number <span className="text-red-500">*</span>
              </Label>
              <Input
                id="svc-phone"
                type="tel"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="Enter 10-digit WhatsApp number"
                className="h-11 rounded-xl bg-white border-2 border-slate-300 text-slate-900 placeholder:text-slate-400 text-sm font-medium focus-visible:border-purple-600 focus-visible:ring-purple-200"
              />
            </div>
          </div>

          {/* Transparent Price Breakdown */}
          <div className="rounded-xl border border-slate-200 bg-slate-50 p-3.5 text-xs space-y-1.5">
            <div className="flex justify-between text-slate-700 font-medium">
              <span>Package Price</span>
              <span className="font-bold text-slate-900">{formatInr(breakdown.baseAmount)}</span>
            </div>
            <div className="flex justify-between text-slate-700 font-medium">
              <span>Convenience / Fee &amp; GST Buffer</span>
              <span className="font-bold text-slate-900">+{formatInr(breakdown.platformFeeBuffer)}</span>
            </div>
            <div className="flex justify-between items-center pt-2 border-t border-slate-200">
              <span className="text-sm font-extrabold text-slate-900">Total Payable</span>
              <span className="text-base font-black text-purple-800">{formatInr(breakdown.totalPayable)}</span>
            </div>
          </div>

          {/* Short Mandatory Consent Checkbox */}
          <ConsentCheckbox
            id={`consent-${pkg.id}`}
            checked={consentChecked}
            onCheckedChange={(checked) => {
              setConsentChecked(checked);
              if (checked) setConsentError(false);
            }}
            variant="light"
            error={consentError}
          />
        </div>

        <DialogFooter className="flex-col-reverse sm:flex-row gap-2 pt-1">
          <Button
            type="button"
            variant="outline"
            onClick={onClose}
            disabled={submitting}
            className="w-full sm:w-auto h-11 rounded-xl border-slate-300 text-slate-700 font-semibold"
          >
            Cancel
          </Button>
          <Button
            type="button"
            onClick={handlePay}
            disabled={submitting || !consentChecked}
            className="w-full sm:flex-1 h-11 rounded-xl bg-amber-400 hover:bg-amber-300 text-slate-950 font-extrabold text-sm border border-amber-500/40 shadow-md gap-2 disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {submitting ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : null}
            <span>Make a Payment ({formatInr(breakdown.totalPayable)})</span>
            {!submitting && <ArrowRight className="h-4 w-4" />}
          </Button>
        </DialogFooter>

        <p className="text-[11px] text-center text-slate-500 pt-1">
          Support:{' '}
          <a href="mailto:adscalezenonline@gmail.com" className="text-purple-700 font-medium hover:underline">
            adscalezenonline@gmail.com
          </a>{' '}
          &bull;{' '}
          <a href="tel:+919166763655" className="text-purple-700 font-medium hover:underline">
            +91 9166763655
          </a>
        </p>
      </DialogContent>
    </Dialog>
  );
}
