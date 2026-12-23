'use client';

import React from 'react';
import Link from 'next/link';
import { 
  ShieldCheck, 
  MapPin, 
  Clock, 
  PhoneCall, 
  MessageCircle, 
  MessageSquare,
  CheckCircle2,
  Lock,
  Sparkles,
  UserPlus
} from 'lucide-react';
import { useRouter } from 'next/navigation';
import { DonorProfile } from '@/types/database';
import { useLanguage } from '@/lib/language-context';
import { useAuth } from '@/lib/auth-context';
import { maskName } from '@/lib/utils';

interface DonorCardProps {
  donor: DonorProfile;
  matchScore?: number;
  matchReasons?: string[];
}

export function DonorCard({ donor, matchScore, matchReasons }: DonorCardProps) {
  const router = useRouter();
  const { t } = useLanguage();
  const { user, connections, createOrGetConnection, sendConnectionRequest } = useAuth();
  const profile = donor.profile;

  const isMe = user?.id === donor.id;
  const existingConn = user
    ? connections.find(c =>
        (c.requester_id === user.id && c.donor_id === donor.id) ||
        (c.requester_id === donor.id && c.donor_id === user.id)
      )
    : undefined;
  const isConnected = existingConn?.status === 'ACCEPTED';

  const canSeePhone = Boolean(
    user &&
    profile?.phone &&
    profile.phone.trim() !== '' &&
    (donor.privacy_show_phone || isConnected || isMe)
  );
  const cleanPhone = canSeePhone && profile?.phone ? profile.phone.replace(/[^0-9+]/g, '') : '';

  const displayName = user
    ? (profile?.full_name || 'Voluntary Donor')
    : maskName(profile?.full_name || 'Voluntary Donor', false);

  const whatsappMessage = encodeURIComponent(
    `Namaste ${profile?.full_name || 'Donor'}, I found your voluntary blood donor profile on RakhtDaan for ${donor.blood_group} blood in ${profile?.city || 'the area'}. Are you currently available for emergency blood donation? Thank you!`
  );

  const whatsappUrl = cleanPhone ? `https://wa.me/${cleanPhone.replace('+', '')}?text=${whatsappMessage}` : '#';

  const handleInAppChat = () => {
    if (!user) {
      router.push('/login?redirect=/find-donors');
      return;
    }
    const conn = createOrGetConnection(donor.id);
    router.push(`/messages?connId=${conn.id}`);
  };

  const handleConnectRequest = () => {
    if (!user) {
      router.push('/login?redirect=/find-donors');
      return;
    }
    const conn = sendConnectionRequest(donor.id);
    if (conn) {
      router.push(`/messages?connId=${conn.id}`);
    }
  };

  return (
    <div className="bg-white dark:bg-zinc-900 rounded-2xl sm:rounded-3xl border border-zinc-200/80 dark:border-zinc-800 p-3.5 sm:p-5 shadow-xs hover:shadow-md hover:border-red-400 dark:hover:border-red-600 transition-all flex flex-col justify-between relative overflow-hidden">
      
      {/* Top Accent Strip */}
      <div className="absolute top-0 left-0 right-0 h-1 bg-gradient-to-r from-red-600 via-rose-500 to-red-600" />

      <div className="space-y-3 sm:space-y-4">
        {/* Top Row: Blood Group + Name + Location */}
        <div className="flex items-start justify-between gap-2 pt-1">
          <div className="flex items-center gap-2.5 sm:gap-3 min-w-0">
            {/* Avatar */}
            <div className="relative shrink-0">
              <div className="h-10 w-10 sm:h-14 sm:w-14 rounded-xl sm:rounded-2xl bg-red-50 dark:bg-red-950 text-red-700 dark:text-red-300 font-black text-sm sm:text-xl flex items-center justify-center border border-red-200 dark:border-red-900 shadow-xs overflow-hidden">
                {profile?.avatar_url ? (
                  <img src={profile.avatar_url} alt={displayName} className="h-full w-full object-cover" />
                ) : (
                  displayName[0] || 'D'
                )}
              </div>
              {donor.verification_status === 'VERIFIED' && (
                <div className="absolute -bottom-1 -right-1 bg-emerald-500 text-white rounded-full p-0.5 shadow-xs" title={t('verifiedBadge')}>
                  <ShieldCheck className="h-3 w-3 sm:h-4 sm:w-4" />
                </div>
              )}
            </div>

            {/* Name and City */}
            <div className="min-w-0 pr-1">
              <h3 className="text-sm sm:text-base font-black text-zinc-900 dark:text-zinc-100 flex items-center gap-1.5 leading-tight truncate">
                <span className="truncate">{displayName}</span>
                {isMe && (
                  <span className="px-1.5 py-0.5 rounded bg-zinc-200 dark:bg-zinc-700 text-zinc-700 dark:text-zinc-200 text-[9px] font-black shrink-0">
                    You
                  </span>
                )}
              </h3>
              
              <p className="text-[11px] sm:text-xs font-bold text-zinc-500 dark:text-zinc-400 flex items-center gap-1 mt-0.5">
                <MapPin className="h-3 w-3 text-red-500 shrink-0" />
                <span className="truncate">{profile?.city || 'Jaipur'}, {profile?.state || 'Rajasthan'}</span>
              </p>
              
              {donor.privacy_show_locality && profile?.locality && (
                <span className="text-[10px] text-zinc-400 block font-medium truncate">
                  {profile.locality}
                </span>
              )}
            </div>
          </div>

          {/* Blood Group Badge */}
          <div className="px-2.5 py-1.5 sm:px-3.5 sm:py-2 rounded-xl sm:rounded-2xl bg-red-600 text-white font-black text-base sm:text-xl shadow-md shadow-red-600/20 shrink-0 flex flex-col items-center leading-none">
            <span>{donor.blood_group}</span>
            {matchScore !== undefined && matchScore > 0 && (
              <span className="text-[8px] font-extrabold opacity-90 mt-0.5">{matchScore}% match</span>
            )}
          </div>
        </div>

        {/* Status Badges */}
        <div className="flex flex-wrap items-center gap-1.5 text-[10px] sm:text-xs">
          {donor.availability_status === 'AVAILABLE' && (
            <span className="px-2 py-0.5 sm:px-2.5 sm:py-1 rounded-lg sm:rounded-xl bg-emerald-100 dark:bg-emerald-950 text-emerald-800 dark:text-emerald-300 font-extrabold flex items-center gap-1">
              <CheckCircle2 className="h-3 w-3" />
              {t('availableToday')}
            </span>
          )}
          {donor.availability_status === 'URGENT_ONLY' && (
            <span className="px-2 py-0.5 sm:px-2.5 sm:py-1 rounded-lg sm:rounded-xl bg-amber-100 dark:bg-amber-950 text-amber-800 dark:text-amber-300 font-extrabold flex items-center gap-1">
              <Clock className="h-3 w-3" />
              {t('urgentOnlyBadge')}
            </span>
          )}
          {donor.verification_status === 'VERIFIED' && (
            <span className="px-2 py-0.5 sm:px-2 sm:py-1 rounded-lg sm:rounded-xl bg-blue-50 dark:bg-blue-950 text-blue-700 dark:text-blue-300 font-extrabold">
              ✓ {t('verifiedBadge')}
            </span>
          )}
          {matchReasons && matchReasons.length > 0 && (
            <span className="px-2 py-0.5 rounded-lg bg-rose-50 dark:bg-rose-950/60 text-rose-700 dark:text-rose-300 font-bold flex items-center gap-1">
              <Sparkles className="h-3 w-3" />
              {matchReasons[0]}
            </span>
          )}
        </div>

        {/* Bio if available */}
        {donor.bio && (
          <p className="text-[11px] sm:text-xs text-zinc-600 dark:text-zinc-300 italic bg-zinc-50 dark:bg-zinc-800/50 p-2 sm:p-2.5 rounded-xl border border-zinc-100 dark:border-zinc-800 line-clamp-2">
            &ldquo;{donor.bio}&rdquo;
          </p>
        )}
      </div>

      {/* ACTION BUTTONS: RESPECTING AUTH & PRIVACY RULES */}
      <div className="space-y-1.5 mt-3 sm:mt-4 pt-2.5 sm:pt-3 border-t border-zinc-100 dark:border-zinc-800">
        {!user ? (
          <Link
            href="/login?redirect=/find-donors"
            className="w-full py-2.5 px-3 rounded-xl bg-zinc-900 hover:bg-black dark:bg-zinc-100 dark:text-zinc-900 text-white font-black text-[11px] sm:text-xs flex items-center justify-center gap-1.5 shadow-xs transition-all text-center"
          >
            <Lock className="h-3.5 w-3.5 shrink-0" />
            <span>Log In to Contact Donor</span>
          </Link>
        ) : isMe ? (
          <Link
            href="/dashboard"
            className="w-full py-2.5 px-3 rounded-xl bg-zinc-100 dark:bg-zinc-800 text-zinc-700 dark:text-zinc-300 font-black text-[11px] sm:text-xs flex items-center justify-center gap-1.5 text-center"
          >
            <span>Manage Your Donor Profile</span>
          </Link>
        ) : (
          <>
            {canSeePhone ? (
              <div className="grid grid-cols-2 gap-2">
                <a
                  href={`tel:${cleanPhone}`}
                  className="py-2.5 px-2 rounded-xl sm:rounded-2xl bg-zinc-900 hover:bg-black text-white font-black text-[11px] sm:text-xs flex items-center justify-center gap-1.5 shadow-xs transition-all text-center cursor-pointer"
                >
                  <PhoneCall className="h-3.5 w-3.5 text-emerald-400 shrink-0" />
                  <span>{t('callDonor')}</span>
                </a>

                <a
                  href={whatsappUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="py-2.5 px-2 rounded-xl sm:rounded-2xl bg-[#25D366] hover:bg-[#20ba59] active:scale-95 text-white font-black text-[11px] sm:text-xs flex items-center justify-center gap-1.5 shadow-xs transition-all text-center cursor-pointer"
                >
                  <MessageCircle className="h-3.5 w-3.5 shrink-0" />
                  <span>{t('chatWhatsApp')}</span>
                </a>
              </div>
            ) : (
              <div className="px-2.5 py-1.5 rounded-xl bg-zinc-50 dark:bg-zinc-800/70 border border-zinc-200 dark:border-zinc-700 text-[10px] text-zinc-500 flex items-center gap-1.5">
                <Lock className="h-3 w-3 shrink-0" />
                <span>
                  {existingConn?.status === 'PENDING'
                    ? 'Connection request pending donor approval'
                    : 'Direct phone hidden until connection accepted'}
                </span>
              </div>
            )}

            {existingConn?.status === 'PENDING' ? (
              <Link
                href={`/messages?connId=${existingConn.id}`}
                className="w-full py-2 px-3 rounded-xl bg-amber-500 hover:bg-amber-600 text-white font-black text-[11px] sm:text-xs flex items-center justify-center gap-1.5 shadow-xs transition-all text-center"
              >
                <Clock className="h-3.5 w-3.5 shrink-0" />
                <span>Connection Pending • View</span>
              </Link>
            ) : !donor.privacy_show_phone && !isConnected ? (
              <button
                onClick={handleConnectRequest}
                className="w-full py-2 px-3 rounded-xl bg-red-600 hover:bg-red-700 text-white font-black text-[11px] sm:text-xs flex items-center justify-center gap-1.5 shadow-xs transition-all text-center cursor-pointer active:scale-98"
              >
                <UserPlus className="h-3.5 w-3.5 shrink-0" />
                <span>Send Safe Connection Request</span>
              </button>
            ) : (
              <button
                onClick={handleInAppChat}
                className="w-full py-2 px-3 rounded-xl bg-red-600 hover:bg-red-700 text-white font-black text-[11px] sm:text-xs flex items-center justify-center gap-1.5 shadow-xs transition-all text-center cursor-pointer active:scale-98"
              >
                <MessageSquare className="h-3.5 w-3.5 shrink-0" />
                <span>Chat in RakhtDaan App</span>
              </button>
            )}
          </>
        )}
      </div>

    </div>
  );
}
