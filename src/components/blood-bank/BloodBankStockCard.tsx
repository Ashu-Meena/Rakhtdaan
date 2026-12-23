'use client';

import React, { useState } from 'react';
import { MapPin, Phone, ShieldCheck, Clock, Edit3 } from 'lucide-react';
import { BloodBank, BloodGroup } from '@/types/database';
import { formatDate } from '@/lib/utils';
import { StockUpdateModal } from './StockUpdateModal';
import { useAuth } from '@/lib/auth-context';
import { useLanguage } from '@/lib/language-context';

interface BloodBankStockCardProps {
  bloodBank: BloodBank;
  selectedGroupFilter?: BloodGroup;
}

export function BloodBankStockCard({ bloodBank, selectedGroupFilter }: BloodBankStockCardProps) {
  const { user } = useAuth();
  const { t } = useLanguage();
  const [updateModalOpen, setUpdateModalOpen] = useState(false);

  const inv = bloodBank.inventory;
  const isOwner =
    user?.role === 'admin' ||
    user?.role === 'super_admin' ||
    (user?.role === 'blood_bank' && user.id === bloodBank.user_id);

  // Map inventory counts to groups
  const stockMap: Record<BloodGroup, number> = {
    'A+': inv?.stock_a_pos || 0,
    'A-': inv?.stock_a_neg || 0,
    'B+': inv?.stock_b_pos || 0,
    'B-': inv?.stock_b_neg || 0,
    'AB+': inv?.stock_ab_pos || 0,
    'AB-': inv?.stock_ab_neg || 0,
    'O+': inv?.stock_o_pos || 0,
    'O-': inv?.stock_o_neg || 0,
  };

  const getStockBadge = (units: number) => {
    if (units === 0) return { count: '0', unitText: 'Units', color: 'text-red-600 dark:text-red-400 font-bold' };
    if (units < 5) return { count: `${units}`, unitText: units === 1 ? 'Unit' : 'Units', color: 'text-amber-600 dark:text-amber-400 font-bold' };
    return { count: `${units}`, unitText: 'Units', color: 'text-emerald-600 dark:text-emerald-400 font-bold' };
  };

  return (
    <div className="bg-white dark:bg-zinc-900 rounded-2xl sm:rounded-3xl border border-zinc-200 dark:border-zinc-800 p-3.5 sm:p-6 shadow-xs space-y-3.5 sm:space-y-6">
      
      {/* Top Details */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 sm:gap-4">
        <div className="space-y-1.5 w-full sm:w-auto min-w-0">
          <div className="flex flex-wrap items-center gap-1.5 sm:gap-2">
            <span className="px-2 sm:px-2.5 py-0.5 rounded-lg bg-red-100 dark:bg-red-950 text-red-700 dark:text-red-300 font-black text-[10px] sm:text-xs">
              {bloodBank.category}
            </span>
            {bloodBank.is_verified && (
              <span className="px-2 sm:px-2.5 py-0.5 rounded-lg bg-emerald-100 dark:bg-emerald-950 text-emerald-800 dark:text-emerald-300 font-extrabold text-[10px] sm:text-xs flex items-center gap-1">
                <ShieldCheck className="h-3.5 w-3.5" /> {t('verifiedCenterBadge')}
              </span>
            )}
          </div>

          <h3 className="text-base sm:text-xl font-black text-zinc-900 dark:text-white leading-tight">
            {bloodBank.name}
          </h3>

          <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-zinc-500 font-medium">
            <span className="flex items-center gap-1">
              <MapPin className="h-3.5 w-3.5 text-zinc-400 shrink-0" />
              <span className="truncate max-w-[280px] sm:max-w-none">{bloodBank.address}, {bloodBank.city}</span>
            </span>
            <span className="flex items-center gap-1">
              <Phone className="h-3.5 w-3.5 text-zinc-400 shrink-0" />
              {bloodBank.phone}
            </span>
            <span className="flex items-center gap-1">
              <Clock className="h-3.5 w-3.5 text-zinc-400 shrink-0" />
              {bloodBank.opening_hours}
            </span>
          </div>
        </div>

        {/* Manager Edit Button */}
        {isOwner && (
          <button
            onClick={() => setUpdateModalOpen(true)}
            className="w-full sm:w-auto px-3.5 py-2 rounded-xl bg-zinc-100 hover:bg-zinc-200 dark:bg-zinc-800 dark:hover:bg-zinc-700 text-xs font-black text-zinc-800 dark:text-zinc-200 flex items-center justify-center gap-1.5 transition-colors cursor-pointer shrink-0"
          >
            <Edit3 className="h-4 w-4" /> {t('manageStock')}
          </button>
        )}
      </div>

      {/* Real-Time Blood Stock Matrix */}
      <div className="space-y-2">
        <div className="flex items-center justify-between">
          <span className="text-[11px] sm:text-xs font-black uppercase tracking-wider text-zinc-700 dark:text-zinc-300">
            {t('unitsStock')}
          </span>
          <span className="text-[10px] text-zinc-400 flex items-center gap-1">
            <Clock className="h-3 w-3" /> {inv?.updated_at ? formatDate(inv.updated_at) : 'Today'}
          </span>
        </div>

        <div className="grid grid-cols-4 sm:grid-cols-8 gap-1.5 sm:gap-2">
          {(Object.keys(stockMap) as BloodGroup[]).map((bg) => {
            const units = stockMap[bg];
            const status = getStockBadge(units);
            const isHighlight = selectedGroupFilter === bg;

            return (
              <div
                key={bg}
                className={`p-1.5 sm:p-3 rounded-xl sm:rounded-2xl text-center border transition-all ${
                  isHighlight 
                    ? 'ring-2 ring-red-600 bg-red-50 dark:bg-red-950/60 border-red-300' 
                    : units > 0 
                      ? 'bg-zinc-50 dark:bg-zinc-800/60 border-zinc-200 dark:border-zinc-700' 
                      : 'bg-red-50/40 dark:bg-red-950/20 border-red-100 dark:border-red-900/30 opacity-70'
                }`}
              >
                <span className="font-black text-xs sm:text-sm text-zinc-900 dark:text-zinc-100 block leading-tight">
                  {bg}
                </span>
                <span className={`text-xs sm:text-sm font-black block leading-tight mt-0.5 ${status.color}`}>
                  {status.count}
                </span>
                <span className="text-[9px] sm:text-[10px] font-bold text-zinc-500 dark:text-zinc-400 block leading-tight">
                  {status.unitText}
                </span>
              </div>
            );
          })}
        </div>

        {/* Component Availability */}
        {inv && (
          <div className="flex flex-wrap items-center gap-1.5 pt-1 text-[10px] sm:text-xs">
            <span className="px-2 py-1 rounded-lg bg-zinc-100 dark:bg-zinc-800 text-zinc-700 dark:text-zinc-300 font-bold">
              Whole Blood: <strong>{inv.stock_whole_blood}</strong>
            </span>
            <span className="px-2 py-1 rounded-lg bg-zinc-100 dark:bg-zinc-800 text-zinc-700 dark:text-zinc-300 font-bold">
              Platelets (SDP): <strong>{inv.stock_platelets_sdp}</strong>
            </span>
            <span className="px-2 py-1 rounded-lg bg-zinc-100 dark:bg-zinc-800 text-zinc-700 dark:text-zinc-300 font-bold">
              FFP: <strong>{inv.stock_ffp}</strong>
            </span>
          </div>
        )}
      </div>

      {/* Contact & Hours Footer */}
      <div className="pt-3 border-t border-zinc-100 dark:border-zinc-800 flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-2.5 text-xs">
        <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-zinc-600 dark:text-zinc-300">
          <span className="font-bold flex items-center gap-1.5 text-emerald-600 dark:text-emerald-400">
            <Phone className="h-4 w-4 shrink-0" /> {bloodBank.phone}
          </span>
          <span className="text-zinc-400"><strong>{bloodBank.opening_hours}</strong></span>
        </div>

        <a
          href={`tel:${bloodBank.phone}`}
          className="px-4 py-2.5 sm:py-2 bg-zinc-900 hover:bg-black dark:bg-zinc-100 dark:text-zinc-900 text-white font-extrabold text-xs rounded-xl text-center shadow-xs cursor-pointer active:scale-95 transition-all"
        >
          {t('callCenter')}
        </a>
      </div>

      {/* Stock Update Modal */}
      {isOwner && (
        <StockUpdateModal
          isOpen={updateModalOpen}
          onClose={() => setUpdateModalOpen(false)}
          bloodBank={bloodBank}
        />
      )}

    </div>
  );
}
