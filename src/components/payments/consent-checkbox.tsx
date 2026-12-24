'use client';

import Link from 'next/link';
import { Checkbox } from '@/components/ui/checkbox';
import { TERMS_VERSION } from '@/lib/payments/config';

interface ConsentCheckboxProps {
  id: string;
  checked: boolean;
  onCheckedChange: (checked: boolean) => void;
  variant?: 'light' | 'dark';
  error?: boolean;
}

export function ConsentCheckbox({
  id,
  checked,
  onCheckedChange,
  variant = 'light',
  error = false,
}: ConsentCheckboxProps) {
  const containerClass =
    variant === 'dark'
      ? `rounded-xl border p-3.5 transition-colors ${
          error
            ? 'border-red-500/60 bg-red-500/10'
            : checked
            ? 'border-emerald-500/50 bg-emerald-500/10'
            : 'border-border bg-muted/30'
        }`
      : `rounded-xl border p-3.5 transition-colors ${
          error
            ? 'border-red-400 bg-red-50'
            : checked
            ? 'border-emerald-400 bg-emerald-50/70'
            : 'border-slate-300 bg-slate-50'
        }`;

  const textClass = variant === 'dark' ? 'text-foreground' : 'text-slate-800';
  const mutedClass = variant === 'dark' ? 'text-muted-foreground' : 'text-slate-500';
  const linkClass =
    variant === 'dark'
      ? 'text-emerald-400 underline underline-offset-2 hover:text-emerald-300 font-semibold'
      : 'text-purple-700 underline underline-offset-2 hover:text-purple-800 font-semibold';

  return (
    <div className={containerClass}>
      <div className="flex items-start gap-3">
        <Checkbox
          id={id}
          checked={checked}
          onCheckedChange={(val) => onCheckedChange(Boolean(val))}
          className="mt-0.5"
        />
        <label htmlFor={id} className="cursor-pointer select-none space-y-1 text-left">
          <div className={`text-xs font-semibold leading-snug ${textClass}`}>
            I agree to{' '}
            <Link href="/terms-and-conditions" target="_blank" className={linkClass}>
              Terms
            </Link>
            ,{' '}
            <Link href="/refund-policy" target="_blank" className={linkClass}>
              7-Hour Non-Refundable Policy
            </Link>{' '}
            &amp;{' '}
            <Link href="/privacy-policy" target="_blank" className={linkClass}>
              Privacy Policy
            </Link>
          </div>
          <p className={`text-[11px] leading-relaxed ${mutedClass}`}>
            Mandatory before payment. Once access/API/leads delivery or setup is granted/initiated, payments are strictly non-refundable (7-hour exception window applies ONLY for verifiable non-delivery with proof). Policy Version: <span className="font-mono font-semibold">{TERMS_VERSION}</span>.
          </p>
        </label>
      </div>
      {error && (
        <p className="mt-2 text-[11px] font-semibold text-red-500">
          Please tick the consent checkbox above to unlock payment.
        </p>
      )}
    </div>
  );
}
