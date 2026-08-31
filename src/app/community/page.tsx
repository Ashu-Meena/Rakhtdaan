'use client';

import React from 'react';
import { Quote, Sparkles } from 'lucide-react';
import { useLanguage } from '@/lib/language-context';

export default function CommunityPage() {
  const { t } = useLanguage();

  return (
    <div className="max-w-7xl mx-auto px-3.5 sm:px-6 lg:px-8 py-6 sm:py-10 space-y-6 sm:space-y-10">
      
      <div className="text-center max-w-3xl mx-auto space-y-2 sm:space-y-3">
        <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-red-100 dark:bg-red-950 text-red-600 dark:text-red-400 font-bold text-xs">
          <Sparkles className="h-3.5 w-3.5" /> {t('communityNav')}
        </div>
        <h1 className="text-2xl sm:text-4xl font-black text-zinc-900 dark:text-white">
          {t('communityTitle')}
        </h1>
        <p className="text-xs sm:text-sm text-zinc-500">
          {t('communitySub')}
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 sm:gap-6">
        
        <div className="p-4 sm:p-6 bg-white dark:bg-zinc-900 rounded-3xl border border-zinc-200 dark:border-zinc-800 space-y-3 sm:space-y-4">
          <Quote className="h-6 w-6 sm:h-8 sm:w-8 text-red-500" />
          <p className="text-xs text-zinc-600 dark:text-zinc-300 italic leading-relaxed">
            &ldquo;When my father needed O-Negative blood urgently during surgery at SMS Jaipur, two registered donors responded within 30 minutes through Raktdaan. Forever grateful!&rdquo;
          </p>
          <div className="pt-2.5 sm:pt-3 border-t border-zinc-100 dark:border-zinc-800 text-xs">
            <span className="font-extrabold text-zinc-900 dark:text-zinc-100 block">Priya Sharma</span>
            <span className="text-zinc-400">Jaipur, Rajasthan</span>
          </div>
        </div>

        <div className="p-4 sm:p-6 bg-white dark:bg-zinc-900 rounded-3xl border border-zinc-200 dark:border-zinc-800 space-y-3 sm:space-y-4">
          <Quote className="h-6 w-6 sm:h-8 sm:w-8 text-red-500" />
          <p className="text-xs text-zinc-600 dark:text-zinc-300 italic leading-relaxed">
            &ldquo;Being a universal donor (O-ve), I registered on Raktdaan to stay available for emergency requests. Knowing a 15-minute donation saved a life is the best feeling.&rdquo;
          </p>
          <div className="pt-2.5 sm:pt-3 border-t border-zinc-100 dark:border-zinc-800 text-xs">
            <span className="font-extrabold text-zinc-900 dark:text-zinc-100 block">Ashutosh S.</span>
            <span className="text-zinc-400">4 Voluntary Donations</span>
          </div>
        </div>

        <div className="p-4 sm:p-6 bg-white dark:bg-zinc-900 rounded-3xl border border-zinc-200 dark:border-zinc-800 space-y-3 sm:space-y-4">
          <Quote className="h-6 w-6 sm:h-8 sm:w-8 text-red-500" />
          <p className="text-xs text-zinc-600 dark:text-zinc-300 italic leading-relaxed">
            &ldquo;Simple, transparent, and private. No agent calls, no spam. Just direct connection with real donors when every minute counts.&rdquo;
          </p>
          <div className="pt-2.5 sm:pt-3 border-t border-zinc-100 dark:border-zinc-800 text-xs">
            <span className="font-extrabold text-zinc-900 dark:text-zinc-100 block">Dr. Meena</span>
            <span className="text-zinc-400">Rotary Blood Bank Coordinator</span>
          </div>
        </div>

      </div>

    </div>
  );
}
