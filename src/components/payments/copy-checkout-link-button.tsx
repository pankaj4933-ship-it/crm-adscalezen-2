'use client';

import { useState } from 'react';
import { Check, Copy } from 'lucide-react';
import { toast } from 'sonner';
import { Button } from '@/components/ui/button';

interface CopyCheckoutLinkButtonProps {
  packageId: string;
  referralCode?: string;
  className?: string;
}

export function CopyCheckoutLinkButton({
  packageId,
  referralCode,
  className = '',
}: CopyCheckoutLinkButtonProps) {
  const [copied, setCopied] = useState(false);

  const handleCopy = async () => {
    const query = referralCode?.trim()
      ? `?ref=${encodeURIComponent(referralCode.trim())}`
      : '';
    const origin =
      typeof window !== 'undefined'
        ? window.location.origin
        : 'https://adscalezen.online';
    const url = `${origin}/checkout/${packageId}${query}`;

    try {
      await navigator.clipboard.writeText(url);
      setCopied(true);
      toast.success('Shareable checkout link copied!');
      setTimeout(() => setCopied(false), 2000);
    } catch {
      toast.error('Could not copy link. Please copy manually.');
    }
  };

  return (
    <Button
      type="button"
      variant="outline"
      onClick={handleCopy}
      className={`w-full rounded-xl border-slate-300 bg-white hover:bg-purple-50 hover:border-purple-300 text-slate-700 hover:text-purple-700 font-semibold text-xs h-9 gap-1.5 ${className}`}
    >
      {copied ? (
        <>
          <Check className="h-3.5 w-3.5 text-emerald-600" />
          <span className="text-emerald-700">Checkout Link Copied!</span>
        </>
      ) : (
        <>
          <Copy className="h-3.5 w-3.5" />
          <span>Copy Checkout Link</span>
        </>
      )}
    </Button>
  );
}
