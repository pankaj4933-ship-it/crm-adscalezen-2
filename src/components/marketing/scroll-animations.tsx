'use client';

import { useEffect, useRef, useState, type ReactNode } from 'react';
import {
  Bot,
  CheckCircle2,
  Lock,
  MessageSquare,
  Radio,
  ShieldCheck,
  Sparkles,
  TrendingUp,
  Workflow,
} from 'lucide-react';

interface ScrollRevealProps {
  children: ReactNode;
  delay?: number;
  className?: string;
}

/**
 * Smoothly reveals content on scroll using IntersectionObserver (GPU-accelerated).
 */
export function ScrollReveal({
  children,
  delay = 0,
  className = '',
}: ScrollRevealProps) {
  const ref = useRef<HTMLDivElement>(null);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            setVisible(true);
            observer.unobserve(el);
          }
        }
      },
      { threshold: 0.12, rootMargin: '0px 0px -40px 0px' }
    );

    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  return (
    <div
      ref={ref}
      style={{ transitionDelay: `${delay}ms` }}
      className={`transition-all duration-700 ease-out will-change-transform ${
        visible ? 'opacity-100 translate-y-0 scale-100' : 'opacity-0 translate-y-8 scale-[0.98]'
      } ${className}`}
    >
      {children}
    </div>
  );
}

const SCROLL_SECTIONS = [
  { id: 'hero', label: 'Top' },
  { id: 'founder', label: 'Founder' },
  { id: 'services', label: 'Services' },
  { id: 'about', label: 'About' },
  { id: 'testimonials', label: 'Reviews' },
  { id: 'contact', label: 'Contact' },
] as const;

/**
 * Right-side vertical floating dot navigation pill (inspired by reference video).
 */
export function FloatingScrollNav() {
  const [activeId, setActiveId] = useState<string>('hero');

  useEffect(() => {
    const handleScroll = () => {
      const scrollY = window.scrollY + window.innerHeight * 0.35;
      let current = 'hero';
      for (const sec of SCROLL_SECTIONS) {
        const el = document.getElementById(sec.id);
        if (el && el.offsetTop <= scrollY) {
          current = sec.id;
        }
      }
      setActiveId(current);
    };

    handleScroll();
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  return (
    <div
      className="hidden lg:flex fixed right-4 top-1/2 -translate-y-1/2 z-40 flex-col items-center gap-2.5 py-3 px-2 rounded-full bg-white/85 backdrop-blur-md border border-slate-200/90 shadow-lg shadow-indigo-500/10"
      aria-label="Section quick navigation"
    >
      {SCROLL_SECTIONS.map((sec) => {
        const isActive = activeId === sec.id;
        return (
          <a
            key={sec.id}
            href={`#${sec.id}`}
            title={sec.label}
            className="group relative flex items-center justify-center p-1"
          >
            <span
              className={`block rounded-full transition-all duration-300 ${
                isActive
                  ? 'w-2.5 h-2.5 bg-purple-600 ring-4 ring-purple-200'
                  : 'w-2 h-2 bg-slate-300 group-hover:bg-purple-400'
              }`}
            />
            <span className="pointer-events-none absolute right-7 px-2 py-0.5 rounded-md bg-slate-900 text-white text-[10px] font-semibold opacity-0 group-hover:opacity-100 transition-opacity whitespace-nowrap">
              {sec.label}
            </span>
          </a>
        );
      })}
    </div>
  );
}

/**
 * Animated 3D-style visual widget tailored to each of the 6 AdScale Zen services.
 */
export function ServiceAnimatedWidget({ index }: { index: number }) {
  const [step, setStep] = useState(0);

  useEffect(() => {
    const id = setInterval(() => {
      setStep((s) => (s + 1) % 5);
    }, 1400);
    return () => clearInterval(id);
  }, []);

  // 0: Official WhatsApp Cloud CRM
  if (index === 0) {
    return (
      <div className="relative h-56 sm:h-64 w-full rounded-2xl bg-gradient-to-br from-emerald-100/80 via-teal-50/70 to-indigo-100/70 p-4 flex items-center justify-center overflow-hidden border border-emerald-200/70">
        <div className="w-full max-w-[270px] rounded-2xl bg-white/95 backdrop-blur-md border border-slate-200 shadow-xl p-3.5 space-y-2.5">
          <div className="flex items-center justify-between border-b border-slate-100 pb-2">
            <div className="flex items-center gap-2">
              <div className="h-7 w-7 rounded-full bg-emerald-600 text-white flex items-center justify-center">
                <MessageSquare className="h-3.5 w-3.5" />
              </div>
              <div>
                <div className="text-[11px] font-bold text-slate-900">Shared Team Inbox</div>
                <div className="text-[9px] text-emerald-600 font-semibold flex items-center gap-1">
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-ping" />
                  Meta Cloud API Live
                </div>
              </div>
            </div>
            <span className="text-[9px] font-bold px-2 py-0.5 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200">
              Verified
            </span>
          </div>

          <div className="space-y-2 text-[10px]">
            <div
              className={`rounded-xl rounded-tl-none bg-slate-100 text-slate-800 px-3 py-1.5 max-w-[85%] transition-all duration-500 ${
                step >= 0 ? 'opacity-100 translate-y-0' : 'opacity-40 translate-y-1'
              }`}
            >
              Hi, I want Meta Ads Setup details!
            </div>
            <div
              className={`ml-auto rounded-xl rounded-tr-none bg-emerald-600 text-white px-3 py-1.5 max-w-[88%] shadow-sm transition-all duration-500 ${
                step >= 1 ? 'opacity-100 translate-y-0' : 'opacity-30 translate-y-2'
              }`}
            >
              Sent! Assigned to Agent #1 &amp; template triggered ✓✓
            </div>
            <div
              className={`flex items-center gap-1.5 text-[9px] font-semibold text-slate-500 transition-opacity duration-500 ${
                step % 2 === 0 ? 'opacity-100' : 'opacity-60'
              }`}
            >
              <span className="w-1.5 h-1.5 rounded-full bg-purple-500 animate-bounce" />
              <span>Multi-agent routing active...</span>
            </div>
          </div>
        </div>
      </div>
    );
  }

  // 1: Marketing Automation (Flowchart pipeline animation like reference video)
  if (index === 1) {
    const nodes = [
      'Lead on Ad',
      'Add to Sheet',
      'Add to CRM',
      'Send Message',
      'Your Custom',
    ];
    return (
      <div className="relative h-56 sm:h-64 w-full rounded-2xl bg-gradient-to-br from-purple-100/80 via-indigo-50/80 to-sky-100/70 p-4 flex items-center justify-center overflow-hidden border border-purple-200/70">
        <div className="w-full max-w-[230px] flex flex-col items-center space-y-1.5">
          {nodes.map((label, idx) => {
            const active = step === idx;
            return (
              <div key={label} className="w-full flex flex-col items-center">
                <div
                  className={`w-full rounded-xl px-3 py-1.5 text-[11px] font-bold flex items-center justify-between border transition-all duration-500 ${
                    active
                      ? 'bg-indigo-600 text-white border-indigo-500 shadow-lg shadow-indigo-500/30 scale-[1.04]'
                      : 'bg-white/95 text-slate-800 border-slate-200 shadow-xs'
                  }`}
                >
                  <span className="flex items-center gap-1.5">
                    <Workflow className="h-3 w-3 shrink-0" />
                    {label}
                  </span>
                  <span
                    className={`w-2 h-2 rounded-full ${
                      active ? 'bg-emerald-300 animate-ping' : 'bg-slate-300'
                    }`}
                  />
                </div>
                {idx < nodes.length - 1 && (
                  <div
                    className={`w-0.5 h-2 transition-colors duration-300 ${
                      active ? 'bg-indigo-600' : 'bg-indigo-300/60'
                    }`}
                  />
                )}
              </div>
            );
          })}
        </div>
      </div>
    );
  }

  // 2: Performance Digital Growth (Animated Line Chart + Metrics like reference video)
  if (index === 2) {
    const metrics = [
      { clicks: '17,716', rev: '₹1,57,014' },
      { clicks: '24,380', rev: '₹2,48,920' },
      { clicks: '31,741', rev: '₹3,00,061' },
      { clicks: '38,672', rev: '₹5,02,523' },
      { clicks: '44,910', rev: '₹5,84,210' },
    ];
    const current = metrics[step];
    return (
      <div className="relative h-56 sm:h-64 w-full rounded-2xl bg-gradient-to-br from-rose-100/70 via-purple-100/70 to-indigo-100/80 p-4 flex items-center justify-center overflow-hidden border border-purple-200/70">
        <div className="w-full max-w-[270px] rounded-2xl bg-white/95 border border-slate-200 shadow-xl p-3.5 space-y-3">
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-bold text-slate-900 flex items-center gap-1.5">
              <TrendingUp className="h-3.5 w-3.5 text-purple-600" />
              Growth Analytics
            </span>
            <div className="flex gap-1">
              <span className="w-2 h-2 rounded-full bg-rose-400" />
              <span className="w-2 h-2 rounded-full bg-amber-400" />
              <span className="w-2 h-2 rounded-full bg-emerald-400" />
            </div>
          </div>

          <svg viewBox="0 0 220 74" className="w-full h-16 overflow-visible">
            <defs>
              <linearGradient id="growthFill" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="rgba(99, 102, 241, 0.35)" />
                <stop offset="100%" stopColor="rgba(99, 102, 241, 0)" />
              </linearGradient>
            </defs>
            <path
              d="M4,62 Q38,16 74,42 T144,24 T216,10 L216,72 L4,72 Z"
              fill="url(#growthFill)"
            />
            <path
              d="M4,62 Q38,16 74,42 T144,24 T216,10"
              fill="none"
              stroke="#4f46e5"
              strokeWidth="3"
              strokeLinecap="round"
            />
            <circle
              cx={40 + step * 42}
              cy={50 - step * 9}
              r="5"
              fill="#10b981"
              stroke="#ffffff"
              strokeWidth="2"
              className="transition-all duration-700"
            />
          </svg>

          <div className="grid grid-cols-2 gap-2 pt-1 border-t border-slate-100">
            <div className="rounded-lg bg-rose-50 px-2.5 py-1.5">
              <div className="text-[9px] font-semibold text-rose-700">Net Clicks</div>
              <div className="text-xs font-black text-slate-900">{current.clicks}</div>
            </div>
            <div className="rounded-lg bg-emerald-50 px-2.5 py-1.5">
              <div className="text-[9px] font-semibold text-emerald-700">Revenue</div>
              <div className="text-xs font-black text-slate-900">{current.rev}</div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  // 3: Targeted Broadcast Campaigns
  if (index === 3) {
    const pct = 64 + step * 8;
    return (
      <div className="relative h-56 sm:h-64 w-full rounded-2xl bg-gradient-to-br from-sky-100/80 via-indigo-100/70 to-purple-100/70 p-4 flex items-center justify-center overflow-hidden border border-sky-200/70">
        <div className="w-full max-w-[270px] rounded-2xl bg-white/95 border border-slate-200 shadow-xl p-4 space-y-3">
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-bold text-slate-900 flex items-center gap-1.5">
              <Radio className="h-3.5 w-3.5 text-sky-600 animate-pulse" />
              Broadcast Dispatch
            </span>
            <span className="text-[10px] font-bold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded-full">
              {pct}% Sent
            </span>
          </div>

          <div className="rounded-xl bg-slate-50 border border-slate-200 p-2.5 text-[10px] text-slate-700">
            Hello <span className="px-1 py-0.5 rounded bg-purple-100 text-purple-800 font-mono font-bold">{'{{name}}'}</span>, your growth offer is live!
          </div>

          <div className="space-y-1.5">
            <div className="h-2 w-full rounded-full bg-slate-100 overflow-hidden">
              <div
                className="h-full rounded-full bg-gradient-to-r from-sky-500 via-indigo-500 to-emerald-500 transition-all duration-700"
                style={{ width: `${pct}%` }}
              />
            </div>
            <div className="flex justify-between text-[10px] font-semibold text-slate-500">
              <span>High Throughput</span>
              <span className="text-emerald-600">98.4% Delivered</span>
            </div>
          </div>
        </div>
      </div>
    );
  }

  // 4: AI Knowledge Base Copilot
  if (index === 4) {
    return (
      <div className="relative h-56 sm:h-64 w-full rounded-2xl bg-gradient-to-br from-violet-100/80 via-purple-50/80 to-indigo-100/70 p-4 flex items-center justify-center overflow-hidden border border-violet-200/70">
        <div className="w-full max-w-[270px] rounded-2xl bg-white/95 border border-slate-200 shadow-xl p-4 space-y-3">
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-bold text-slate-900 flex items-center gap-1.5">
              <Bot className="h-4 w-4 text-violet-600" />
              AI Copilot Draft
            </span>
            <Sparkles className="h-3.5 w-3.5 text-amber-500 animate-spin" style={{ animationDuration: '4s' }} />
          </div>

          <div className="space-y-1.5">
            <div className="h-2 rounded-full bg-violet-100 w-4/5 animate-pulse" />
            <div className="h-2 rounded-full bg-indigo-100 w-full animate-pulse" />
            <div className="h-2 rounded-full bg-purple-100 w-2/3 animate-pulse" />
          </div>

          <div className="rounded-xl bg-gradient-to-r from-violet-600 to-indigo-600 text-white p-2.5 text-[10px] font-medium shadow-md">
            &ldquo;Auto-drafted accurate reply from your Knowledge Base in 0.4s ✨&rdquo;
          </div>
        </div>
      </div>
    );
  }

  // 5: Enterprise Security & Infrastructure
  return (
    <div className="relative h-56 sm:h-64 w-full rounded-2xl bg-gradient-to-br from-slate-100 via-indigo-50/80 to-emerald-100/70 p-4 flex items-center justify-center overflow-hidden border border-slate-200">
      <div className="w-full max-w-[270px] rounded-2xl bg-white/95 border border-slate-200 shadow-xl p-4 space-y-3">
        <div className="flex items-center gap-2.5">
          <div className="h-10 w-10 rounded-xl bg-gradient-to-tr from-indigo-600 to-emerald-600 text-white flex items-center justify-center shadow-md">
            <ShieldCheck className="h-5 w-5" />
          </div>
          <div>
            <div className="text-xs font-extrabold text-slate-900">Security Vault</div>
            <div className="text-[10px] text-emerald-600 font-semibold">All Guards Active</div>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-2 text-[10px] font-bold">
          {['RLS Isolation', 'HMAC-SHA256', 'AES-256-GCM', 'Audit Proofs'].map(
            (badge, bIdx) => (
              <div
                key={badge}
                className={`rounded-lg border px-2 py-1.5 flex items-center gap-1.5 transition-all duration-500 ${
                  step % 4 === bIdx
                    ? 'border-emerald-400 bg-emerald-50 text-emerald-800 scale-[1.03]'
                    : 'border-slate-200 bg-slate-50 text-slate-700'
                }`}
              >
                <Lock className="h-3 w-3 text-emerald-600 shrink-0" />
                <span className="truncate">{badge}</span>
              </div>
            )
          )}
        </div>

        <div className="flex items-center gap-1.5 text-[10px] font-semibold text-slate-500">
          <CheckCircle2 className="h-3.5 w-3.5 text-emerald-600" />
          <span>Encrypted tokens &amp; verified webhooks</span>
        </div>
      </div>
    </div>
  );
}
