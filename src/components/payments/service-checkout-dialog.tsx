'use client';

import { useEffect, useState } from 'react';
import { Loader2, Lock, ShieldCheck } from 'lucide-react';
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
  const [businessName, setBusinessName] = useState('');
  const [consentChecked, setConsentChecked] = useState(false);
  const [consentError, setConsentError] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (pkg) {
      // Always start unchecked for every checkout
      setConsentChecked(false);
      setConsentError(false);
    }
  }, [pkg]);

  if (!pkg) return null;

  const breakdown = calculatePayableBreakdown(pkg.baseAmountInr);

  const handlePay = async () => {
    if (!consentChecked) {
      setConsentError(true);
      toast.error('Please agree to Terms & Privacy Policy before paying.');
      return;
    }
    if (!name.trim() || name.trim().length < 2) {
      toast.error('Please enter your full name.');
      return;
    }
    if (!email.trim() || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      toast.error('Please enter a valid email address for the PDF/email invoice.');
      return;
    }
    if (!phone.trim() || phone.replace(/\D/g, '').length < 10) {
      toast.error('Please enter a valid 10-digit WhatsApp / phone number.');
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
          business_name: businessName.trim(),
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
                business_name: businessName.trim(),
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
      <DialogContent className="max-w-md bg-white text-slate-900 border-slate-200 max-h-[92vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2 text-lg font-extrabold text-slate-900">
            <ShieldCheck className="h-5 w-5 text-purple-600" />
            Checkout: {pkg.shortLabel}
          </DialogTitle>
          <DialogDescription className="text-xs text-slate-600">
            Enter your billing details for the PDF/email invoice and confirm the Terms &amp; Privacy Policy to proceed.
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-4 py-1">
          {/* Transparent Price Breakdown */}
          <div className="rounded-xl border border-purple-200 bg-purple-50/60 p-3.5 text-xs space-y-1.5">
            <div className="font-bold text-purple-950 mb-1">Price Breakdown</div>
            <div className="flex justify-between text-slate-700">
              <span>Base Price ({pkg.name})</span>
              <span className="font-semibold">{formatInr(breakdown.baseAmount)}</span>
            </div>
            <div className="flex justify-between text-slate-700">
              <span>
                Razorpay Fee &amp; Tax (GST) Buffer ({breakdown.feePercent}% + {breakdown.gstOnFeePercent}% GST)
              </span>
              <span className="font-semibold">+{formatInr(breakdown.platformFeeBuffer)}</span>
            </div>
            <div className="flex justify-between pt-2 border-t border-purple-200 text-sm font-extrabold text-slate-900">
              <span>Total Payable</span>
              <span className="text-purple-800">{formatInr(breakdown.totalPayable)}</span>
            </div>
          </div>

          {/* Customer Billing Form */}
          <div className="space-y-3">
            <div className="space-y-1">
              <Label htmlFor="svc-name" className="text-xs font-semibold text-slate-700">
                Full Name *
              </Label>
              <Input
                id="svc-name"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="e.g. Rahul Sharma"
                className="bg-white border-slate-300 text-slate-900 text-sm"
              />
            </div>

            <div className="space-y-1">
              <Label htmlFor="svc-email" className="text-xs font-semibold text-slate-700">
                Email Address (for Invoice PDF) *
              </Label>
              <Input
                id="svc-email"
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@business.com"
                className="bg-white border-slate-300 text-slate-900 text-sm"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div className="space-y-1">
                <Label htmlFor="svc-phone" className="text-xs font-semibold text-slate-700">
                  WhatsApp / Phone *
                </Label>
                <Input
                  id="svc-phone"
                  type="tel"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="+91 98765 43210"
                  className="bg-white border-slate-300 text-slate-900 text-sm"
                />
              </div>

              <div className="space-y-1">
                <Label htmlFor="svc-biz" className="text-xs font-semibold text-slate-700">
                  Business Name (optional)
                </Label>
                <Input
                  id="svc-biz"
                  value={businessName}
                  onChange={(e) => setBusinessName(e.target.value)}
                  placeholder="Your Brand"
                  className="bg-white border-slate-300 text-slate-900 text-sm"
                />
              </div>
            </div>
          </div>

          {/* Mandatory Unchecked Consent Checkbox */}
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

          <p className="text-[11px] text-center text-slate-500">
            Support / Grievance:{' '}
            <a href="mailto:adscalezenonline@gmail.com" className="text-purple-700 font-medium hover:underline">
              adscalezenonline@gmail.com
            </a>{' '}
            &bull;{' '}
            <a href="tel:+919166763655" className="text-purple-700 font-medium hover:underline">
              +91 9166763655
            </a>
          </p>
        </div>

        <DialogFooter className="gap-2 sm:gap-2">
          <Button
            type="button"
            variant="outline"
            onClick={onClose}
            disabled={submitting}
            className="border-slate-300 text-slate-700"
          >
            Cancel
          </Button>
          <Button
            type="button"
            onClick={handlePay}
            disabled={submitting || !consentChecked}
            className="bg-gradient-to-r from-purple-600 to-indigo-600 hover:from-purple-700 hover:to-indigo-700 text-white font-bold gap-2 disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {submitting ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : (
              <Lock className="h-4 w-4" />
            )}
            Pay {formatInr(breakdown.totalPayable)} Securely
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
