'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { useParams, useRouter } from 'next/navigation';
import { 
  Building2, 
  MapPin, 
  Share2, 
  ArrowLeft,
  AlertTriangle,
  PhoneCall,
  MessageCircle,
  HeartHandshake,
  Heart,
  UserPlus
} from 'lucide-react';
import { useAuth } from '@/lib/auth-context';
import { useLanguage } from '@/lib/language-context';
import { Badge } from '@/components/ui/Badge';
import { Modal } from '@/components/ui/Modal';
import { DonorCard } from '@/components/donors/DonorCard';

export default function RequestDetailPage() {
  const router = useRouter();
  const params = useParams();
  const requestId = params.id as string;
  const { bloodRequests, donorProfiles, donorProfile, respondToRequest, user } = useAuth();
  const { t } = useLanguage();
  const [responding, setResponding] = useState(false);
  const [mustRegisterModal, setMustRegisterModal] = useState(false);

  const request = bloodRequests.find(r => r.id === requestId);

  if (!request) {
    return (
      <div className="max-w-4xl mx-auto px-4 py-16 text-center space-y-4">
        <AlertTriangle className="h-12 w-12 text-amber-500 mx-auto" />
        <h2 className="text-xl font-bold">Blood Request Not Found</h2>
        <p className="text-xs text-zinc-500">The request may have expired or been fulfilled.</p>
        <Link href="/blood-requests" className="px-5 py-2.5 bg-red-600 text-white font-bold text-xs rounded-2xl inline-block">
          {t('backToRequests')}
        </Link>
      </div>
    );
  }

  const phoneMatch = request.additional_info?.match(/Phone:\s*([+0-9\s-]+)/i);
  const phone = phoneMatch ? phoneMatch[1].trim() : '+91 98290 12345';
  const cleanPhone = phone.replace(/[^0-9+]/g, '');

  const shareText = encodeURIComponent(
    `🚨 *URGENT BLOOD NEEDED* 🚨\n\nPatient: ${request.patient_name}\nBlood Group: *${request.blood_group}*\nUnits Required: ${request.units_required} Unit(s)\nHospital: ${request.hospital_name}, ${request.city}\nContact: ${phone}\n\nPlease help or share in your groups!`
  );

  const directWhatsAppUrl = `https://wa.me/${cleanPhone.replace('+', '')}?text=${encodeURIComponent(`Hello, I saw your urgent blood requirement for ${request.patient_name} (${request.blood_group}) at ${request.hospital_name}. I want to help.`)}`;

  const handlePledgeDonation = () => {
    // If not logged in or not registered as donor, prompt to register properly
    if (!user || !donorProfile) {
      setMustRegisterModal(true);
      return;
    }

    setResponding(true);
    respondToRequest(request.id);
    setTimeout(() => {
      router.push('/messages');
    }, 500);
  };

  // Compatible donors nearby
  const compatibleDonors = donorProfiles.filter(d => 
    d.blood_group === request.blood_group && 
    d.availability_status === 'AVAILABLE'
  ).slice(0, 3);

  return (
    <div className="max-w-4xl mx-auto px-3.5 sm:px-6 lg:px-8 py-5 sm:py-8 space-y-5 sm:space-y-6">
      
      {/* Back Button */}
      <Link href="/blood-requests" className="inline-flex items-center gap-1.5 text-xs font-bold text-zinc-500 hover:text-zinc-900 dark:hover:text-white">
        <ArrowLeft className="h-4 w-4" /> {t('backToRequests')}
      </Link>

      {/* Main Request Banner Card */}
      <div className="bg-white dark:bg-zinc-900 rounded-3xl border-2 border-red-500 p-4 sm:p-8 shadow-xl space-y-4 sm:space-y-6">
        
        {/* Top Badges & Urgency */}
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-1.5 sm:gap-2">
            {request.urgency === 'CRITICAL' && (
              <span className="px-2.5 py-0.5 sm:px-3 sm:py-1 rounded-xl bg-red-600 text-white font-black text-[10px] sm:text-xs animate-pulse">
                {t('criticalBadge')}
              </span>
            )}
            {request.urgency === 'URGENT' && (
              <span className="px-2.5 py-0.5 sm:px-3 sm:py-1 rounded-xl bg-amber-500 text-white font-black text-[10px] sm:text-xs">
                {t('urgentBadge')}
              </span>
            )}
            <Badge variant="info" size="sm">{request.reason_category}</Badge>
          </div>

          <div className="px-4 py-1.5 sm:px-5 sm:py-2 rounded-2xl bg-red-600 text-white font-black text-2xl sm:text-3xl shadow-md">
            {request.blood_group}
          </div>
        </div>

        {/* Content Title & Hospital */}
        <div className="space-y-1.5">
          <h1 className="text-xl sm:text-3xl font-black text-zinc-900 dark:text-white leading-tight">
            {request.units_required} {t('unitsNeeded')} ({request.blood_group}) - {request.patient_name}
          </h1>
          <p className="text-xs sm:text-sm font-black text-zinc-700 dark:text-zinc-300 flex items-center gap-1.5">
            <Building2 className="h-4 w-4 sm:h-5 sm:w-5 text-red-600 shrink-0" />
            <span className="truncate">{request.hospital_name}</span>
          </p>
          <p className="text-xs text-zinc-500 dark:text-zinc-400 flex items-center gap-1.5 font-bold">
            <MapPin className="h-3.5 w-3.5 text-zinc-400 shrink-0" />
            <span>{request.city}, {request.state}</span>
          </p>
        </div>

        {/* Primary Pledge & Direct Contact Actions */}
        <div className="space-y-2.5 sm:space-y-3 pt-2">
          <button
            onClick={handlePledgeDonation}
            disabled={responding}
            className="w-full py-3.5 sm:py-4 px-4 rounded-2xl bg-emerald-600 hover:bg-emerald-700 active:scale-98 text-white font-black text-xs sm:text-base flex items-center justify-center gap-2 shadow-lg shadow-emerald-600/30 transition-all cursor-pointer text-center"
          >
            <HeartHandshake className="h-4 w-4 sm:h-5 sm:w-5 shrink-0" />
            <span>{responding ? 'Connecting...' : 'I Can Donate / Respond to Request'}</span>
          </button>

          <div className="grid grid-cols-2 gap-2 sm:gap-3">
            <a
              href={`tel:${cleanPhone}`}
              className="py-3 sm:py-3.5 px-2 sm:px-4 rounded-2xl bg-red-600 hover:bg-red-700 active:scale-95 text-white font-black text-xs sm:text-sm flex items-center justify-center gap-1.5 shadow-md shadow-red-600/20 text-center transition-all cursor-pointer"
            >
              <PhoneCall className="h-3.5 w-3.5 sm:h-4 sm:w-4 shrink-0" />
              <span>{t('callAttendant')}</span>
            </a>

            <a
              href={directWhatsAppUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="py-3 sm:py-3.5 px-2 sm:px-4 rounded-2xl bg-[#25D366] hover:bg-[#20ba59] active:scale-95 text-white font-black text-xs sm:text-sm flex items-center justify-center gap-1.5 shadow-md text-center transition-all cursor-pointer"
            >
              <MessageCircle className="h-3.5 w-3.5 sm:h-4 sm:w-4 shrink-0" />
              <span>{t('chatWhatsApp')}</span>
            </a>
          </div>
        </div>

        {/* Share Button */}
        <div className="pt-3 border-t border-zinc-100 dark:border-zinc-800">
          <a
            href={`https://api.whatsapp.com/send?text=${shareText}`}
            target="_blank"
            rel="noopener noreferrer"
            className="w-full py-2.5 sm:py-3 px-4 rounded-2xl bg-zinc-100 hover:bg-zinc-200 dark:bg-zinc-800 text-zinc-800 dark:text-zinc-200 font-black text-xs flex items-center justify-center gap-2 transition-all cursor-pointer"
          >
            <Share2 className="h-4 w-4 shrink-0" />
            <span>{t('forwardWhatsApp')}</span>
          </a>
        </div>

      </div>

      {/* Recommended Donors Section */}
      <div className="space-y-3 pt-2">
        <h2 className="text-lg sm:text-xl font-black text-zinc-900 dark:text-white">
          {t('findDonorsHeader')} ({request.blood_group})
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-3.5 sm:gap-5">
          {compatibleDonors.map(d => (
            <DonorCard key={d.id} donor={d} />
          ))}
        </div>
      </div>

      {/* Donor Registration Required Modal */}
      <Modal
        isOpen={mustRegisterModal}
        onClose={() => setMustRegisterModal(false)}
        title="Donor Registration Required"
        description="To pledge blood donation and connect directly with hospital attendants, you must register as an official voluntary donor."
      >
        <div className="space-y-5 text-xs">
          <div className="p-4 bg-red-50 dark:bg-red-950/40 rounded-2xl border border-red-200 dark:border-red-900 space-y-2">
            <div className="flex items-center gap-2 text-red-700 dark:text-red-300 font-extrabold text-sm">
              <Heart className="h-5 w-5 shrink-0" />
              <span>Why is Donor Registration Required?</span>
            </div>
            <ul className="space-y-1.5 text-zinc-600 dark:text-zinc-300 leading-relaxed list-disc list-inside">
              <li>Verifies your blood group ({request.blood_group}) compatibility with the patient</li>
              <li>Ensures voluntary medical eligibility (18-65 yrs, &ge; 45kg)</li>
              <li>Enables secure in-app direct chat with the patient attendant</li>
              <li>Protects patient families from commercial touts and spam</li>
            </ul>
          </div>

          <div className="space-y-2.5 pt-1">
            <Link
              href={`/register?type=donor&bg=${request.blood_group}`}
              className="w-full py-3.5 px-4 bg-red-600 hover:bg-red-700 active:scale-98 text-white font-black rounded-2xl flex items-center justify-center gap-2 shadow-lg shadow-red-600/30 text-center transition-all"
            >
              <UserPlus className="h-4 w-4" />
              <span>Register as a Volunteer Donor (1 Minute)</span>
            </Link>

            <Link
              href="/login"
              className="w-full py-3 px-4 bg-zinc-100 hover:bg-zinc-200 dark:bg-zinc-800 text-zinc-800 dark:text-zinc-200 font-bold rounded-2xl flex items-center justify-center gap-2 text-center transition-all"
            >
              <span>Already Registered? Log In Here</span>
            </Link>
          </div>
        </div>
      </Modal>

    </div>
  );
}
