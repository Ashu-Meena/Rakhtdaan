'use client';

import React from 'react';
import { useLanguage } from '@/lib/language-context';

export function LanguageToggle() {
  const { language, setLanguage } = useLanguage();

  return (
    <div className="flex items-center bg-zinc-100 dark:bg-zinc-800 p-1 rounded-xl border border-zinc-200 dark:border-zinc-700 text-xs font-black">
      <button
        type="button"
        onClick={() => setLanguage('en')}
        className={`px-2.5 py-1 rounded-lg transition-all flex items-center gap-1 ${
          language === 'en'
            ? 'bg-white dark:bg-zinc-900 text-red-600 dark:text-red-400 shadow-xs'
            : 'text-zinc-500 hover:text-zinc-900 dark:text-zinc-400 dark:hover:text-white'
        }`}
        title="Switch to English"
      >
        <span>EN</span>
      </button>

      <button
        type="button"
        onClick={() => setLanguage('hi')}
        className={`px-2.5 py-1 rounded-lg transition-all flex items-center gap-1 ${
          language === 'hi'
            ? 'bg-red-600 text-white shadow-xs'
            : 'text-zinc-500 hover:text-zinc-900 dark:text-zinc-400 dark:hover:text-white'
        }`}
        title="हिंदी में बदलें"
      >
        <span>हिन्दी</span>
      </button>
    </div>
  );
}
