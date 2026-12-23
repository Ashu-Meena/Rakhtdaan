'use client';

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import { Calendar, MapPin, Clock, Building2, CheckCircle2, UserPlus, Droplet, PlusCircle, ShieldCheck } from 'lucide-react';
import { useAuth } from '@/lib/auth-context';
import { useLanguage } from '@/lib/language-context';
import { formatDate } from '@/lib/utils';
import { Badge } from '@/components/ui/Badge';
import { Modal } from '@/components/ui/Modal';
import { BloodGroup, BLOOD_GROUPS } from '@/lib/constants';
import { Campaign } from '@/types/database';

export default function CampaignsPage() {
  const router = useRouter();
  const { campaigns, campaignRegistrations, user, donorProfile, createCampaign, registerForCampaign } = useAuth();
  const { t } = useLanguage();
  
  const [selectedCampaign, setSelectedCampaign] = useState<Campaign | null>(null);
  const [regName, setRegName] = useState(user?.full_name || '');
  const [regPhone, setRegPhone] = useState(user?.phone || '');
  const [regGroup, setRegGroup] = useState<BloodGroup>(donorProfile?.blood_group || 'O+');
  const [regError, setRegError] = useState('');
  const [successMsg, setSuccessMsg] = useState(false);

  // Host Camp Modal State
  const [hostModalOpen, setHostModalOpen] = useState(false);
  const [campTitle, setCampTitle] = useState('');
  const [campVenue, setCampVenue] = useState('');
  const [campCity, setCampCity] = useState(user?.city || 'Jaipur');
  const [campState, setCampState] = useState(user?.state || 'Rajasthan');
  const [campDate, setCampDate] = useState(new Date().toISOString().split('T')[0]);
  const [campStartTime, setCampStartTime] = useState('09:00 AM');
  const [campEndTime, setCampEndTime] = useState('05:00 PM');
  const [campDesc, setCampDesc] = useState('');
  const [campTargetUnits, setCampTargetUnits] = useState(50);

  const isOrganizer = user?.role === 'blood_bank' || user?.role === 'admin' || user?.role === 'super_admin';
  const canRsvp = !user || user.role === 'user' || user.role === 'donor';

  const handleOpenRegister = (c: Campaign) => {
    if (!user) {
      router.push('/login?redirect=/campaigns');
      return;
    }
    if (!canRsvp) return;
    setSelectedCampaign(c);
    setRegName(user?.full_name || '');
    setRegPhone(user?.phone || '');
    setRegGroup(donorProfile?.blood_group || 'O+');
    setRegError('');
    setSuccessMsg(false);
  };

  const handleRegisterSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedCampaign) return;
    setRegError('');

    const res = registerForCampaign(selectedCampaign.id, {
      fullName: regName,
      phone: regPhone,
      bloodGroup: regGroup
    });

    if (!res.success) {
      setRegError(res.error || 'Unable to register for this blood drive.');
      return;
    }

    setSuccessMsg(true);
    setTimeout(() => {
      setSelectedCampaign(null);
      setSuccessMsg(false);
    }, 1500);
  };

  const handleHostCampaignSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    createCampaign({
      title: campTitle,
      organizer_name: user?.full_name || 'Hospital Blood Bank',
      venue: campVenue,
      city: campCity,
      district: campCity,
      state: campState,
      drive_date: campDate,
      start_time: campStartTime,
      end_time: campEndTime,
      description: campDesc,
      blood_groups_needed: ['A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-'],
      registration_count: 0,
      status: 'UPCOMING'
    });
    setHostModalOpen(false);
    setCampTitle('');
    setCampVenue('');
    setCampDesc('');
  };

  return (
    <div className="max-w-7xl mx-auto px-3.5 sm:px-6 lg:px-8 py-6 sm:py-10 space-y-5 sm:space-y-8">
      
      {/* Header with Role Actions */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 sm:gap-4">
        <div className="space-y-1">
          <h1 className="text-xl sm:text-3xl font-black text-zinc-900 dark:text-white flex items-center gap-2">
            <Calendar className="h-6 w-6 sm:h-8 sm:w-8 text-red-600 shrink-0" />
            <span>{t('campaignsTitle')}</span>
          </h1>
          <p className="text-xs sm:text-sm text-zinc-500 max-w-2xl">
            {t('campaignsSub')}
          </p>
        </div>

        {isOrganizer && (
          <button
            onClick={() => setHostModalOpen(true)}
            className="w-full sm:w-auto px-5 py-3 rounded-2xl bg-red-600 hover:bg-red-700 text-white font-black text-xs shadow-md flex items-center justify-center gap-2 transition-all hover:scale-102 cursor-pointer"
          >
            <PlusCircle className="h-4 w-4 sm:h-5 sm:w-5" />
            <span>Host Blood Donation Drive</span>
          </button>
        )}
      </div>

      {/* Campaigns Grid */}
      {campaigns.length === 0 && (
        <div className="flex flex-col items-center justify-center py-16 sm:py-24 px-4 text-center space-y-5">
          <div className="h-16 w-16 rounded-3xl bg-red-100 dark:bg-red-950 flex items-center justify-center">
            <Calendar className="h-8 w-8 text-red-500" />
          </div>
          <div className="space-y-2 max-w-md">
            <h3 className="text-lg sm:text-xl font-black text-zinc-800 dark:text-white">
              No Upcoming Campaigns Yet
            </h3>
            <p className="text-xs sm:text-sm text-zinc-500 dark:text-zinc-400">
              {isOrganizer
                ? 'Be the first to host a community blood donation drive! Click the button above to schedule one.'
                : 'No blood donation drives are scheduled right now. Check back soon or register as a donor to get notified when one is announced near you.'}
            </p>
          </div>
          {isOrganizer ? (
            <button
              onClick={() => setHostModalOpen(true)}
              className="px-6 py-3 rounded-2xl bg-red-600 hover:bg-red-700 text-white font-black text-xs shadow-md flex items-center gap-2 transition-all hover:scale-102 cursor-pointer"
            >
              <PlusCircle className="h-4 w-4" />
              Host the First Drive
            </button>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 w-full max-w-sm text-xs">
              <div className="p-3 bg-white dark:bg-zinc-900 rounded-2xl border border-zinc-200 dark:border-zinc-800 text-left space-y-1">
                <span className="font-black text-zinc-800 dark:text-zinc-200 block">📍 Rajasthan</span>
                <span className="text-zinc-500">Campaigns typically held quarterly in Jaipur, Jodhpur &amp; Udaipur</span>
              </div>
              <div className="p-3 bg-white dark:bg-zinc-900 rounded-2xl border border-zinc-200 dark:border-zinc-800 text-left space-y-1">
                <span className="font-black text-zinc-800 dark:text-zinc-200 block">🔔 Stay Updated</span>
                <span className="text-zinc-500">Register as a donor to receive alerts when drives are posted near you</span>
              </div>
            </div>
          )}
        </div>
      )}

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 sm:gap-6">
        {campaigns.map((c) => {
          const isClosedDrive = c.status === 'COMPLETED' || c.status === 'CANCELLED';
          const isRegistered = Boolean(
            user && campaignRegistrations.some(r => r.campaign_id === c.id && (r.user_id === user.id || (user.phone && r.phone === user.phone)))
          );
          const regsForCamp = campaignRegistrations.filter(r => r.campaign_id === c.id).length;
          const totalCount = Math.max(c.registration_count || 0, regsForCamp);

          return (
            <div key={c.id} className="bg-white dark:bg-zinc-900 rounded-3xl border border-zinc-200 dark:border-zinc-800 overflow-hidden shadow-xs space-y-3.5 p-4 sm:p-6 flex flex-col justify-between">
              <div className="space-y-2.5">
                <div className="flex justify-between items-start gap-2">
                  <div>
                    <Badge
                      variant={
                        c.status === 'UPCOMING'
                          ? 'info'
                          : c.status === 'ONGOING'
                            ? 'success'
                            : c.status === 'CANCELLED'
                              ? 'danger'
                              : 'default'
                      }
                      size="sm"
                    >
                      {c.status}
                    </Badge>
                    <h3 className="text-base sm:text-xl font-black text-zinc-900 dark:text-white mt-1.5 leading-tight">{c.title}</h3>
                  </div>
                  <span className="px-2.5 py-1 bg-red-100 text-red-700 dark:bg-red-950 dark:text-red-300 font-extrabold text-[10px] sm:text-xs rounded-xl shrink-0">
                    {formatDate(c.drive_date)}
                  </span>
                </div>

                <p className="text-xs text-zinc-600 dark:text-zinc-300 leading-relaxed line-clamp-3">{c.description}</p>

                <div className="space-y-1.5 text-xs text-zinc-500 pt-2 border-t border-zinc-100 dark:border-zinc-800">
                  <p className="flex items-center gap-1.5 font-semibold text-zinc-700 dark:text-zinc-300">
                    <MapPin className="h-3.5 w-3.5 text-red-500 shrink-0" />
                    <span className="truncate">{c.venue}, {c.city}, {c.state}</span>
                  </p>
                  <p className="flex items-center gap-1.5">
                    <Clock className="h-3.5 w-3.5 text-zinc-400 shrink-0" />
                    <span className="truncate">{t('driveDate')}: {c.start_time} - {c.end_time}</span>
                  </p>
                  <p className="flex items-center gap-1.5">
                    <Building2 className="h-3.5 w-3.5 text-zinc-400 shrink-0" />
                    <span className="truncate">{t('organizedBy')}: {c.organizer_name}</span>
                  </p>
                </div>
              </div>

              <div className="pt-3 flex items-center justify-between border-t border-zinc-100 dark:border-zinc-800 mt-2 gap-2">
                <span className="text-[11px] sm:text-xs font-bold text-zinc-500 flex items-center gap-1">
                  <Droplet className="h-3.5 w-3.5 text-red-500 shrink-0" />
                  <span>{totalCount} {t('attendingCount')}</span>
                </span>
                
                {isClosedDrive ? (
                  <span className="px-3 py-1.5 bg-zinc-100 dark:bg-zinc-800 text-zinc-500 dark:text-zinc-400 font-bold text-[11px] rounded-xl flex items-center gap-1.5 border border-zinc-200 dark:border-zinc-700">
                    <CheckCircle2 className="h-3.5 w-3.5" />
                    <span>{c.status === 'CANCELLED' ? 'Drive Cancelled' : 'Drive Completed'}</span>
                  </span>
                ) : isRegistered ? (
                  <span className="px-3 sm:px-4 py-2 bg-emerald-100 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-300 font-black text-xs rounded-xl flex items-center gap-1.5 border border-emerald-300 dark:border-emerald-800">
                    <CheckCircle2 className="h-3.5 w-3.5" />
                    <span>{t('alreadyRsvp')}</span>
                  </span>
                ) : canRsvp ? (
                  <button 
                    onClick={() => handleOpenRegister(c)}
                    className="px-3.5 sm:px-4 py-2 bg-red-600 hover:bg-red-700 active:scale-95 text-white font-bold text-xs rounded-xl shadow-xs flex items-center gap-1.5 transition-colors cursor-pointer"
                  >
                    <UserPlus className="h-3.5 w-3.5" />
                    <span>{t('registerForDrive')}</span>
                  </button>
                ) : (
                  <span className="px-3 py-1.5 bg-zinc-100 dark:bg-zinc-800 text-zinc-600 dark:text-zinc-300 font-bold text-[11px] rounded-xl flex items-center gap-1.5 border border-zinc-200 dark:border-zinc-700">
                    <ShieldCheck className="h-3.5 w-3.5 text-zinc-500" />
                    <span>{isOrganizer ? 'Organizer View' : 'Staff View'}</span>
                  </span>
                )}
              </div>
            </div>
          );
        })}
      </div>

      {/* Registration Modal for Donors */}
      <Modal 
        isOpen={Boolean(selectedCampaign)} 
        onClose={() => setSelectedCampaign(null)} 
        title={selectedCampaign ? `${t('registerForDrive')}: ${selectedCampaign.title}` : t('registerForDrive')}
        description={t('campaignsSub')}
      >
        {successMsg ? (
          <div className="p-6 text-center space-y-3">
            <div className="h-12 w-12 rounded-full bg-emerald-100 dark:bg-emerald-950 text-emerald-600 flex items-center justify-center mx-auto">
              <CheckCircle2 className="h-6 w-6" />
            </div>
            <h4 className="text-base font-black text-zinc-900 dark:text-white">{t('alreadyRsvp')}</h4>
            <p className="text-xs text-zinc-500">{t('tagline')}</p>
          </div>
        ) : (
          <form onSubmit={handleRegisterSubmit} className="space-y-3.5 text-xs">
            <div className="space-y-1">
              <label className="block font-black text-zinc-700 dark:text-zinc-300">{t('yourNameLabel')}</label>
              <input
                type="text"
                required
                placeholder={t('yourNamePlaceholder')}
                value={regName}
                onChange={(e) => setRegName(e.target.value)}
                className="w-full px-3 py-2.5 rounded-xl border border-zinc-200 dark:border-zinc-700 bg-zinc-50 dark:bg-zinc-800 font-bold text-zinc-900 dark:text-zinc-100"
              />
            </div>

            <div className="space-y-1">
              <label className="block font-black text-zinc-700 dark:text-zinc-300">{t('yourPhoneLabel')}</label>
              <input
                type="tel"
                required
                placeholder={t('yourPhonePlaceholder')}
                value={regPhone}
                onChange={(e) => setRegPhone(e.target.value)}
                className="w-full px-3 py-2.5 rounded-xl border border-zinc-200 dark:border-zinc-700 bg-zinc-50 dark:bg-zinc-800 font-bold text-zinc-900 dark:text-zinc-100"
              />
            </div>

            <div className="space-y-1">
              <label className="block font-black text-zinc-700 dark:text-zinc-300">{t('selectBloodGroupLabel')}</label>
              <select
                value={regGroup}
                onChange={(e) => setRegGroup(e.target.value as BloodGroup)}
                className="w-full px-3 py-2.5 rounded-xl border border-zinc-200 dark:border-zinc-700 bg-zinc-50 dark:bg-zinc-800 font-bold text-zinc-900 dark:text-zinc-100"
              >
                {BLOOD_GROUPS.map(bg => (
                  <option key={bg} value={bg}>{bg}</option>
                ))}
              </select>
            </div>

            {regError && (
              <p className="p-2.5 rounded-xl bg-red-50 dark:bg-red-950/40 text-red-600 dark:text-red-300 font-bold">
                {regError}
              </p>
            )}

            <div className="pt-2">
              <button
                type="submit"
                className="w-full py-2.5 bg-red-600 hover:bg-red-700 text-white font-black text-xs rounded-xl shadow-md transition-colors cursor-pointer"
              >
                {t('completeRegister')}
              </button>
            </div>
          </form>
        )}
      </Modal>

      {/* Host New Blood Drive Modal for Hospitals / Blood Banks */}
      {isOrganizer && (
        <Modal
          isOpen={hostModalOpen}
          onClose={() => setHostModalOpen(false)}
          title="Schedule & Host a Blood Donation Drive"
          description="Publish details for upcoming community blood donation camps."
        >
          <form onSubmit={handleHostCampaignSubmit} className="space-y-3.5 text-xs max-h-[75vh] overflow-y-auto pr-1">
            <div className="space-y-1">
              <label className="block font-black text-zinc-700 dark:text-zinc-300">Campaign / Drive Title *</label>
              <input
                type="text"
                required
                placeholder="e.g. Rotary Mega Voluntary Blood Donation Camp"
                value={campTitle}
                onChange={(e) => setCampTitle(e.target.value)}
                className="w-full px-3 py-2.5 rounded-xl border border-zinc-200 dark:border-zinc-700 bg-zinc-50 dark:bg-zinc-800 font-bold"
              />
            </div>

            <div className="space-y-1">
              <label className="block font-black text-zinc-700 dark:text-zinc-300">Venue / Address *</label>
              <input
                type="text"
                required
                placeholder="e.g. City Community Hall, JLN Marg"
                value={campVenue}
                onChange={(e) => setCampVenue(e.target.value)}
                className="w-full px-3 py-2.5 rounded-xl border border-zinc-200 dark:border-zinc-700 bg-zinc-50 dark:bg-zinc-800 font-bold"
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1">
                <label className="block font-black text-zinc-700 dark:text-zinc-300">City *</label>
                <input
                  type="text"
                  required
                  value={campCity}
                  onChange={(e) => setCampCity(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl border dark:bg-zinc-800 font-bold"
                />
              </div>
              <div className="space-y-1">
                <label className="block font-black text-zinc-700 dark:text-zinc-300">State *</label>
                <input
                  type="text"
                  required
                  value={campState}
                  onChange={(e) => setCampState(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl border dark:bg-zinc-800 font-bold"
                />
              </div>
            </div>

            <div className="grid grid-cols-3 gap-3">
              <div className="space-y-1">
                <label className="block font-black text-zinc-700 dark:text-zinc-300">Date *</label>
                <input
                  type="date"
                  required
                  value={campDate}
                  onChange={(e) => setCampDate(e.target.value)}
                  className="w-full px-2 py-2 rounded-xl border dark:bg-zinc-800 font-bold text-xs"
                />
              </div>
              <div className="space-y-1">
                <label className="block font-black text-zinc-700 dark:text-zinc-300">Start Time</label>
                <input
                  type="text"
                  value={campStartTime}
                  onChange={(e) => setCampStartTime(e.target.value)}
                  className="w-full px-2 py-2 rounded-xl border dark:bg-zinc-800 font-bold text-xs"
                />
              </div>
              <div className="space-y-1">
                <label className="block font-black text-zinc-700 dark:text-zinc-300">End Time</label>
                <input
                  type="text"
                  value={campEndTime}
                  onChange={(e) => setCampEndTime(e.target.value)}
                  className="w-full px-2 py-2 rounded-xl border dark:bg-zinc-800 font-bold text-xs"
                />
              </div>
            </div>

            <div className="space-y-1">
              <label className="block font-black text-zinc-700 dark:text-zinc-300">Target Units Goal</label>
              <input
                type="number"
                min="10"
                value={campTargetUnits}
                onChange={(e) => setCampTargetUnits(Number(e.target.value))}
                className="w-full px-3 py-2 rounded-xl border dark:bg-zinc-800 font-bold"
              />
            </div>

            <div className="space-y-1">
              <label className="block font-black text-zinc-700 dark:text-zinc-300">Details & Facilities Description</label>
              <textarea
                rows={3}
                placeholder="Doctor supervision, refreshments provided, government donor certificates issued..."
                value={campDesc}
                onChange={(e) => setCampDesc(e.target.value)}
                className="w-full px-3 py-2 rounded-xl border dark:bg-zinc-800 font-bold"
              />
            </div>

            <div className="pt-2">
              <button
                type="submit"
                className="w-full py-3 bg-red-600 hover:bg-red-700 text-white font-black rounded-xl shadow-md transition-all cursor-pointer"
              >
                Publish Blood Donation Camp
              </button>
            </div>
          </form>
        </Modal>
      )}

    </div>
  );
}
