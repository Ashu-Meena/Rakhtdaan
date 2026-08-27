'use client';

import React, { useState, Suspense } from 'react';
import { useSearchParams } from 'next/navigation';
import { HeartHandshake, PlusCircle } from 'lucide-react';
import { useAuth } from '@/lib/auth-context';
import { useLanguage } from '@/lib/language-context';
import { BloodGroup, BLOOD_GROUPS } from '@/lib/constants';
import { RequestCard } from '@/components/requests/RequestCard';
import { CreateRequestModal } from '@/components/requests/CreateRequestModal';
import { EmptyState } from '@/components/ui/EmptyState';

function BloodRequestsContent() {
  const searchParams = useSearchParams();
  const { bloodRequests } = useAuth();
  const { t } = useLanguage();

  const [createModalOpen, setCreateModalOpen] = useState(() => searchParams.get('create') === 'true');
  const [selectedGroup, setSelectedGroup] = useState<BloodGroup | 'ALL'>('ALL');
  const [urgencyFilter, setUrgencyFilter] = useState<'ALL' | 'CRITICAL' | 'URGENT' | 'NORMAL'>('ALL');

  const filteredRequests = bloodRequests.filter(req => {
    if (selectedGroup !== 'ALL' && req.blood_group !== selectedGroup) return false;
    if (urgencyFilter !== 'ALL' && req.urgency !== urgencyFilter) return false;
    return true;
  });

  return (
    <div className="bg-[#FAFAFA] dark:bg-zinc-950 min-h-screen py-6 sm:py-10">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-6 sm:space-y-8">
        
        {/* Page Header */}
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
          <div className="space-y-1">
            <h1 className="text-2xl sm:text-4xl font-black text-zinc-900 dark:text-white flex items-center gap-2.5">
              <HeartHandshake className="h-6 w-6 sm:h-8 sm:w-8 text-red-600 shrink-0" />
              <span>{t('urgentRequestsTitle')}</span>
            </h1>
            <p className="text-xs sm:text-sm text-zinc-500 dark:text-zinc-400">
              {t('heroSubtitle')}
            </p>
          </div>

          <button
            onClick={() => setCreateModalOpen(true)}
            className="w-full sm:w-auto px-6 py-3.5 rounded-2xl bg-red-600 hover:bg-red-700 active:scale-95 text-white font-black text-xs sm:text-sm shadow-md shadow-red-600/30 flex items-center justify-center gap-2 transition-all"
          >
            <PlusCircle className="h-4 w-4 sm:h-5 sm:w-5" />
            <span>{t('postRequirementBtn')}</span>
          </button>
        </div>

        {/* Filters Toolbar */}
        <div className="bg-white dark:bg-zinc-900 rounded-3xl border border-zinc-200/80 dark:border-zinc-800 p-4 sm:p-6 space-y-4 shadow-xs">
          
          {/* Blood Group Chips */}
          <div className="space-y-2">
            <span className="text-xs font-black uppercase text-zinc-700 dark:text-zinc-300 block">
              {t('filterByGroup')}
            </span>
            <div className="grid grid-cols-4 sm:grid-cols-9 gap-2">
              <button
                onClick={() => setSelectedGroup('ALL')}
                className={`py-2 rounded-xl text-xs font-black transition-all ${
                  selectedGroup === 'ALL' 
                    ? 'bg-red-600 text-white shadow-xs' 
                    : 'bg-zinc-100 dark:bg-zinc-800 text-zinc-700 dark:text-zinc-300 hover:bg-zinc-200'
                }`}
              >
                {t('allGroups')}
              </button>
              {BLOOD_GROUPS.map(bg => (
                <button
                  key={bg}
                  onClick={() => setSelectedGroup(bg)}
                  className={`py-2 rounded-xl text-xs font-black transition-all ${
                    selectedGroup === bg 
                      ? 'bg-red-600 text-white shadow-xs scale-102' 
                      : 'bg-zinc-100 dark:bg-zinc-800 text-zinc-700 dark:text-zinc-300 hover:bg-zinc-200'
                  }`}
                >
                  {bg}
                </button>
              ))}
            </div>
          </div>

          {/* Urgency Level Tabs */}
          <div className="flex flex-wrap items-center gap-2 pt-3 border-t border-zinc-100 dark:border-zinc-800 text-xs font-bold">
            <span className="text-zinc-500 mr-1">{t('urgencyFilterLabel')}</span>
            <button
              onClick={() => setUrgencyFilter('ALL')}
              className={`px-3 py-1.5 rounded-xl ${urgencyFilter === 'ALL' ? 'bg-zinc-900 text-white dark:bg-zinc-100 dark:text-zinc-900 font-black' : 'bg-zinc-100 dark:bg-zinc-800 text-zinc-600 dark:text-zinc-400'}`}
            >
              {t('allUrgencies')}
            </button>
            <button
              onClick={() => setUrgencyFilter('CRITICAL')}
              className={`px-3 py-1.5 rounded-xl ${urgencyFilter === 'CRITICAL' ? 'bg-red-600 text-white font-black' : 'bg-zinc-100 dark:bg-zinc-800 text-zinc-600 dark:text-zinc-400'}`}
            >
              🔴 {t('criticalOnly')}
            </button>
            <button
              onClick={() => setUrgencyFilter('URGENT')}
              className={`px-3 py-1.5 rounded-xl ${urgencyFilter === 'URGENT' ? 'bg-amber-500 text-white font-black' : 'bg-zinc-100 dark:bg-zinc-800 text-zinc-600 dark:text-zinc-400'}`}
            >
              🟡 {t('urgent24h')}
            </button>
            <button
              onClick={() => setUrgencyFilter('NORMAL')}
              className={`px-3 py-1.5 rounded-xl ${urgencyFilter === 'NORMAL' ? 'bg-blue-600 text-white font-black' : 'bg-zinc-100 dark:bg-zinc-800 text-zinc-600 dark:text-zinc-400'}`}
            >
              🔵 {t('normalDays')}
            </button>
          </div>

        </div>

        {/* Blood Requests Grid */}
        {filteredRequests.length === 0 ? (
          <EmptyState
            icon={HeartHandshake}
            title={t('noRequestsFound')}
            description={t('noRequestsDesc')}
            actionLabel={t('postNewRequest')}
            onAction={() => setCreateModalOpen(true)}
          />
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-6">
            {filteredRequests.map((req) => (
              <RequestCard
                key={req.id}
                request={req}
              />
            ))}
          </div>
        )}

        {/* Create Request Modal */}
        <CreateRequestModal
          isOpen={createModalOpen}
          onClose={() => setCreateModalOpen(false)}
        />

      </div>
    </div>
  );
}

export default function BloodRequestsPage() {
  return (
    <Suspense fallback={<div className="p-8 text-center text-xs font-bold text-zinc-500">Loading Requests...</div>}>
      <BloodRequestsContent />
    </Suspense>
  );
}
