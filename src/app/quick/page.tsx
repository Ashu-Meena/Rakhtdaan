'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import {
  User,
  Droplet,
  Building2,
  Shield,
  ShieldCheck,
  Crown,
  LogIn,
  LogOut,
  AlertCircle,
  KeyRound,
  ArrowRight,
  CheckCircle2,
  Eye,
  EyeOff
} from 'lucide-react';
import { useAuth } from '@/lib/auth-context';
import { isSupabaseConfigured } from '@/lib/supabase/client';
import { UserRole } from '@/types/database';

interface QuickRoleCard {
  role: UserRole;
  title: string;
  subtitle: string;
  email: string;
  redirectTo: string;
  badgeColor: string;
  borderColor: string;
  icon: React.ElementType;
  capabilities: string[];
}

const QUICK_ACCOUNTS: QuickRoleCard[] = [
  {
    role: 'user',
    title: 'Community User',
    subtitle: 'Patient / Family Attendant',
    email: 'user@rakhtdaan.org',
    redirectTo: '/dashboard',
    badgeColor: 'bg-zinc-900 text-white dark:bg-zinc-100 dark:text-zinc-900',
    borderColor: 'border-zinc-200 hover:border-zinc-500 dark:border-zinc-800',
    icon: User,
    capabilities: [
      'Post urgent blood requests',
      'Search compatible donors & live bank stock',
      'Upgrade to voluntary donor anytime',
    ],
  },
  {
    role: 'donor',
    title: 'Voluntary Donor',
    subtitle: 'Verified O+ Lifesaver',
    email: 'donor@rakhtdaan.org',
    redirectTo: '/dashboard',
    badgeColor: 'bg-red-600 text-white',
    borderColor: 'border-red-200 hover:border-red-500 dark:border-red-900/60',
    icon: Droplet,
    capabilities: [
      'Toggle Available / Unavailable status',
      'Pledge to compatible emergency requests',
      'Track donation log, 90-day cooldown & badges',
    ],
  },
  {
    role: 'blood_bank',
    title: 'Blood Bank / Hospital',
    subtitle: 'Licensed Facility Manager',
    email: 'bloodbank@rakhtdaan.org',
    redirectTo: '/dashboard',
    badgeColor: 'bg-blue-600 text-white',
    borderColor: 'border-blue-200 hover:border-blue-500 dark:border-blue-900/60',
    icon: Building2,
    capabilities: [
      'Update live stock across all 8 blood groups',
      'Manage Whole Blood, SDP Platelets & FFP units',
      'Host official blood donation drives',
    ],
  },
  {
    role: 'moderator',
    title: 'Moderator',
    subtitle: 'Community Safety Reviewer',
    email: 'moderator@rakhtdaan.org',
    redirectTo: '/admin',
    badgeColor: 'bg-amber-600 text-white',
    borderColor: 'border-amber-200 hover:border-amber-500 dark:border-amber-900/60',
    icon: Shield,
    capabilities: [
      'Verify pending donor profiles',
      'Review & resolve safety reports',
      'Verify or cancel blood requests',
    ],
  },
  {
    role: 'admin',
    title: 'Administrator',
    subtitle: 'Platform Moderation Lead',
    email: 'admin@rakhtdaan.org',
    redirectTo: '/admin',
    badgeColor: 'bg-purple-600 text-white',
    borderColor: 'border-purple-200 hover:border-purple-500 dark:border-purple-900/60',
    icon: ShieldCheck,
    capabilities: [
      'Approve or revoke licensed blood banks',
      'Broadcast urgent system announcements',
      'Manage campaigns, users & moderation queue',
    ],
  },
  {
    role: 'super_admin',
    title: 'Super Admin',
    subtitle: 'Full System Control',
    email: 'superadmin@rakhtdaan.org',
    redirectTo: '/admin',
    badgeColor: 'bg-emerald-600 text-white',
    borderColor: 'border-emerald-200 hover:border-emerald-500 dark:border-emerald-900/60',
    icon: Crown,
    capabilities: [
      'Full access to Admin Moderation Portal',
      'Oversee all blood banks, donors & drives',
      'Audit & govern platform-wide operations',
    ],
  },
];

export default function QuickAccessPage() {
  const router = useRouter();
  const { user, logout, login, realtimeStatus } = useAuth();

  const [password, setPassword] = useState('Rakhtdaan@2026');
  const [showPassword, setShowPassword] = useState(false);
  const [loadingRole, setLoadingRole] = useState<UserRole | null>(null);
  const [errorMsg, setErrorMsg] = useState('');

  const handleQuickLogin = async (account: QuickRoleCard) => {
    setErrorMsg('');
    setLoadingRole(account.role);

    const res = await login(account.email, password.trim() || 'Rakhtdaan@2026', account.role);
    setLoadingRole(null);

    if (res.success) {
      router.push(account.redirectTo);
    } else {
      setErrorMsg(
        res.error ||
          `Could not sign in as ${account.email}. Make sure supabase/seed_roles.sql has been executed in your Supabase SQL Editor.`
      );
    }
  };

  return (
    <div className="max-w-6xl mx-auto px-3.5 sm:px-6 lg:px-8 py-6 sm:py-10 space-y-6 sm:space-y-8">
      {/* Header */}
      <div className="grid grid-cols-1 lg:grid-cols-[1fr_280px] items-center gap-5 bg-white dark:bg-zinc-900 rounded-3xl border border-zinc-200 dark:border-zinc-800 p-5 sm:p-7 shadow-xs">
        <div className="space-y-1.5 min-w-0">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-red-50 dark:bg-red-950/60 text-red-600 dark:text-red-400 text-[11px] font-black border border-red-200 dark:border-red-900">
            <KeyRound className="h-3.5 w-3.5 shrink-0" />
            <span>Role Quick Access Portal</span>
            <span className="px-1.5 py-0.5 rounded bg-zinc-900 text-white text-[9px] uppercase">
              {realtimeStatus === 'connected' ? 'Live' : realtimeStatus === 'polling' ? 'Sync' : 'Demo'}
            </span>
          </div>
          <h1 className="text-xl sm:text-3xl font-black text-zinc-900 dark:text-white">
            Switch & Access All 6 Account Roles
          </h1>
          <p className="text-xs sm:text-sm text-zinc-500 max-w-2xl">
            Dedicated 1-click sign-in page for testing every RakhtDaan role independently while keeping the main{' '}
            <Link href="/login" className="text-red-600 font-bold hover:underline">/login</Link> page clean for users.
          </p>
        </div>

        {/* Shared Password Field (used in Live Supabase Mode) */}
        {isSupabaseConfigured && (
          <div className="w-full max-w-xs lg:max-w-none space-y-1">
            <label className="block text-[11px] font-black text-zinc-600 dark:text-zinc-300">
              Seeded Account Password
            </label>
            <div className="relative">
              <input
                type={showPassword ? 'text' : 'password'}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Account password"
                className="w-full pl-3 pr-9 py-2.5 text-xs font-bold rounded-xl bg-zinc-50 dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700 text-zinc-900 dark:text-zinc-100"
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="absolute right-2.5 top-2.5 text-zinc-400 hover:text-zinc-600 cursor-pointer"
                aria-label="Toggle password visibility"
              >
                {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Current Active Session Strip */}
      {user && (
        <div className="p-4 sm:p-5 rounded-2xl bg-emerald-50 dark:bg-emerald-950/30 border border-emerald-200 dark:border-emerald-900 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex items-start sm:items-center gap-3 min-w-0">
            <CheckCircle2 className="h-5 w-5 text-emerald-600 shrink-0 mt-0.5 sm:mt-0" />
            <div className="min-w-0 text-xs">
              <span className="font-black text-emerald-950 dark:text-emerald-200 block truncate">
                Currently signed in as: {user.full_name} ({user.email})
              </span>
              <span className="text-emerald-800 dark:text-emerald-300 font-medium block truncate">
                Role: <strong>{user.role}</strong> • ID: <code className="font-mono">{user.id}</code>
              </span>
            </div>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <Link
              href={user.role === 'admin' || user.role === 'super_admin' || user.role === 'moderator' ? '/admin' : '/dashboard'}
              className="px-3.5 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-black flex items-center gap-1"
            >
              <span>Open Portal</span>
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
            <button
              type="button"
              onClick={logout}
              className="px-3.5 py-2 rounded-xl bg-white dark:bg-zinc-900 border border-emerald-300 dark:border-emerald-800 text-zinc-800 dark:text-zinc-200 text-xs font-black flex items-center gap-1 cursor-pointer"
            >
              <LogOut className="h-3.5 w-3.5" />
              <span>Sign Out</span>
            </button>
          </div>
        </div>
      )}

      {/* Error Alert */}
      {errorMsg && (
        <div className="p-4 rounded-2xl bg-red-50 dark:bg-red-950/40 border-2 border-red-500 text-red-700 dark:text-red-300 text-xs flex items-start gap-2.5">
          <AlertCircle className="h-5 w-5 shrink-0 mt-0.5" />
          <div className="space-y-1">
            <span className="font-black block">Quick Sign-In Failed</span>
            <p className="font-medium">{errorMsg}</p>
          </div>
        </div>
      )}

      {/* 6 Role Cards Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-5">
        {QUICK_ACCOUNTS.map((acc) => {
          const Icon = acc.icon;
          const isCurrent = user?.email?.toLowerCase() === acc.email.toLowerCase();
          const isLoading = loadingRole === acc.role;

          return (
            <div
              key={acc.role}
              className={`bg-white dark:bg-zinc-900 rounded-3xl border-2 p-5 flex flex-col justify-between gap-4 shadow-xs transition-all ${acc.borderColor} ${
                isCurrent ? 'ring-2 ring-emerald-500/40' : ''
              }`}
            >
              <div className="space-y-3">
                <div className="flex items-start justify-between gap-2">
                  <div className="flex items-center gap-3 min-w-0">
                    <div className={`h-11 w-11 rounded-2xl flex items-center justify-center shrink-0 ${acc.badgeColor}`}>
                      <Icon className="h-5 w-5" />
                    </div>
                    <div className="min-w-0">
                      <h2 className="text-base font-black text-zinc-900 dark:text-white leading-tight truncate">
                        {acc.title}
                      </h2>
                      <p className="text-[11px] font-bold text-zinc-500 truncate">{acc.subtitle}</p>
                    </div>
                  </div>
                  <span className={`px-2 py-0.5 rounded-lg text-[10px] font-black uppercase shrink-0 ${acc.badgeColor}`}>
                    {acc.role}
                  </span>
                </div>

                <div className="px-3 py-2 rounded-xl bg-zinc-50 dark:bg-zinc-800/70 border border-zinc-200/80 dark:border-zinc-700 text-[11px] font-mono text-zinc-700 dark:text-zinc-300 truncate">
                  {acc.email}
                </div>

                <ul className="space-y-1.5 text-xs text-zinc-600 dark:text-zinc-300">
                  {acc.capabilities.map((cap) => (
                    <li key={cap} className="flex items-start gap-1.5">
                      <span className="text-red-500 font-black">•</span>
                      <span>{cap}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <button
                type="button"
                disabled={loadingRole !== null}
                onClick={() => handleQuickLogin(acc)}
                className={`w-full py-3 px-4 rounded-2xl font-black text-xs flex items-center justify-center gap-2 transition-all cursor-pointer active:scale-98 disabled:opacity-60 ${
                  isCurrent
                    ? 'bg-emerald-600 hover:bg-emerald-700 text-white'
                    : 'bg-zinc-900 hover:bg-black dark:bg-zinc-100 dark:hover:bg-white text-white dark:text-zinc-900'
                }`}
              >
                <LogIn className="h-4 w-4" />
                <span>
                  {isLoading
                    ? 'Signing In...'
                    : isCurrent
                      ? `Open ${acc.title} (${acc.redirectTo})`
                      : `Sign In as ${acc.title}`}
                </span>
              </button>
            </div>
          );
        })}
      </div>

      {/* Quick Page Shortcuts */}
      <div className="p-5 bg-white dark:bg-zinc-900 rounded-3xl border border-zinc-200 dark:border-zinc-800 space-y-3">
        <h3 className="text-xs font-black uppercase tracking-wider text-zinc-500">
          Direct Feature Routes
        </h3>
        <div className="flex flex-wrap gap-2 text-xs font-bold">
          {[
            { href: '/dashboard', label: 'User / Donor / Bank Dashboard' },
            { href: '/admin', label: 'Admin Moderation Portal' },
            { href: '/find-donors', label: 'Find Donors' },
            { href: '/blood-requests', label: 'Blood Requests' },
            { href: '/blood-banks', label: 'Blood Banks & Stock' },
            { href: '/campaigns', label: 'Blood Drives' },
            { href: '/messages', label: 'Messages' },
          ].map((item) => (
            <Link
              key={item.href}
              href={item.href}
              className="px-3.5 py-2 rounded-xl bg-zinc-100 hover:bg-red-50 dark:bg-zinc-800 dark:hover:bg-red-950/40 text-zinc-800 dark:text-zinc-200 hover:text-red-600 transition-colors"
            >
              {item.label}
            </Link>
          ))}
        </div>
      </div>

      {/* Security Reminder */}
      <div className="p-4 rounded-2xl bg-amber-50 dark:bg-amber-950/30 border border-amber-200 dark:border-amber-900 text-[11px] text-amber-900 dark:text-amber-200">
        <strong>Testing / Presentation Notice:</strong> This <code>/quick</code> route requires the accounts from{' '}
        <code>supabase/seed_roles.sql</code> when running against live Supabase. Remove or disable this route and change seeded passwords before public production release.
      </div>
    </div>
  );
}
