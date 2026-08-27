'use client';

import React from 'react';
import { Sun, Moon, Monitor } from 'lucide-react';
import { useAuth } from '@/lib/auth-context';
import { cn } from '@/lib/utils';

export function ThemeToggle({ className }: { className?: string }) {
  const { theme, setTheme } = useAuth();

  return (
    <div 
      role="radiogroup" 
      aria-label="Theme selector"
      className={cn(
        'inline-flex items-center p-1 bg-zinc-100 dark:bg-zinc-800/90 rounded-2xl border border-zinc-200 dark:border-zinc-700/80 shadow-xs transition-all',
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
        <span className="hidden lg:inline text-[11px]">Light</span>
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
        <span className="hidden lg:inline text-[11px]">Dark</span>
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
        <span className="hidden lg:inline text-[11px]">Auto</span>
      </button>
    </div>
  );
}
