'use client';

import React from 'react';
import Link from 'next/link';
import { 
  Building2, 
  MapPin, 
  Clock, 
  Share2, 
  PhoneCall, 
  MessageCircle, 
  AlertTriangle, 
  User,
  Sparkles,
  MessageSquare,
  ArrowRight,
  Lock,
  CheckCircle2
} from 'lucide-react';
import { useRouter } from 'next/navigation';
import { BloodRequest } from '@/types/database';
import { useLanguage } from '@/lib/language-context';
import { useAuth } from '@/lib/auth-context';
import { CAN_DONATE_TO } from '@/lib/constants';

interface RequestCardProps {
  request: BloodRequest;
  onRespond?: () => void;
}

export function RequestCard({ request }: RequestCardProps) {
  const router = useRouter();
  const { t } = useLanguage();
  const { user, donorProfile, createOrGetConnection } = useAuth();

  const isCritical = request.urgency === 'CRITICAL';
  const isUrgent = request.urgency === 'URGENT';
  const isOwner = user?.id === request.requester_id;
  const isClosed = request.status === 'FULFILLED' || request.status === 'CANCELLED' || request.status === 'EXPIRED';

  const isCompatible = donorProfile?.blood_group 
    ? CAN_DONATE_TO[donorProfile.blood_group]?.includes(request.blood_group)
    : false;

  const phoneMatch = request.additional_info?.match(/Phone:\s*([+0-9\s-]+)/i);
  const rawPhone = (phoneMatch ? phoneMatch[1].trim() : '') || request.requester?.phone || '';
  const cleanPhone = rawPhone ? rawPhone.replace(/[^0-9+]/g, '') : '';
  const canContactDirect = Boolean(user && cleanPhone);
  const visibleAdditionalInfo = request.additional_info
    ? (user
        ? request.additional_info
        : request.additional_info.replace(/Phone:\s*[+0-9\s-]+/gi, 'Phone: Log in to view'))
    : '';

  const shareText = encodeURIComponent(
    `🚨 *URGENT BLOOD NEEDED* 🚨\n\nPatient: ${request.patient_name}\nBlood Group: *${request.blood_group}*\nUnits Required: ${request.units_required} Unit(s)\nHospital: ${request.hospital_name}, ${request.city}\nUrgency: ${isCritical ? 'Immediate Emergency' : 'Within 24 Hours'}${canContactDirect ? `\nContact: ${rawPhone}` : ''}\n\nPlease share in local groups!`
  );

  const whatsappShareUrl = `https://api.whatsapp.com/send?text=${shareText}`;
  const directWhatsAppUrl = cleanPhone
    ? `https://wa.me/${cleanPhone.replace('+', '')}?text=${encodeURIComponent(`Hello, I saw your urgent requirement for ${request.blood_group} blood for ${request.patient_name} at ${request.hospital_name}. I would like to help.`)}`
    : '#';

  const handleInAppChat = () => {
    if (!user) {
      router.push(`/login?redirect=${encodeURIComponent(`/blood-requests/${request.id}`)}`);
      return;
    }
    const conn = createOrGetConnection(request.requester_id, request.id);
    router.push(`/messages?connId=${conn.id}`);
  };

  return (
    <div className={`bg-white dark:bg-zinc-900 rounded-2xl sm:rounded-3xl border ${
      isClosed
        ? 'border-zinc-200 dark:border-zinc-800 opacity-85'
        : isCompatible
          ? 'border-emerald-500 ring-2 ring-emerald-500/20 shadow-md shadow-emerald-500/10'
          : isCritical 
            ? 'border-red-500 shadow-md shadow-red-500/10' 
            : isUrgent 
              ? 'border-amber-400 dark:border-amber-600 shadow-xs' 
              : 'border-zinc-200/80 dark:border-zinc-800 shadow-xs'
    } p-3.5 sm:p-5 relative overflow-hidden flex flex-col justify-between transition-all hover:border-red-500`}>
      
      {/* Top Accent Strip */}
      <div className={`absolute top-0 left-0 right-0 h-1.5 ${
        isClosed
          ? 'bg-emerald-600'
          : isCompatible
            ? 'bg-emerald-500'
            : isCritical 
              ? 'bg-red-600 animate-pulse' 
              : isUrgent 
                ? 'bg-amber-500' 
                : 'bg-blue-500'
      }`} />

      <div className="space-y-2.5 sm:space-y-3 pt-1">
        
        {/* Donor Compatibility Callout Badge */}
        {!isClosed && isCompatible && !isOwner && (
          <div className="px-2.5 py-1 rounded-xl bg-emerald-50 dark:bg-emerald-950/80 text-emerald-800 dark:text-emerald-300 font-extrabold text-[10px] sm:text-[11px] flex items-center gap-1.5 border border-emerald-300 dark:border-emerald-800 w-fit">
            <Sparkles className="h-3.5 w-3.5 text-emerald-600 shrink-0" />
            <span>You Can Save This Patient ({donorProfile?.blood_group} &rarr; {request.blood_group})</span>
          </div>
        )}

        {/* Top Badges & Required Blood Group */}
        <div className="flex items-start justify-between gap-2">
          <div className="flex flex-wrap items-center gap-1.5">
            {isClosed ? (
              <span className="px-2 py-0.5 sm:px-2.5 sm:py-1 rounded-lg sm:rounded-xl bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300 font-black text-[10px] sm:text-xs flex items-center gap-1">
                <CheckCircle2 className="h-3 w-3 sm:h-3.5 sm:w-3.5" />
                {request.status}
              </span>
            ) : isCritical ? (
              <span className="px-2 py-0.5 sm:px-2.5 sm:py-1 rounded-lg sm:rounded-xl bg-red-600 text-white font-black text-[10px] sm:text-xs flex items-center gap-1 animate-pulse">
                <AlertTriangle className="h-3 w-3 sm:h-3.5 sm:w-3.5" />
                {t('criticalBadge')}
              </span>
            ) : isUrgent ? (
              <span className="px-2 py-0.5 sm:px-2.5 sm:py-1 rounded-lg sm:rounded-xl bg-amber-500 text-white font-black text-[10px] sm:text-xs flex items-center gap-1">
                <Clock className="h-3 w-3 sm:h-3.5 sm:w-3.5" />
                {t('urgentBadge')}
              </span>
            ) : (
              <span className="px-2 py-0.5 sm:px-2.5 sm:py-1 rounded-lg sm:rounded-xl bg-blue-100 text-blue-800 dark:bg-blue-950 dark:text-blue-300 font-bold text-[10px] sm:text-xs">
                {t('normalBadge')}
              </span>
            )}
            
            <span className="text-[10px] sm:text-[11px] text-zinc-500 font-bold">
              {request.units_fulfilled}/{request.units_required} Units
            </span>
          </div>

          {/* Blood Group Badge */}
          <div className="px-2.5 py-1 sm:px-3.5 sm:py-1.5 rounded-xl sm:rounded-2xl bg-red-600 text-white font-black text-lg sm:text-2xl shadow-md shadow-red-600/30 shrink-0 flex flex-col items-center leading-none">
            <span>{request.blood_group}</span>
          </div>
        </div>

        {/* Patient and Hospital Name */}
        <div className="space-y-0.5 sm:space-y-1">
          <Link href={`/blood-requests/${request.id}`} className="group inline-flex items-center gap-1.5 max-w-full">
            <User className="h-3.5 w-3.5 sm:h-4 sm:w-4 text-red-600 shrink-0" />
            <h3 className="text-sm sm:text-lg font-black text-zinc-900 dark:text-white group-hover:text-red-600 transition-colors leading-tight truncate">
              {request.patient_name}
            </h3>
          </Link>

          <p className="text-xs font-extrabold text-zinc-700 dark:text-zinc-300 flex items-center gap-1.5">
            <Building2 className="h-3.5 w-3.5 text-red-500 shrink-0" />
            <span className="truncate">{request.hospital_name}</span>
          </p>

          <p className="text-[11px] sm:text-xs font-bold text-zinc-500 dark:text-zinc-400 flex items-center gap-1.5">
            <MapPin className="h-3 w-3 text-zinc-400 shrink-0" />
            <span className="truncate">{request.city}, {request.state}</span>
          </p>
        </div>

        {/* Note if available */}
        {visibleAdditionalInfo && (
          <p className="text-[11px] sm:text-xs text-zinc-600 dark:text-zinc-300 bg-zinc-50 dark:bg-zinc-800/50 p-2 sm:p-2.5 rounded-xl border border-zinc-100 dark:border-zinc-800 line-clamp-2">
            {visibleAdditionalInfo}
          </p>
        )}
      </div>

      {/* Action Buttons */}
      <div className="space-y-2 pt-2.5 sm:pt-4 border-t border-zinc-100 dark:border-zinc-800 mt-2">
        {!user ? (
          <Link
            href={`/login?redirect=${encodeURIComponent(`/blood-requests/${request.id}`)}`}
            className="w-full py-2.5 px-3 rounded-xl bg-zinc-900 hover:bg-black dark:bg-zinc-100 dark:text-zinc-900 text-white text-xs font-black flex items-center justify-center gap-1.5 shadow-xs transition-all text-center"
          >
            <Lock className="h-3.5 w-3.5 shrink-0" />
            <span>Log In to Contact or Pledge</span>
          </Link>
        ) : isOwner ? (
          <Link
            href={`/blood-requests/${request.id}`}
            className="w-full py-2.5 px-3 rounded-xl bg-zinc-900 hover:bg-black dark:bg-zinc-100 dark:text-zinc-900 text-white text-xs font-black flex items-center justify-center gap-1.5 shadow-xs transition-all text-center"
          >
            <span>Manage Your Request</span>
            <ArrowRight className="h-3.5 w-3.5 shrink-0" />
          </Link>
        ) : (
          <>
            {canContactDirect && (
              <div className="grid grid-cols-2 gap-2">
                <a
                  href={`tel:${cleanPhone}`}
                  className="py-2.5 sm:py-3 px-2 sm:px-3 rounded-xl sm:rounded-2xl bg-zinc-900 hover:bg-black dark:bg-zinc-100 dark:hover:bg-white text-white dark:text-zinc-900 text-xs font-black flex items-center justify-center gap-1.5 shadow-xs transition-all active:scale-95 cursor-pointer text-center"
                >
                  <PhoneCall className="h-3.5 w-3.5 text-emerald-400 dark:text-emerald-600 shrink-0" />
                  <span>{t('callNow')}</span>
                </a>

                <a
                  href={directWhatsAppUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="py-2.5 sm:py-3 px-2 sm:px-3 rounded-xl sm:rounded-2xl bg-emerald-600 hover:bg-emerald-700 active:scale-95 text-white text-xs font-black flex items-center justify-center gap-1.5 shadow-xs transition-all cursor-pointer text-center"
                >
                  <MessageCircle className="h-3.5 w-3.5 fill-current shrink-0" />
                  <span>{t('whatsapp')}</span>
                </a>
              </div>
            )}

            <button
              onClick={handleInAppChat}
              className="w-full py-2.5 px-3 rounded-xl bg-red-600 hover:bg-red-700 active:scale-98 text-white font-black text-xs flex items-center justify-center gap-1.5 shadow-xs transition-all cursor-pointer text-center"
            >
              <MessageSquare className="h-3.5 w-3.5 shrink-0" />
              <span>Chat in RakhtDaan App</span>
            </button>
          </>
        )}

        <div className="grid grid-cols-2 gap-2">
          <Link
            href={`/blood-requests/${request.id}`}
            className="py-2 px-3 rounded-xl bg-zinc-100 hover:bg-zinc-200 dark:bg-zinc-800 dark:hover:bg-zinc-700 text-zinc-800 dark:text-zinc-200 text-[11px] font-extrabold flex items-center justify-center gap-1 transition-colors text-center"
          >
            <span>View Details</span>
            <ArrowRight className="h-3 w-3 shrink-0" />
          </Link>

          <a
            href={whatsappShareUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="py-2 px-3 rounded-xl bg-emerald-50 hover:bg-emerald-100 dark:bg-emerald-950/50 dark:hover:bg-emerald-950 text-emerald-700 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-900 text-[11px] font-extrabold flex items-center justify-center gap-1.5 transition-colors cursor-pointer text-center"
          >
            <Share2 className="h-3.5 w-3.5 shrink-0" />
            <span>Share</span>
          </a>
        </div>
      </div>

    </div>
  );
}
