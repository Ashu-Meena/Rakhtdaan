'use client';

import React, { useState, Suspense } from 'react';
import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import { HeartHandshake, PlusCircle, Sparkles, Building2, MapPin, ShieldCheck } from 'lucide-react';
import { useAuth } from '@/lib/auth-context';
import { useLanguage } from '@/lib/language-context';
import { BloodGroup, BLOOD_GROUPS, CAN_DONATE_TO } from '@/lib/constants';
import { RequestCard } from '@/components/requests/RequestCard';
import { CreateRequestModal } from '@/components/requests/CreateRequestModal';
import { EmptyState } from '@/components/ui/EmptyState';

function BloodRequestsContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { bloodRequests, user, donorProfile } = useAuth();
  const { t } = useLanguage();

  const createParam = searchParams.get('create') === 'true';
  const [modalState, setModalState] = useState<{ forCreateParam: boolean; open: boolean } | null>(null);
  const createModalOpen =
    modalState && modalState.forCreateParam === createParam
      ? modalState.open
      : (createParam && Boolean(user));
  const setCreateModalOpen = (open: boolean) => {
    setModalState({ forCreateParam: createParam, open });
    if (!open && createParam) {
      router.replace('/blood-requests');
    }
  };
  const [selectedGroup, setSelectedGroup] = useState<BloodGroup | 'ALL'>('ALL');
  const [urgencyFilter, setUrgencyFilter] = useState<'ALL' | 'CRITICAL' | 'URGENT' | 'NORMAL'>('ALL');
  const [statusFilter, setStatusFilter] = useState<'ACTIVE' | 'CLOSED' | 'ALL'>('ACTIVE');
  const [showCompatibleOnly, setShowCompatibleOnly] = useState(false);
  const [showMyCityOnly, setShowMyCityOnly] = useState(false);

  const compatibleGroups: BloodGroup[] = donorProfile?.blood_group
    ? CAN_DONATE_TO[donorProfile.blood_group] || []
    : [];

  const isBloodBank = user?.role === 'blood_bank';
  const isModerator = user?.role === 'moderator';
  const isDonor = user?.role === 'donor' || Boolean(donorProfile);

  const filteredRequests = bloodRequests.filter(req => {
    const isClosed = req.status === 'FULFILLED' || req.status === 'CANCELLED' || req.status === 'EXPIRED' || req.status === 'REJECTED';
    if (statusFilter === 'ACTIVE' && isClosed) return false;
    if (statusFilter === 'CLOSED' && !isClosed) return false;

    if (showCompatibleOnly && compatibleGroups.length > 0) {
      if (!compatibleGroups.includes(req.blood_group)) return false;
    } else if (selectedGroup !== 'ALL' && req.blood_group !== selectedGroup) {
      return false;
    }
    if (showMyCityOnly && user?.city) {
      if (!req.city.toLowerCase().includes(user.city.toLowerCase())) return false;
    }
    if (urgencyFilter !== 'ALL' && req.urgency !== urgencyFilter) return false;
    return true;
  });

  return (
    <div className="bg-[#FAFAFA] dark:bg-zinc-950 min-h-screen py-5 sm:py-10">
      <div className="max-w-7xl mx-auto px-3.5 sm:px-6 lg:px-8 space-y-5 sm:space-y-8">
        
        {/* Page Header */}
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 sm:gap-4">
          <div className="space-y-1">
            <h1 className="text-xl sm:text-4xl font-black text-zinc-900 dark:text-white flex items-center gap-2">
              <HeartHandshake className="h-5 w-5 sm:h-8 sm:w-8 text-red-600 shrink-0" />
              <span>
                {isBloodBank 
                  ? 'Hospital & Emergency Blood Requests' 
                  : isDonor 
                    ? `Emergency Blood Requests (${donorProfile?.blood_group || 'Donor'})`
                    : t('urgentRequestsTitle')}
              </span>
            </h1>
            <p className="text-xs sm:text-sm text-zinc-500 dark:text-zinc-400">
              {isBloodBank 
                ? `Broadcast patient component requirements or review regional hospital needs in ${user?.city || 'your area'}.`
                : isDonor 
                  ? `Patients in urgent need of blood. Your blood group can save lives across compatible patient groups.`
                  : t('heroSubtitle')}
            </p>
          </div>

          {isModerator ? (
            <Link
              href="/admin"
              className="w-full sm:w-auto px-5 py-3 sm:py-3.5 rounded-2xl bg-zinc-900 hover:bg-black dark:bg-zinc-100 dark:text-zinc-900 text-white font-black text-xs sm:text-sm shadow-md flex items-center justify-center gap-2 transition-all cursor-pointer"
            >
              <ShieldCheck className="h-4 w-4 sm:h-5 sm:w-5" />
              <span>Moderate Requests in Portal</span>
            </Link>
          ) : (
            <button
              onClick={() => {
                if (!user) {
                  router.push('/login?redirect=/blood-requests%3Fcreate%3Dtrue');
                  return;
                }
                setCreateModalOpen(true);
              }}
              className="w-full sm:w-auto px-5 py-3 sm:py-3.5 rounded-2xl bg-red-600 hover:bg-red-700 active:scale-95 text-white font-black text-xs sm:text-sm shadow-md shadow-red-600/30 flex items-center justify-center gap-2 transition-all cursor-pointer"
            >
              {isBloodBank ? (
                <>
                  <Building2 className="h-4 w-4 sm:h-5 sm:w-5" />
                  <span>+ Post Hospital Patient Request</span>
                </>
              ) : (
                <>
                  <PlusCircle className="h-4 w-4 sm:h-5 sm:w-5" />
                  <span>{t('postRequirementBtn')}</span>
                </>
              )}
            </button>
          )}
        </div>

        {/* Filters Toolbar */}
        <div className="bg-white dark:bg-zinc-900 rounded-3xl border border-zinc-200/80 dark:border-zinc-800 p-3.5 sm:p-6 space-y-3.5 sm:space-y-4 shadow-xs">
          
          {/* Blood Group Chips & Donor Compatible Shortcut */}
          <div className="space-y-2">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-1.5">
              <span className="text-xs font-black uppercase text-zinc-700 dark:text-zinc-300 block">
                {t('filterByGroup')}
              </span>

              {isDonor && donorProfile && (
                <button
                  type="button"
                  onClick={() => {
                    setShowCompatibleOnly(!showCompatibleOnly);
                    setSelectedGroup('ALL');
                  }}
                  className={`w-full sm:w-auto px-3 py-1.5 rounded-xl text-xs font-black flex items-center justify-center gap-1.5 transition-all cursor-pointer ${
                    showCompatibleOnly
                      ? 'bg-emerald-600 text-white shadow-xs'
                      : 'bg-emerald-50 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-800'
                  }`}
                >
                  <Sparkles className="h-3.5 w-3.5" />
                  Compatible for My Group ({donorProfile.blood_group})
                </button>
              )}
            </div>

            <div className="grid grid-cols-4 sm:grid-cols-9 gap-1.5 sm:gap-2">
              <button
                onClick={() => {
                  setSelectedGroup('ALL');
                  setShowCompatibleOnly(false);
                }}
                className={`py-2 rounded-xl text-xs font-black transition-all cursor-pointer ${
                  selectedGroup === 'ALL' && !showCompatibleOnly
                    ? 'bg-red-600 text-white shadow-xs' 
                    : 'bg-zinc-100 dark:bg-zinc-800 text-zinc-700 dark:text-zinc-300 hover:bg-zinc-200'
                }`}
              >
                {t('allGroups')}
              </button>
              {BLOOD_GROUPS.map(bg => (
                <button
                  key={bg}
                  onClick={() => {
                    setSelectedGroup(bg);
                    setShowCompatibleOnly(false);
                  }}
                  className={`py-2 rounded-xl text-xs font-black transition-all cursor-pointer ${
                    selectedGroup === bg && !showCompatibleOnly
                      ? 'bg-red-600 text-white shadow-xs scale-102' 
                      : 'bg-zinc-100 dark:bg-zinc-800 text-zinc-700 dark:text-zinc-300 hover:bg-zinc-200'
                  }`}
                >
                  {bg}
                </button>
              ))}
            </div>
          </div>

          {/* Urgency Level Tabs & City Filter */}
          <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-2.5 pt-3 border-t border-zinc-100 dark:border-zinc-800 text-xs font-bold">
            <div className="grid grid-cols-2 sm:flex sm:flex-wrap items-center gap-1.5 sm:gap-2">
              {(['ALL', 'CRITICAL', 'URGENT', 'NORMAL'] as const).map(urgency => (
                <button
                  key={urgency}
                  onClick={() => setUrgencyFilter(urgency)}
                  className={`px-2.5 sm:px-3 py-1.5 rounded-xl transition-all cursor-pointer text-center ${
                    urgencyFilter === urgency 
                      ? 'bg-zinc-900 dark:bg-zinc-100 text-white dark:text-zinc-900 font-black shadow-xs' 
                      : 'bg-zinc-100 dark:bg-zinc-800 text-zinc-600 dark:text-zinc-400 hover:bg-zinc-200'
                  }`}
                >
                  {urgency === 'ALL' && t('allUrgencies')}
                  {urgency === 'CRITICAL' && t('criticalOnly')}
                  {urgency === 'URGENT' && t('urgent24h')}
                  {urgency === 'NORMAL' && t('normalDays')}
                </button>
              ))}
              {(['ACTIVE', 'CLOSED', 'ALL'] as const).map(st => (
                <button
                  key={st}
                  onClick={() => setStatusFilter(st)}
                  className={`px-2.5 sm:px-3 py-1.5 rounded-xl transition-all cursor-pointer text-center ${
                    statusFilter === st
                      ? 'bg-red-600 text-white font-black shadow-xs'
                      : 'bg-zinc-100 dark:bg-zinc-800 text-zinc-600 dark:text-zinc-400 hover:bg-zinc-200'
                  }`}
                >
                  {st === 'ACTIVE' ? 'Open Requests' : st === 'CLOSED' ? 'Fulfilled / Closed' : 'All Statuses'}
                </button>
              ))}
            </div>

            {user?.city && (
              <button
                type="button"
                onClick={() => setShowMyCityOnly(!showMyCityOnly)}
                className={`px-3 py-1.5 rounded-xl text-xs font-black flex items-center justify-center gap-1.5 transition-all cursor-pointer shrink-0 ${
                  showMyCityOnly
                    ? 'bg-red-600 text-white shadow-xs'
                    : 'bg-zinc-100 dark:bg-zinc-800 text-zinc-700 dark:text-zinc-300 border border-zinc-200 dark:border-zinc-700'
                }`}
              >
                <MapPin className="h-3.5 w-3.5" />
                In My City ({user.city})
              </button>
            )}
          </div>

        </div>

        {/* Requests Feed List */}
        {filteredRequests.length === 0 ? (
          <EmptyState
            icon={HeartHandshake}
            title={t('noRequestsFound')}
            description={t('noRequestsDesc')}
            actionLabel={t('postNewRequest')}
            onAction={() => setCreateModalOpen(true)}
          />
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5 sm:gap-6">
            {filteredRequests.map(req => (
              <RequestCard 
                key={req.id} 
                request={req} 
              />
            ))}
          </div>
        )}

      </div>

      <CreateRequestModal
        isOpen={createModalOpen}
        onClose={() => setCreateModalOpen(false)}
      />
    </div>
  );
}

export default function BloodRequestsPage() {
  return (
    <Suspense fallback={
      <div className="flex items-center justify-center min-h-[60vh]">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-red-600" />
      </div>
    }>
      <BloodRequestsContent />
    </Suspense>
  );
}
