'use client';

import Link from 'next/link';
import { useState, type ReactNode } from 'react';
import { ExternalLink, Mail, Menu, Phone, X } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { WhatsAppIcon } from '@/components/icons/whatsapp-icon';
import { ADSCALEZEN_LOGO_B64 } from '@/lib/brand-assets';
import {
  SocialBottomBadges,
  SocialIconGrid,
} from '@/components/marketing/social-links-row';

interface PublicSiteShellProps {
  activePath?: string;
  children: ReactNode;
}

export function PublicSiteShell({ activePath = '', children }: PublicSiteShellProps) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const navLinkClass = (path: string) =>
    activePath === path
      ? 'text-purple-600 font-semibold transition-colors whitespace-nowrap'
      : 'hover:text-purple-600 transition-colors whitespace-nowrap';

  return (
    <div className="min-h-screen bg-[#F8FAFC] text-slate-900 selection:bg-purple-500/20 selection:text-purple-900 font-sans">
      {/* Background Mesh */}
      <div className="fixed inset-0 pointer-events-none overflow-hidden -z-10">
        <div className="absolute -top-32 left-1/2 -translate-x-1/2 w-[850px] h-[520px] bg-gradient-to-tr from-purple-200/40 via-indigo-100/50 to-blue-200/30 blur-[130px] rounded-full" />
        <div className="absolute top-[700px] -left-36 w-[520px] h-[520px] bg-indigo-100/35 blur-[140px] rounded-full" />
      </div>

      {/* Header */}
      <header className="sticky top-0 z-50 backdrop-blur-md bg-white/85 border-b border-slate-200/80 shadow-xs">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-20 flex items-center justify-between gap-4">
          <Link href="/" className="flex items-center gap-3 group shrink-0">
            <div className="relative h-11 w-11 shrink-0 rounded-xl overflow-hidden bg-black flex items-center justify-center shadow-md shadow-indigo-500/20 group-hover:scale-105 transition-transform duration-200 border border-slate-800">
              <img
                src={ADSCALEZEN_LOGO_B64}
                alt="AdScale Zen Logo"
                className="h-full w-full object-contain p-0.5"
              />
            </div>
            <div className="flex flex-col shrink-0">
              <span className="text-xl font-extrabold tracking-tight whitespace-nowrap bg-gradient-to-r from-slate-900 via-indigo-950 to-purple-900 bg-clip-text text-transparent">
                AdScale Zen
              </span>
              <span className="text-[10px] font-semibold text-slate-500 uppercase tracking-widest -mt-1 whitespace-nowrap">
                Digital Growth Agency
              </span>
            </div>
          </Link>

          <nav className="hidden xl:flex items-center gap-6 text-sm font-medium text-slate-600">
            <Link href="/" className={navLinkClass('/')}>
              Home
            </Link>
            <Link href="/meta-ads-setup" className={navLinkClass('/meta-ads-setup')}>
              Meta Ads Setup Service
            </Link>
            <Link href="/quality-leads" className={navLinkClass('/quality-leads')}>
              Quality Leads Buying
            </Link>
            <Link href="/subscription" className={navLinkClass('/subscription')}>
              Pricing
            </Link>
            <Link href="/privacy-policy" className={navLinkClass('/privacy-policy')}>
              Privacy Policy
            </Link>
          </nav>

          <div className="hidden sm:flex items-center gap-2.5 shrink-0">
            <a
              href="https://crm.adscalezen.online"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex"
            >
              <Button className="group relative overflow-hidden bg-gradient-to-r from-emerald-600 via-emerald-500 to-teal-600 hover:from-emerald-500 hover:via-emerald-400 hover:to-teal-500 text-white font-semibold text-sm shadow-md shadow-emerald-600/25 px-3.5 flex items-center gap-1.5 border border-emerald-400/40 rounded-xl transition-all duration-200 whitespace-nowrap">
                <WhatsAppIcon className="h-4 w-4 fill-white shrink-0" />
                <span>WhatsApp CRM</span>
                <ExternalLink className="h-3.5 w-3.5 opacity-80" />
              </Button>
            </a>
            <Link href="/dashboard">
              <Button className="bg-gradient-to-r from-purple-600 via-indigo-600 to-blue-600 hover:from-purple-700 text-white font-semibold text-sm shadow-md shadow-indigo-500/20 px-4 rounded-xl whitespace-nowrap">
                Api Dashboard
              </Button>
            </Link>
          </div>

          <button
            type="button"
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            className="xl:hidden p-2 text-slate-600 hover:text-slate-900 rounded-lg hover:bg-slate-100"
            aria-label="Toggle navigation menu"
          >
            {mobileMenuOpen ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
          </button>
        </div>

        {mobileMenuOpen && (
          <div className="xl:hidden border-b border-slate-200 bg-white/95 backdrop-blur-md px-6 pt-4 pb-6 flex flex-col gap-3 shadow-lg">
            <Link href="/" onClick={() => setMobileMenuOpen(false)} className="text-slate-800 font-medium py-1.5 hover:text-purple-600">
              Home
            </Link>
            <Link href="/meta-ads-setup" onClick={() => setMobileMenuOpen(false)} className="text-slate-800 font-medium py-1.5 hover:text-purple-600">
              Meta Ads Setup Service
            </Link>
            <Link href="/quality-leads" onClick={() => setMobileMenuOpen(false)} className="text-slate-800 font-medium py-1.5 hover:text-purple-600">
              Quality Leads Buying
            </Link>
            <Link href="/about" onClick={() => setMobileMenuOpen(false)} className="text-slate-800 font-medium py-1.5 hover:text-purple-600">
              About Us
            </Link>
            <Link href="/subscription" onClick={() => setMobileMenuOpen(false)} className="text-slate-800 font-medium py-1.5 hover:text-purple-600">
              Pricing
            </Link>
            <Link href="/privacy-policy" onClick={() => setMobileMenuOpen(false)} className="text-slate-800 font-medium py-1.5 hover:text-purple-600">
              Privacy Policy
            </Link>
            <Link href="/terms-and-conditions" onClick={() => setMobileMenuOpen(false)} className="text-slate-800 font-medium py-1.5 hover:text-purple-600">
              Terms &amp; Conditions
            </Link>
            <div className="flex flex-col gap-2 pt-3 border-t border-slate-200">
              <div className="grid grid-cols-2 gap-2">
                <Link href="/login" onClick={() => setMobileMenuOpen(false)}>
                  <Button variant="outline" className="w-full text-sm rounded-xl">
                    Login
                  </Button>
                </Link>
                <Link href="/signup" onClick={() => setMobileMenuOpen(false)}>
                  <Button variant="outline" className="w-full text-sm rounded-xl">
                    Sign Up
                  </Button>
                </Link>
              </div>
              <Link href="/dashboard" onClick={() => setMobileMenuOpen(false)}>
                <Button className="w-full bg-gradient-to-r from-purple-600 to-indigo-600 text-white font-semibold rounded-xl">
                  Api Dashboard
                </Button>
              </Link>
            </div>
          </div>
        )}
      </header>

      {children}

      {/* Footer */}
      <footer className="border-t border-slate-200 bg-white py-14 px-4 sm:px-6 lg:px-8">
        <div className="max-w-7xl mx-auto grid grid-cols-1 md:grid-cols-12 gap-8 text-left">
          <div className="md:col-span-4">
            <div className="flex items-center gap-2.5 mb-3">
              <div className="relative h-8 w-8 rounded-lg overflow-hidden bg-black flex items-center justify-center border border-slate-800">
                <img
                  src={ADSCALEZEN_LOGO_B64}
                  alt="AdScale Zen Logo"
                  className="h-full w-full object-contain p-0.5"
                />
              </div>
              <span className="text-lg font-bold text-slate-900">AdScale Zen</span>
            </div>
            <p className="text-xs font-semibold text-purple-600 mb-2">
              Digital Growth • Automation • WhatsApp Solutions
            </p>
            <p className="text-xs text-slate-500 leading-relaxed max-w-sm">
              Helping businesses simplify marketing, automation and digital growth with practical technology solutions.
            </p>
          </div>

          <div className="md:col-span-3">
            <div className="text-xs font-bold uppercase tracking-wider text-slate-900 mb-3">
              Quick Links
            </div>
            <ul className="space-y-2 text-xs text-slate-600">
              <li>
                <Link href="/" className="hover:text-purple-600 transition-colors">
                  Home
                </Link>
              </li>
              <li>
                <Link href="/meta-ads-setup" className="hover:text-purple-600 transition-colors">
                  Meta Ads Setup Service
                </Link>
              </li>
              <li>
                <Link href="/quality-leads" className="hover:text-purple-600 transition-colors">
                  Quality Leads Buying
                </Link>
              </li>
              <li>
                <Link href="/about" className="hover:text-purple-600 transition-colors">
                  About Us
                </Link>
              </li>
              <li>
                <Link href="/subscription" className="hover:text-purple-600 transition-colors">
                  Pricing
                </Link>
              </li>
              <li>
                <Link href="/privacy-policy" className="hover:text-purple-600 transition-colors">
                  Privacy Policy
                </Link>
              </li>
              <li>
                <Link href="/refund-policy" className="hover:text-purple-600 transition-colors">
                  Refund Policy
                </Link>
              </li>
              <li>
                <Link href="/terms-and-conditions" className="hover:text-purple-600 transition-colors">
                  Terms &amp; Conditions
                </Link>
              </li>
            </ul>
          </div>

          <div className="md:col-span-3">
            <div className="text-xs font-bold uppercase tracking-wider text-slate-900 mb-3">
              Contact &amp; Support
            </div>
            <ul className="space-y-2.5 text-xs text-slate-600">
              <li>
                <a
                  href="tel:+919166763655"
                  className="inline-flex items-center gap-2 hover:text-purple-600 transition-colors font-medium"
                >
                  <Phone className="h-3.5 w-3.5 text-purple-600" />
                  <span>+91 9166763655</span>
                </a>
              </li>
              <li>
                <a
                  href="mailto:adscalezenonline@gmail.com"
                  className="inline-flex items-center gap-2 hover:text-purple-600 transition-colors font-medium"
                >
                  <Mail className="h-3.5 w-3.5 text-purple-600" />
                  <span>adscalezenonline@gmail.com</span>
                </a>
              </li>
              <li className="text-[11px] text-slate-500 pt-1">Website: adscalezen.online</li>
            </ul>
          </div>

          <div className="md:col-span-2">
            <div className="text-xs font-bold uppercase tracking-wider text-slate-900 mb-3">
              Founder
            </div>
            <div className="p-3 rounded-xl bg-slate-50 border border-slate-200">
              <div className="text-sm font-bold text-slate-900">Pankaj Swami</div>
              <div className="text-[11px] text-purple-700 font-semibold mt-0.5">
                Founder, AdScale Zen
              </div>
            </div>

            <div className="mt-4">
              <div className="text-[11px] font-bold uppercase tracking-wider text-slate-500 mb-2">
                Connect With Us
              </div>
              <SocialIconGrid />
            </div>
          </div>
        </div>

        <div className="max-w-7xl mx-auto mt-10 pt-6 border-t border-slate-100 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-slate-500">
          <div>&copy; {new Date().getFullYear()} AdScale Zen. All rights reserved.</div>
          <div className="flex items-center gap-4">
            <Link href="/refund-policy" className="hover:text-slate-700 transition-colors">
              Refund Policy
            </Link>
            <span>•</span>
            <Link href="/privacy-policy" className="hover:text-slate-700 transition-colors">
              Privacy Policy
            </Link>
            <span>•</span>
            <Link href="/terms-and-conditions" className="hover:text-slate-700 transition-colors">
              Terms &amp; Conditions
            </Link>
          </div>
          <SocialBottomBadges />
        </div>
      </footer>
    </div>
  );
}
