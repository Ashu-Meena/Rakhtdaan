'use client';

import React from 'react';
import Link from 'next/link';
import { Droplet, Heart, ShieldAlert, PhoneCall, CheckCircle2 } from 'lucide-react';
import { EMERGENCY_HELPLINES } from '@/lib/constants';
import { useLanguage } from '@/lib/language-context';
import { useAuth } from '@/lib/auth-context';

export function Footer() {
  const { t } = useLanguage();
  const { user, donorProfile } = useAuth();

  const isBloodBank = user?.role === 'blood_bank';
  const isAdmin = user?.role === 'admin' || user?.role === 'super_admin' || user?.role === 'moderator';
  const isDonor = Boolean(donorProfile) || user?.role === 'donor';

  return (
    <footer className="bg-zinc-950 text-zinc-300 pt-8 sm:pt-12 pb-24 lg:pb-12 border-t border-zinc-800">
      <div className="max-w-7xl mx-auto px-3.5 sm:px-6 lg:px-8 space-y-6 sm:space-y-8">
        
        {/* Top Emergency Action Bar */}
        <div className="bg-zinc-900 rounded-3xl border border-zinc-800 p-4 sm:p-8">
          <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4 sm:gap-6">
            <div className="space-y-1 max-w-xl">
              <span className="text-[10px] sm:text-xs font-black px-2.5 py-0.5 sm:py-1 bg-red-600/20 text-red-400 border border-red-500/30 rounded-lg uppercase tracking-wider">
                {t('hotlinesTitle')}
              </span>
              <h3 className="text-lg sm:text-2xl font-black text-white">
                {t('emergencyHelpFooter')}
              </h3>
              <p className="text-xs text-zinc-400">
                {t('emergencyHelpSub')}
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 sm:gap-3 w-full md:w-auto">
              {EMERGENCY_HELPLINES.map(h => (
                <a
                  key={h.number}
                  href={`tel:${h.number}`}
                  className={`p-3 rounded-2xl ${h.color} flex items-center justify-center gap-2.5 font-black text-xs sm:text-sm shadow-md transition-transform active:scale-95 hover:scale-102 cursor-pointer`}
                >
                  <PhoneCall className="h-4 w-4 shrink-0" />
                  <div className="text-left">
                    <span className="block leading-tight">{h.number}</span>
                    <span className="text-[10px] opacity-90 font-semibold block">{h.title}</span>
                  </div>
                </a>
              ))}
            </div>
          </div>
        </div>

        {/* Quick Links & Info Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8 pt-4">
          
          {/* Brand & Mission */}
          <div className="space-y-3">
            <div className="flex items-center gap-2">
              <div className="h-9 w-9 rounded-xl bg-red-600 text-white flex items-center justify-center font-bold">
                <Droplet className="h-5 w-5 fill-current" />
              </div>
              <span className="text-xl font-black text-white">
                {t('brandName')}
              </span>
            </div>
            <p className="text-xs text-zinc-400 leading-relaxed">
              {t('tagline')}
            </p>
            <div className="flex items-center gap-2 text-xs text-emerald-400 bg-emerald-950/40 border border-emerald-800/60 px-3 py-1.5 rounded-xl w-fit">
              <CheckCircle2 className="h-4 w-4" />
              <span>{t('freeCommunity')}</span>
            </div>
          </div>

          {/* Quick Actions (Role-Tailored) */}
          <div className="space-y-3">
            <h4 className="text-xs font-black uppercase tracking-wider text-zinc-100">
              {t('quickActionsFooter')}
            </h4>
            <ul className="space-y-2 text-xs font-bold text-zinc-400">
              {isBloodBank ? (
                <>
                  <li>
                    <Link href="/dashboard" className="hover:text-white transition-colors flex items-center gap-1.5 text-blue-400">
                      🏥 {t('manageMyStock')}
                    </Link>
                  </li>
                  <li>
                    <Link href="/blood-requests?create=true" className="hover:text-white transition-colors flex items-center gap-1.5 text-red-400">
                      🩸 Post Patient Requirement
                    </Link>
                  </li>
                  <li>
                    <Link href="/campaigns" className="hover:text-white transition-colors flex items-center gap-1.5">
                      📅 Host Blood Drive Camp
                    </Link>
                  </li>
                  <li>
                    <Link href="/find-donors" className="hover:text-white transition-colors flex items-center gap-1.5">
                      🔍 Emergency Donor Outreach
                    </Link>
                  </li>
                </>
              ) : isAdmin ? (
                <>
                  <li>
                    <Link href="/admin" className="hover:text-white transition-colors flex items-center gap-1.5 text-amber-400">
                      🛡️ {t('adminPortalBtn')}
                    </Link>
                  </li>
                  <li>
                    <Link href="/blood-banks" className="hover:text-white transition-colors flex items-center gap-1.5">
                      🏥 {t('bloodBanksNav')}
                    </Link>
                  </li>
                  <li>
                    <Link href="/blood-requests" className="hover:text-white transition-colors flex items-center gap-1.5">
                      📋 {t('bloodRequests')}
                    </Link>
                  </li>
                  <li>
                    <Link href="/find-donors" className="hover:text-white transition-colors flex items-center gap-1.5">
                      🔍 {t('findDonors')}
                    </Link>
                  </li>
                </>
              ) : isDonor ? (
                <>
                  <li>
                    <Link href="/dashboard" className="hover:text-white transition-colors flex items-center gap-1.5 text-emerald-400">
                      🩸 {t('dashboard')} ({donorProfile?.blood_group})
                    </Link>
                  </li>
                  <li>
                    <Link href="/blood-requests" className="hover:text-white transition-colors flex items-center gap-1.5 text-red-400">
                      📋 {t('urgentRequestsTitle')}
                    </Link>
                  </li>
                  <li>
                    <Link href="/blood-banks" className="hover:text-white transition-colors flex items-center gap-1.5">
                      🏥 {t('bloodBanksNav')}
                    </Link>
                  </li>
                  <li>
                    <Link href="/campaigns" className="hover:text-white transition-colors flex items-center gap-1.5">
                      📅 {t('campaignsNav')}
                    </Link>
                  </li>
                </>
              ) : (
                <>
                  <li>
                    <Link href="/find-donors" className="hover:text-white transition-colors flex items-center gap-1.5">
                      🔍 {t('findDonors')}
                    </Link>
                  </li>
                  <li>
                    <Link href="/blood-requests?create=true" className="hover:text-white transition-colors flex items-center gap-1.5 text-red-400">
                      🩸 {t('needBlood')}
                    </Link>
                  </li>
                  <li>
                    <Link href="/blood-banks" className="hover:text-white transition-colors flex items-center gap-1.5">
                      🏥 {t('bloodBanksNav')}
                    </Link>
                  </li>
                  <li>
                    <Link href="/register" className="hover:text-white transition-colors flex items-center gap-1.5">
                      ❤️ {t('register')}
                    </Link>
                  </li>
                </>
              )}
            </ul>
          </div>

          {/* Guidelines */}
          <div className="space-y-3">
            <h4 className="text-xs font-black uppercase tracking-wider text-zinc-100">
              {t('donorInfoFooter')}
            </h4>
            <ul className="space-y-2 text-xs text-zinc-400">
              <li>• {t('ageLabel')}: {t('ageLimit')}</li>
              <li>• {t('weightLabel')}: {t('minWeight')}</li>
              <li>• {t('intervalLabel')}: {t('interval')}</li>
              <li>• {t('hemoLabel')}: {t('hemoglobin')}</li>
            </ul>
          </div>

          {/* Privacy & Trust */}
          <div className="space-y-3">
            <h4 className="text-xs font-black uppercase tracking-wider text-zinc-100">
              {t('privacyTrustFooter')}
            </h4>
            <p className="text-xs text-zinc-400 leading-relaxed">
              {t('privacyText')}
            </p>
            <div className="flex gap-3 text-xs text-zinc-400">
              <Link href="/privacy" className="hover:underline">Privacy Policy</Link>
              <span>•</span>
              <Link href="/terms" className="hover:underline">Terms</Link>
            </div>
          </div>

        </div>

        {/* Mandatory Medical Disclaimer Banner */}
        <div className="p-4 bg-zinc-900/80 rounded-2xl border border-zinc-800/80 text-xs text-zinc-400 flex items-start gap-3">
          <ShieldAlert className="h-5 w-5 text-amber-500 shrink-0 mt-0.5" />
          <div className="space-y-0.5">
            <span className="font-bold text-zinc-200">MEDICAL DISCLAIMER:</span>
            <p className="leading-relaxed">
              {t('disclaimerFooter')}
            </p>
          </div>
        </div>

        {/* Bottom Bar */}
        <div className="pt-4 border-t border-zinc-800 flex flex-col sm:flex-row items-center justify-between text-xs text-zinc-500 gap-2">
          <p>© {new Date().getFullYear()} {t('brandName')}. {t('freeCommunity')}.</p>
          <div className="flex items-center gap-1 text-zinc-400">
            <span>Made with</span>
            <Heart className="h-3.5 w-3.5 text-red-500 fill-current inline" />
            <span>for life saving support</span>
          </div>
        </div>

      </div>
    </footer>
  );
}
