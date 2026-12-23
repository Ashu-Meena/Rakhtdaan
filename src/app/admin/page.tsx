'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { ShieldCheck, AlertOctagon, RefreshCw, Copy, Check } from 'lucide-react';
import { useAuth } from '@/lib/auth-context';
import { AdminDashboard } from '@/components/admin/AdminDashboard';
import { isSupabaseConfigured } from '@/lib/supabase/client';

export default function AdminPage() {
  const { user, refreshData, isSyncing } = useAuth();
  const [copied, setCopied] = useState(false);

  const isAdminRole =
    user?.role === 'admin' ||
    user?.role === 'super_admin' ||
    user?.role === 'moderator';

  if (!user) {
    return (
      <div className="max-w-md mx-auto my-20 p-8 bg-white dark:bg-zinc-900 rounded-3xl border border-zinc-200 dark:border-zinc-800 text-center space-y-4">
        <AlertOctagon className="h-12 w-12 text-red-600 mx-auto" />
        <h2 className="text-xl font-bold text-zinc-900 dark:text-zinc-100">
          Admin Access Required
        </h2>
        <p className="text-xs text-zinc-500">
          You must be logged in with an administrator account to view the moderation panel.
        </p>
        <Link 
          href="/login?role=admin&redirect=/admin"
          className="px-6 py-2.5 bg-red-600 hover:bg-red-700 text-white font-bold text-xs rounded-xl inline-block transition-colors"
        >
          Log in as Admin
        </Link>
      </div>
    );
  }

  if (!isAdminRole) {
    const promoteSql = `UPDATE public.profiles SET role = 'admin' WHERE id = '${user.id}';`;

    const handleCopy = async () => {
      try {
        await navigator.clipboard.writeText(promoteSql);
        setCopied(true);
        setTimeout(() => setCopied(false), 2000);
      } catch {
        // ignore
      }
    };

    return (
      <div className="max-w-lg mx-auto my-16 p-6 sm:p-8 bg-white dark:bg-zinc-900 rounded-3xl border border-zinc-200 dark:border-zinc-800 text-center space-y-4">
        <AlertOctagon className="h-12 w-12 text-amber-500 mx-auto" />
        <h2 className="text-xl font-black text-zinc-900 dark:text-zinc-100">
          Administrator Role Required
        </h2>
        <p className="text-xs text-zinc-500 leading-relaxed">
          You are signed in as <strong className="text-zinc-800 dark:text-zinc-200">{user.email}</strong> (current role: <code className="px-1.5 py-0.5 rounded bg-zinc-100 dark:bg-zinc-800 font-bold">{user.role}</code>).
        </p>

        {isSupabaseConfigured ? (
          <div className="p-4 rounded-2xl bg-zinc-50 dark:bg-zinc-800/70 border border-zinc-200 dark:border-zinc-700 text-left space-y-2.5 text-xs">
            <span className="font-black text-zinc-800 dark:text-zinc-200 block">
              Grant Admin Role in Supabase SQL Editor:
            </span>
            <pre className="p-2.5 rounded-xl bg-zinc-900 text-emerald-400 text-[11px] overflow-x-auto font-mono">
              {promoteSql}
            </pre>
            <div className="flex flex-wrap items-center gap-2 pt-1">
              <button
                type="button"
                onClick={handleCopy}
                className="px-3 py-1.5 rounded-xl bg-zinc-900 dark:bg-zinc-100 text-white dark:text-zinc-900 font-bold flex items-center gap-1.5 cursor-pointer"
              >
                {copied ? <Check className="h-3.5 w-3.5" /> : <Copy className="h-3.5 w-3.5" />}
                <span>{copied ? 'Copied SQL' : 'Copy SQL'}</span>
              </button>
              <button
                type="button"
                onClick={() => refreshData()}
                disabled={isSyncing}
                className="px-3 py-1.5 rounded-xl bg-red-600 hover:bg-red-700 text-white font-bold flex items-center gap-1.5 cursor-pointer disabled:opacity-60"
              >
                <RefreshCw className={`h-3.5 w-3.5 ${isSyncing ? 'animate-spin' : ''}`} />
                <span>{isSyncing ? 'Checking...' : 'Refresh Admin Status'}</span>
              </button>
            </div>
          </div>
        ) : (
          <Link 
            href="/login?role=admin"
            className="px-6 py-2.5 bg-red-600 hover:bg-red-700 text-white font-bold text-xs rounded-xl inline-block transition-colors"
          >
            Switch to Admin Account
          </Link>
        )}
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-3.5 sm:px-6 lg:px-8 py-6 sm:py-10 space-y-5 sm:space-y-6">
      <div className="flex items-center gap-3">
        <div className="p-2 sm:p-2.5 rounded-2xl bg-purple-100 dark:bg-purple-950 text-purple-700 dark:text-purple-300 shrink-0">
          <ShieldCheck className="h-5 w-5 sm:h-6 sm:w-6" />
        </div>
        <div>
          <h1 className="text-xl sm:text-3xl font-black text-zinc-900 dark:text-white leading-tight">
            {user.role === 'super_admin'
              ? 'Super Admin Governance & Moderation Portal'
              : user.role === 'moderator'
                ? 'Community Moderator Portal'
                : 'Admin Moderation Portal'}
          </h1>
          <p className="text-[11px] sm:text-xs text-zinc-500">
            {user.role === 'moderator'
              ? 'Verify community donors, moderate blood requests, and resolve safety reports.'
              : user.role === 'super_admin'
                ? 'Full system control: govern user roles, verify donors & blood banks, moderate requests, and manage announcements & camps.'
                : 'Verify community donors, approve blood banks, moderate requests, resolve reports, and manage announcements & camps.'}
          </p>
        </div>
      </div>

      <AdminDashboard />
    </div>
  );
}
