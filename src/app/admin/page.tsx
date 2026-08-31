'use client';

import React from 'react';
import Link from 'next/link';
import { ShieldCheck, AlertOctagon } from 'lucide-react';
import { useAuth } from '@/lib/auth-context';
import { AdminDashboard } from '@/components/admin/AdminDashboard';

export default function AdminPage() {
  const { user } = useAuth();

  if (!user || user.role !== 'admin') {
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
          href="/login?role=admin"
          className="px-6 py-2.5 bg-red-600 hover:bg-red-700 text-white font-bold text-xs rounded-xl inline-block transition-colors"
        >
          Log in as Admin
        </Link>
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
            Admin Moderation Portal
          </h1>
          <p className="text-[11px] sm:text-xs text-zinc-500">
            Verify community donors, moderate blood requests, resolve safety reports, and manage system announcements.
          </p>
        </div>
      </div>

      <AdminDashboard />
    </div>
  );
}
