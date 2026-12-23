'use client';

import React, { useState, Suspense } from 'react';
import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import { 
  Droplet, 
  Search, 
  ArrowRight, 
  PlusCircle, 
  Info, 
  PhoneCall, 
  Sparkles, 
  AlertTriangle, 
  Heart,
  Building2,
  Calendar,
  ShieldCheck
} from 'lucide-react';
import { useAuth } from '@/lib/auth-context';
import { useLanguage } from '@/lib/language-context';
import { BLOOD_GROUPS, BLOOD_COMPATIBILITY, BloodGroup, EMERGENCY_HELPLINES } from '@/lib/constants';
import { RequestCard } from '@/components/requests/RequestCard';
import { Modal } from '@/components/ui/Modal';
import { CreateRequestModal } from '@/components/requests/CreateRequestModal';

function HomeContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { bloodRequests, user, donorProfile, bloodBankProfile } = useAuth();
  const { t } = useLanguage();

  const [createReqOpen, setCreateReqOpen] = useState(() => searchParams.get('create') === 'true' && Boolean(user));
  const [compatModalOpen, setCompatModalOpen] = useState(false);
  const [selectedBg, setSelectedBg] = useState<BloodGroup>('O+');

  // Urgent & critical open requests
  const urgentRequests = bloodRequests
    .filter(r => (r.urgency === 'CRITICAL' || r.urgency === 'URGENT') && r.status !== 'FULFILLED' && r.status !== 'CANCELLED' && r.status !== 'EXPIRED')
    .slice(0, 3);

  const handleQuickGroupClick = (bg: BloodGroup) => {
    router.push(`/find-donors?bg=${encodeURIComponent(bg)}`);
  };

  return (
    <div className="space-y-8 sm:space-y-16 pb-20 lg:pb-20 bg-[#FAFAFA] dark:bg-zinc-950 min-h-screen">
      
      {/* ---------------------------------------------------- */}
      {/* 1. HERO - SPACIOUS, AIRY & MODERN HEALTHCARE THEME */}
      {/* ---------------------------------------------------- */}
      <section className="relative overflow-hidden pt-6 sm:pt-16 pb-8 sm:pb-16 px-3.5 sm:px-6 lg:px-8 border-b border-zinc-200/60 dark:border-zinc-800/80 bg-gradient-to-b from-white via-rose-50/40 to-[#FAFAFA] dark:from-zinc-900/60 dark:via-zinc-950 dark:to-zinc-950">
        
        {/* Soft Background Glow Circles */}
        <div className="absolute -top-24 left-1/2 -translate-x-1/2 w-96 h-96 bg-red-500/5 dark:bg-red-500/10 rounded-full blur-3xl pointer-events-none" />

        <div className="max-w-5xl mx-auto space-y-5 sm:space-y-8 relative">
          
          {/* Main Title & Subtitle (Role-Tailored) */}
          <div className="text-center max-w-2xl mx-auto space-y-2 sm:space-y-3">
            <div className="inline-flex items-center gap-1.5 px-3 py-1 bg-red-50/80 dark:bg-red-950/50 border border-red-200/70 dark:border-red-900/50 rounded-full text-[11px] sm:text-xs font-extrabold tracking-wide text-red-600 dark:text-red-400 shadow-xs">
              <Sparkles className="h-3 w-3 sm:h-3.5 sm:w-3.5 text-red-500 shrink-0" />
              <span>
                {user?.role === 'super_admin'
                  ? 'Super Admin System Governance'
                  : user?.role === 'admin'
                    ? 'Platform Administrator Portal'
                    : user?.role === 'moderator'
                      ? 'Community Safety & Moderation'
                      : user?.role === 'blood_bank' || bloodBankProfile 
                        ? 'Hospital & Blood Bank Facility' 
                        : donorProfile 
                          ? `Registered Voluntary Donor (${donorProfile.blood_group})` 
                          : t('freeCommunity')}
              </span>
            </div>
            
            <h1 className="text-2xl sm:text-5xl lg:text-6xl font-black tracking-tight leading-[1.15] text-zinc-900 dark:text-white">
              {user?.role === 'super_admin' || user?.role === 'admin' || user?.role === 'moderator'
                ? `${user.role === 'moderator' ? 'Moderation' : user.role === 'super_admin' ? 'System Governance' : 'Admin'} Command Center`
                : user?.role === 'blood_bank' || bloodBankProfile
                  ? 'Blood Bank & Hospital Command'
                  : donorProfile
                    ? `Ready to Save Lives, ${user?.full_name?.split(' ')[0]}?`
                    : t('heroTitle')}
            </h1>
            
            <p className="text-xs sm:text-base text-zinc-600 dark:text-zinc-400 font-medium leading-relaxed pt-0.5">
              {user?.role === 'moderator'
                ? 'Verify incoming donor profiles, review blood request authenticity, and resolve community safety reports.'
                : user?.role === 'admin' || user?.role === 'super_admin'
                  ? 'Oversee blood bank approvals, broadcast urgent announcements, manage drives, and govern platform safety.'
                  : user?.role === 'blood_bank' || bloodBankProfile
                    ? 'Maintain real-time blood group stock units, coordinate hospital component supplies, and host donation drives.'
                    : donorProfile
                      ? `Your voluntary participation saves emergency patients. Check live patient requirements matching your ${donorProfile.blood_group} blood.`
                      : t('heroSubtitle')}
            </p>
          </div>

          {/* 2 PRIMARY ACTION CARDS (Role-Tailored) */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 sm:gap-6 pt-1">
            
            {user?.role === 'moderator' || user?.role === 'admin' || user?.role === 'super_admin' ? (
              <>
                {/* Staff Action 1: OPEN PORTAL */}
                <div 
                  onClick={() => router.push('/admin')}
                  className="p-4 sm:p-7 bg-white dark:bg-zinc-900 rounded-3xl shadow-sm hover:shadow-xl border-2 border-amber-500/80 dark:border-amber-500/60 hover:border-amber-600 transition-all duration-200 cursor-pointer flex flex-col justify-between group active:scale-98"
                >
                  <div className="space-y-3 sm:space-y-4">
                    <div className="flex items-center justify-between">
                      <div className="h-11 w-11 sm:h-14 sm:w-14 rounded-2xl bg-amber-600 text-white flex items-center justify-center shadow-lg shadow-amber-600/20 group-hover:scale-105 transition-transform">
                        <ShieldCheck className="h-5 w-5 sm:h-7 sm:w-7" />
                      </div>
                      <span className="text-[10px] sm:text-xs font-black px-2.5 py-1 bg-amber-50 dark:bg-amber-950/70 text-amber-700 dark:text-amber-300 border border-amber-200 dark:border-amber-900/60 rounded-full uppercase">
                        {user.role.replace('_', ' ')}
                      </span>
                    </div>

                    <div className="space-y-1">
                      <h2 className="text-lg sm:text-2xl font-black text-amber-700 dark:text-amber-400 leading-tight">
                        {user.role === 'moderator' ? 'Open Moderation Queue' : user.role === 'super_admin' ? 'Open Super Admin Portal' : 'Open Admin Portal'}
                      </h2>
                      <p className="text-xs sm:text-sm text-zinc-500 dark:text-zinc-400 font-medium leading-normal">
                        {user.role === 'moderator'
                          ? 'Verify donors, moderate blood requests, and resolve community safety reports.'
                          : 'Manage approvals, system announcements, blood drives, and platform governance.'}
                      </p>
                    </div>
                  </div>

                  <div className="mt-4 pt-3 border-t border-zinc-100 dark:border-zinc-800 flex items-center justify-between text-xs sm:text-sm font-black text-amber-700 dark:text-amber-400">
                    <span>Go to Portal</span>
                    <ArrowRight className="h-4 w-4 group-hover:translate-x-1.5 transition-transform" />
                  </div>
                </div>

                {/* Staff Action 2: AUDIT REQUESTS */}
                <div 
                  onClick={() => router.push('/blood-requests')}
                  className="p-4 sm:p-7 bg-white dark:bg-zinc-900 rounded-3xl shadow-sm hover:shadow-xl border-2 border-zinc-200/90 dark:border-zinc-800 hover:border-red-500 dark:hover:border-red-500 transition-all duration-200 cursor-pointer flex flex-col justify-between group active:scale-98"
                >
                  <div className="space-y-3 sm:space-y-4">
                    <div className="flex items-center justify-between">
                      <div className="h-11 w-11 sm:h-14 sm:w-14 rounded-2xl bg-red-600 text-white flex items-center justify-center shadow-lg shadow-red-600/20 group-hover:scale-105 transition-transform">
                        <AlertTriangle className="h-5 w-5 sm:h-7 sm:w-7" />
                      </div>
                      <span className="text-[10px] sm:text-xs font-black px-2.5 py-1 bg-red-50 dark:bg-red-950/70 text-red-700 dark:text-red-400 border border-red-200 dark:border-red-900/60 rounded-full">
                        Live Feed
                      </span>
                    </div>

                    <div className="space-y-1">
                      <h2 className="text-lg sm:text-2xl font-black text-zinc-900 dark:text-white leading-tight">
                        Audit Live Blood Requests
                      </h2>
                      <p className="text-xs sm:text-sm text-zinc-500 dark:text-zinc-400 font-medium leading-normal">
                        Inspect active patient emergency posts, verify legitimacy, and close resolved cases.
                      </p>
                    </div>
                  </div>

                  <div className="mt-4 pt-3 border-t border-zinc-100 dark:border-zinc-800 flex items-center justify-between text-xs sm:text-sm font-black text-red-600 dark:text-red-400">
                    <span>Review Blood Requests</span>
                    <ArrowRight className="h-4 w-4 group-hover:translate-x-1.5 transition-transform" />
                  </div>
                </div>
              </>
            ) : user?.role === 'blood_bank' || bloodBankProfile ? (
              <>
                {/* Blood Bank Action 1: UPDATE INVENTORY */}
                <div 
                  onClick={() => router.push('/dashboard')}
                  className="p-4 sm:p-7 bg-white dark:bg-zinc-900 rounded-3xl shadow-sm hover:shadow-xl border-2 border-red-500/80 dark:border-red-500/60 hover:border-red-600 transition-all duration-200 cursor-pointer flex flex-col justify-between group active:scale-98"
                >
                  <div className="space-y-3 sm:space-y-4">
                    <div className="flex items-center justify-between">
                      <div className="h-11 w-11 sm:h-14 sm:w-14 rounded-2xl bg-red-600 text-white flex items-center justify-center shadow-lg shadow-red-600/20 group-hover:scale-105 transition-transform">
                        <Building2 className="h-5 w-5 sm:h-7 sm:w-7" />
                      </div>
                      <span className="text-[10px] sm:text-xs font-black px-2.5 py-1 bg-red-50 dark:bg-red-950/70 text-red-600 dark:text-red-400 border border-red-200 dark:border-red-900/60 rounded-full">
                        Live Stock
                      </span>
                    </div>

                    <div className="space-y-1">
                      <h2 className="text-lg sm:text-2xl font-black text-red-600 dark:text-red-400 leading-tight">
                        Manage Blood Stock
                      </h2>
                      <p className="text-xs sm:text-sm text-zinc-500 dark:text-zinc-400 font-medium leading-normal">
                        Update available units across all 8 blood groups and components in real time.
                      </p>
                    </div>
                  </div>

                  <div className="mt-4 pt-3 border-t border-zinc-100 dark:border-zinc-800 flex items-center justify-between text-xs sm:text-sm font-black text-red-600">
                    <span>Open Stock Manager</span>
                    <ArrowRight className="h-4 w-4 group-hover:translate-x-1.5 transition-transform" />
                  </div>
                </div>

                {/* Blood Bank Action 2: POST HOSPITAL REQUIREMENT */}
                <div 
                  onClick={() => setCreateReqOpen(true)}
                  className="p-4 sm:p-7 bg-white dark:bg-zinc-900 rounded-3xl shadow-sm hover:shadow-xl border-2 border-zinc-200/90 dark:border-zinc-800 hover:border-blue-500 dark:hover:border-blue-500 transition-all duration-200 cursor-pointer flex flex-col justify-between group active:scale-98"
                >
                  <div className="space-y-3 sm:space-y-4">
                    <div className="flex items-center justify-between">
                      <div className="h-11 w-11 sm:h-14 sm:w-14 rounded-2xl bg-blue-600 text-white flex items-center justify-center shadow-lg shadow-blue-600/20 group-hover:scale-105 transition-transform">
                        <PlusCircle className="h-5 w-5 sm:h-7 sm:w-7" />
                      </div>
                      <span className="text-[10px] sm:text-xs font-black px-2.5 py-1 bg-blue-50 dark:bg-blue-950/70 text-blue-700 dark:text-blue-400 border border-blue-200 dark:border-blue-900/60 rounded-full">
                        Hospital Alert
                      </span>
                    </div>

                    <div className="space-y-1">
                      <h2 className="text-lg sm:text-2xl font-black text-zinc-900 dark:text-white leading-tight">
                        Post Hospital Patient Need
                      </h2>
                      <p className="text-xs sm:text-sm text-zinc-500 dark:text-zinc-400 font-medium leading-normal">
                        Broadcast emergency whole blood or platelet component requirements to verified local donors.
                      </p>
                    </div>
                  </div>

                  <div className="mt-4 pt-3 border-t border-zinc-100 dark:border-zinc-800 flex items-center justify-between text-xs sm:text-sm font-black text-blue-600 dark:text-blue-400">
                    <span>Create Hospital Request</span>
                    <ArrowRight className="h-4 w-4 group-hover:translate-x-1.5 transition-transform" />
                  </div>
                </div>
              </>
            ) : donorProfile ? (
              <>
                {/* Donor Action 1: VIEW COMPATIBLE REQUESTS */}
                <div 
                  onClick={() => router.push('/blood-requests')}
                  className="p-4 sm:p-7 bg-white dark:bg-zinc-900 rounded-3xl shadow-sm hover:shadow-xl border-2 border-red-500/80 dark:border-red-500/60 hover:border-red-600 transition-all duration-200 cursor-pointer flex flex-col justify-between group active:scale-98"
                >
                  <div className="space-y-3 sm:space-y-4">
                    <div className="flex items-center justify-between">
                      <div className="h-11 w-11 sm:h-14 sm:w-14 rounded-2xl bg-red-600 text-white flex items-center justify-center shadow-lg shadow-red-600/20 group-hover:scale-105 transition-transform">
                        <Heart className="h-5 w-5 sm:h-7 sm:w-7 fill-current" />
                      </div>
                      <span className="text-[10px] sm:text-xs font-black px-2.5 py-1 bg-red-50 dark:bg-red-950/70 text-red-600 dark:text-red-400 border border-red-200 dark:border-red-900/60 rounded-full animate-pulse">
                        {donorProfile.blood_group} Matching
                      </span>
                    </div>

                    <div className="space-y-1">
                      <h2 className="text-lg sm:text-2xl font-black text-red-600 dark:text-red-400 leading-tight">
                        Urgent Patient Requests
                      </h2>
                      <p className="text-xs sm:text-sm text-zinc-500 dark:text-zinc-400 font-medium leading-normal">
                        View critical patients in hospitals needing blood compatible with your {donorProfile.blood_group} group.
                      </p>
                    </div>
                  </div>

                  <div className="mt-4 pt-3 border-t border-zinc-100 dark:border-zinc-800 flex items-center justify-between text-xs sm:text-sm font-black text-red-600">
                    <span>View Emergency Requests</span>
                    <ArrowRight className="h-4 w-4 group-hover:translate-x-1.5 transition-transform" />
                  </div>
                </div>

                {/* Donor Action 2: UPCOMING CAMPS */}
                <div 
                  onClick={() => router.push('/campaigns')}
                  className="p-4 sm:p-7 bg-white dark:bg-zinc-900 rounded-3xl shadow-sm hover:shadow-xl border-2 border-zinc-200/90 dark:border-zinc-800 hover:border-emerald-500 dark:hover:border-emerald-500 transition-all duration-200 cursor-pointer flex flex-col justify-between group active:scale-98"
                >
                  <div className="space-y-3 sm:space-y-4">
                    <div className="flex items-center justify-between">
                      <div className="h-11 w-11 sm:h-14 sm:w-14 rounded-2xl bg-emerald-600 text-white flex items-center justify-center shadow-lg shadow-emerald-600/20 group-hover:scale-105 transition-transform">
                        <Calendar className="h-5 w-5 sm:h-7 sm:w-7" />
                      </div>
                      <span className="text-[10px] sm:text-xs font-black px-2.5 py-1 bg-emerald-50 dark:bg-emerald-950/70 text-emerald-700 dark:text-emerald-400 border border-emerald-200 dark:border-emerald-900/60 rounded-full">
                        Donation Camps
                      </span>
                    </div>

                    <div className="space-y-1">
                      <h2 className="text-lg sm:text-2xl font-black text-zinc-900 dark:text-white leading-tight">
                        Blood Donation Drives
                      </h2>
                      <p className="text-xs sm:text-sm text-zinc-500 dark:text-zinc-400 font-medium leading-normal">
                        RSVP and participate in official voluntary blood donation drives in {user?.city || 'your city'}.
                      </p>
                    </div>
                  </div>

                  <div className="mt-4 pt-3 border-t border-zinc-100 dark:border-zinc-800 flex items-center justify-between text-xs sm:text-sm font-black text-emerald-600 dark:text-emerald-400">
                    <span>Find Nearby Camps</span>
                    <ArrowRight className="h-4 w-4 group-hover:translate-x-1.5 transition-transform" />
                  </div>
                </div>
              </>
            ) : (
              <>
                {/* Action 1: NEED BLOOD */}
                <div 
                  onClick={() => {
                    if (!user) {
                      router.push('/login?redirect=/blood-requests%3Fcreate%3Dtrue');
                      return;
                    }
                    setCreateReqOpen(true);
                  }}
                  className="p-4 sm:p-7 bg-white dark:bg-zinc-900 rounded-3xl shadow-sm hover:shadow-xl border-2 border-red-500/80 dark:border-red-500/60 hover:border-red-600 transition-all duration-200 cursor-pointer flex flex-col justify-between group active:scale-98"
                >
                  <div className="space-y-3 sm:space-y-4">
                    <div className="flex items-center justify-between">
                      <div className="h-11 w-11 sm:h-14 sm:w-14 rounded-2xl bg-red-600 text-white flex items-center justify-center shadow-lg shadow-red-600/20 group-hover:scale-105 transition-transform">
                        <PlusCircle className="h-5 w-5 sm:h-7 sm:w-7" />
                      </div>
                      <span className="text-[10px] sm:text-xs font-black px-2.5 py-1 bg-red-50 dark:bg-red-950/70 text-red-600 dark:text-red-400 border border-red-200 dark:border-red-900/60 rounded-full animate-pulse">
                        {t('urgencyCritical').split(' ')[0]}
                      </span>
                    </div>

                    <div className="space-y-1">
                      <h2 className="text-lg sm:text-2xl font-black text-red-600 dark:text-red-400 leading-tight">
                        {t('needBloodTitle')}
                      </h2>
                      <p className="text-xs sm:text-sm text-zinc-500 dark:text-zinc-400 font-medium leading-normal">
                        {t('needBloodDesc')}
                      </p>
                    </div>
                  </div>

                  <div className="mt-4 pt-3 border-t border-zinc-100 dark:border-zinc-800 flex items-center justify-between text-xs sm:text-sm font-black text-red-600">
                    <span>{t('needBloodBtn')}</span>
                    <ArrowRight className="h-4 w-4 group-hover:translate-x-1.5 transition-transform" />
                  </div>
                </div>

                {/* Action 2: FIND DONORS */}
                <div 
                  onClick={() => router.push('/find-donors')}
                  className="p-4 sm:p-7 bg-white dark:bg-zinc-900 rounded-3xl shadow-sm hover:shadow-xl border-2 border-zinc-200/90 dark:border-zinc-800 hover:border-emerald-500 dark:hover:border-emerald-500 transition-all duration-200 cursor-pointer flex flex-col justify-between group active:scale-98"
                >
                  <div className="space-y-3 sm:space-y-4">
                    <div className="flex items-center justify-between">
                      <div className="h-11 w-11 sm:h-14 sm:w-14 rounded-2xl bg-emerald-600 text-white flex items-center justify-center shadow-lg shadow-emerald-600/20 group-hover:scale-105 transition-transform">
                        <Search className="h-5 w-5 sm:h-7 sm:w-7" />
                      </div>
                      <span className="text-[10px] sm:text-xs font-black px-2.5 py-1 bg-emerald-50 dark:bg-emerald-950/70 text-emerald-700 dark:text-emerald-400 border border-emerald-200 dark:border-emerald-900/60 rounded-full">
                        {t('searchShort')}
                      </span>
                    </div>

                    <div className="space-y-1">
                      <h2 className="text-lg sm:text-2xl font-black text-zinc-900 dark:text-white leading-tight">
                        {t('findDonorsTitle')}
                      </h2>
                      <p className="text-xs sm:text-sm text-zinc-500 dark:text-zinc-400 font-medium leading-normal">
                        {t('findDonorsDesc')}
                      </p>
                    </div>
                  </div>

                  <div className="mt-4 pt-3 border-t border-zinc-100 dark:border-zinc-800 flex items-center justify-between text-xs sm:text-sm font-black text-emerald-600 dark:text-emerald-400">
                    <span>{t('findDonorsBtn')}</span>
                    <ArrowRight className="h-4 w-4 group-hover:translate-x-1.5 transition-transform" />
                  </div>
                </div>
              </>
            )}

          </div>

          {/* Dynamic Role Banner on Home Page */}
          {user?.role === 'moderator' || user?.role === 'admin' || user?.role === 'super_admin' ? (
            <Link
              href="/admin"
              className="flex items-center justify-between gap-3 p-3.5 sm:p-5 rounded-2xl sm:rounded-3xl bg-white dark:bg-zinc-900 border border-amber-200/80 dark:border-zinc-800 shadow-xs hover:border-amber-400 active:scale-98 transition-all group cursor-pointer overflow-hidden"
            >
              <div className="flex items-center gap-3 min-w-0 flex-1">
                <div className="h-9 w-9 sm:h-11 sm:w-11 rounded-2xl bg-amber-50 dark:bg-amber-950 text-amber-600 dark:text-amber-400 border border-amber-200 dark:border-amber-900 flex items-center justify-center font-bold shrink-0">
                  <ShieldCheck className="h-4.5 w-4.5 sm:h-5 sm:w-5" />
                </div>
                <div className="text-left min-w-0 flex-1">
                  <span className="text-xs sm:text-sm font-black text-zinc-900 dark:text-white block leading-tight sm:truncate">
                    {user.role === 'super_admin' ? 'Super Admin Governance Portal' : user.role === 'moderator' ? 'Moderator Safety Portal' : 'Admin Moderation Portal'}
                  </span>
                  <span className="text-[11px] sm:text-xs text-zinc-500 dark:text-zinc-400 font-medium leading-normal line-clamp-2 sm:truncate block">
                    {user.role === 'moderator'
                      ? 'Verify pending donors, review blood requests & resolve reports'
                      : 'Manage blood banks, announcements, drives & user governance'}
                  </span>
                </div>
              </div>
              <div className="hidden sm:flex items-center gap-1 text-xs font-black text-amber-600 group-hover:translate-x-1 transition-transform shrink-0">
                <span>Open Portal</span>
                <ArrowRight className="h-4 w-4" />
              </div>
            </Link>
          ) : user?.role === 'blood_bank' || bloodBankProfile ? (
            <Link
              href="/dashboard"
              className="flex items-center justify-between gap-3 p-3.5 sm:p-5 rounded-2xl sm:rounded-3xl bg-white dark:bg-zinc-900 border border-blue-200/80 dark:border-zinc-800 shadow-xs hover:border-blue-400 active:scale-98 transition-all group cursor-pointer overflow-hidden"
            >
              <div className="flex items-center gap-3 min-w-0 flex-1">
                <div className="h-9 w-9 sm:h-11 sm:w-11 rounded-2xl bg-blue-50 dark:bg-blue-950 text-blue-600 dark:text-blue-400 border border-blue-200 dark:border-blue-900 flex items-center justify-center font-bold shrink-0">
                  <Building2 className="h-4.5 w-4.5 sm:h-5 sm:w-5 fill-current" />
                </div>
                <div className="text-left min-w-0 flex-1">
                  <span className="text-xs sm:text-sm font-black text-zinc-900 dark:text-white block leading-tight sm:truncate">
                    {t('hospitalBadge')} Dashboard
                  </span>
                  <span className="text-[11px] sm:text-xs text-zinc-500 dark:text-zinc-400 font-medium leading-normal line-clamp-2 sm:truncate block">
                    {t('manageMyStock')} & hospital requirements
                  </span>
                </div>
              </div>
              <div className="hidden sm:flex items-center gap-1 text-xs font-black text-blue-600 group-hover:translate-x-1 transition-transform shrink-0">
                <span>{t('dashboard')}</span>
                <ArrowRight className="h-4 w-4" />
              </div>
            </Link>
          ) : donorProfile ? (
            <Link
              href="/dashboard"
              className="flex items-center justify-between gap-3 p-3.5 sm:p-5 rounded-2xl sm:rounded-3xl bg-white dark:bg-zinc-900 border border-emerald-200/80 dark:border-zinc-800 shadow-xs hover:border-emerald-400 active:scale-98 transition-all group cursor-pointer overflow-hidden"
            >
              <div className="flex items-center gap-3 min-w-0 flex-1">
                <div className="h-9 w-9 sm:h-11 sm:w-11 rounded-2xl bg-emerald-50 dark:bg-emerald-950 text-emerald-600 dark:text-emerald-400 border border-emerald-200 dark:border-emerald-900 flex items-center justify-center font-bold shrink-0">
                  <Heart className="h-4.5 w-4.5 sm:h-5 sm:w-5 fill-current" />
                </div>
                <div className="text-left min-w-0 flex-1">
                  <span className="text-xs sm:text-sm font-black text-zinc-900 dark:text-white block leading-tight sm:truncate">
                    {t('donorBadge')} ({donorProfile.blood_group})
                  </span>
                  <span className="text-[11px] sm:text-xs text-zinc-500 dark:text-zinc-400 font-medium leading-normal line-clamp-2 sm:truncate block">
                    {donorProfile.availability_status === 'AVAILABLE' ? '🟢 Available for emergency requests' : '🟡 Temporarily unavailable'} — Dashboard
                  </span>
                </div>
              </div>
              <div className="hidden sm:flex items-center gap-1 text-xs font-black text-emerald-600 group-hover:translate-x-1 transition-transform shrink-0">
                <span>{t('dashboard')}</span>
                <ArrowRight className="h-4 w-4" />
              </div>
            </Link>
          ) : (
            <Link
              href="/register"
              className="flex items-center justify-between gap-3 p-3.5 sm:p-5 rounded-2xl sm:rounded-3xl bg-white dark:bg-zinc-900 border border-rose-200/80 dark:border-zinc-800 shadow-xs hover:border-rose-400 active:scale-98 transition-all group cursor-pointer overflow-hidden"
            >
              <div className="flex items-center gap-3 min-w-0 flex-1">
                <div className="h-9 w-9 sm:h-11 sm:w-11 rounded-2xl bg-rose-50 dark:bg-rose-950 text-rose-600 dark:text-rose-400 border border-rose-200 dark:border-rose-900 flex items-center justify-center font-bold shrink-0">
                  <Heart className="h-4.5 w-4.5 sm:h-5 sm:w-5 fill-current" />
                </div>
                <div className="text-left min-w-0 flex-1">
                  <span className="text-xs sm:text-sm font-black text-zinc-900 dark:text-white block leading-tight sm:truncate">
                    {t('donateBloodTitle')}
                  </span>
                  <span className="text-[11px] sm:text-xs text-zinc-500 dark:text-zinc-400 font-medium leading-normal line-clamp-2 sm:truncate block">
                    {t('donateBloodDesc')}
                  </span>
                </div>
              </div>
              <div className="hidden sm:flex items-center gap-1 text-xs font-black text-rose-600 group-hover:translate-x-1 transition-transform shrink-0">
                <span>{t('donateBloodBtn')}</span>
                <ArrowRight className="h-4 w-4" />
              </div>
            </Link>
          )}

          {/* ---------------------------------------------------- */}
          {/* QUICK 1-TAP BLOOD GROUP SELECTOR (Clean Spacious Card) */}
          {/* ---------------------------------------------------- */}
          <div className="bg-white dark:bg-zinc-900 rounded-3xl border border-zinc-200/80 dark:border-zinc-800 shadow-sm p-4 sm:p-6 space-y-3 sm:space-y-4">
            <div className="flex items-center justify-between">
              <span className="text-xs sm:text-base font-black text-zinc-900 dark:text-white flex items-center gap-1.5 sm:gap-2">
                <Droplet className="h-3.5 w-3.5 sm:h-4 sm:w-4 text-red-600 fill-current shrink-0" />
                {t('selectBloodGroup')}
              </span>
              <button
                onClick={() => setCompatModalOpen(true)}
                className="text-[11px] sm:text-xs font-bold text-red-600 dark:text-red-400 hover:underline flex items-center gap-1 shrink-0 cursor-pointer"
              >
                <Info className="h-3.5 w-3.5" />
                <span>{t('whoCanGive')}</span>
              </button>
            </div>

            <div className="grid grid-cols-4 sm:grid-cols-8 gap-1.5 sm:gap-2.5">
              {BLOOD_GROUPS.map((bg) => (
                <button
                  key={bg}
                  onClick={() => handleQuickGroupClick(bg)}
                  className="py-2.5 sm:py-3.5 px-1.5 sm:px-2 bg-zinc-50 hover:bg-red-50 dark:bg-zinc-800/80 dark:hover:bg-zinc-700 text-zinc-900 dark:text-white hover:text-red-600 font-black text-sm sm:text-lg rounded-xl sm:rounded-2xl transition-all shadow-2xs flex flex-col items-center justify-center border border-zinc-200/80 dark:border-zinc-700 hover:border-red-400 active:scale-95 cursor-pointer"
                >
                  <span>{bg}</span>
                  <span className="text-[9px] text-zinc-400 font-bold hidden sm:inline">{t('searchShort')}</span>
                </button>
              ))}
            </div>
          </div>

        </div>
      </section>

      {/* ---------------------------------------------------- */}
      {/* 2. EMERGENCY HELPLINES (Spacious & Clean) */}
      {/* ---------------------------------------------------- */}
      <section className="max-w-7xl mx-auto px-3.5 sm:px-6 lg:px-8">
        <div className="bg-white dark:bg-zinc-900 rounded-3xl border border-zinc-200/80 dark:border-zinc-800 p-4 sm:p-7 shadow-xs space-y-3 sm:space-y-4">
          <div className="flex items-center justify-between pb-1 border-b border-zinc-100 dark:border-zinc-800">
            <div>
              <h2 className="text-sm sm:text-lg font-black text-zinc-900 dark:text-white flex items-center gap-2">
                <PhoneCall className="h-4 w-4 text-red-600 shrink-0" />
                {t('hotlinesTitle')}
              </h2>
              <p className="text-[11px] sm:text-xs text-zinc-500 dark:text-zinc-400 mt-0.5">
                {t('hotlinesDesc')}
              </p>
            </div>
            <span className="hidden sm:inline text-xs font-bold text-zinc-400">24x7 Direct Toll-Free</span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5 sm:gap-4 pt-1">
            {EMERGENCY_HELPLINES.map((h) => (
              <a
                key={h.number}
                href={`tel:${h.number}`}
                className={`p-3.5 sm:p-4 rounded-2xl ${h.color} flex items-center justify-between shadow-xs transition-transform active:scale-95 hover:scale-101 cursor-pointer`}
              >
                <div>
                  <span className="text-xl sm:text-2xl font-black block leading-tight">{h.number}</span>
                  <span className="text-xs font-bold block opacity-95">{h.title}</span>
                  <span className="text-[10px] opacity-80 block">{h.description}</span>
                </div>
                <div className="h-9 w-9 sm:h-10 sm:w-10 rounded-xl bg-white/25 flex items-center justify-center shrink-0">
                  <PhoneCall className="h-4 w-4 sm:h-5 sm:w-5" />
                </div>
              </a>
            ))}
          </div>
        </div>
      </section>

      {/* ---------------------------------------------------- */}
      {/* 3. URGENT BLOOD REQUIREMENTS (Breathable Grid) */}
      {/* ---------------------------------------------------- */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-4">
        <div className="flex items-center justify-between pb-2 border-b border-zinc-200/80 dark:border-zinc-800">
          <div className="flex items-center gap-2">
            <AlertTriangle className="h-5 w-5 text-red-600 animate-pulse shrink-0" />
            <h2 className="text-lg sm:text-2xl font-black text-zinc-900 dark:text-white">
              {t('urgentRequestsTitle')}
            </h2>
          </div>
          <Link href="/blood-requests" className="text-xs sm:text-sm font-bold text-red-600 hover:underline flex items-center gap-1">
            <span>{t('viewAll')}</span>
            <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 sm:gap-6">
          {urgentRequests.map(req => (
            <RequestCard key={req.id} request={req} />
          ))}
        </div>
      </section>

      {/* ---------------------------------------------------- */}
      {/* 4. HOW RAKHTDAAN WORKS (Clean 3-Step Healthcare Flow) */}
      {/* ---------------------------------------------------- */}
      <section className="max-w-7xl mx-auto px-3.5 sm:px-6 lg:px-8">
        <div className="bg-white dark:bg-zinc-900 rounded-3xl border border-zinc-200/80 dark:border-zinc-800 p-5 sm:p-10 shadow-xs space-y-6 sm:space-y-8">
          
          <div className="text-center max-w-xl mx-auto space-y-1.5 sm:space-y-2">
            <span className="text-[10px] sm:text-xs font-black uppercase tracking-wider text-red-600 dark:text-red-400">
              {t('superEasy')}
            </span>
            <h2 className="text-xl sm:text-3xl font-black text-zinc-900 dark:text-white">
              {t('howItWorks')}
            </h2>
            <p className="text-xs sm:text-sm text-zinc-500 dark:text-zinc-400">
              {t('howItWorksSub')}
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 sm:gap-6">
            
            <div className="p-5 sm:p-6 bg-zinc-50 dark:bg-zinc-800/40 rounded-2xl border border-zinc-200/70 dark:border-zinc-700/50 flex sm:flex-col items-center sm:text-center gap-4 sm:gap-4">
              <div className="h-12 w-12 sm:h-14 sm:w-14 rounded-2xl bg-red-100 dark:bg-red-950 text-red-600 font-black text-lg sm:text-xl flex items-center justify-center shrink-0">
                1
              </div>
              <div className="text-left sm:text-center space-y-1">
                <h3 className="font-black text-sm sm:text-lg text-zinc-900 dark:text-zinc-100">
                  {t('step1Title')}
                </h3>
                <p className="text-xs text-zinc-500 dark:text-zinc-400 leading-relaxed">
                  {t('step1Desc')}
                </p>
              </div>
            </div>

            <div className="p-5 sm:p-6 bg-zinc-50 dark:bg-zinc-800/40 rounded-2xl border border-zinc-200/70 dark:border-zinc-700/50 flex sm:flex-col items-center sm:text-center gap-4 sm:gap-4">
              <div className="h-12 w-12 sm:h-14 sm:w-14 rounded-2xl bg-emerald-100 dark:bg-emerald-950 text-emerald-600 font-black text-lg sm:text-xl flex items-center justify-center shrink-0">
                2
              </div>
              <div className="text-left sm:text-center space-y-1">
                <h3 className="font-black text-sm sm:text-lg text-zinc-900 dark:text-zinc-100">
                  {t('step2Title')}
                </h3>
                <p className="text-xs text-zinc-500 dark:text-zinc-400 leading-relaxed">
                  {t('step2Desc')}
                </p>
              </div>
            </div>

            <div className="p-5 sm:p-6 bg-zinc-50 dark:bg-zinc-800/40 rounded-2xl border border-zinc-200/70 dark:border-zinc-700/50 flex sm:flex-col items-center sm:text-center gap-4 sm:gap-4">
              <div className="h-12 w-12 sm:h-14 sm:w-14 rounded-2xl bg-blue-100 dark:bg-blue-950 text-blue-600 font-black text-lg sm:text-xl flex items-center justify-center shrink-0">
                3
              </div>
              <div className="text-left sm:text-center space-y-1">
                <h3 className="font-black text-sm sm:text-lg text-zinc-900 dark:text-zinc-100">
                  {t('step3Title')}
                </h3>
                <p className="text-xs text-zinc-500 dark:text-zinc-400 leading-relaxed">
                  {t('step3Desc')}
                </p>
              </div>
            </div>

          </div>

        </div>
      </section>

      {/* ---------------------------------------------------- */}
      {/* 5. MEDICAL ELIGIBILITY (Calm & Spacious) */}
      {/* ---------------------------------------------------- */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="bg-white dark:bg-zinc-900 rounded-3xl border border-zinc-200/80 dark:border-zinc-800 p-5 sm:p-8 space-y-4 sm:space-y-6 shadow-xs">
          
          <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
            <div>
              <h3 className="text-base sm:text-xl font-black text-zinc-900 dark:text-white">
                {t('eligibilityTitle')}
              </h3>
              <p className="text-xs sm:text-sm text-zinc-500 mt-0.5">{t('eligibilitySub')}</p>
            </div>
            <button
              onClick={() => setCompatModalOpen(true)}
              className="text-xs font-black text-red-600 hover:underline flex items-center gap-1.5 px-3.5 py-2 bg-red-50 dark:bg-red-950 rounded-xl"
            >
              <Info className="h-4 w-4" />
              {t('chartBtn')}
            </button>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 sm:gap-4 text-xs">
            <div className="p-3.5 sm:p-4 bg-zinc-50 dark:bg-zinc-800 rounded-2xl space-y-0.5">
              <span className="font-black text-zinc-900 dark:text-zinc-100 block text-sm sm:text-base">{t('ageLimit')}</span>
              <span className="text-xs text-zinc-500">{t('ageLabel')}</span>
            </div>
            <div className="p-3.5 sm:p-4 bg-zinc-50 dark:bg-zinc-800 rounded-2xl space-y-0.5">
              <span className="font-black text-zinc-900 dark:text-zinc-100 block text-sm sm:text-base">{t('minWeight')}</span>
              <span className="text-xs text-zinc-500">{t('weightLabel')}</span>
            </div>
            <div className="p-3.5 sm:p-4 bg-zinc-50 dark:bg-zinc-800 rounded-2xl space-y-0.5">
              <span className="font-black text-zinc-900 dark:text-zinc-100 block text-sm sm:text-base">{t('interval')}</span>
              <span className="text-xs text-zinc-500">{t('intervalLabel')}</span>
            </div>
            <div className="p-3.5 sm:p-4 bg-zinc-50 dark:bg-zinc-800 rounded-2xl space-y-0.5">
              <span className="font-black text-zinc-900 dark:text-zinc-100 block text-sm sm:text-base">{t('hemoglobin')}</span>
              <span className="text-xs text-zinc-500">{t('hemoLabel')}</span>
            </div>
          </div>

        </div>
      </section>

      {/* Create Request Modal */}
      <CreateRequestModal
        isOpen={createReqOpen}
        onClose={() => setCreateReqOpen(false)}
      />

      {/* Blood Compatibility Modal */}
      <Modal
        isOpen={compatModalOpen}
        onClose={() => setCompatModalOpen(false)}
        title={t('chartBtn')}
        maxWidth="md"
      >
        <div className="space-y-4 text-xs">
          <p className="text-zinc-500">
            {t('whoCanGive')}
          </p>

          <div className="grid grid-cols-4 gap-2">
            {BLOOD_GROUPS.map(bg => (
              <button
                key={bg}
                onClick={() => setSelectedBg(bg)}
                className={`py-2.5 rounded-xl font-black text-sm transition-all ${
                  selectedBg === bg 
                    ? 'bg-red-600 text-white shadow-md' 
                    : 'bg-zinc-100 dark:bg-zinc-800 text-zinc-700 dark:text-zinc-300'
                }`}
              >
                {bg}
              </button>
            ))}
          </div>

          <div className="p-4 bg-zinc-50 dark:bg-zinc-800 rounded-2xl space-y-2 border border-zinc-200 dark:border-zinc-700">
            <span className="font-black text-sm block">
              Patient with <strong className="text-red-600">{selectedBg}</strong> can receive blood from:
            </span>
            <div className="flex flex-wrap gap-2 pt-1">
              {BLOOD_COMPATIBILITY[selectedBg].map(g => (
                <span key={g} className="px-3 py-1 bg-red-600 text-white font-black rounded-xl text-sm shadow-xs">
                  {g}
                </span>
              ))}
            </div>
          </div>
        </div>
      </Modal>

    </div>
  );
}

export default function HomePage() {
  return (
    <Suspense fallback={<div className="p-8 text-center text-xs font-bold text-zinc-500">Loading RakhtDaan...</div>}>
      <HomeContent />
    </Suspense>
  );
}
