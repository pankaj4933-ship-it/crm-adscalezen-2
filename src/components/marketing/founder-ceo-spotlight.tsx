'use client';

import Image from 'next/image';
import {
  Award,
  BadgeCheck,
  Briefcase,
  Mic,
  Sparkles,
  TrendingUp,
  Users,
} from 'lucide-react';

const INSTAGRAM_URL =
  'https://www.instagram.com/adscalezen.online?cnvx=MWIwa3NvaXVvOHp2Mw==';

const CREDENTIALS = [
  {
    icon: Briefcase,
    title: '5+ Years Market Experience',
    desc: 'Hands-on execution in Meta Ads, performance funnels & SaaS automation',
    color: 'text-purple-600 bg-purple-50 border-purple-200',
  },
  {
    icon: TrendingUp,
    title: 'Growth Mentor',
    desc: 'Guiding 1,000+ business owners & affiliate marketers to scale predictably',
    color: 'text-indigo-600 bg-indigo-50 border-indigo-200',
  },
  {
    icon: Mic,
    title: 'Motivational Speaker',
    desc: 'Empowering young entrepreneurs with practical digital mindset & clarity',
    color: 'text-blue-600 bg-blue-50 border-blue-200',
  },
  {
    icon: Award,
    title: '₹60L+ Ad Spend Managed',
    desc: 'Data-backed media buying & Meta Cloud API ecosystem architecture',
    color: 'text-emerald-600 bg-emerald-50 border-emerald-200',
  },
];

export function FounderCeoSpotlight() {
  return (
    <section className="py-12 md:py-16 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto">
      <div className="relative rounded-3xl bg-white border border-slate-200/90 shadow-xl shadow-indigo-500/10 overflow-hidden p-6 sm:p-10 lg:p-12">
        {/* Subtle decorative corner glow */}
        <div className="pointer-events-none absolute -top-24 -right-24 w-72 h-72 rounded-full bg-purple-100/70 blur-3xl" />
        <div className="pointer-events-none absolute -bottom-24 -left-24 w-72 h-72 rounded-full bg-indigo-100/60 blur-3xl" />

        <div className="relative grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center">
          {/* Left: Portrait Card with Floating Stat Pills */}
          <div className="lg:col-span-5 flex flex-col items-center">
            <div className="relative w-full max-w-sm">
              <div className="relative aspect-[4/3] sm:aspect-square rounded-2xl overflow-hidden border-2 border-purple-200/80 shadow-2xl shadow-indigo-900/15 bg-slate-950">
                <Image
                  src="/pankaj-swami-ceo.jpg"
                  alt="Pankaj Swami — Founder & CEO, AdScale Zen"
                  fill
                  className="object-cover object-top"
                  priority
                />
              </div>

              {/* Floating Top-Right Badge */}
              <div className="absolute -top-3 -right-2 sm:-right-4 rounded-xl bg-white border border-emerald-200 shadow-lg px-3 py-1.5 flex items-center gap-1.5 text-xs font-extrabold text-emerald-800">
                <BadgeCheck className="h-4 w-4 text-emerald-600 shrink-0" />
                <span>5+ Years Exp.</span>
              </div>

              {/* Floating Bottom-Left Badge */}
              <div className="mt-3 sm:mt-0 sm:absolute sm:-bottom-3 sm:-left-4 rounded-xl bg-gradient-to-r from-purple-700 to-indigo-700 text-white shadow-lg px-3.5 py-2 flex items-center gap-2 text-xs font-bold">
                <Users className="h-4 w-4 text-purple-200 shrink-0" />
                <span>1,000+ Clients &amp; Mentees</span>
              </div>
            </div>
          </div>

          {/* Right: Unique Leadership Bio & Credentials */}
          <div className="lg:col-span-7 text-left space-y-5">
            <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-purple-50 border border-purple-200 text-purple-800 text-xs font-bold uppercase tracking-wider">
              <Sparkles className="h-3.5 w-3.5 text-purple-600" />
              <span>Founder &amp; CEO Spotlight</span>
            </div>

            <div>
              <h2 className="text-3xl sm:text-4xl font-black tracking-tight text-slate-900">
                Pankaj Swami
              </h2>
              <p className="mt-1 text-sm sm:text-base font-bold bg-gradient-to-r from-purple-600 via-indigo-600 to-blue-600 bg-clip-text text-transparent">
                Founder &amp; CEO, AdScaleZen &bull; Growth Mentor &bull; Motivational Speaker
              </p>
            </div>

            <p className="text-sm sm:text-base text-slate-600 leading-relaxed">
              With over <strong>5+ years of real market experience</strong> in performance marketing, Meta Ads scaling, and WhatsApp CRM automation, Pankaj Swami has mentored <strong>1,000+ entrepreneurs and professionals</strong> to build structured, repeatable digital growth systems without hype.
            </p>

            {/* 2x2 Credential Grid */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {CREDENTIALS.map((item) => {
                const Icon = item.icon;
                return (
                  <div
                    key={item.title}
                    className="rounded-2xl border border-slate-200/90 bg-slate-50/70 p-3.5 flex items-start gap-3 hover:border-purple-300 transition-colors"
                  >
                    <div
                      className={`h-9 w-9 rounded-xl border flex items-center justify-center shrink-0 ${item.color}`}
                    >
                      <Icon className="h-4 w-4" />
                    </div>
                    <div>
                      <div className="text-xs sm:text-sm font-extrabold text-slate-900">
                        {item.title}
                      </div>
                      <p className="text-[11px] text-slate-600 leading-snug mt-0.5">
                        {item.desc}
                      </p>
                    </div>
                  </div>
                );
              })}
            </div>

            {/* Action Buttons */}
            <div className="pt-2 flex flex-wrap items-center gap-3">
              <a
                href={INSTAGRAM_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-gradient-to-r from-amber-500 via-rose-500 to-purple-600 hover:opacity-95 text-white font-bold text-xs sm:text-sm shadow-md shadow-rose-500/20 transition-all"
              >
                <svg viewBox="0 0 24 24" width="16" height="16" fill="currentColor">
                  <path d="M12 2.163c3.204 0 3.584.012 4.85.07 3.252.148 4.771 1.691 4.919 4.919.058 1.265.069 1.645.069 4.849 0 3.205-.012 3.584-.069 4.849-.149 3.225-1.664 4.771-4.919 4.919-1.266.058-1.644.07-4.85.07-3.204 0-3.584-.012-4.849-.07-3.26-.149-4.771-1.699-4.919-4.92-.058-1.265-.07-1.644-.07-4.849 0-3.204.013-3.583.07-4.849.149-3.227 1.664-4.771 4.919-4.919 1.266-.057 1.645-.069 4.849-.069zm0-2.163c-3.259 0-3.667.014-4.947.072-4.358.2-6.78 2.618-6.98 6.98-.059 1.281-.073 1.689-.073 4.948 0 3.259.014 3.668.072 4.948.2 4.358 2.618 6.78 6.98 6.98 1.281.058 1.689.072 4.948.072 3.259 0 3.668-.014 4.948-.072 4.354-.2 6.782-2.618 6.979-6.98.059-1.28.073-1.689.073-4.948 0-3.259-.014-3.667-.072-4.947-.196-4.354-2.617-6.78-6.979-6.98-1.281-.059-1.69-.073-4.949-.073zm0 5.838c-3.403 0-6.162 2.759-6.162 6.162s2.759 6.163 6.162 6.163 6.162-2.759 6.162-6.163c0-3.403-2.759-6.162-6.162-6.162zm0 10.162c-2.209 0-4-1.79-4-4 0-2.209 1.791-4 4-4s4 1.791 4 4c0 2.21-1.791 4-4 4zm6.406-11.845c-.796 0-1.441.645-1.441 1.44s.645 1.44 1.441 1.44c.795 0 1.439-.645 1.439-1.44s-.644-1.44-1.439-1.44z" />
                </svg>
                <span>Follow @adscalezen.online</span>
              </a>

              <a
                href="https://wa.me/919166763655?text=Hello%20Pankaj%20Sir%2C%20I%20would%20like%20to%20connect%20with%20AdScaleZen"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs sm:text-sm shadow-md shadow-emerald-600/20 transition-all"
              >
                <span>Connect on WhatsApp</span>
              </a>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
