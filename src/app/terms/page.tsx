import React from 'react';
import { FileText } from 'lucide-react';
import { APP_CONFIG } from '@/lib/constants';

export default function TermsPage() {
  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-6">
      <div className="space-y-2">
        <h1 className="text-3xl font-black text-zinc-900 dark:text-white flex items-center gap-2.5">
          <FileText className="h-8 w-8 text-red-600" />
          Terms of Service & Guidelines
        </h1>
        <p className="text-xs text-zinc-500">Last updated: August 2026</p>
      </div>

      <div className="bg-white dark:bg-zinc-900 rounded-3xl border border-zinc-200 dark:border-zinc-800 p-8 space-y-6 text-xs leading-relaxed text-zinc-600 dark:text-zinc-300">
        <h3 className="text-base font-bold text-zinc-900 dark:text-white">1. Voluntary Non-Commercial Service</h3>
        <p>
          Blood donation on Raktdaan is strictly voluntary and non-commercial. Demanding or offering money for blood donation is illegal and strictly prohibited on this platform.
        </p>

        <h3 className="text-base font-bold text-zinc-900 dark:text-white">2. Medical Disclaimer</h3>
        <p>
          {APP_CONFIG.medicalDisclaimer}
        </p>

        <h3 className="text-base font-bold text-zinc-900 dark:text-white">3. User Conduct</h3>
        <p>
          Creating fake requests, spamming donors, or harassing users will lead to immediate account suspension and IP blacklisting.
        </p>
      </div>
    </div>
  );
}
