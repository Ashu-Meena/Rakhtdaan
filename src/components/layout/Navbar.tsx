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
  ShieldCheck,
  Menu,
  X,
  MessageSquare,
  Users,
  RefreshCw
} from 'lucide-react';
import { useAuth } from '@/lib/auth-context';
import { useLanguage } from '@/lib/language-context';
import { ThemeToggle } from '@/components/ui/ThemeToggle';
import { LanguageToggle } from '@/components/ui/LanguageToggle';
import { NotificationCenter } from '@/components/notifications/NotificationCenter';
import { EMERGENCY_HELPLINES } from '@/lib/constants';
import { cn } from '@/lib/utils';

export function Navbar() {
  const pathname = usePathname();
  const { user, donorProfile, logout, notifications, messages, connections, realtimeStatus, isSyncing, refreshData } = useAuth();
  const { t } = useLanguage();
  const [notifOpen, setNotifOpen] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const unreadNotifCount = notifications.filter(n => n.user_id === user?.id && !n.is_read).length;
  const myConnIds = new Set(
    connections
      .filter(c => user && (c.requester_id === user.id || c.donor_id === user.id))
      .map(c => c.id)
  );
  const unreadMsgCount = user
    ? messages.filter(m => myConnIds.has(m.connection_id) && m.sender_id !== user.id && !m.is_read).length
    : 0;

  const isBloodBank = user?.role === 'blood_bank';
  const isModerator = user?.role === 'moderator';
  const isSuperAdmin = user?.role === 'super_admin';
  const isAdmin = user?.role === 'admin' || isSuperAdmin || isModerator;
  const staffLabel = isSuperAdmin ? 'Super Admin' : isModerator ? 'Moderation' : t('adminPortalBtn');
  const staffBadgeText = isSuperAdmin ? 'SUPER ADMIN' : isModerator ? 'MOD' : t('adminBadge');

  const navLinks = isAdmin
    ? [
        { href: '/blood-banks', label: t('bloodBanksNav'), icon: Building2 },
        { href: '/blood-requests', label: t('bloodRequests'), icon: HeartHandshake },
        { href: '/find-donors', label: t('findDonors'), icon: Search },
        { href: '/messages', label: 'Messages', icon: MessageSquare },
        { href: '/campaigns', label: t('campaignsNav'), icon: Calendar },
      ]
    : isBloodBank
    ? [
        { href: '/dashboard', label: t('dashboard'), icon: Building2 },
        { href: '/blood-requests', label: t('bloodRequests'), icon: HeartHandshake },
        { href: '/find-donors', label: t('findDonors'), icon: Search },
        { href: '/messages', label: 'Messages', icon: MessageSquare },
        { href: '/campaigns', label: t('campaignsNav'), icon: Calendar },
      ]
    : [
        { href: '/find-donors', label: t('findDonors'), icon: Search },
        { href: '/blood-requests', label: t('bloodRequests'), icon: HeartHandshake },
        ...(user ? [{ href: '/messages', label: 'Messages', icon: MessageSquare }] : []),
        { href: '/blood-banks', label: t('bloodBanksNav'), icon: Building2 },
        { href: '/campaigns', label: t('campaignsNav'), icon: Calendar },
        { href: '/education', label: t('educationNav'), icon: GraduationCap },
      ];

  const allDrawerLinks = isAdmin
    ? [
        { href: '/admin', label: staffLabel, icon: ShieldCheck },
        { href: '/blood-banks', label: t('bloodBanksNav'), icon: Building2 },
        { href: '/blood-requests', label: t('bloodRequests'), icon: HeartHandshake },
        { href: '/find-donors', label: t('findDonors'), icon: Search },
        { href: '/messages', label: 'Messages & Inquiries', icon: MessageSquare },
        { href: '/campaigns', label: t('campaignsNav'), icon: Calendar },
      ]
    : isBloodBank
    ? [
        { href: '/', label: t('home'), icon: Droplet },
        { href: '/dashboard', label: 'Blood Stock Manager', icon: Building2 },
        { href: '/blood-requests', label: t('bloodRequests'), icon: HeartHandshake },
        { href: '/find-donors', label: t('findDonors'), icon: Search },
        { href: '/messages', label: 'Messages & Inquiries', icon: MessageSquare },
        { href: '/campaigns', label: t('campaignsNav'), icon: Calendar },
      ]
    : [
        { href: '/', label: t('home'), icon: Droplet },
        { href: '/find-donors', label: t('findDonors'), icon: Search },
        { href: '/blood-requests', label: t('bloodRequests'), icon: HeartHandshake },
        ...(user ? [{ href: '/messages', label: 'Messages & Inquiries', icon: MessageSquare }] : []),
        { href: '/blood-banks', label: t('bloodBanksNav'), icon: Building2 },
        { href: '/campaigns', label: t('campaignsNav'), icon: Calendar },
        { href: '/community', label: 'Community Stories', icon: Users },
        { href: '/education', label: t('educationNav'), icon: GraduationCap },
      ];

  return (
    <>
      <header className="sticky top-0 z-40 w-full bg-white/95 dark:bg-zinc-950/95 backdrop-blur-md border-b border-zinc-200/80 dark:border-zinc-800/80 transition-colors">
        
        {/* 24x7 Emergency Help Ribbon (Compact on mobile, wraps safely if needed) */}
        <div className="bg-red-700 text-white text-[10px] sm:text-[11px] font-bold py-1 px-2 sm:px-4">
          <div className="max-w-7xl mx-auto flex items-center justify-between gap-1 sm:gap-2">
            <div className="flex items-center gap-1 sm:gap-1.5 animate-pulse min-w-0">
              <span className="h-1.5 w-1.5 rounded-full bg-white inline-block shrink-0"></span>
              <span className="hidden sm:inline truncate">{t('emergencyBannerTitle')}</span>
              <span className="sm:hidden font-black truncate">24x7 Helplines</span>
            </div>
            <div className="flex items-center gap-1 sm:gap-3 shrink-0">
              <button
                type="button"
                onClick={() => refreshData()}
                title={
                  realtimeStatus === 'connected'
                    ? 'Supabase Realtime Live Connected (Click to refresh)'
                    : realtimeStatus === 'polling'
                      ? 'Auto-syncing live every 10s (Click to refresh)'
                      : 'Local Demo Mode'
                }
                className="px-1.5 sm:px-2 py-0.5 rounded-md bg-black/20 hover:bg-black/30 text-white font-black text-[9px] sm:text-[10px] flex items-center gap-1 transition-colors cursor-pointer"
              >
                <span
                  className={cn(
                    'h-1.5 w-1.5 rounded-full',
                    realtimeStatus === 'connected'
                      ? 'bg-emerald-400 animate-pulse'
                      : realtimeStatus === 'polling'
                        ? 'bg-amber-300 animate-pulse'
                        : 'bg-zinc-300'
                  )}
                />
                <span>
                  {realtimeStatus === 'connected'
                    ? 'LIVE'
                    : realtimeStatus === 'polling'
                      ? 'SYNC'
                      : 'DEMO'}
                </span>
                {isSyncing && <RefreshCw className="h-2.5 w-2.5 animate-spin" />}
              </button>
              <a 
                href="tel:108" 
                className="px-1.5 sm:px-2 py-0.5 rounded-md bg-white/20 hover:bg-white text-white hover:text-red-700 font-black text-[9px] sm:text-xs flex items-center gap-1 transition-colors whitespace-nowrap"
              >
                <PhoneCall className="h-2.5 w-2.5 sm:h-3 sm:w-3 shrink-0" />
                <span>108<span className="hidden sm:inline"> (Ambulance)</span></span>
              </a>
              <a 
                href="tel:104" 
                className="px-1.5 sm:px-2 py-0.5 rounded-md bg-white/20 hover:bg-white text-white hover:text-red-700 font-black text-[9px] sm:text-xs flex items-center gap-1 transition-colors whitespace-nowrap"
              >
                <PhoneCall className="h-2.5 w-2.5 sm:h-3 sm:w-3 shrink-0" />
                <span>104<span className="hidden sm:inline"> (Blood)</span></span>
              </a>
            </div>
          </div>
        </div>

        {/* Main Navbar Container — expanded to max-w-[1600px] to prevent wide-screen cramping */}
        <div className="max-w-[1600px] mx-auto px-2 sm:px-6 lg:px-8 h-14 sm:h-16 flex items-center justify-between gap-1.5 sm:gap-4 xl:gap-8">
          
          {/* Left: Mobile Menu Toggle & Brand */}
          <div className="flex items-center gap-1 sm:gap-2 shrink-0">
            <button
              onClick={() => setMobileMenuOpen(true)}
              className="xl:hidden p-1.5 rounded-xl text-zinc-700 dark:text-zinc-300 hover:bg-zinc-100 dark:hover:bg-zinc-800 transition-colors cursor-pointer shrink-0"
              aria-label="Open menu"
            >
              <Menu className="h-5 w-5" />
            </button>

            {/* Brand Logo */}
            <Link href="/" className="flex items-center gap-1.5 sm:gap-2 group shrink-0">
              <div className="h-7 w-7 sm:h-10 sm:w-10 rounded-lg sm:rounded-2xl bg-red-600 text-white flex items-center justify-center shadow-md shadow-red-500/25 group-hover:scale-105 transition-transform">
                <Droplet className="h-4 w-4 sm:h-6 sm:w-6 fill-current" />
              </div>
              <div className="flex flex-col">
                <span className="text-base sm:text-xl font-black tracking-tight text-zinc-900 dark:text-white leading-none">
                  {t('brandName')}
                </span>
                <span className="text-[8px] sm:text-[10px] text-zinc-500 dark:text-zinc-400 font-bold hidden xl:block mt-0.5">
                  {t('freeCommunity')}
                </span>
              </div>
            </Link>
          </div>

          {/* Desktop Navigation Links — only xl+ to prevent overlap on small laptops */}
          <nav className="hidden xl:flex items-center gap-1 xl:gap-1.5 justify-center min-w-0">
            {navLinks.map((link) => {
              const isActive = pathname === link.href;
              return (
                <Link
                  key={link.href}
                  href={link.href}
                  className={cn(
                    'px-2 xl:px-2.5 py-1.5 rounded-xl text-[11px] xl:text-xs font-black transition-colors flex items-center gap-1 xl:gap-1.5 whitespace-nowrap',
                    isActive
                      ? 'bg-red-50 text-red-600 dark:bg-red-950/60 dark:text-red-400 border border-red-200 dark:border-red-900'
                      : 'text-zinc-700 hover:text-zinc-900 hover:bg-zinc-100 dark:text-zinc-300 dark:hover:text-white dark:hover:bg-zinc-900'
                  )}
                >
                  <link.icon className="h-3.5 w-3.5 xl:h-4 xl:w-4 text-red-600 shrink-0" />
                  <span>{link.label}</span>
                  {link.href === '/messages' && unreadMsgCount > 0 && (
                    <span className="px-1.5 py-0.5 rounded-full bg-red-600 text-white text-[9px] font-black leading-none">
                      {unreadMsgCount}
                    </span>
                  )}
                </Link>
              );
            })}
          </nav>

          {/* Controls: Language, Theme & Auth */}
          <div className="flex items-center gap-1 sm:gap-2.5 shrink-0">
            
            {/* Desktop Action CTA — xl+ only */}
            {isBloodBank ? (
              <Link
                href="/dashboard"
                className="hidden xl:inline-flex items-center gap-1.5 px-3 xl:px-3.5 py-2 rounded-xl bg-red-600 hover:bg-red-700 text-white text-[11px] xl:text-xs font-black shadow-md shadow-red-600/25 transition-transform hover:scale-102 cursor-pointer whitespace-nowrap"
              >
                <Building2 className="h-3.5 w-3.5 xl:h-4 xl:w-4 shrink-0" />
                <span>{t('updateStockBtn')}</span>
              </Link>
            ) : isAdmin ? (
              <Link
                href="/admin"
                className="hidden xl:inline-flex items-center gap-1.5 px-3 xl:px-3.5 py-2 rounded-xl bg-zinc-900 hover:bg-black dark:bg-zinc-100 dark:text-zinc-900 text-white text-[11px] xl:text-xs font-black shadow-md transition-transform hover:scale-102 cursor-pointer whitespace-nowrap"
              >
                <ShieldCheck className="h-3.5 w-3.5 xl:h-4 xl:w-4 shrink-0" />
                <span>{staffLabel}</span>
              </Link>
            ) : (
              <Link
                href="/blood-requests?create=true"
                className="hidden xl:inline-flex items-center gap-1.5 px-3 xl:px-3.5 py-2 rounded-xl bg-red-600 hover:bg-red-700 text-white text-[11px] xl:text-xs font-black shadow-md shadow-red-600/25 transition-transform hover:scale-102 cursor-pointer whitespace-nowrap"
              >
                <PlusCircle className="h-3.5 w-3.5 xl:h-4 xl:w-4 shrink-0" />
                <span>{t('needBlood')}</span>
              </Link>
            )}

            {/* Language Switcher */}
            <LanguageToggle />

            <ThemeToggle />

            {user ? (
              <div className="flex items-center gap-1 relative">
                {/* Notification Button */}
                <button
                  onClick={() => setNotifOpen(!notifOpen)}
                  className="relative p-1.5 sm:p-2 rounded-xl text-zinc-600 hover:bg-zinc-100 dark:text-zinc-400 dark:hover:bg-zinc-800 transition-colors cursor-pointer"
                  title="Notifications"
                >
                  <Bell className="h-4 w-4 sm:h-5 sm:w-5" />
                  {unreadNotifCount > 0 && (
                    <span className="absolute top-0.5 right-0.5 h-3.5 w-3.5 rounded-full bg-red-600 text-white text-[9px] font-bold flex items-center justify-center animate-pulse">
                      {unreadNotifCount}
                    </span>
                  )}
                </button>

                {/* User Account Link */}
                <Link
                  href="/dashboard"
                  className="flex items-center gap-1 sm:gap-1.5 p-1 sm:p-1.5 rounded-xl hover:bg-zinc-100 dark:hover:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 transition-colors cursor-pointer"
                >
                  <div className="h-6 w-6 sm:h-7 sm:w-7 rounded-lg bg-red-100 dark:bg-red-950 text-red-700 dark:text-red-300 font-black text-xs flex items-center justify-center overflow-hidden">
                    {user.avatar_url ? (
                      <img src={user.avatar_url} alt={user.full_name} className="h-full w-full object-cover" />
                    ) : (
                      user.full_name[0]
                    )}
                  </div>
                  <span className="hidden md:inline text-xs font-bold text-zinc-800 dark:text-zinc-200 max-w-[84px] truncate">
                    {user.full_name.split(' ')[0]}
                  </span>
                  {isBloodBank ? (
                    <span className="px-1 sm:px-1.5 py-0.5 rounded bg-blue-600 text-white text-[8px] sm:text-[9px] font-black">
                      {t('hospitalBadge')}
                    </span>
                  ) : isAdmin ? (
                    <span className={`px-1 sm:px-1.5 py-0.5 rounded text-white text-[8px] sm:text-[9px] font-black ${
                      isSuperAdmin ? 'bg-emerald-600' : isModerator ? 'bg-orange-600' : 'bg-amber-600'
                    }`}>
                      {staffBadgeText}
                    </span>
                  ) : donorProfile?.blood_group ? (
                    <span className="px-1 sm:px-1.5 py-0.5 rounded bg-red-600 text-white text-[9px] sm:text-[10px] font-black">
                      {donorProfile.blood_group}
                    </span>
                  ) : (
                    <span className="px-1 sm:px-1.5 py-0.5 rounded bg-zinc-700 text-white text-[8px] sm:text-[9px] font-black">
                      MEMBER
                    </span>
                  )}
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
                  <div className="fixed sm:absolute inset-x-2 sm:inset-x-auto sm:right-0 top-24 sm:top-12 z-50 flex justify-center sm:block">
                    <NotificationCenter onClose={() => setNotifOpen(false)} />
                  </div>
                )}
              </div>
            ) : (
              <div className="flex items-center gap-1 shrink-0">
                <Link
                  href="/login"
                  className="px-1.5 py-1 sm:px-2.5 sm:py-1.5 text-[11px] sm:text-xs font-bold text-zinc-700 hover:text-zinc-900 dark:text-zinc-300 dark:hover:text-white transition-colors whitespace-nowrap shrink-0"
                >
                  {t('logIn')}
                </Link>
                <Link
                  href="/register"
                  className="hidden sm:inline-block px-2.5 sm:px-3.5 py-1.5 rounded-xl bg-zinc-900 hover:bg-black dark:bg-zinc-100 dark:text-zinc-900 text-white text-xs font-black transition-all shadow-xs"
                >
                  {t('register')}
                </Link>
              </div>
            )}

          </div>
        </div>
      </header>

      {/* ======================================================== */}
      {/* MOBILE SLIDE-OVER DRAWER MENU (Phone Friendly) */}
      {/* ======================================================== */}
      {mobileMenuOpen && (
        <div className="fixed inset-0 z-50 xl:hidden flex">
          {/* Backdrop */}
          <div 
            className="fixed inset-0 bg-black/60 backdrop-blur-xs transition-opacity animate-in fade-in"
            onClick={() => setMobileMenuOpen(false)}
          />

          {/* Drawer Content */}
          <div className="relative w-[85%] max-w-xs bg-white dark:bg-zinc-900 h-[100dvh] shadow-2xl flex flex-col z-10 animate-in slide-in-from-left duration-200 overflow-hidden">
            
            {/* Drawer Top Bar (Pinned) */}
            <div className="flex items-center justify-between p-4 pb-3 border-b border-zinc-100 dark:border-zinc-800 shrink-0">
              <div className="flex items-center gap-2">
                <div className="h-8 w-8 rounded-xl bg-red-600 text-white flex items-center justify-center font-bold">
                  <Droplet className="h-4.5 w-4.5 fill-current" />
                </div>
                <span className="font-black text-base text-zinc-900 dark:text-white">{t('brandName')}</span>
              </div>
              <button
                onClick={() => setMobileMenuOpen(false)}
                aria-label="Close menu"
                className="p-1.5 rounded-xl text-zinc-400 hover:text-zinc-700 dark:hover:text-zinc-200 cursor-pointer"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            {/* Scrollable Middle Navigation */}
            <div className="flex-1 overflow-y-auto p-4 space-y-4">

              {/* User Profile Card in Drawer */}
              {user ? (
                <div className="p-3.5 rounded-2xl bg-zinc-50 dark:bg-zinc-800/60 border border-zinc-200 dark:border-zinc-700 space-y-2">
                  <div className="flex items-center gap-2.5">
                    <div className="h-9 w-9 rounded-xl bg-red-600 text-white font-black flex items-center justify-center text-sm shrink-0 overflow-hidden">
                      {user.avatar_url ? (
                        <img src={user.avatar_url} alt={user.full_name} className="h-full w-full object-cover" />
                      ) : (
                        donorProfile?.blood_group || user.full_name[0]
                      )}
                    </div>
                    <div className="min-w-0 flex-1">
                      <span className="text-xs font-black text-zinc-900 dark:text-white block truncate">{user.full_name}</span>
                      <span className="text-[10px] text-zinc-500 block truncate">{user.city || user.email}</span>
                    </div>
                    {donorProfile?.blood_group && (
                      <span className="px-1.5 py-0.5 rounded bg-red-600 text-white text-[10px] font-black shrink-0">
                        {donorProfile.blood_group}
                      </span>
                    )}
                  </div>
                  <Link
                    href="/dashboard"
                    onClick={() => setMobileMenuOpen(false)}
                    className="w-full py-1.5 px-3 bg-white dark:bg-zinc-700 border border-zinc-200 dark:border-zinc-600 rounded-xl text-xs font-black text-center text-zinc-800 dark:text-zinc-200 block"
                  >
                    Open Dashboard
                  </Link>
                </div>
              ) : (
                <div className="grid grid-cols-2 gap-2">
                  <Link
                    href="/login"
                    onClick={() => setMobileMenuOpen(false)}
                    className="py-2 text-center rounded-xl bg-zinc-100 dark:bg-zinc-800 text-zinc-900 dark:text-zinc-100 text-xs font-black"
                  >
                    {t('logIn')}
                  </Link>
                  <Link
                    href="/register"
                    onClick={() => setMobileMenuOpen(false)}
                    className="py-2 text-center rounded-xl bg-red-600 text-white text-xs font-black"
                  >
                    {t('register')}
                  </Link>
                </div>
              )}

              {/* Drawer Links */}
              <div className="space-y-1">
                <span className="text-[10px] font-black uppercase text-zinc-400 tracking-wider px-2">Navigation</span>
                {allDrawerLinks.map((l) => {
                  const isActive = pathname === l.href;
                  return (
                    <Link
                      key={l.href}
                      href={l.href}
                      onClick={() => setMobileMenuOpen(false)}
                      className={cn(
                        'flex items-center justify-between gap-3 px-3 py-2.5 rounded-xl text-xs font-black transition-colors',
                        isActive
                          ? 'bg-red-50 dark:bg-red-950/60 text-red-600 dark:text-red-400'
                          : 'text-zinc-700 dark:text-zinc-300 hover:bg-zinc-100 dark:hover:bg-zinc-800'
                      )}
                    >
                      <span className="flex items-center gap-3 min-w-0">
                        <l.icon className="h-4 w-4 text-red-600 shrink-0" />
                        <span className="truncate">{l.label}</span>
                      </span>
                      {l.href === '/messages' && unreadMsgCount > 0 && (
                        <span className="px-1.5 py-0.5 rounded-full bg-red-600 text-white text-[10px] font-black shrink-0">
                          {unreadMsgCount}
                        </span>
                      )}
                    </Link>
                  );
                })}
              </div>

              {/* Emergency Numbers in Drawer */}
              <div className="space-y-2 pt-2 border-t border-zinc-100 dark:border-zinc-800">
                <span className="text-[10px] font-black uppercase text-zinc-400 tracking-wider px-2">24x7 Helplines</span>
                <div className="grid grid-cols-2 gap-2">
                  {EMERGENCY_HELPLINES.slice(0, 2).map((h) => (
                    <a
                      key={h.number}
                      href={`tel:${h.number}`}
                      className="p-2 rounded-xl bg-red-50 dark:bg-red-950/50 border border-red-200 dark:border-red-900 text-red-700 dark:text-red-300 flex items-center gap-1.5 text-xs font-black"
                    >
                      <PhoneCall className="h-3 w-3" />
                      <span>{h.number} ({h.title.split(' ')[1] || h.title})</span>
                    </a>
                  ))}
                </div>
              </div>

            </div>

            {/* Logout button pinned at bottom of drawer */}
            {user && (
              <div className="p-4 pt-3 border-t border-zinc-100 dark:border-zinc-800 shrink-0 bg-white dark:bg-zinc-900">
                <button
                  type="button"
                  onClick={() => {
                    logout();
                    setMobileMenuOpen(false);
                  }}
                  className="w-full py-2.5 px-3 rounded-xl bg-zinc-100 dark:bg-zinc-800 hover:bg-red-50 dark:hover:bg-red-950 text-zinc-700 hover:text-red-600 dark:text-zinc-300 text-xs font-black flex items-center justify-center gap-2 transition-colors cursor-pointer"
                >
                  <LogOut className="h-4 w-4" />
                  <span>{t('logout')}</span>
                </button>
              </div>
            )}

          </div>
        </div>
      )}
    </>
  );
}
