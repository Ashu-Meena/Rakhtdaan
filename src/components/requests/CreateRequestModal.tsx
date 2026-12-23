'use client';

import React, { useState } from 'react';
import { PlusCircle, Building2, User, PhoneCall } from 'lucide-react';
import { BloodGroup, BLOOD_GROUPS, LOCATION_DATA, REASON_CATEGORIES } from '@/lib/constants';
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
  const [state, setState] = useState(user?.state || 'Rajasthan');
  const [district, setDistrict] = useState(user?.district || user?.city || 'Jaipur');
  const [city, setCity] = useState(user?.city || 'Jaipur');
  const [requiredDate, setRequiredDate] = useState(new Date().toISOString().split('T')[0]);
  const [reasonCategory, setReasonCategory] = useState(REASON_CATEGORIES[0]);
  const [relationship, setRelationship] = useState('Family');
  const [phone, setPhone] = useState(user?.phone || '');
  const [urgency, setUrgency] = useState<'CRITICAL' | 'URGENT' | 'NORMAL'>('CRITICAL');
  const [additionalNote, setAdditionalNote] = useState('');
  const [confirmedAccurate, setConfirmedAccurate] = useState(true);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!patientName.trim() || !hospitalName.trim() || !city.trim() || !phone.trim()) {
      alert("Please fill in all required fields including contact mobile number.");
      return;
    }
    if (!confirmedAccurate) {
      alert("Please confirm that the patient blood requirement details are accurate.");
      return;
    }

    const expiryHours = urgency === 'CRITICAL' ? 48 : urgency === 'URGENT' ? 72 : 120;

    createBloodRequest({
      patient_name: patientName.trim(),
      blood_group: bloodGroup,
      units_required: unitsRequired,
      required_date: requiredDate || new Date().toISOString().split('T')[0],
      required_time: urgency === 'CRITICAL' ? 'Immediate' : urgency === 'URGENT' ? 'Within 24 Hours' : 'Within 2-3 Days',
      hospital_name: hospitalName.trim(),
      state: state.trim() || 'Rajasthan',
      district: district.trim() || city.trim(),
      city: city.trim(),
      locality: user?.locality || '',
      pincode: user?.pincode || '',
      urgency: urgency,
      reason_category: reasonCategory,
      patient_relationship: relationship,
      additional_info: additionalNote.trim()
        ? `${additionalNote.trim()} | Phone: ${phone.trim()}`
        : `Phone: ${phone.trim()}`,
      contact_preference: 'PHONE',
      confirmed_accurate: confirmedAccurate,
      expires_at: new Date(Date.now() + expiryHours * 3600 * 1000).toISOString()
    });

    setPatientName('');
    setHospitalName('');
    setAdditionalNote('');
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

        {/* 2. Blood Group */}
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

        {/* 4. Hospital & Required Date */}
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
              Required Date *
            </label>
            <input
              type="date"
              required
              value={requiredDate}
              onChange={(e) => setRequiredDate(e.target.value)}
              className="w-full px-3 py-2.5 sm:py-3 text-xs sm:text-sm font-bold rounded-2xl bg-zinc-50 dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700 text-zinc-900 dark:text-zinc-100"
            />
          </div>
        </div>

        {/* 5. State, District & City */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          <div className="space-y-1">
            <label className="block text-xs font-black text-zinc-800 dark:text-zinc-200">
              State *
            </label>
            <select
              value={state}
              onChange={(e) => setState(e.target.value)}
              className="w-full px-3 py-2.5 text-xs sm:text-sm font-bold rounded-2xl bg-zinc-50 dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700 text-zinc-900 dark:text-zinc-100"
            >
              {LOCATION_DATA.map(s => (
                <option key={s.state} value={s.state}>{s.state}</option>
              ))}
            </select>
          </div>

          <div className="space-y-1">
            <label className="block text-xs font-black text-zinc-800 dark:text-zinc-200">
              District *
            </label>
            <input
              type="text"
              required
              placeholder="e.g. Jaipur"
              value={district}
              onChange={(e) => setDistrict(e.target.value)}
              className="w-full px-3 py-2.5 text-xs sm:text-sm font-bold rounded-2xl bg-zinc-50 dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700 text-zinc-900 dark:text-zinc-100"
            />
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
              className="w-full px-3 py-2.5 text-xs sm:text-sm font-bold rounded-2xl bg-zinc-50 dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700 text-zinc-900 dark:text-zinc-100"
            />
          </div>
        </div>

        {/* 6. Medical Reason & Relationship */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div className="space-y-1">
            <label className="block text-xs font-black text-zinc-800 dark:text-zinc-200">
              Medical Reason *
            </label>
            <select
              value={reasonCategory}
              onChange={(e) => setReasonCategory(e.target.value)}
              className="w-full px-3 py-2.5 text-xs font-bold rounded-2xl bg-zinc-50 dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700 text-zinc-900 dark:text-zinc-100"
            >
              {REASON_CATEGORIES.map(r => (
                <option key={r} value={r}>{r}</option>
              ))}
            </select>
          </div>

          <div className="space-y-1">
            <label className="block text-xs font-black text-zinc-800 dark:text-zinc-200">
              Relationship with Patient
            </label>
            <select
              value={relationship}
              onChange={(e) => setRelationship(e.target.value)}
              className="w-full px-3 py-2.5 text-xs font-bold rounded-2xl bg-zinc-50 dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700 text-zinc-900 dark:text-zinc-100"
            >
              <option value="Self">Self</option>
              <option value="Family">Parent / Sibling / Spouse</option>
              <option value="Relative">Relative</option>
              <option value="Friend">Friend</option>
              <option value="Hospital Staff">Hospital / Blood Bank</option>
            </select>
          </div>
        </div>

        {/* 7. Contact Phone Number */}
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

        {/* Mandatory Accuracy Confirmation */}
        <label className="flex items-start gap-2.5 p-3 rounded-2xl bg-amber-50 dark:bg-amber-950/30 border border-amber-200 dark:border-amber-900 text-xs cursor-pointer">
          <input
            type="checkbox"
            checked={confirmedAccurate}
            onChange={(e) => setConfirmedAccurate(e.target.checked)}
            className="h-4 w-4 mt-0.5 rounded text-red-600 focus:ring-red-500 shrink-0"
          />
          <span className="font-bold text-amber-900 dark:text-amber-200">
            I confirm this is a genuine medical blood requirement and no commercial buying/selling is involved.
          </span>
        </label>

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
