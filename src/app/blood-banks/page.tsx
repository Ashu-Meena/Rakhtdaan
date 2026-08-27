'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { Building2, PlusCircle, MapPin } from 'lucide-react';
import { useAuth } from '@/lib/auth-context';
import { BloodGroup, BLOOD_GROUPS, LOCATION_DATA } from '@/lib/constants';
import { BloodBankStockCard } from '@/components/blood-bank/BloodBankStockCard';
import { EmptyState } from '@/components/ui/EmptyState';

export default function BloodBanksPage() {
  const { bloodBanks } = useAuth();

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
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">
      
      {/* Header */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div className="space-y-1">
          <h1 className="text-3xl font-black text-zinc-900 dark:text-white flex items-center gap-2.5">
            <Building2 className="h-8 w-8 text-red-600" />
            Verified Blood Banks & Real-Time Stock
          </h1>
          <p className="text-sm text-zinc-500 max-w-2xl">
            Directory of licensed government, charitable trust, and Red Cross blood centers showing real-time available stock units.
          </p>
        </div>

        <Link
          href="/register?type=blood_bank"
          className="px-5 py-3 rounded-2xl bg-red-600 hover:bg-red-700 text-white font-extrabold text-xs shadow-md flex items-center gap-2 transition-all hover:scale-102"
        >
          <PlusCircle className="h-5 w-5" />
          Register Blood Bank
        </Link>
      </div>

      {/* Stock Filter Bar */}
      <div className="bg-white dark:bg-zinc-900 rounded-3xl border border-zinc-200 dark:border-zinc-800 p-6 shadow-xs space-y-4">
        
        {/* Blood Group Chips Filter */}
        <div>
          <label className="block text-xs font-black uppercase tracking-wider text-zinc-500 mb-2">
            Filter Blood Banks by Required Group Stock:
          </label>
          <div className="flex flex-wrap gap-2">
            <button
              onClick={() => setSelectedGroup('ALL')}
              className={`px-3.5 py-1.5 rounded-xl text-xs font-bold ${
                selectedGroup === 'ALL' ? 'bg-red-600 text-white shadow-xs font-black' : 'bg-zinc-100 dark:bg-zinc-800 text-zinc-700 dark:text-zinc-300'
              }`}
            >
              All Blood Groups
            </button>
            {BLOOD_GROUPS.map(bg => (
              <button
                key={bg}
                onClick={() => setSelectedGroup(bg)}
                className={`px-3.5 py-1.5 rounded-xl text-xs font-black ${
                  selectedGroup === bg ? 'bg-red-600 text-white shadow-xs' : 'bg-zinc-100 dark:bg-zinc-800 text-zinc-700 dark:text-zinc-300'
                }`}
              >
                {bg} Available
              </button>
            ))}
          </div>
        </div>

        {/* City Select */}
        <div className="pt-2 border-t border-zinc-100 dark:border-zinc-800 max-w-md space-y-1">
          <label className="block text-xs font-bold text-zinc-600 dark:text-zinc-400">
            Filter by City / Location:
          </label>
          <div className="flex items-center gap-2">
            <select
              value={selectedCity}
              onChange={(e) => setSelectedCity(e.target.value)}
              className="flex-1 px-3 py-2 text-xs font-bold rounded-xl bg-zinc-50 dark:bg-zinc-800 border"
            >
              <option value="">All Cities</option>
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
              className="px-3 py-2 text-xs font-black rounded-xl bg-red-50 dark:bg-red-950/60 text-red-600 dark:text-red-400 border border-red-200 dark:border-red-900/60 hover:bg-red-100 shrink-0 flex items-center gap-1 transition-colors"
            >
              <MapPin className="h-3.5 w-3.5" /> Near Me
            </button>
          </div>
        </div>

      </div>

      {/* Results Grid */}
      {filteredBanks.length === 0 ? (
        <EmptyState
          icon={Building2}
          title="No Blood Banks Matching Filters"
          description="Try selecting a different blood group or expanding your location search."
          actionLabel="Clear Filters"
          onAction={() => {
            setSelectedGroup('ALL');
            setSelectedCity('');
          }}
        />
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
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
