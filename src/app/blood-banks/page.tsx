'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { Building2, PlusCircle, MapPin } from 'lucide-react';
import { useAuth } from '@/lib/auth-context';
import { useLanguage } from '@/lib/language-context';
import { BloodGroup, BLOOD_GROUPS, LOCATION_DATA } from '@/lib/constants';
import { BloodBankStockCard } from '@/components/blood-bank/BloodBankStockCard';
import { EmptyState } from '@/components/ui/EmptyState';

export default function BloodBanksPage() {
  const { bloodBanks, user } = useAuth();
  const { t } = useLanguage();

  const [selectedGroup, setSelectedGroup] = useState<BloodGroup | 'ALL'>('ALL');
  const [selectedCity, setSelectedCity] = useState('');

  // Unique cities list for filtering
  const allCities = Array.from(new Set(
    LOCATION_DATA.flatMap(s => s.districts.flatMap(d => d.cities))
  )).sort();

  const filteredBanks = bloodBanks.filter(b => {
    if (selectedCity && b.city.toLowerCase() !== selectedCity.toLowerCase()) {
      return false;
    }
    if (selectedGroup !== 'ALL' && b.inventory) {
      const stockMap: Record<BloodGroup, number> = {
        'A+': b.inventory.stock_a_pos,
        'A-': b.inventory.stock_a_neg,
        'B+': b.inventory.stock_b_pos,
        'B-': b.inventory.stock_b_neg,
        'AB+': b.inventory.stock_ab_pos,
        'AB-': b.inventory.stock_ab_neg,
        'O+': b.inventory.stock_o_pos,
        'O-': b.inventory.stock_o_neg,
      };
      // Show banks that have at least 1 unit of required group (or all)
      if ((stockMap[selectedGroup] || 0) <= 0) {
        return false;
      }
    }
    return true;
  });

  return (
    <div className="max-w-7xl mx-auto px-3.5 sm:px-6 lg:px-8 py-6 sm:py-10 space-y-5 sm:space-y-8">
      
      {/* Header */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 sm:gap-4">
        <div className="space-y-1">
          <h1 className="text-xl sm:text-3xl font-black text-zinc-900 dark:text-white flex items-center gap-2">
            <Building2 className="h-6 w-6 sm:h-8 sm:w-8 text-red-600 shrink-0" />
            <span>{t('bloodBanksTitle')}</span>
          </h1>
          <p className="text-xs sm:text-sm text-zinc-500 max-w-2xl">
            {t('bloodBanksSub')}
          </p>
        </div>

        {user?.role === 'blood_bank' ? (
          <Link
            href="/dashboard"
            className="w-full sm:w-auto px-5 py-3 rounded-2xl bg-red-600 hover:bg-red-700 text-white font-extrabold text-xs shadow-md flex items-center justify-center gap-2 transition-all hover:scale-102 cursor-pointer"
          >
            <Building2 className="h-4 w-4 sm:h-5 sm:w-5" />
            <span>{t('manageMyStock')}</span>
          </Link>
        ) : (!user || user?.role === 'admin' || user?.role === 'super_admin') ? (
          <Link
            href="/register?type=blood_bank"
            className="w-full sm:w-auto px-5 py-3 rounded-2xl bg-red-600 hover:bg-red-700 text-white font-extrabold text-xs shadow-md flex items-center justify-center gap-2 transition-all hover:scale-102 cursor-pointer"
          >
            <PlusCircle className="h-4 w-4 sm:h-5 sm:w-5" />
            <span>{t('registerBloodBankBtn')}</span>
          </Link>
        ) : null}
      </div>

      {/* Stock Filter Bar */}
      <div className="bg-white dark:bg-zinc-900 rounded-3xl border border-zinc-200 dark:border-zinc-800 p-3.5 sm:p-6 shadow-xs space-y-3.5 sm:space-y-4">
        
        {/* Blood Group Chips Filter */}
        <div>
          <label className="block text-xs font-black uppercase tracking-wider text-zinc-500 mb-2">
            {t('filterByStock')}
          </label>
          <div className="grid grid-cols-3 sm:flex sm:flex-wrap gap-1.5 sm:gap-2">
            <button
              onClick={() => setSelectedGroup('ALL')}
              className={`px-3 py-1.5 sm:px-3.5 rounded-xl text-xs font-bold transition-colors cursor-pointer text-center ${
                selectedGroup === 'ALL' ? 'bg-red-600 text-white shadow-xs font-black' : 'bg-zinc-100 dark:bg-zinc-800 text-zinc-700 dark:text-zinc-300'
              }`}
            >
              {t('allBloodGroups')}
            </button>
            {BLOOD_GROUPS.map(bg => (
              <button
                key={bg}
                onClick={() => setSelectedGroup(bg)}
                className={`px-3 py-1.5 sm:px-3.5 rounded-xl text-xs font-black transition-colors cursor-pointer text-center ${
                  selectedGroup === bg ? 'bg-red-600 text-white shadow-xs' : 'bg-zinc-100 dark:bg-zinc-800 text-zinc-700 dark:text-zinc-300'
                }`}
              >
                {bg} Stock
              </button>
            ))}
          </div>
        </div>

        {/* City Select */}
        <div className="pt-2 border-t border-zinc-100 dark:border-zinc-800 max-w-md space-y-1">
          <label className="block text-xs font-bold text-zinc-600 dark:text-zinc-400">
            {t('filterByCity')}
          </label>
          <div className="flex items-center gap-2">
            <select
              value={selectedCity}
              onChange={(e) => setSelectedCity(e.target.value)}
              className="flex-1 px-3 py-2.5 sm:py-2 text-xs font-bold rounded-xl bg-zinc-50 dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700 text-zinc-900 dark:text-zinc-100"
            >
              <option value="">{t('allCities')}</option>
              {allCities.map(c => (
                <option key={c} value={c}>{c}</option>
              ))}
            </select>

            <button
              type="button"
              onClick={() => {
                if (navigator.geolocation) {
                  navigator.geolocation.getCurrentPosition(
                    () => setSelectedCity('Jaipur'),
                    () => setSelectedCity('Jaipur')
                  );
                } else {
                  setSelectedCity('Jaipur');
                }
              }}
              className="px-3 py-2.5 sm:py-2 text-xs font-black rounded-xl bg-red-50 dark:bg-red-950/60 text-red-600 dark:text-red-400 border border-red-200 dark:border-red-900/60 hover:bg-red-100 shrink-0 flex items-center gap-1 transition-colors cursor-pointer"
            >
              <MapPin className="h-3.5 w-3.5" /> {t('nearMe')}
            </button>
          </div>
        </div>

      </div>

      {/* Results Grid */}
      {filteredBanks.length === 0 ? (
        <EmptyState
          icon={Building2}
          title={t('noBanksFound')}
          description={t('noBanksDesc')}
          actionLabel={t('clearFilter')}
          onAction={() => {
            setSelectedGroup('ALL');
            setSelectedCity('');
          }}
        />
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5 sm:gap-6">
          {filteredBanks.map((b) => (
            <BloodBankStockCard
              key={b.id}
              bloodBank={b}
              selectedGroupFilter={selectedGroup !== 'ALL' ? selectedGroup : undefined}
            />
          ))}
        </div>
      )}

    </div>
  );
}
