'use client';

import React from 'react';
import { useLanguage } from '@/lib/language-context';

export function LanguageToggle() {
  const { language, setLanguage } = useLanguage();

  return (
    <div className="flex items-center bg-zinc-100 dark:bg-zinc-800 p-0.5 sm:p-1 rounded-xl border border-zinc-200 dark:border-zinc-700 text-[10px] sm:text-xs font-black shrink-0">
      <button
        type="button"
        onClick={() => setLanguage('en')}
        className={`px-1.5 sm:px-2.5 py-0.5 sm:py-1 rounded-lg transition-all flex items-center gap-1 cursor-pointer ${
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
        className={`px-1.5 sm:px-2.5 py-0.5 sm:py-1 rounded-lg transition-all flex items-center gap-1 cursor-pointer ${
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
