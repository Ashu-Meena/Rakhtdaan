'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { 
  Droplet, 
  Search, 
  HeartHandshake, 
  PhoneCall, 
  Bell, 
  LogOut, 
  PlusCircle,
  Building2,
  Calendar,
  GraduationCap,
  ShieldCheck
} from 'lucide-react';
import { useAuth } from '@/lib/auth-context';
import { useLanguage } from '@/lib/language-context';
import { ThemeToggle } from '@/components/ui/ThemeToggle';
import { LanguageToggle } from '@/components/ui/LanguageToggle';
import { NotificationCenter } from '@/components/notifications/NotificationCenter';
import { cn } from '@/lib/utils';

export function Navbar() {
  const pathname = usePathname();
  const { user, donorProfile, logout, notifications } = useAuth();
  const { t } = useLanguage();
  const [notifOpen, setNotifOpen] = useState(false);

  const unreadNotifCount = notifications.filter(n => n.user_id === user?.id && !n.is_read).length;

  const isBloodBank = user?.role === 'blood_bank';
  const isAdmin = user?.role === 'admin';

  const navLinks = isAdmin
    ? [
        { href: '/admin', label: t('adminPortalBtn'), icon: ShieldCheck },
        { href: '/blood-banks', label: t('bloodBanksNav'), icon: Building2 },
        { href: '/blood-requests', label: t('bloodRequests'), icon: HeartHandshake },
        { href: '/find-donors', label: t('findDonors'), icon: Search },
        { href: '/campaigns', label: t('campaignsNav'), icon: Calendar },
      ]
    : isBloodBank
    ? [
        { href: '/dashboard', label: t('dashboard'), icon: Building2 },
        { href: '/blood-requests', label: t('bloodRequests'), icon: HeartHandshake },
        { href: '/find-donors', label: t('findDonors'), icon: Search },
        { href: '/campaigns', label: t('campaignsNav'), icon: Calendar },
      ]
    : [
        { href: '/find-donors', label: t('findDonors'), icon: Search },
        { href: '/blood-requests', label: t('bloodRequests'), icon: HeartHandshake },
        { href: '/blood-banks', label: t('bloodBanksNav'), icon: Building2 },
        { href: '/campaigns', label: t('campaignsNav'), icon: Calendar },
        { href: '/education', label: t('educationNav'), icon: GraduationCap },
      ];

  return (
    <header className="sticky top-0 z-40 w-full bg-white/95 dark:bg-zinc-950/95 backdrop-blur-md border-b border-zinc-200/80 dark:border-zinc-800/80 transition-colors">
      
      {/* 24x7 Emergency Help Ribbon (Compact on mobile, full on desktop) */}
      <div className="bg-red-700 text-white text-[11px] font-bold py-1 px-3 sm:px-4">
        <div className="max-w-7xl mx-auto flex items-center justify-between">
          <div className="flex items-center gap-1.5 animate-pulse">
            <span className="h-1.5 w-1.5 rounded-full bg-white inline-block"></span>
            <span className="hidden sm:inline">{t('emergencyBannerTitle')}</span>
            <span className="sm:hidden font-black">24x7 Helpline:</span>
          </div>
          <div className="flex items-center gap-2 sm:gap-3">
            <a 
              href="tel:108" 
              className="px-2 py-0.5 rounded-md bg-white/20 hover:bg-white text-white hover:text-red-700 font-black text-[10px] sm:text-xs flex items-center gap-1 transition-colors"
            >
              <PhoneCall className="h-2.5 w-2.5 sm:h-3 sm:w-3" />
              108 (Ambulance)
            </a>
            <a 
              href="tel:104" 
              className="px-2 py-0.5 rounded-md bg-white/20 hover:bg-white text-white hover:text-red-700 font-black text-[10px] sm:text-xs flex items-center gap-1 transition-colors"
            >
              <PhoneCall className="h-2.5 w-2.5 sm:h-3 sm:w-3" />
              104 (Blood)
            </a>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-3 sm:px-6 lg:px-8 h-14 sm:h-16 flex items-center justify-between">
        
        {/* Brand Logo */}
        <Link href="/" className="flex items-center gap-2 group shrink-0">
          <div className="h-8 w-8 sm:h-10 sm:w-10 rounded-xl sm:rounded-2xl bg-red-600 text-white flex items-center justify-center shadow-md shadow-red-500/25 group-hover:scale-105 transition-transform">
            <Droplet className="h-4.5 w-4.5 sm:h-6 sm:w-6 fill-current" />
          </div>
          <div className="flex flex-col">
            <span className="text-lg sm:text-xl font-black tracking-tight text-zinc-900 dark:text-white leading-none">
              {t('brandName')}
            </span>
            <span className="text-[9px] sm:text-[10px] text-zinc-500 dark:text-zinc-400 font-bold hidden xs:inline">
              {t('freeCommunity')}
            </span>
          </div>
        </Link>

        {/* Desktop Navigation Links */}
        <nav className="hidden md:flex items-center gap-2">
          {navLinks.map((link) => {
            const isActive = pathname === link.href;
            return (
              <Link
                key={link.href}
                href={link.href}
                className={cn(
                  'px-3.5 py-2 rounded-xl text-xs font-black transition-colors flex items-center gap-1.5',
                  isActive
                    ? 'bg-red-50 text-red-600 dark:bg-red-950/60 dark:text-red-400 border border-red-200 dark:border-red-900'
                    : 'text-zinc-700 hover:text-zinc-900 hover:bg-zinc-100 dark:text-zinc-300 dark:hover:text-white dark:hover:bg-zinc-900'
                )}
              >
                <link.icon className="h-4 w-4 text-red-600" />
                <span>{link.label}</span>
              </Link>
            );
          })}
        </nav>

        {/* Controls: Language, Theme & Auth */}
        <div className="flex items-center gap-1.5 sm:gap-2">
          
          {/* Dynamic Role Action Button */}
          {isBloodBank ? (
            <Link
              href="/dashboard"
              className="hidden sm:inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-red-600 hover:bg-red-700 text-white text-xs font-black shadow-md shadow-red-600/25 transition-transform hover:scale-102 cursor-pointer"
            >
              <Building2 className="h-4 w-4" />
              <span>{t('updateStockBtn')}</span>
            </Link>
          ) : isAdmin ? (
            <Link
              href="/admin"
              className="hidden sm:inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-zinc-900 hover:bg-black dark:bg-zinc-100 dark:text-zinc-900 text-white text-xs font-black shadow-md transition-transform hover:scale-102 cursor-pointer"
            >
              <ShieldCheck className="h-4 w-4" />
              <span>{t('adminPortalBtn')}</span>
            </Link>
          ) : (
            <Link
              href="/blood-requests?create=true"
              className="hidden sm:inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-red-600 hover:bg-red-700 text-white text-xs font-black shadow-md shadow-red-600/25 transition-transform hover:scale-102 cursor-pointer"
            >
              <PlusCircle className="h-4 w-4" />
              <span>{t('needBlood')}</span>
            </Link>
          )}

          {/* Language Switcher */}
          <LanguageToggle />

          <ThemeToggle />

          {user ? (
            <div className="flex items-center gap-1.5 sm:gap-2 relative">
              {/* Notification Button */}
              <button
                onClick={() => setNotifOpen(!notifOpen)}
                className="relative p-1.5 sm:p-2 rounded-xl text-zinc-600 hover:bg-zinc-100 dark:text-zinc-400 dark:hover:bg-zinc-800 transition-colors cursor-pointer"
                title="Notifications"
              >
                <Bell className="h-4 w-4 sm:h-5 sm:w-5" />
                {unreadNotifCount > 0 && (
                  <span className="absolute top-1 right-1 h-3.5 w-3.5 rounded-full bg-red-600 text-white text-[9px] font-bold flex items-center justify-center animate-pulse">
                    {unreadNotifCount}
                  </span>
                )}
              </button>

              {/* User Account Link */}
              <Link
                href="/dashboard"
                className="flex items-center gap-1.5 p-1 sm:p-1.5 rounded-xl hover:bg-zinc-100 dark:hover:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 transition-colors cursor-pointer"
              >
                <div className="h-6 w-6 sm:h-7 sm:w-7 rounded-lg bg-red-100 dark:bg-red-950 text-red-700 dark:text-red-300 font-black text-xs flex items-center justify-center overflow-hidden">
                  {user.avatar_url ? (
                    <img src={user.avatar_url} alt={user.full_name} className="h-full w-full object-cover" />
                  ) : (
                    user.full_name[0]
                  )}
                </div>
                <span className="hidden md:inline text-xs font-bold text-zinc-800 dark:text-zinc-200">
                  {user.full_name.split(' ')[0]}
                </span>
                {isBloodBank ? (
                  <span className="px-1.5 py-0.5 rounded bg-blue-600 text-white text-[9px] font-black">
                    {t('hospitalBadge')}
                  </span>
                ) : isAdmin ? (
                  <span className="px-1.5 py-0.5 rounded bg-amber-600 text-white text-[9px] font-black">
                    {t('adminBadge')}
                  </span>
                ) : donorProfile?.blood_group ? (
                  <span className="px-1.5 py-0.5 rounded bg-red-600 text-white text-[10px] font-black">
                    {donorProfile.blood_group}
                  </span>
                ) : null}
              </Link>

              <button
                onClick={logout}
                className="p-1.5 sm:p-2 rounded-xl text-zinc-400 hover:text-red-600 hover:bg-red-50 dark:hover:bg-red-950/50 transition-colors hidden sm:block cursor-pointer"
                title={t('logout')}
              >
                <LogOut className="h-4 w-4" />
              </button>

              {/* Notification Center Popover */}
              {notifOpen && (
                <div className="absolute right-0 top-12 z-50">
                  <NotificationCenter onClose={() => setNotifOpen(false)} />
                </div>
              )}
            </div>
          ) : (
            <div className="flex items-center gap-1">
              <Link
                href="/login"
                className="px-2.5 py-1.5 text-xs font-bold text-zinc-700 hover:text-zinc-900 dark:text-zinc-300 dark:hover:text-white transition-colors"
              >
                {t('logIn')}
              </Link>
              <Link
                href="/register"
                className="hidden sm:inline-block px-3.5 py-1.5 rounded-xl bg-zinc-900 hover:bg-black dark:bg-zinc-100 dark:text-zinc-900 text-white text-xs font-black transition-all shadow-xs"
              >
                {t('register')}
              </Link>
            </div>
          )}

        </div>
      </div>
    </header>
  );
}
