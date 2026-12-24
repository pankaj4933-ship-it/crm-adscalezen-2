import Link from 'next/link';
import { ArrowLeft, Clock, GraduationCap, Sparkles } from 'lucide-react';
import { PublicSiteShell } from '@/components/marketing/public-site-shell';
import { Button } from '@/components/ui/button';

export const metadata = {
  title: 'Meta Ads Masterclasses — Coming Soon',
  description: 'Live and recorded Meta Ads masterclasses by Pankaj Swami & AdScale Zen.',
};

export default function MetaAdsMasterclassesPage() {
  return (
    <PublicSiteShell activePath="/meta-ads-masterclasses">
      <main className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 py-20 sm:py-28 text-center">
        <div className="rounded-3xl bg-white border border-slate-200/90 p-8 sm:p-12 shadow-xl shadow-indigo-500/10 space-y-6">
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-indigo-50 border border-indigo-200 text-indigo-700 text-xs font-bold">
            <GraduationCap className="h-3.5 w-3.5" />
            <span>Meta Ads Masterclasses</span>
          </div>

          <div className="mx-auto h-16 w-16 rounded-2xl bg-gradient-to-tr from-purple-600 via-indigo-600 to-blue-600 text-white flex items-center justify-center shadow-lg shadow-indigo-500/25">
            <Clock className="h-8 w-8" />
          </div>

          <h1 className="text-3xl sm:text-5xl font-black tracking-tight text-slate-900">
            Coming Soon
          </h1>

          <p className="text-sm sm:text-base text-slate-600 max-w-xl mx-auto leading-relaxed">
            Hands-on Meta Ads Masterclasses covering high-converting lead funnels, creative hooks, and scaling strategies are launching soon.
          </p>

          <div className="flex flex-col sm:flex-row items-center justify-center gap-3 pt-2">
            <Link href="/quality-leads">
              <Button className="h-11 px-6 rounded-xl bg-gradient-to-r from-purple-600 via-indigo-600 to-blue-600 hover:from-purple-700 hover:to-blue-700 text-white font-bold text-sm gap-2">
                <Sparkles className="h-4 w-4" />
                Explore Quality Leads Buying
              </Button>
            </Link>
            <Link href="/">
              <Button
                variant="outline"
                className="h-11 px-6 rounded-xl border-slate-300 text-slate-700 hover:bg-slate-50 font-semibold text-sm gap-2"
              >
                <ArrowLeft className="h-4 w-4" />
                Back to Home
              </Button>
            </Link>
          </div>
        </div>
      </main>
    </PublicSiteShell>
  );
}
