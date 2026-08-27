'use client';

import React, { useState } from 'react';
import { Save } from 'lucide-react';
import { BloodBank } from '@/types/database';
import { Modal } from '@/components/ui/Modal';
import { useAuth } from '@/lib/auth-context';

interface StockUpdateModalProps {
  isOpen: boolean;
  onClose: () => void;
  bloodBank: BloodBank;
}

function StockUpdateForm({ bloodBank, onClose }: { bloodBank: BloodBank; onClose: () => void }) {
  const { updateBloodBankStock } = useAuth();
  const inv = bloodBank.inventory;

  const [stockAPos, setStockAPos] = useState(inv?.stock_a_pos || 0);
  const [stockANeg, setStockANeg] = useState(inv?.stock_a_neg || 0);
  const [stockBPos, setStockBPos] = useState(inv?.stock_b_pos || 0);
  const [stockBNeg, setStockBNeg] = useState(inv?.stock_b_neg || 0);
  const [stockABPos, setStockABPos] = useState(inv?.stock_ab_pos || 0);
  const [stockABNeg, setStockABNeg] = useState(inv?.stock_ab_neg || 0);
  const [stockOPos, setStockOPos] = useState(inv?.stock_o_pos || 0);
  const [stockONeg, setStockONeg] = useState(inv?.stock_o_neg || 0);

  const [wholeBlood, setWholeBlood] = useState(inv?.stock_whole_blood || 0);
  const [platelets, setPlatelets] = useState(inv?.stock_platelets_sdp || 0);
  const [ffp, setFfp] = useState(inv?.stock_ffp || 0);

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    updateBloodBankStock(bloodBank.id, {
      stock_a_pos: stockAPos,
      stock_a_neg: stockANeg,
      stock_b_pos: stockBPos,
      stock_b_neg: stockBNeg,
      stock_ab_pos: stockABPos,
      stock_ab_neg: stockABNeg,
      stock_o_pos: stockOPos,
      stock_o_neg: stockONeg,
      stock_whole_blood: wholeBlood,
      stock_platelets_sdp: platelets,
      stock_ffp: ffp
    });
    onClose();
  };

  return (
    <form onSubmit={handleSave} className="space-y-4 max-h-[75vh] overflow-y-auto pr-1 text-xs">
      
      {/* Blood Groups Stock Grid */}
      <div className="space-y-2">
        <span className="font-extrabold text-zinc-800 dark:text-zinc-200 block text-xs uppercase tracking-wider">
          1. Blood Groups Inventory (Available Units)
        </span>

        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
          
          <div className="p-3 bg-red-50 dark:bg-red-950/40 rounded-xl border border-red-200 dark:border-red-900 space-y-1">
            <span className="font-black text-red-700 dark:text-red-300 block">A+ Positive</span>
            <input
              type="number"
              min="0"
              value={stockAPos}
              onChange={(e) => setStockAPos(parseInt(e.target.value) || 0)}
              className="w-full px-2.5 py-1.5 font-extrabold rounded-lg bg-white dark:bg-zinc-900 border"
            />
          </div>

          <div className="p-3 bg-red-50 dark:bg-red-950/40 rounded-xl border border-red-200 dark:border-red-900 space-y-1">
            <span className="font-black text-red-700 dark:text-red-300 block">A- Negative</span>
            <input
              type="number"
              min="0"
              value={stockANeg}
              onChange={(e) => setStockANeg(parseInt(e.target.value) || 0)}
              className="w-full px-2.5 py-1.5 font-extrabold rounded-lg bg-white dark:bg-zinc-900 border"
            />
          </div>

          <div className="p-3 bg-red-50 dark:bg-red-950/40 rounded-xl border border-red-200 dark:border-red-900 space-y-1">
            <span className="font-black text-red-700 dark:text-red-300 block">B+ Positive</span>
            <input
              type="number"
              min="0"
              value={stockBPos}
              onChange={(e) => setStockBPos(parseInt(e.target.value) || 0)}
              className="w-full px-2.5 py-1.5 font-extrabold rounded-lg bg-white dark:bg-zinc-900 border"
            />
          </div>

          <div className="p-3 bg-red-50 dark:bg-red-950/40 rounded-xl border border-red-200 dark:border-red-900 space-y-1">
            <span className="font-black text-red-700 dark:text-red-300 block">B- Negative</span>
            <input
              type="number"
              min="0"
              value={stockBNeg}
              onChange={(e) => setStockBNeg(parseInt(e.target.value) || 0)}
              className="w-full px-2.5 py-1.5 font-extrabold rounded-lg bg-white dark:bg-zinc-900 border"
            />
          </div>

          <div className="p-3 bg-red-50 dark:bg-red-950/40 rounded-xl border border-red-200 dark:border-red-900 space-y-1">
            <span className="font-black text-red-700 dark:text-red-300 block">AB+ Positive</span>
            <input
              type="number"
              min="0"
              value={stockABPos}
              onChange={(e) => setStockABPos(parseInt(e.target.value) || 0)}
              className="w-full px-2.5 py-1.5 font-extrabold rounded-lg bg-white dark:bg-zinc-900 border"
            />
          </div>

          <div className="p-3 bg-red-50 dark:bg-red-950/40 rounded-xl border border-red-200 dark:border-red-900 space-y-1">
            <span className="font-black text-red-700 dark:text-red-300 block">AB- Negative</span>
            <input
              type="number"
              min="0"
              value={stockABNeg}
              onChange={(e) => setStockABNeg(parseInt(e.target.value) || 0)}
              className="w-full px-2.5 py-1.5 font-extrabold rounded-lg bg-white dark:bg-zinc-900 border"
            />
          </div>

          <div className="p-3 bg-red-50 dark:bg-red-950/40 rounded-xl border border-red-200 dark:border-red-900 space-y-1">
            <span className="font-black text-red-700 dark:text-red-300 block">O+ Positive</span>
            <input
              type="number"
              min="0"
              value={stockOPos}
              onChange={(e) => setStockOPos(parseInt(e.target.value) || 0)}
              className="w-full px-2.5 py-1.5 font-extrabold rounded-lg bg-white dark:bg-zinc-900 border"
            />
          </div>

          <div className="p-3 bg-red-50 dark:bg-red-950/40 rounded-xl border border-red-200 dark:border-red-900 space-y-1">
            <span className="font-black text-red-700 dark:text-red-300 block">O- Negative</span>
            <input
              type="number"
              min="0"
              value={stockONeg}
              onChange={(e) => setStockONeg(parseInt(e.target.value) || 0)}
              className="w-full px-2.5 py-1.5 font-extrabold rounded-lg bg-white dark:bg-zinc-900 border"
            />
          </div>

        </div>
      </div>

      {/* Blood Components Breakdowns */}
      <div className="space-y-2 pt-2 border-t">
        <span className="font-extrabold text-zinc-800 dark:text-zinc-200 block text-xs uppercase tracking-wider">
          2. Component Inventory Breakdowns
        </span>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          <div>
            <label className="block font-bold mb-1">Whole Blood Units</label>
            <input
              type="number"
              min="0"
              value={wholeBlood}
              onChange={(e) => setWholeBlood(parseInt(e.target.value) || 0)}
              className="w-full p-2 rounded-xl border font-bold"
            />
          </div>

          <div>
            <label className="block font-bold mb-1">Platelets (SDP) Units</label>
            <input
              type="number"
              min="0"
              value={platelets}
              onChange={(e) => setPlatelets(parseInt(e.target.value) || 0)}
              className="w-full p-2 rounded-xl border font-bold"
            />
          </div>

          <div>
            <label className="block font-bold mb-1">Fresh Frozen Plasma (FFP)</label>
            <input
              type="number"
              min="0"
              value={ffp}
              onChange={(e) => setFfp(parseInt(e.target.value) || 0)}
              className="w-full p-2 rounded-xl border font-bold"
            />
          </div>
        </div>
      </div>

      <div className="flex items-center justify-end gap-2 pt-3 border-t">
        <button
          type="button"
          onClick={onClose}
          className="px-4 py-2 rounded-xl font-bold text-zinc-600"
        >
          Cancel
        </button>
        <button
          type="submit"
          className="px-5 py-2.5 rounded-xl bg-red-600 hover:bg-red-700 text-white font-black flex items-center gap-1.5 shadow-md"
        >
          <Save className="h-4 w-4" /> Save Stock Inventory
        </button>
      </div>

    </form>
  );
}

export function StockUpdateModal({ isOpen, onClose, bloodBank }: StockUpdateModalProps) {
  if (!isOpen) return null;

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={`Update Stock: ${bloodBank.name}`}
      description="Manage real-time available blood unit inventory for emergency hospital requesters."
      maxWidth="lg"
    >
      <StockUpdateForm key={`${bloodBank.id}-${bloodBank.inventory?.updated_at || ''}`} bloodBank={bloodBank} onClose={onClose} />
    </Modal>
  );
}
