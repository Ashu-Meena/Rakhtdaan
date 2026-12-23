'use client';

import React from 'react';
import { Search, RotateCcw, MapPin } from 'lucide-react';
import { BLOOD_GROUPS, POPULAR_CITIES } from '@/lib/constants';
import { useLanguage } from '@/lib/language-context';
import { DonorSearchFilter } from '@/types/database';

interface DonorSearchFiltersProps {
  filters: DonorSearchFilter;
  onChange: (newFilters: DonorSearchFilter) => void;
  smartMatching?: boolean;
  onToggleSmartMatching?: (enabled: boolean) => void;
  onReset: () => void;
}

export function DonorSearchFilters({
  filters,
  onChange,
  onReset
}: DonorSearchFiltersProps) {
  const { t } = useLanguage();

  return (
    <div className="bg-white dark:bg-zinc-900 rounded-2xl sm:rounded-3xl border border-zinc-200/80 dark:border-zinc-800 p-4 sm:p-6 shadow-xs space-y-3.5 sm:space-y-5">
      
      {/* Top Header */}
      <div className="flex items-center justify-between pb-2.5 sm:pb-3 border-b border-zinc-100 dark:border-zinc-800">
        <div className="flex items-center gap-2">
          <div className="h-7 w-7 sm:h-8 sm:w-8 rounded-lg sm:rounded-xl bg-red-100 dark:bg-red-950 text-red-600 flex items-center justify-center font-bold shrink-0">
            <Search className="h-3.5 w-3.5 sm:h-4 sm:w-4" />
          </div>
          <div>
            <h2 className="text-sm sm:text-base font-black text-zinc-900 dark:text-zinc-100 leading-tight">
              Search &amp; Filter Donors
            </h2>
            <span className="text-[10px] sm:text-[11px] text-zinc-500 font-medium hidden sm:inline">Narrow by blood group, city, verification, or availability</span>
          </div>
        </div>

        {(filters.blood_group || filters.city) && (
          <button
            onClick={onReset}
            className="px-2.5 py-1 rounded-lg sm:rounded-xl text-[11px] sm:text-xs font-bold text-red-600 bg-red-50 dark:bg-red-950/60 hover:bg-red-100 flex items-center gap-1 transition-colors shrink-0"
          >
            <RotateCcw className="h-3 w-3" />
            <span>{t('clearFilter')}</span>
          </button>
        )}
      </div>

      {/* 1. SELECT BLOOD GROUP (EASY TAP BUTTONS) */}
      <div className="space-y-1.5">
        <label className="block text-[11px] sm:text-xs font-black uppercase tracking-wider text-zinc-700 dark:text-zinc-300">
          {t('step1SelectGroup')}
        </label>
        <div className="grid grid-cols-4 sm:grid-cols-9 gap-1.5 sm:gap-2">
          <button
            onClick={() => onChange({ ...filters, blood_group: undefined })}
            className={`py-2 sm:py-2.5 px-1 sm:px-2 rounded-xl sm:rounded-2xl text-xs sm:text-xs font-black transition-all flex flex-col items-center justify-center border-2 ${
              !filters.blood_group 
                ? 'bg-red-600 border-red-600 text-white shadow-xs' 
                : 'bg-zinc-100 dark:bg-zinc-800 border-transparent text-zinc-700 dark:text-zinc-300 hover:bg-zinc-200'
            }`}
          >
            <span>{t('all')}</span>
          </button>
          
          {BLOOD_GROUPS.map((bg) => (
            <button
              key={bg}
              onClick={() => onChange({ ...filters, blood_group: bg })}
              className={`py-2 sm:py-2.5 px-1 sm:px-2 rounded-xl sm:rounded-2xl text-xs sm:text-sm font-black transition-all flex flex-col items-center justify-center border-2 ${
                filters.blood_group === bg 
                  ? 'bg-red-600 border-red-600 text-white shadow-xs scale-102' 
                  : 'bg-zinc-100 dark:bg-zinc-800 border-transparent text-zinc-800 dark:text-zinc-200 hover:bg-zinc-200'
              }`}
            >
              <span>{bg}</span>
            </button>
          ))}
        </div>
      </div>

      {/* 2. SELECT OR TYPE CITY / VILLAGE */}
      <div className="pt-2 border-t border-zinc-100 dark:border-zinc-800 space-y-1.5">
        <label className="block text-[11px] sm:text-xs font-black uppercase tracking-wider text-zinc-700 dark:text-zinc-300 flex items-center gap-1.5">
          <MapPin className="h-3.5 w-3.5 text-red-600" />
          {t('cityVillageLabel')}
        </label>

        <div className="flex flex-col sm:flex-row gap-2">
          <div className="flex-1 flex gap-2">
            <input
              type="text"
              placeholder={t('cityPlaceholder')}
              value={filters.city || ''}
              onChange={(e) => onChange({ ...filters, city: e.target.value || undefined })}
              className="w-full px-3.5 py-2.5 sm:py-3 text-xs sm:text-sm font-bold rounded-xl sm:rounded-2xl bg-zinc-50 dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700 text-zinc-900 dark:text-zinc-100 focus:ring-2 focus:ring-red-500"
            />

            <button
              type="button"
              onClick={() => {
                if (navigator.geolocation) {
                  navigator.geolocation.getCurrentPosition(
                    () => {
                      onChange({ ...filters, city: 'Jaipur' });
                    },
                    () => {
                      onChange({ ...filters, city: 'Jaipur' });
                    }
                  );
                } else {
                  onChange({ ...filters, city: 'Jaipur' });
                }
              }}
              className="px-3 sm:px-3.5 py-2.5 sm:py-3 text-xs font-black rounded-xl sm:rounded-2xl bg-red-50 dark:bg-red-950/60 text-red-600 dark:text-red-400 border border-red-200 dark:border-red-900/60 hover:bg-red-100 shrink-0 flex items-center justify-center gap-1 transition-colors cursor-pointer"
              title="Auto-detect location"
            >
              <MapPin className="h-3.5 w-3.5" />
              <span className="whitespace-nowrap">Near Me</span>
            </button>
          </div>

          <select
            value={filters.city || ''}
            onChange={(e) => onChange({ ...filters, city: e.target.value || undefined })}
            className="w-full sm:w-auto px-3.5 py-2.5 sm:py-3 text-xs font-bold rounded-xl sm:rounded-2xl bg-zinc-100 dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700 text-zinc-800 dark:text-zinc-200 shrink-0 cursor-pointer"
          >
            <option value="">{t('popularCities')}</option>
            {POPULAR_CITIES.map(c => (
              <option key={c} value={c}>{c}</option>
            ))}
          </select>
        </div>
      </div>

    </div>
  );
}
