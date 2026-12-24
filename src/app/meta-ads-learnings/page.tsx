import Link from 'next/link';
import { ArrowLeft, BookOpen, Clock, Sparkles } from 'lucide-react';
import { PublicSiteShell } from '@/components/marketing/public-site-shell';
import { Button } from '@/components/ui/button';

export const metadata = {
  title: 'Meta Ads Learnings — Coming Soon',
  description: 'Structured Meta Ads learnings and practical media-buying guides by AdScale Zen.',
};

export default function MetaAdsLearningsPage() {
  return (
    <PublicSiteShell activePath="/meta-ads-learnings">
      <main className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 py-20 sm:py-28 text-center">
        <div className="rounded-3xl bg-white border border-slate-200/90 p-8 sm:p-12 shadow-xl shadow-indigo-500/10 space-y-6">
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-purple-50 border border-purple-200 text-purple-700 text-xs font-bold">
            <BookOpen className="h-3.5 w-3.5" />
            <span>Meta Ads Learnings</span>
          </div>

          <div className="mx-auto h-16 w-16 rounded-2xl bg-gradient-to-tr from-purple-600 via-indigo-600 to-blue-600 text-white flex items-center justify-center shadow-lg shadow-indigo-500/25">
            <Clock className="h-8 w-8" />
          </div>

          <h1 className="text-3xl sm:text-5xl font-black tracking-tight text-slate-900">
            Coming Soon
          </h1>

          <p className="text-sm sm:text-base text-slate-600 max-w-xl mx-auto leading-relaxed">
            We are preparing practical Meta Ads learning modules, campaign frameworks, and audience-testing playbooks for business owners and marketers.
          </p>

          <div className="flex flex-col sm:flex-row items-center justify-center gap-3 pt-2">
            <Link href="/meta-ads-setup">
              <Button className="h-11 px-6 rounded-xl bg-gradient-to-r from-purple-600 via-indigo-600 to-blue-600 hover:from-purple-700 hover:to-blue-700 text-white font-bold text-sm gap-2">
                <Sparkles className="h-4 w-4" />
                Explore Meta Ads Setup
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
