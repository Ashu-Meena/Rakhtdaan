'use client';

import React from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Home, Search, PlusCircle, User, Droplet } from 'lucide-react';
import { useAuth } from '@/lib/auth-context';
import { useLanguage } from '@/lib/language-context';
import { cn } from '@/lib/utils';

export function MobileNav() {
  const pathname = usePathname();
  const { user } = useAuth();
  const { t } = useLanguage();

  return (
    <nav className="lg:hidden fixed bottom-0 left-0 right-0 z-50 bg-white/98 dark:bg-zinc-950/98 backdrop-blur-lg border-t border-zinc-200 dark:border-zinc-800 px-2 py-2 shadow-2xl safe-area-pb">
      <div className="flex items-center justify-around max-w-lg mx-auto">
        
        {/* 1. Home */}
        <Link
          href="/"
          className={cn(
            'flex flex-col items-center justify-center py-1.5 px-2.5 rounded-2xl transition-all min-w-[64px]',
            pathname === '/'
              ? 'text-red-600 dark:text-red-400 font-black'
              : 'text-zinc-500 hover:text-zinc-900 dark:text-zinc-400 font-bold'
          )}
        >
          <Home className={cn('h-5 w-5', pathname === '/' && 'stroke-[2.5px]')} />
          <span className="text-[11px] font-bold leading-tight mt-0.5">{t('home')}</span>
        </Link>

        {/* 2. Find Donors */}
        <Link
          href="/find-donors"
          className={cn(
            'flex flex-col items-center justify-center py-1.5 px-2.5 rounded-2xl transition-all min-w-[64px]',
            pathname === '/find-donors'
              ? 'text-red-600 dark:text-red-400 font-black'
              : 'text-zinc-500 hover:text-zinc-900 dark:text-zinc-400 font-bold'
          )}
        >
          <Search className={cn('h-5 w-5', pathname === '/find-donors' && 'stroke-[2.5px]')} />
          <span className="text-[11px] font-bold leading-tight mt-0.5">{t('findDonors')}</span>
        </Link>

        {/* 3. CENTER ACTION: Need Blood (Prominent Red Button) */}
        <Link
          href="/blood-requests?create=true"
          className="flex flex-col items-center justify-center -mt-5 transition-transform active:scale-95 group"
        >
          <div className="h-12 w-12 rounded-full bg-red-600 text-white flex items-center justify-center shadow-lg shadow-red-600/40 group-hover:bg-red-700 border-2 border-white dark:border-zinc-950">
            <Droplet className="h-6 w-6 fill-current" />
          </div>
          <span className="text-[11px] font-black text-red-600 dark:text-red-400 leading-tight mt-1">{t('needBlood')}</span>
        </Link>

        {/* 4. Blood Requests list */}
        <Link
          href="/blood-requests"
          className={cn(
            'flex flex-col items-center justify-center py-1.5 px-2.5 rounded-2xl transition-all min-w-[64px]',
            pathname === '/blood-requests' && !pathname.includes('create')
              ? 'text-red-600 dark:text-red-400 font-black'
              : 'text-zinc-500 hover:text-zinc-900 dark:text-zinc-400 font-bold'
          )}
        >
          <PlusCircle className={cn('h-5 w-5', pathname === '/blood-requests' && 'stroke-[2.5px]')} />
          <span className="text-[11px] font-bold leading-tight mt-0.5">{t('bloodRequests')}</span>
        </Link>

        {/* 5. Profile / Account */}
        <Link
          href={user ? '/dashboard' : '/login'}
          className={cn(
            'flex flex-col items-center justify-center py-1.5 px-2.5 rounded-2xl transition-all min-w-[64px]',
            pathname === '/dashboard' || pathname === '/login' || pathname === '/register'
              ? 'text-red-600 dark:text-red-400 font-black'
              : 'text-zinc-500 hover:text-zinc-900 dark:text-zinc-400 font-bold'
          )}
        >
          <User className={cn('h-5 w-5', (pathname === '/dashboard' || pathname === '/login') && 'stroke-[2.5px]')} />
          <span className="text-[11px] font-bold leading-tight mt-0.5">{user ? t('account') : t('logIn')}</span>
        </Link>

      </div>
    </nav>
  );
}
