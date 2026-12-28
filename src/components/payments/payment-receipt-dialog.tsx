'use client';

import {
  CheckCircle2,
  Copy,
  Download,
  FileText,
  Mail,
  MessageCircle,
  Printer,
  ShieldCheck,
} from 'lucide-react';
import { toast } from 'sonner';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { formatInr } from '@/lib/payments/config';
import { triggerInvoicePdfDownload } from '@/lib/payments/pdf-invoice';
import { buildWhatsAppPaymentSlipUrl } from '@/lib/payments/whatsapp-slip';
import {
  proofToInvoiceData,
  type PaymentAuditProof,
  type PersistProofResult,
} from '@/lib/payments/proof';

interface PaymentReceiptDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  proof: PaymentAuditProof | null;
  persistence?: PersistProofResult | null;
}

export function PaymentReceiptDialog({
  open,
  onOpenChange,
  proof,
  persistence,
}: PaymentReceiptDialogProps) {
  if (!proof) return null;

  const handleDownloadPdf = () => {
    try {
      triggerInvoicePdfDownload(proofToInvoiceData(proof));
      toast.success('PDF invoice downloaded.');
    } catch {
      toast.error('Could not generate PDF invoice.');
    }
  };

  const handleCopy = (label: string, value: string) => {
    navigator.clipboard?.writeText(value);
    toast.success(`${label} copied.`);
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-lg bg-white text-slate-900 border-emerald-200 p-6 shadow-2xl max-h-[90vh] overflow-y-auto">
        <DialogHeader className="text-center items-center">
          <div className="flex h-14 w-14 items-center justify-center rounded-full bg-emerald-100 text-emerald-600 ring-8 ring-emerald-50 mb-2">
            <CheckCircle2 className="h-8 w-8" />
          </div>
          <DialogTitle className="text-xl font-extrabold text-slate-900">
            Payment Verified &amp; Receipt Issued
          </DialogTitle>
          <DialogDescription className="text-xs text-slate-600">
            Invoice <span className="font-mono font-semibold text-slate-900">{proof.invoiceNumber}</span> has been generated with your audit proof.
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-4 mt-2 text-xs">
          {/* Amount Summary */}
          <div className="rounded-xl border border-slate-200 bg-slate-50 p-4 space-y-2">
            <div className="flex items-center justify-between">
              <span className="text-slate-500">Package</span>
              <Badge className="bg-purple-100 text-purple-800 border-purple-200 font-semibold">
                {proof.packageName}
              </Badge>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-slate-500">Base Price</span>
              <span className="font-medium text-slate-800">{formatInr(proof.baseAmount)}</span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-slate-500">
                Platform Fee &amp; GST Buffer ({proof.feePercent}% + {proof.gstOnFeePercent}% GST)
              </span>
              <span className="font-medium text-slate-800">{formatInr(proof.feeTaxBuffer)}</span>
            </div>
            <div className="flex items-center justify-between pt-2 border-t border-slate-200 text-sm">
              <span className="font-bold text-slate-900">Total Paid</span>
              <span className="font-extrabold text-emerald-700">{formatInr(proof.totalPaid)}</span>
            </div>
          </div>

          {/* Audit Proof Details */}
          <div className="rounded-xl border border-purple-200 bg-purple-50/60 p-4 space-y-2">
            <div className="flex items-center gap-1.5 font-bold text-purple-900 mb-1">
              <ShieldCheck className="h-4 w-4 text-purple-700" />
              <span>Consent &amp; Audit Proof Saved</span>
            </div>
            <div className="flex items-center justify-between gap-2">
              <span className="text-slate-600">Proof ID</span>
              <button
                type="button"
                onClick={() => handleCopy('Proof ID', proof.proofId)}
                className="font-mono text-[11px] font-semibold text-slate-900 inline-flex items-center gap-1 hover:text-purple-700"
              >
                {proof.proofId}
                <Copy className="h-3 w-3" />
              </button>
            </div>
            <div className="flex items-center justify-between gap-2">
              <span className="text-slate-600">Payment ID</span>
              <button
                type="button"
                onClick={() => handleCopy('Payment ID', proof.razorpayPaymentId)}
                className="font-mono text-[11px] font-semibold text-slate-900 inline-flex items-center gap-1 hover:text-purple-700"
              >
                {proof.razorpayPaymentId}
                <Copy className="h-3 w-3" />
              </button>
            </div>
            <div className="flex items-center justify-between gap-2">
              <span className="text-slate-600">Order ID</span>
              <button
                type="button"
                onClick={() => handleCopy('Order ID', proof.razorpayOrderId)}
                className="font-mono text-[11px] font-semibold text-slate-900 inline-flex items-center gap-1 hover:text-purple-700"
              >
                {proof.razorpayOrderId}
                <Copy className="h-3 w-3" />
              </button>
            </div>
            <div className="flex items-center justify-between gap-2">
              <span className="text-slate-600">Timestamp (IST)</span>
              <span className="font-medium text-slate-800">{proof.istTimestamp}</span>
            </div>
            <div className="flex items-center justify-between gap-2">
              <span className="text-slate-600">IP Address</span>
              <span className="font-mono text-[11px] text-slate-800">{proof.ipAddress}</span>
            </div>
            <div className="flex items-center justify-between gap-2">
              <span className="text-slate-600">Signature Verified</span>
              <span className="font-mono text-[11px] font-semibold text-emerald-700">
                {proof.signatureVerified ? 'YES (HMAC-SHA256)' : 'NO'}
              </span>
            </div>
            <div className="flex items-center justify-between gap-2">
              <span className="text-slate-600">Policy Version</span>
              <span className="font-mono text-[11px] font-semibold text-purple-800">
                {proof.policyVersion || proof.termsVersion} (Agreed)
              </span>
            </div>
          </div>

          <p className="text-[11px] text-center text-slate-500">
            Billing / Grievance Support:{' '}
            <a href="mailto:adscalezenonline@gmail.com" className="text-purple-700 font-medium hover:underline">
              adscalezenonline@gmail.com
            </a>{' '}
            &bull;{' '}
            <a href="tel:+919166763655" className="text-purple-700 font-medium hover:underline">
              +91 9166763655
            </a>
          </p>

          {/* Email / Storage Status */}
          {persistence && (
            <div className="flex items-start gap-2 rounded-lg border border-slate-200 bg-white p-3 text-[11px] text-slate-600">
              <Mail className="h-4 w-4 text-purple-600 shrink-0 mt-0.5" />
              <div>
                {persistence.emailStatus === 'sent' ? (
                  <span>
                    Invoice email sent to <strong>{proof.customerEmail}</strong> and admin.
                  </span>
                ) : (
                  <span>
                    Please download your PDF invoice below for your records. (Auto-email status:{' '}
                    <span className="font-semibold">{persistence.emailStatus}</span>.)
                  </span>
                )}
              </div>
            </div>
          )}

          {/* Action Buttons */}
          <a
            href={buildWhatsAppPaymentSlipUrl(proof)}
            target="_blank"
            rel="noopener noreferrer"
            className="block w-full"
          >
            <Button className="w-full bg-emerald-600 hover:bg-emerald-500 text-white font-bold gap-2 h-11 rounded-xl shadow-md shadow-emerald-600/20">
              <MessageCircle className="h-4 w-4" />
              Send Payment Slip on WhatsApp (+91 9166763655)
            </Button>
          </a>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 pt-1">
            <Button
              onClick={handleDownloadPdf}
              className="bg-gradient-to-r from-purple-600 to-indigo-600 hover:from-purple-700 hover:to-indigo-700 text-white font-semibold gap-2"
            >
              <Download className="h-4 w-4" />
              Download PDF Invoice
            </Button>
            <Button
              variant="outline"
              onClick={() => window.print()}
              className="border-slate-300 text-slate-700 hover:bg-slate-50 gap-2"
            >
              <Printer className="h-4 w-4" />
              Print Receipt
            </Button>
          </div>

          <Button
            variant="ghost"
            className="w-full text-xs text-slate-500 hover:text-slate-800 gap-1.5"
            onClick={() => onOpenChange(false)}
          >
            <FileText className="h-3.5 w-3.5" />
            Done
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}
