'use client';

import React, { useState, useMemo, Suspense } from 'react';
import { useSearchParams } from 'next/navigation';
import { Search, HeartHandshake, CheckCircle2, MapPin } from 'lucide-react';
import { useAuth } from '@/lib/auth-context';
import { useLanguage } from '@/lib/language-context';
import { DonorSearchFilters } from '@/components/donors/DonorSearchFilters';
import { DonorCard } from '@/components/donors/DonorCard';
import { EmptyState } from '@/components/ui/EmptyState';
import { DonorSearchFilter } from '@/types/database';
import { BloodGroup } from '@/lib/constants';

function FindDonorsContent() {
  const searchParams = useSearchParams();
  const { donorProfiles, user, donorProfile, updateDonorAvailability } = useAuth();
  const { t } = useLanguage();

  const [filters, setFilters] = useState<DonorSearchFilter>(() => ({
    blood_group: (searchParams.get('bg') as BloodGroup) || undefined
  }));

  const isBloodBank = user?.role === 'blood_bank';
  const isAvailable = donorProfile?.availability_status === 'AVAILABLE';

  // Filter donor list dynamically
  const filteredDonors = useMemo(() => {
    let result = donorProfiles.filter(d => d.privacy_show_public);

    if (filters.blood_group) {
      result = result.filter(d => d.blood_group === filters.blood_group);
    }

    if (filters.city && filters.city.trim() !== '') {
      const q = filters.city.toLowerCase().trim();
      result = result.filter(d => 
        d.profile?.city.toLowerCase().includes(q) ||
        d.profile?.state.toLowerCase().includes(q) ||
        d.profile?.district.toLowerCase().includes(q) ||
        (d.profile?.locality && d.profile.locality.toLowerCase().includes(q))
      );
    }

    return result;
  }, [donorProfiles, filters]);

  return (
    <div className="bg-[#FAFAFA] dark:bg-zinc-950 min-h-screen py-6 sm:py-10">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-6 sm:space-y-8">
        
        {/* Page Header */}
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
          <div className="space-y-1.5">
            <h1 className="text-2xl sm:text-4xl font-black text-zinc-900 dark:text-white flex items-center gap-2.5">
              <Search className="h-6 w-6 sm:h-8 sm:w-8 text-red-600 shrink-0" />
              <span>
                {isBloodBank 
                  ? 'Emergency Donor Outreach Directory' 
                  : t('findDonorsHeader')}
              </span>
            </h1>
            <p className="text-xs sm:text-sm text-zinc-500 dark:text-zinc-400">
              {isBloodBank
                ? `Connect with verified voluntary donors across ${user?.city || 'your area'} to fulfill urgent hospital blood unit requirements.`
                : t('findDonorsSub')}
            </p>
          </div>

          {/* City Quick Filter for Logged In User */}
          {user?.city && (
            <button
              onClick={() => setFilters(prev => ({ ...prev, city: user.city }))}
              className="px-4 py-2.5 rounded-2xl bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 text-xs font-black text-zinc-800 dark:text-zinc-200 hover:border-red-500 transition-all flex items-center gap-1.5 shrink-0 shadow-xs cursor-pointer"
            >
              <MapPin className="h-4 w-4 text-red-500" />
              <span>Donors in My City ({user.city})</span>
            </button>
          )}
        </div>

        {/* Donor Banner / Availability Quick Toggle for Logged In Donors */}
        {donorProfile && (
          <div className="p-4 sm:p-5 rounded-3xl bg-gradient-to-r from-zinc-900 to-zinc-800 text-white flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 shadow-md border border-zinc-700">
            <div className="flex items-center gap-3">
              <div className="h-10 w-10 rounded-2xl bg-red-600 text-white font-black text-lg flex items-center justify-center shrink-0">
                {donorProfile.blood_group}
              </div>
              <div>
                <span className="text-xs font-bold text-zinc-300 block">
                  You are registered as a voluntary lifesaver ({donorProfile.blood_group})
                </span>
                <span className="text-sm font-black text-white flex items-center gap-2">
                  Status: {isAvailable ? '🟢 Available for Emergency Requests' : '🔴 Currently Unavailable'}
                </span>
              </div>
            </div>

            <button
              onClick={() => updateDonorAvailability(isAvailable ? 'UNAVAILABLE' : 'AVAILABLE')}
              className={`px-4 py-2 rounded-xl text-xs font-black transition-all cursor-pointer shadow-xs ${
                isAvailable 
                  ? 'bg-emerald-500 text-white hover:bg-emerald-600' 
                  : 'bg-white text-zinc-900 hover:bg-zinc-100'
              }`}
            >
              {isAvailable ? 'Switch to Unavailable' : 'Set as Available Now'}
            </button>
          </div>
        )}

        {/* Filter Toolbar */}
        <DonorSearchFilters
          filters={filters}
          onChange={setFilters}
          onReset={() => setFilters({})}
        />

        {/* Results Header */}
        <div className="flex items-center justify-between text-xs sm:text-sm text-zinc-600 dark:text-zinc-400 font-bold pt-1">
          <span>
            {t('foundDonorsCount', { count: filteredDonors.length })}
            {filters.blood_group && ` ${t('forGroup')} ${filters.blood_group}`}
            {filters.city && ` ${t('inCity')} "${filters.city}"`}
          </span>
          <span className="text-emerald-600 dark:text-emerald-400 flex items-center gap-1 font-extrabold text-xs">
            <CheckCircle2 className="h-4 w-4" />
            {t('oneTapCallWhatsApp')}
          </span>
        </div>

        {/* Donor Grid */}
        {filteredDonors.length === 0 ? (
          <EmptyState
            icon={HeartHandshake}
            title={t('noDonorsFound')}
            description={t('noDonorsDesc')}
            actionLabel={t('viewAllDonorsBtn')}
            onAction={() => setFilters({})}
          />
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-6">
            {filteredDonors.map((donor) => (
              <DonorCard
                key={donor.id}
                donor={donor}
              />
            ))}
          </div>
        )}

      </div>
    </div>
  );
}

export default function FindDonorsPage() {
  return (
    <Suspense fallback={<div className="p-8 text-center text-xs font-bold text-zinc-500">Loading Donors...</div>}>
      <FindDonorsContent />
    </Suspense>
  );
}
