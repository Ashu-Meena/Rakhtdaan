'use client';

import React, { useState, Suspense } from 'react';
import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import { Droplet, Mail, ArrowLeft, CheckCircle2, AlertCircle, KeyRound } from 'lucide-react';
import { useLanguage } from '@/lib/language-context';
import { createClient } from '@/lib/supabase/client';

function ForgotPasswordContent() {
  const { t } = useLanguage();
  const searchParams = useSearchParams();
  const prefillEmail = searchParams.get('email') || '';

  const [email, setEmail] = useState(prefillEmail);
  const [loading, setLoading] = useState(false);
  const [sent, setSent] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    if (!email.trim()) {
      setError('Please enter your registered email address.');
      return;
    }

    setLoading(true);
    try {
      const supabase = createClient();
      if (!supabase) {
        setSent(true);
        return;
      }
      const { error: sbError } = await supabase.auth.resetPasswordForEmail(email.trim(), {
        redirectTo: window.location.origin + '/login',
      });

      if (sbError) {
        setError(sbError.message || 'Failed to send reset email. Please try again.');
      } else {
        setSent(true);
      }
    } catch {
      setSent(true);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-md mx-auto my-6 sm:my-12 px-3.5 sm:px-4">
      <div className="bg-white dark:bg-zinc-900 rounded-3xl border-2 border-zinc-200 dark:border-zinc-800 p-4 sm:p-8 shadow-xl space-y-5 sm:space-y-6">

        <div className="text-center space-y-1.5">
          <div className="h-12 w-12 sm:h-14 sm:w-14 rounded-2xl bg-red-600 text-white flex items-center justify-center mx-auto shadow-lg shadow-red-600/30">
            <KeyRound className="h-6 w-6 sm:h-8 sm:w-8" />
          </div>
          <h1 className="text-xl sm:text-2xl font-black text-zinc-900 dark:text-white">
            Forgot Password?
          </h1>
          <p className="text-xs text-zinc-500 dark:text-zinc-400">
            Enter your registered email and we will send you a password reset link.
          </p>
        </div>

        {sent ? (
          <div className="space-y-4">
            <div className="p-5 bg-emerald-50 dark:bg-emerald-950/50 rounded-2xl border border-emerald-200 dark:border-emerald-800 text-center space-y-3">
              <CheckCircle2 className="h-10 w-10 text-emerald-600 dark:text-emerald-400 mx-auto" />
              <div>
                <p className="text-sm font-black text-emerald-800 dark:text-emerald-200">Reset link sent!</p>
                <p className="text-xs text-emerald-700 dark:text-emerald-300 mt-1">
                  Check your inbox at <span className="font-bold">{email}</span>. Click the link in the email to reset your password.
                </p>
              </div>
              <p className="text-[11px] text-emerald-600 dark:text-emerald-400">
                Did not receive it? Check your spam folder or try again in a few minutes.
              </p>
            </div>
            <button
              onClick={() => { setSent(false); setEmail(''); }}
              className="w-full py-3 rounded-2xl border-2 border-zinc-200 dark:border-zinc-700 text-xs font-black text-zinc-700 dark:text-zinc-300 hover:bg-zinc-50 dark:hover:bg-zinc-800 transition-colors cursor-pointer"
            >
              Try a different email
            </button>
          </div>
        ) : (
          <>
            {error && (
              <div className="p-3.5 bg-red-50 dark:bg-red-950/50 border-2 border-red-500 rounded-2xl flex items-start gap-2.5 text-red-700 dark:text-red-300 text-xs">
                <AlertCircle className="h-4 w-4 shrink-0 mt-0.5" />
                <p className="font-medium">{error}</p>
              </div>
            )}
            <form onSubmit={handleSubmit} className="space-y-4 text-xs">
              <div className="space-y-1">
                <label className="block font-black text-zinc-800 dark:text-zinc-200">
                  Registered Email Address *
                </label>
                <div className="relative">
                  <Mail className="h-4 w-4 text-zinc-400 absolute left-3 top-3.5" />
                  <input
                    type="email"
                    required
                    placeholder="e.g. yourname@example.com"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="w-full pl-9 pr-3 py-3 text-xs sm:text-sm font-bold rounded-2xl bg-zinc-50 dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700 text-zinc-900 dark:text-zinc-100 focus:ring-2 focus:ring-red-500 focus:border-red-500 outline-none transition"
                  />
                </div>
              </div>
              <button
                type="submit"
                disabled={loading}
                className="w-full py-3.5 rounded-2xl bg-red-600 hover:bg-red-700 active:scale-98 text-white font-black text-sm shadow-lg shadow-red-600/30 flex items-center justify-center gap-2 transition-all cursor-pointer disabled:opacity-60 disabled:cursor-not-allowed"
              >
                <Droplet className="h-4 w-4 fill-current" />
                <span>{loading ? 'Sending reset link...' : 'Send Password Reset Link'}</span>
              </button>
            </form>
          </>
        )}

        <div className="pt-3 text-center border-t border-zinc-100 dark:border-zinc-800">
          <Link href="/login" className="inline-flex items-center gap-1.5 text-xs font-bold text-zinc-500 hover:text-red-600 transition-colors">
            <ArrowLeft className="h-3.5 w-3.5" />
            Back to Login
          </Link>
        </div>

      </div>
    </div>
  );
}

export default function ForgotPasswordPage() {
  return (
    <Suspense fallback={<div className="p-8 text-center text-xs font-bold text-zinc-500">Loading...</div>}>
      <ForgotPasswordContent />
    </Suspense>
  );
}
