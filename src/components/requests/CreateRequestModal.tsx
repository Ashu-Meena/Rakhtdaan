'use client';

import React, { useState } from 'react';
import { PlusCircle, Building2, User, PhoneCall } from 'lucide-react';
import { BloodGroup, BLOOD_GROUPS } from '@/lib/constants';
import { Modal } from '@/components/ui/Modal';
import { useAuth } from '@/lib/auth-context';
import { useLanguage } from '@/lib/language-context';

interface CreateRequestModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export function CreateRequestModal({ isOpen, onClose }: CreateRequestModalProps) {
  const { user, createBloodRequest } = useAuth();
  const { t } = useLanguage();

  const [patientName, setPatientName] = useState('');
  const [bloodGroup, setBloodGroup] = useState<BloodGroup>('O+');
  const [unitsRequired, setUnitsRequired] = useState(1);
  const [hospitalName, setHospitalName] = useState('');
  const [city, setCity] = useState(user?.city || 'Jaipur');
  const [phone, setPhone] = useState(user?.phone || '');
  const [urgency, setUrgency] = useState<'CRITICAL' | 'URGENT' | 'NORMAL'>('CRITICAL');
  const [additionalNote, setAdditionalNote] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!patientName.trim() || !hospitalName.trim() || !city.trim()) {
      alert("Please fill in all required fields.");
      return;
    }

    createBloodRequest({
      patient_name: patientName.trim(),
      blood_group: bloodGroup,
      units_required: unitsRequired,
      required_date: new Date().toISOString().split('T')[0],
      required_time: urgency === 'CRITICAL' ? 'Immediate' : 'Within 24 Hours',
      hospital_name: hospitalName.trim(),
      state: "Rajasthan",
      district: city,
      city: city.trim(),
      locality: "",
      pincode: "302001",
      urgency: urgency,
      reason_category: "Medical Emergency",
      patient_relationship: "Family / Self",
      additional_info: additionalNote ? `${additionalNote} | Phone: ${phone || user?.phone || 'Contact via App'}` : `Phone: ${phone || user?.phone || 'Contact via App'}`,
      contact_preference: 'PHONE',
      confirmed_accurate: true,
      expires_at: new Date(Date.now() + 48 * 3600 * 1000).toISOString()
    });

    onClose();
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={t('requestModalTitle')}
      description={t('requestModalSub')}
      maxWidth="md"
    >
      <form onSubmit={handleSubmit} className="space-y-3.5 sm:space-y-4 max-h-[75vh] overflow-y-auto pr-1">
        
        {/* 1. Patient Name */}
        <div className="space-y-1">
          <label className="block text-xs font-black text-zinc-800 dark:text-zinc-200">
            {t('patientNameLabel')}
          </label>
          <div className="relative">
            <User className="h-4 w-4 text-zinc-400 absolute left-3 top-3.5" />
            <input
              type="text"
              required
              placeholder={t('patientNamePlaceholder')}
              value={patientName}
              onChange={(e) => setPatientName(e.target.value)}
              className="w-full pl-9 pr-3 py-2.5 sm:py-3 text-xs sm:text-sm font-bold rounded-2xl bg-zinc-50 dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700 text-zinc-900 dark:text-zinc-100 focus:ring-2 focus:ring-red-500"
            />
          </div>
        </div>

        {/* 2. Blood Group (Big Visual Pills) */}
        <div className="space-y-1.5">
          <label className="block text-xs font-black text-zinc-800 dark:text-zinc-200">
            {t('bloodGroupNeededLabel')}
          </label>
          <div className="grid grid-cols-4 gap-1.5 sm:gap-2">
            {BLOOD_GROUPS.map((bg) => (
              <button
                type="button"
                key={bg}
                onClick={() => setBloodGroup(bg)}
                className={`py-2 sm:py-2.5 rounded-xl sm:rounded-2xl font-black text-xs sm:text-sm transition-all border-2 cursor-pointer ${
                  bloodGroup === bg 
                    ? 'bg-red-600 border-red-600 text-white shadow-md scale-102' 
                    : 'bg-zinc-100 dark:bg-zinc-800 border-transparent text-zinc-800 dark:text-zinc-200 hover:bg-zinc-200'
                }`}
              >
                {bg}
              </button>
            ))}
          </div>
        </div>

        {/* 3. Units & Urgency */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div className="space-y-1">
            <label className="block text-xs font-black text-zinc-800 dark:text-zinc-200">
              {t('unitsLabel')}
            </label>
            <div className="flex items-center gap-1.5 sm:gap-2">
              {[1, 2, 3, 4].map((num) => (
                <button
                  type="button"
                  key={num}
                  onClick={() => setUnitsRequired(num)}
                  className={`flex-1 py-2 sm:py-2.5 rounded-xl font-black text-xs border-2 cursor-pointer transition-all ${
                    unitsRequired === num 
                      ? 'bg-zinc-900 dark:bg-white text-white dark:text-zinc-900 border-zinc-900 dark:border-white shadow-xs' 
                      : 'bg-zinc-100 dark:bg-zinc-800 border-transparent text-zinc-700 dark:text-zinc-300'
                  }`}
                >
                  {num} Unit
                </button>
              ))}
            </div>
          </div>

          <div className="space-y-1">
            <label className="block text-xs font-black text-zinc-800 dark:text-zinc-200">
              {t('urgencyLabel')}
            </label>
            <select
              value={urgency}
              onChange={(e) => setUrgency(e.target.value as 'CRITICAL' | 'URGENT' | 'NORMAL')}
              className="w-full px-3 py-2.5 sm:py-3 text-xs sm:text-sm font-bold rounded-2xl bg-zinc-50 dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700 text-zinc-900 dark:text-zinc-100"
            >
              <option value="CRITICAL">🔴 {t('urgencyCritical')}</option>
              <option value="URGENT">🟡 {t('urgencyUrgent')}</option>
              <option value="NORMAL">🔵 {t('urgencyNormal')}</option>
            </select>
          </div>
        </div>

        {/* 4. Hospital & City */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div className="space-y-1">
            <label className="block text-xs font-black text-zinc-800 dark:text-zinc-200">
              {t('hospitalLabel')}
            </label>
            <div className="relative">
              <Building2 className="h-4 w-4 text-zinc-400 absolute left-3 top-3.5" />
              <input
                type="text"
                required
                placeholder={t('hospitalPlaceholder')}
                value={hospitalName}
                onChange={(e) => setHospitalName(e.target.value)}
                className="w-full pl-9 pr-3 py-2.5 sm:py-3 text-xs sm:text-sm font-bold rounded-2xl bg-zinc-50 dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700 text-zinc-900 dark:text-zinc-100"
              />
            </div>
          </div>

          <div className="space-y-1">
            <label className="block text-xs font-black text-zinc-800 dark:text-zinc-200">
              {t('cityLabel')}
            </label>
            <input
              type="text"
              required
              placeholder={t('cityModalPlaceholder')}
              value={city}
              onChange={(e) => setCity(e.target.value)}
              className="w-full px-3 py-2.5 sm:py-3 text-xs sm:text-sm font-bold rounded-2xl bg-zinc-50 dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700 text-zinc-900 dark:text-zinc-100"
            />
          </div>
        </div>

        {/* 5. Contact Phone Number */}
        <div className="space-y-1">
          <label className="block text-xs font-black text-zinc-800 dark:text-zinc-200">
            {t('phoneLabel')}
          </label>
          <div className="relative">
            <PhoneCall className="h-4 w-4 text-zinc-400 absolute left-3 top-3.5" />
            <input
              type="tel"
              required
              placeholder={t('phonePlaceholder')}
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              className="w-full pl-9 pr-3 py-2.5 sm:py-3 text-xs sm:text-sm font-bold rounded-2xl bg-zinc-50 dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700 text-zinc-900 dark:text-zinc-100"
            />
          </div>
        </div>

        {/* Additional Note (Optional) */}
        <div className="space-y-1">
          <label className="block text-[11px] font-bold text-zinc-500">
            {t('noteLabel')}
          </label>
          <input
            type="text"
            placeholder={t('notePlaceholder')}
            value={additionalNote}
            onChange={(e) => setAdditionalNote(e.target.value)}
            className="w-full px-3 py-2.5 text-xs sm:text-sm font-semibold rounded-2xl bg-zinc-50 dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700 text-zinc-900 dark:text-zinc-100"
          />
        </div>

        {/* Action Buttons */}
        <div className="pt-2 flex items-center justify-end gap-2 border-t border-zinc-100 dark:border-zinc-800">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-3 rounded-2xl text-xs font-bold text-zinc-600 dark:text-zinc-400 hover:bg-zinc-100 dark:hover:bg-zinc-800 cursor-pointer"
          >
            {t('cancel')}
          </button>
          <button
            type="submit"
            className="flex-1 sm:flex-none px-6 py-3.5 rounded-2xl bg-red-600 hover:bg-red-700 active:scale-95 text-white font-black text-xs sm:text-sm shadow-lg shadow-red-600/30 flex items-center justify-center gap-2 transition-all cursor-pointer"
          >
            <PlusCircle className="h-4 w-4 sm:h-5 sm:w-5" />
            <span>{t('publishRequest')}</span>
          </button>
        </div>

      </form>
    </Modal>
  );
}
