'use client';

import React from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { 
  Home, 
  Search, 
  User, 
  Droplet, 
  Building2, 
  ShieldCheck, 
  HeartHandshake,
  MessageSquare
} from 'lucide-react';
import { useAuth } from '@/lib/auth-context';
import { useLanguage } from '@/lib/language-context';
import { cn } from '@/lib/utils';

export function MobileNav() {
  const pathname = usePathname();
  const { user, messages, connections, notifications } = useAuth();
  const { t } = useLanguage();

  const myConnIds = new Set(
    connections
      .filter(c => user && (c.requester_id === user.id || c.donor_id === user.id))
      .map(c => c.id)
  );
  const unreadMsgCount = user
    ? messages.filter(m => myConnIds.has(m.connection_id) && m.sender_id !== user.id && !m.is_read).length
    : 0;
  const unreadNotifCount = user
    ? notifications.filter(n => n.user_id === user.id && !n.is_read).length
    : 0;

  const isBloodBank = user?.role === 'blood_bank';
  const isModerator = user?.role === 'moderator';
  const isAdmin = user?.role === 'admin' || user?.role === 'super_admin' || isModerator;

  // Role-tailored mobile bottom navigation items
  const items = isBloodBank
    ? [
        { href: '/', label: t('home'), icon: Home },
        { href: '/dashboard', label: 'Stock', icon: Building2 },
        { href: '/blood-requests?create=true', label: 'Post Need', icon: Droplet, isCenter: true },
        { href: '/blood-requests', label: 'Requests', icon: HeartHandshake },
        { href: '/messages', label: 'Chat', icon: MessageSquare },
      ]
    : isAdmin
    ? [
        { href: '/', label: t('home'), icon: Home },
        { href: '/blood-requests', label: 'Requests', icon: HeartHandshake },
        { href: '/admin', label: isModerator ? 'Mod' : 'Admin', icon: ShieldCheck, isCenter: true },
        { href: '/messages', label: 'Chat', icon: MessageSquare },
        { href: '/find-donors', label: 'Donors', icon: Search },
      ]
    : [
        { href: '/', label: t('home'), icon: Home },
        { href: '/find-donors', label: t('findDonors'), icon: Search },
        {
          href: user ? '/blood-requests?create=true' : '/login?redirect=/blood-requests%3Fcreate%3Dtrue',
          label: t('needBlood'),
          icon: Droplet,
          isCenter: true,
        },
        user
          ? { href: '/messages', label: 'Chat', icon: MessageSquare }
          : { href: '/blood-banks', label: 'Banks', icon: Building2 },
        { href: user ? '/dashboard' : '/login', label: user ? t('account') : t('logIn'), icon: User },
      ];

  return (
    <nav className="md:hidden fixed bottom-0 left-0 right-0 z-50 bg-white/95 dark:bg-zinc-950/95 backdrop-blur-xl border-t border-zinc-200/90 dark:border-zinc-800/90 px-1 py-1.5 shadow-[0_-4px_20px_rgba(0,0,0,0.08)] dark:shadow-[0_-4px_20px_rgba(0,0,0,0.4)] safe-area-pb">
      <div className="flex items-center justify-around max-w-md mx-auto relative">
        
        {items.map((item) => {
          const isActive =
            pathname === item.href ||
            (item.href === '/dashboard' && pathname.startsWith('/dashboard')) ||
            (item.href === '/blood-requests' && pathname.startsWith('/blood-requests'));
          
          if (item.isCenter) {
            return (
              <Link
                key={item.href}
                href={item.href}
                className="flex flex-col items-center justify-center -mt-5 transition-transform active:scale-90 group relative px-1"
              >
                <div className="h-11 w-11 sm:h-12 sm:w-12 rounded-full bg-gradient-to-tr from-red-600 to-rose-500 text-white flex items-center justify-center shadow-lg shadow-red-600/40 group-hover:scale-105 transition-transform border-2 border-white dark:border-zinc-950">
                  <item.icon className="h-5 w-5 sm:h-6 sm:w-6 fill-current" />
                </div>
                <span className="text-[9px] sm:text-[10px] font-black text-red-600 dark:text-red-400 leading-tight mt-1">
                  {item.label}
                </span>
              </Link>
            );
          }

          const IconComponent = item.icon;

          return (
            <Link
              key={item.href}
              href={item.href}
              className={cn(
                'flex flex-col items-center justify-center py-1 px-1.5 rounded-xl transition-all min-w-[50px] active:scale-95',
                isActive
                  ? 'text-red-600 dark:text-red-400 font-black'
                  : 'text-zinc-500 hover:text-zinc-900 dark:text-zinc-400 font-bold'
              )}
            >
              <div className="relative">
                <IconComponent className={cn('h-5 w-5', isActive && 'stroke-[2.5px] scale-110 transition-transform')} />
                {item.href === '/messages' && unreadMsgCount > 0 && (
                  <span className="absolute -top-1 -right-1.5 h-3.5 min-w-[14px] px-1 rounded-full bg-red-600 text-white text-[8px] font-black flex items-center justify-center">
                    {unreadMsgCount}
                  </span>
                )}
                {item.href === '/dashboard' && unreadNotifCount > 0 && (
                  <span className="absolute -top-0.5 -right-0.5 h-2 w-2 rounded-full bg-red-600" />
                )}
                {isActive && (
                  <span className="absolute -bottom-1 left-1/2 -translate-x-1/2 w-1 h-1 rounded-full bg-red-600 dark:bg-red-400" />
                )}
              </div>
              <span className="text-[9px] sm:text-[10px] font-bold leading-tight mt-0.5 truncate max-w-[60px]">
                {item.label}
              </span>
            </Link>
          );
        })}

      </div>
    </nav>
  );
}
