'use client';

import React from 'react';
import { Sun, Moon, Monitor } from 'lucide-react';
import { useAuth } from '@/lib/auth-context';
import { cn } from '@/lib/utils';

export function ThemeToggle({ className }: { className?: string }) {
  const { theme, setTheme } = useAuth();

  const cycleTheme = () => {
    const next = theme === 'light' ? 'dark' : theme === 'dark' ? 'system' : 'light';
    setTheme(next);
  };

  const ActiveIcon = theme === 'dark' ? Moon : theme === 'system' ? Monitor : Sun;

  return (
    <>
      {/* Compact 1-tap theme cycler on small mobile screens (<640px) */}
      <button
        type="button"
        onClick={cycleTheme}
        title={`Theme: ${theme} (Tap to switch)`}
        aria-label={`Switch theme (current: ${theme})`}
        className={cn(
          'sm:hidden h-8 w-8 rounded-xl bg-zinc-100 dark:bg-zinc-800/90 border border-zinc-200 dark:border-zinc-700/80 flex items-center justify-center text-zinc-700 dark:text-zinc-200 shadow-xs cursor-pointer shrink-0',
          className
        )}
      >
        <ActiveIcon className="h-3.5 w-3.5 shrink-0" />
      </button>

      {/* Full 3-option pill on sm+ screens */}
      <div 
        role="radiogroup" 
        aria-label="Theme selector"
        className={cn(
          'hidden sm:inline-flex items-center p-1 bg-zinc-100 dark:bg-zinc-800/90 rounded-2xl border border-zinc-200 dark:border-zinc-700/80 shadow-xs transition-all',
          className
        )}
      >
      {/* Light Mode Button */}
      <button
        type="button"
        role="radio"
        aria-checked={theme === 'light'}
        onClick={() => setTheme('light')}
        title="Light Mode (Light Background)"
        className={cn(
          'p-1.5 sm:px-2 rounded-xl text-xs font-bold transition-all flex items-center gap-1 cursor-pointer select-none',
          theme === 'light'
            ? 'bg-white text-amber-600 shadow-sm border border-zinc-200/80 scale-102'
            : 'text-zinc-500 hover:text-zinc-800 dark:text-zinc-400 dark:hover:text-zinc-200 hover:bg-zinc-200/50 dark:hover:bg-zinc-700/50'
        )}
      >
        <Sun className="h-4 w-4 shrink-0 transition-transform hover:rotate-45" />
      </button>

      {/* Dark Mode Button */}
      <button
        type="button"
        role="radio"
        aria-checked={theme === 'dark'}
        onClick={() => setTheme('dark')}
        title="Dark Mode (Dark Background)"
        className={cn(
          'p-1.5 sm:px-2 rounded-xl text-xs font-bold transition-all flex items-center gap-1 cursor-pointer select-none',
          theme === 'dark'
            ? 'bg-zinc-900 text-blue-400 shadow-sm border border-zinc-700 scale-102 dark:bg-zinc-950 dark:text-amber-400'
            : 'text-zinc-500 hover:text-zinc-800 dark:text-zinc-400 dark:hover:text-zinc-200 hover:bg-zinc-200/50 dark:hover:bg-zinc-700/50'
        )}
      >
        <Moon className="h-4 w-4 shrink-0 transition-transform hover:-rotate-12" />
      </button>

      {/* System Mode Button */}
      <button
        type="button"
        role="radio"
        aria-checked={theme === 'system'}
        onClick={() => setTheme('system')}
        title="System Preference (Auto Sync with OS)"
        className={cn(
          'p-1.5 sm:px-2 rounded-xl text-xs font-bold transition-all flex items-center gap-1 cursor-pointer select-none',
          theme === 'system'
            ? 'bg-white text-red-600 shadow-sm border border-zinc-200/80 dark:bg-zinc-900 dark:text-red-400 dark:border-zinc-700 scale-102'
            : 'text-zinc-500 hover:text-zinc-800 dark:text-zinc-400 dark:hover:text-zinc-200 hover:bg-zinc-200/50 dark:hover:bg-zinc-700/50'
        )}
      >
        <Monitor className="h-4 w-4 shrink-0" />
      </button>
      </div>
    </>
  );
}
