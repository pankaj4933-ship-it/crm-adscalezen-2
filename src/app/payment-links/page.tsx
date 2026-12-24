'use client';

import { useMemo, useState } from 'react';
import Link from 'next/link';
import {
  Check,
  Copy,
  ExternalLink,
  Link2,
  Megaphone,
  MessageCircle,
  Sparkles,
  Target,
} from 'lucide-react';
import { toast } from 'sonner';
import { PublicSiteShell } from '@/components/marketing/public-site-shell';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import {
  ALL_SERVICE_PACKAGES,
  calculatePayableBreakdown,
  formatInr,
  type ServicePackage,
} from '@/lib/payments/config';

export default function PaymentLinksPage() {
  const [selectedId, setSelectedId] = useState<string>(
    ALL_SERVICE_PACKAGES[0]?.id || 'meta-setup-7d'
  );
  const [referralCode, setReferralCode] = useState('');
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const selectedPkg: ServicePackage = useMemo(
    () =>
      ALL_SERVICE_PACKAGES.find((p) => p.id === selectedId) ||
      ALL_SERVICE_PACKAGES[0],
    [selectedId]
  );

  const buildUrl = (packageId: string, ref: string) => {
    const base =
      typeof window !== 'undefined'
        ? window.location.origin
        : 'https://adscalezen.online';
    const cleanRef = ref.trim();
    const qs = cleanRef ? `?ref=${encodeURIComponent(cleanRef)}` : '';
    return `${base}/checkout/${packageId}${qs}`;
  };

  const generatedUrl = buildUrl(selectedPkg.id, referralCode);
  const breakdown = calculatePayableBreakdown(selectedPkg.baseAmountInr);

  const handleCopy = async (packageId: string) => {
    const url = buildUrl(packageId, referralCode);
    try {
      await navigator.clipboard.writeText(url);
      setCopiedId(packageId);
      toast.success('Payment checkout link copied!');
      setTimeout(() => setCopiedId(null), 2000);
    } catch {
      toast.error('Could not copy link. Please copy manually.');
    }
  };

  const whatsappShareUrl = `https://wa.me/?text=${encodeURIComponent(
    `AdScale Zen — ${selectedPkg.name} (${formatInr(
      breakdown.totalPayable
    )})\n\nSecure Checkout Link:\n${generatedUrl}`
  )}`;

  const metaPackages = ALL_SERVICE_PACKAGES.filter(
    (p) => p.serviceType === 'meta_ads_setup'
  );
  const leadPackages = ALL_SERVICE_PACKAGES.filter(
    (p) => p.serviceType === 'quality_leads'
  );

  return (
    <PublicSiteShell activePath="/payment-links">
      <main className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-10 sm:py-14 space-y-8">
        <div className="text-center max-w-2xl mx-auto space-y-3">
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-purple-100 text-purple-800 text-xs font-bold">
            <Link2 className="h-3.5 w-3.5" />
            <span>Affiliate &amp; Client Payment Link Generator</span>
          </div>
          <h1 className="text-3xl sm:text-4xl font-black tracking-tight text-slate-950">
            Generate Shareable Checkout Links
          </h1>
          <p className="text-sm sm:text-base text-slate-600">
            Meta Ads Setup ya Quality Leads ka koi bhi plan chunein, optional referral code lagayein, aur direct checkout link customer ya affiliate ko share karein.
          </p>
        </div>

        {/* Interactive Link Builder Card */}
        <div className="rounded-3xl bg-white border border-purple-200 p-5 sm:p-8 shadow-lg shadow-purple-900/5 space-y-5">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <Label
                htmlFor="pl-service"
                className="text-sm font-bold text-slate-900"
              >
                Select Service Plan
              </Label>
              <select
                id="pl-service"
                value={selectedId}
                onChange={(e) => setSelectedId(e.target.value)}
                className="w-full h-11 rounded-xl border-2 border-slate-300 bg-white px-3 text-sm font-semibold text-slate-900 focus:border-purple-600 focus:outline-none"
              >
                <optgroup label="Meta Ads Setup Service">
                  {metaPackages.map((p) => (
                    <option key={p.id} value={p.id}>
                      {p.name} — {formatInr(calculatePayableBreakdown(p.baseAmountInr).totalPayable)}
                    </option>
                  ))}
                </optgroup>
                <optgroup label="Quality Leads Buying">
                  {leadPackages.map((p) => (
                    <option key={p.id} value={p.id}>
                      {p.name} — {formatInr(calculatePayableBreakdown(p.baseAmountInr).totalPayable)}
                    </option>
                  ))}
                </optgroup>
              </select>
            </div>

            <div className="space-y-1.5">
              <Label
                htmlFor="pl-ref"
                className="text-sm font-bold text-slate-900"
              >
                Affiliate / Referral Code (Optional)
              </Label>
              <Input
                id="pl-ref"
                value={referralCode}
                onChange={(e) => setReferralCode(e.target.value)}
                placeholder="e.g. PANKAJ101"
                className="h-11 rounded-xl border-2 border-slate-300 bg-white text-sm font-semibold text-slate-900 placeholder:text-slate-400"
              />
            </div>
          </div>

          {/* Generated URL Preview */}
          <div className="rounded-2xl bg-purple-50/70 border border-purple-200 p-4 space-y-3">
            <div className="flex items-center justify-between gap-2 text-xs font-bold text-purple-900">
              <span className="inline-flex items-center gap-1.5">
                <Sparkles className="h-3.5 w-3.5" />
                Generated Checkout Link
              </span>
              <span className="text-purple-700">
                Total Payable: {formatInr(breakdown.totalPayable)}
              </span>
            </div>
            <div className="rounded-xl bg-white border border-purple-200 px-3.5 py-2.5 text-xs sm:text-sm font-mono font-semibold text-slate-800 break-all">
              {generatedUrl}
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
              <Button
                type="button"
                onClick={() => handleCopy(selectedPkg.id)}
                className="h-10 rounded-xl bg-purple-700 hover:bg-purple-800 text-white font-bold text-xs gap-1.5"
              >
                {copiedId === selectedPkg.id ? (
                  <>
                    <Check className="h-4 w-4" />
                    Link Copied!
                  </>
                ) : (
                  <>
                    <Copy className="h-4 w-4" />
                    Copy Link
                  </>
                )}
              </Button>

              <Link href={referralCode.trim() ? `/checkout/${selectedPkg.id}?ref=${encodeURIComponent(referralCode.trim())}` : `/checkout/${selectedPkg.id}`} target="_blank" className="w-full">
                <Button
                  type="button"
                  variant="outline"
                  className="w-full h-10 rounded-xl border-slate-300 text-slate-800 hover:bg-slate-50 font-bold text-xs gap-1.5"
                >
                  <ExternalLink className="h-4 w-4" />
                  Open Checkout
                </Button>
              </Link>

              <a
                href={whatsappShareUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="w-full"
              >
                <Button
                  type="button"
                  className="w-full h-10 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs gap-1.5"
                >
                  <MessageCircle className="h-4 w-4" />
                  Share on WhatsApp
                </Button>
              </a>
            </div>
          </div>
        </div>

        {/* All Quick Links Directory */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <section className="rounded-2xl bg-white border border-slate-200 p-5 space-y-3">
            <h2 className="text-base font-extrabold text-slate-900 flex items-center gap-2">
              <Megaphone className="h-4 w-4 text-purple-600" />
              Meta Ads Setup Links
            </h2>
            <div className="space-y-2.5">
              {metaPackages.map((pkg) => {
                const total = calculatePayableBreakdown(pkg.baseAmountInr).totalPayable;
                return (
                  <div
                    key={pkg.id}
                    className="flex items-center justify-between gap-3 rounded-xl border border-slate-200 bg-slate-50/70 p-3"
                  >
                    <div className="min-w-0">
                      <div className="text-sm font-bold text-slate-900 truncate">
                        {pkg.shortLabel}
                      </div>
                      <div className="text-xs text-slate-600 font-semibold">
                        {formatInr(total)} payable
                      </div>
                    </div>
                    <div className="flex items-center gap-1.5 shrink-0">
                      <Button
                        type="button"
                        size="sm"
                        variant="outline"
                        onClick={() => handleCopy(pkg.id)}
                        className="h-8 rounded-lg text-xs font-semibold border-slate-300"
                      >
                        {copiedId === pkg.id ? 'Copied' : 'Copy'}
                      </Button>
                      <Link
                        href={`/checkout/${pkg.id}${referralCode.trim() ? `?ref=${encodeURIComponent(referralCode.trim())}` : ''}`}
                        target="_blank"
                      >
                        <Button
                          type="button"
                          size="sm"
                          className="h-8 rounded-lg text-xs font-semibold bg-purple-700 hover:bg-purple-800 text-white"
                        >
                          Open
                        </Button>
                      </Link>
                    </div>
                  </div>
                );
              })}
            </div>
          </section>

          <section className="rounded-2xl bg-white border border-slate-200 p-5 space-y-3">
            <h2 className="text-base font-extrabold text-slate-900 flex items-center gap-2">
              <Target className="h-4 w-4 text-emerald-600" />
              Quality Leads Links
            </h2>
            <div className="space-y-2.5">
              {leadPackages.map((pkg) => {
                const total = calculatePayableBreakdown(pkg.baseAmountInr).totalPayable;
                return (
                  <div
                    key={pkg.id}
                    className="flex items-center justify-between gap-3 rounded-xl border border-slate-200 bg-slate-50/70 p-3"
                  >
                    <div className="min-w-0">
                      <div className="text-sm font-bold text-slate-900 truncate">
                        {pkg.shortLabel}
                      </div>
                      <div className="text-xs text-slate-600 font-semibold">
                        {formatInr(total)} payable
                      </div>
                    </div>
                    <div className="flex items-center gap-1.5 shrink-0">
                      <Button
                        type="button"
                        size="sm"
                        variant="outline"
                        onClick={() => handleCopy(pkg.id)}
                        className="h-8 rounded-lg text-xs font-semibold border-slate-300"
                      >
                        {copiedId === pkg.id ? 'Copied' : 'Copy'}
                      </Button>
                      <Link
                        href={`/checkout/${pkg.id}${referralCode.trim() ? `?ref=${encodeURIComponent(referralCode.trim())}` : ''}`}
                        target="_blank"
                      >
                        <Button
                          type="button"
                          size="sm"
                          className="h-8 rounded-lg text-xs font-semibold bg-emerald-600 hover:bg-emerald-700 text-white"
                        >
                          Open
                        </Button>
                      </Link>
                    </div>
                  </div>
                );
              })}
            </div>
          </section>
        </div>
      </main>
    </PublicSiteShell>
  );
}
