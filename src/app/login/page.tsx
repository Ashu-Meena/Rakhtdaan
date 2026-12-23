'use client';

import React, { useState, Suspense } from 'react';
import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import { Droplet, LogIn, Mail, Lock, Eye, EyeOff, AlertCircle, ShieldCheck } from 'lucide-react';
import { useAuth } from '@/lib/auth-context';
import { useLanguage } from '@/lib/language-context';
import { isSupabaseConfigured } from '@/lib/supabase/client';
import { GoogleSignInButton } from '@/components/ui/GoogleSignInButton';

function LoginContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const rolePreset = searchParams.get('role');
  const redirectTo = searchParams.get('redirect') || '';
  const urlError = searchParams.get('error') || '';

  const { login, loginWithGoogle } = useAuth();
  const { t } = useLanguage();

  const [email, setEmail] = useState(
    isSupabaseConfigured ? '' : (rolePreset === 'admin' ? 'admin@raktdaan.org' : 'ashu.sharma@example.com')
  );
  const [password, setPassword] = useState(isSupabaseConfigured ? '' : 'Raktdaan123!');
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [googleLoading, setGoogleLoading] = useState(false);
  const [authError, setAuthError] = useState(urlError);

  const handleGoogleLogin = async () => {
    setAuthError('');
    setGoogleLoading(true);
    const target = redirectTo || (rolePreset === 'admin' ? '/admin' : '/dashboard');
    const res = await loginWithGoogle(target);
    if (!res.success) {
      setGoogleLoading(false);
      setAuthError(res.error || 'Unable to start Google sign-in.');
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setAuthError('');

    if (!email.trim()) {
      setAuthError('Please enter your registered email address.');
      return;
    }

    setLoading(true);
    const res = await login(email.trim(), password, rolePreset || undefined);
    setLoading(false);

    if (res.success) {
      if (redirectTo) {
        router.push(redirectTo);
      } else if (rolePreset === 'admin' || email.includes('admin')) {
        router.push('/admin');
      } else {
        router.push('/dashboard');
      }
    } else {
      setAuthError(res.error || 'Invalid credentials or user not found. Please try again.');
    }
  };

  return (
    <div className="max-w-md mx-auto my-6 sm:my-12 px-3.5 sm:px-4">
      <div className="bg-white dark:bg-zinc-900 rounded-3xl border-2 border-zinc-200 dark:border-zinc-800 p-4 sm:p-8 shadow-xl space-y-5 sm:space-y-6">
        
        {/* Header */}
        <div className="text-center space-y-1.5">
          <div className="h-12 w-12 sm:h-14 sm:w-14 rounded-2xl bg-red-600 text-white flex items-center justify-center mx-auto shadow-lg shadow-red-600/30">
            <Droplet className="h-6 w-6 sm:h-8 sm:w-8 fill-current" />
          </div>
          <h1 className="text-xl sm:text-2xl font-black text-zinc-900 dark:text-white">
            {rolePreset === 'admin' ? 'Administrator Sign In' : t('loginTitle')}
          </h1>
          <p className="text-xs text-zinc-500">
            {rolePreset === 'admin'
              ? 'Sign in with an administrator account to access the moderation portal.'
              : t('loginSub')}
          </p>
        </div>

        {rolePreset === 'admin' && isSupabaseConfigured && (
          <div className="p-3.5 bg-purple-50 dark:bg-purple-950/40 border border-purple-200 dark:border-purple-900 rounded-2xl text-xs text-purple-900 dark:text-purple-200 space-y-1">
            <span className="font-black block">Admin Portal Access</span>
            <p className="text-[11px] leading-relaxed">
              Sign in with Google or your registered email. If your account does not have admin privileges yet, you will get the 1-line SQL to promote it on the Admin page.
            </p>
          </div>
        )}

        {/* 1-Tap Quick Demo Login Buttons (Only shown when offline / Supabase unconfigured) */}
        {!isSupabaseConfigured && (
          <div className="p-4 bg-zinc-50 dark:bg-zinc-800/60 rounded-2xl border border-zinc-200 dark:border-zinc-700 space-y-2.5">
            <div className="flex items-center justify-between">
              <span className="text-xs font-black text-zinc-700 dark:text-zinc-300">
                {t('quickDemoLogin')}
              </span>
              <span className="text-[10px] font-bold text-zinc-400">1-Tap Switch</span>
            </div>
            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={async () => {
                  await login('ashu.sharma@example.com', undefined, 'donor');
                  router.push(redirectTo || '/dashboard');
                }}
                className="py-2.5 px-3 bg-white dark:bg-zinc-800 border-2 border-red-100 hover:border-red-500 dark:border-zinc-700 dark:hover:border-red-500 text-zinc-900 dark:text-white font-bold rounded-xl text-xs text-center shadow-xs transition-all cursor-pointer flex items-center justify-center gap-2 group"
              >
                <span className="text-base group-hover:scale-110 transition-transform">🩸</span> {t('donorLoginBtn') || 'Donor'}
              </button>

              <button
                type="button"
                onClick={async () => {
                  await login('rotarybloodjaipur@example.org', undefined, 'blood_bank');
                  router.push(redirectTo || '/dashboard');
                }}
                className="py-2.5 px-3 bg-white dark:bg-zinc-800 border-2 border-blue-100 hover:border-blue-500 dark:border-zinc-700 dark:hover:border-blue-500 text-zinc-900 dark:text-white font-bold rounded-xl text-xs text-center shadow-xs transition-all cursor-pointer flex items-center justify-center gap-2 group"
              >
                <span className="text-base group-hover:scale-110 transition-transform">🏥</span> Blood Bank
              </button>

              <button
                type="button"
                onClick={async () => {
                  await login('coordinator@cityhospital.example.org', undefined, 'hospital');
                  router.push(redirectTo || '/dashboard');
                }}
                className="py-2.5 px-3 bg-white dark:bg-zinc-800 border-2 border-emerald-100 hover:border-emerald-500 dark:border-zinc-700 dark:hover:border-emerald-500 text-zinc-900 dark:text-white font-bold rounded-xl text-xs text-center shadow-xs transition-all cursor-pointer flex items-center justify-center gap-2 group"
              >
                <span className="text-base group-hover:scale-110 transition-transform">🚑</span> Hospital
              </button>

              <button
                type="button"
                onClick={async () => {
                  await login('admin@raktdaan.org', undefined, 'admin');
                  router.push(redirectTo || '/admin');
                }}
                className="py-2.5 px-3 bg-white dark:bg-zinc-800 border-2 border-zinc-200 hover:border-zinc-900 dark:border-zinc-700 dark:hover:border-zinc-300 text-zinc-900 dark:text-white font-bold rounded-xl text-xs text-center shadow-xs transition-all cursor-pointer flex items-center justify-center gap-2 group"
              >
                <span className="text-base group-hover:scale-110 transition-transform">🛡️</span> {t('adminLoginBtn') || 'Admin'}
              </button>
            </div>
          </div>
        )}

        {/* Google OAuth Sign In */}
        <div className="space-y-3">
          <GoogleSignInButton
            onClick={handleGoogleLogin}
            loading={googleLoading}
            label="Continue with Google"
          />
          <div className="relative flex items-center justify-center">
            <span className="h-px w-full bg-zinc-200 dark:bg-zinc-800" />
            <span className="px-3 text-[10px] font-black uppercase tracking-wider text-zinc-400 bg-white dark:bg-zinc-900 shrink-0">
              or sign in with email
            </span>
            <span className="h-px w-full bg-zinc-200 dark:bg-zinc-800" />
          </div>
        </div>

        {/* Auth Error Banner */}
        {authError && (
          <div className="p-3.5 bg-red-50 dark:bg-red-950/50 border-2 border-red-500 rounded-2xl flex items-start gap-2.5 text-red-700 dark:text-red-300 text-xs">
            <AlertCircle className="h-4 w-4 shrink-0 mt-0.5" />
            <div className="space-y-0.5">
              <span className="font-black block">Authentication Failed</span>
              <p className="font-medium">{authError}</p>
            </div>
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4 text-xs">
          
          {/* Email Address */}
          <div className="space-y-1">
            <label className="block font-black text-zinc-800 dark:text-zinc-200">
              Email Address (Login ID) *
            </label>
            <div className="relative">
              <Mail className="h-4 w-4 text-zinc-400 absolute left-3 top-3.5" />
              <input
                type="email"
                required
                placeholder="e.g. yourname@example.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full pl-9 pr-3 py-3 text-xs sm:text-sm font-bold rounded-2xl bg-zinc-50 dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700 text-zinc-900 dark:text-zinc-100 focus:ring-2 focus:ring-red-500"
              />
            </div>
          </div>

          {/* Password */}
          <div className="space-y-1">
            <label className="block font-black text-zinc-800 dark:text-zinc-200">
              Password *
            </label>
            <div className="relative">
              <Lock className="h-4 w-4 text-zinc-400 absolute left-3 top-3.5" />
              <input
                type={showPassword ? "text" : "password"}
                required
                placeholder="Enter your account password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full pl-9 pr-10 py-3 text-xs sm:text-sm font-bold rounded-2xl bg-zinc-50 dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700 text-zinc-900 dark:text-zinc-100 focus:ring-2 focus:ring-red-500"
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="absolute right-3 top-3.5 text-zinc-400 hover:text-zinc-600 cursor-pointer"
              >
                {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
              </button>
            </div>
          </div>

          <div className="flex items-center justify-between text-[11px] text-zinc-500 pt-1">
            <span className="flex items-center gap-1 text-emerald-600 dark:text-emerald-400 font-bold">
              <ShieldCheck className="h-3.5 w-3.5" /> 256-bit Secure
            </span>
            <Link href={`/forgot-password${email ? `?email=${encodeURIComponent(email)}` : ''}`} className="text-red-600 hover:underline font-bold">
              Forgot password?
            </Link>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full py-3.5 rounded-2xl bg-red-600 hover:bg-red-700 active:scale-98 text-white font-black text-sm shadow-lg shadow-red-600/30 flex items-center justify-center gap-2 transition-all cursor-pointer"
          >
            <LogIn className="h-4 w-4" />
            <span>{loading ? 'Logging in...' : t('loginSubmit')}</span>
          </button>
        </form>

        <div className="pt-3 text-center border-t border-zinc-100 dark:border-zinc-800 text-xs font-bold text-zinc-500">
          <span>{t('newToApp')} </span>
          <Link href="/register" className="text-red-600 hover:underline font-black">
            {t('registerHere')}
          </Link>
        </div>

      </div>
    </div>
  );
}

export default function LoginPage() {
  return (
    <Suspense fallback={<div className="p-8 text-center text-xs font-bold text-zinc-500">Loading Login...</div>}>
      <LoginContent />
    </Suspense>
  );
}
