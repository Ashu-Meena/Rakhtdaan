'use client';

import React from 'react';
import { Sun, Moon, Monitor } from 'lucide-react';
import { useAuth } from '@/lib/auth-context';
import { cn } from '@/lib/utils';

export function ThemeToggle({ className }: { className?: string }) {
  const { theme, setTheme } = useAuth();

  return (
    <div className={cn('inline-flex items-center p-1 bg-zinc-100 dark:bg-zinc-800 rounded-xl border border-zinc-200 dark:border-zinc-700', className)}>
      <button
        onClick={() => setTheme('light')}
        title="Light Mode"
        className={cn(
          'p-1.5 rounded-lg text-xs font-medium transition-colors flex items-center gap-1',
          theme === 'light'
            ? 'bg-white text-zinc-900 shadow-xs dark:bg-zinc-700 dark:text-white'
            : 'text-zinc-500 hover:text-zinc-900 dark:text-zinc-400'
        )}
      >
        <Sun className="h-4 w-4" />
      </button>
      <button
        onClick={() => setTheme('dark')}
        title="Dark Mode"
        className={cn(
          'p-1.5 rounded-lg text-xs font-medium transition-colors flex items-center gap-1',
          theme === 'dark'
            ? 'bg-white text-zinc-900 shadow-xs dark:bg-zinc-700 dark:text-white'
            : 'text-zinc-500 hover:text-zinc-900 dark:text-zinc-400'
        )}
      >
        <Moon className="h-4 w-4" />
      </button>
      <button
        onClick={() => setTheme('system')}
        title="System Preference"
        className={cn(
          'p-1.5 rounded-lg text-xs font-medium transition-colors flex items-center gap-1',
          theme === 'system'
            ? 'bg-white text-zinc-900 shadow-xs dark:bg-zinc-700 dark:text-white'
            : 'text-zinc-500 hover:text-zinc-900 dark:text-zinc-400'
        )}
      >
        <Monitor className="h-4 w-4" />
      </button>
    </div>
  );
}
