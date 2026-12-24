'use client';

import Link from 'next/link';
import { Checkbox } from '@/components/ui/checkbox';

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
      ? `rounded-xl border px-3.5 py-3 transition-colors ${
          error
            ? 'border-red-500/60 bg-red-500/10'
            : checked
            ? 'border-emerald-500/50 bg-emerald-500/10'
            : 'border-border bg-muted/30'
        }`
      : `rounded-xl border px-3.5 py-3 transition-colors ${
          error
            ? 'border-red-400 bg-red-50'
            : checked
            ? 'border-emerald-400 bg-emerald-50/70'
            : 'border-slate-300 bg-slate-50'
        }`;

  const textClass = variant === 'dark' ? 'text-foreground' : 'text-slate-900';
  const linkClass =
    variant === 'dark'
      ? 'text-emerald-400 underline underline-offset-2 hover:text-emerald-300 font-semibold'
      : 'text-purple-700 underline underline-offset-2 hover:text-purple-800 font-semibold';

  return (
    <div className={containerClass}>
      <div className="flex items-start gap-2.5">
        <Checkbox
          id={id}
          checked={checked}
          onCheckedChange={(val) => onCheckedChange(Boolean(val))}
          className="mt-0.5 shrink-0"
        />
        <label
          htmlFor={id}
          className={`cursor-pointer select-none text-xs sm:text-[13px] font-medium leading-snug text-left ${textClass}`}
        >
          I agree to{' '}
          <Link href="/terms-and-conditions" target="_blank" className={linkClass}>
            Terms &amp; Service
          </Link>
          ,{' '}
          <Link href="/refund-policy" target="_blank" className={linkClass}>
            7-Hour Refund Policy
          </Link>{' '}
          &amp;{' '}
          <Link href="/privacy-policy" target="_blank" className={linkClass}>
            Privacy Policy
          </Link>
        </label>
      </div>
      {error && (
        <p className="mt-1.5 text-[11px] font-semibold text-red-600">
          Please check this box to continue to payment.
        </p>
      )}
    </div>
  );
}
