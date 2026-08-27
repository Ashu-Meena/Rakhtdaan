import React from 'react';
import { ShieldCheck } from 'lucide-react';

export default function PrivacyPage() {
  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-6">
      <div className="space-y-2">
        <h1 className="text-3xl font-black text-zinc-900 dark:text-white flex items-center gap-2.5">
          <ShieldCheck className="h-8 w-8 text-red-600" />
          Privacy Policy & Data Security
        </h1>
        <p className="text-xs text-zinc-500">Last updated: August 2026</p>
      </div>

      <div className="bg-white dark:bg-zinc-900 rounded-3xl border border-zinc-200 dark:border-zinc-800 p-8 space-y-6 text-xs leading-relaxed text-zinc-600 dark:text-zinc-300">
        <h3 className="text-base font-bold text-zinc-900 dark:text-white">1. Data Minimization & Privacy Guarantee</h3>
        <p>
          Raktdaan is designed with privacy by default. Public donor cards NEVER expose your full home address, private phone number, or email address unless you explicitly turn on contact visibility in your settings.
        </p>

        <h3 className="text-base font-bold text-zinc-900 dark:text-white">2. Contact Information Sharing</h3>
        <p>
          Contact information is only shared when a safe connection request is created and explicitly accepted by the recipient. You can block or report suspicious users at any time.
        </p>

        <h3 className="text-base font-bold text-zinc-900 dark:text-white">3. Zero Selling of Data</h3>
        <p>
          Raktdaan is a 100% free-to-run humanitarian initiative. We do not sell, rent, or share personal data with third-party marketers or advertisers.
        </p>
      </div>
    </div>
  );
}
