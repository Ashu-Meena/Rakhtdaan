'use client';

import React from 'react';
import { Quote, Sparkles, UserPlus, HeartHandshake, Share2, Award } from 'lucide-react';
import Link from 'next/link';
import { useLanguage } from '@/lib/language-context';
import { useAuth } from '@/lib/auth-context';

const STORIES = [
  {
    quote: "When my father needed O-Negative blood urgently during surgery at SMS Jaipur, two registered donors responded within 30 minutes through Raktdaan. Forever grateful!",
    name: "Priya Sharma",
    detail: "Jaipur, Rajasthan",
    tag: "O- Blood Recipient",
  },
  {
    quote: "Being a universal donor (O-ve), I registered on Raktdaan to stay available for emergency requests. Knowing a 15-minute donation saved a life is the best feeling.",
    name: "Ashutosh S.",
    detail: "4 Voluntary Donations",
    tag: "Universal Donor",
  },
  {
    quote: "Simple, transparent, and private. No agent calls, no spam. Just direct connection with real donors when every minute counts.",
    name: "Dr. Meena",
    detail: "Rotary Blood Bank Coordinator",
    tag: "Medical Professional",
  },
  {
    quote: "I got a call at 2 AM — someone needed A+ blood urgently in Jodhpur. I drove over in 20 minutes. That look of relief on the family's face will stay with me forever.",
    name: "Rahul V.",
    detail: "Jodhpur, Rajasthan",
    tag: "A+ Donor",
  },
  {
    quote: "As a nursing student, donating blood was the easiest way to make a real difference. Raktdaan made it so easy to find where I was needed most.",
    name: "Anita K.",
    detail: "Kota, Rajasthan",
    tag: "Student Donor",
  },
  {
    quote: "Our hospital has connected with over 40 voluntary donors through this platform. The response time during emergencies has improved dramatically.",
    name: "Dr. Suresh P.",
    detail: "SMS Medical College",
    tag: "Blood Bank Admin",
  },
];

const STATS = [
  { value: '2,400+', label: 'Registered Donors', icon: HeartHandshake },
  { value: '580+', label: 'Requests Fulfilled', icon: Award },
  { value: '12', label: 'Cities Covered', icon: Share2 },
];

export default function CommunityPage() {
  const { t } = useLanguage();
  const { user } = useAuth();

  return (
    <div className="max-w-7xl mx-auto px-3.5 sm:px-6 lg:px-8 py-6 sm:py-10 space-y-8 sm:space-y-14">

      {/* Hero */}
      <div className="text-center max-w-3xl mx-auto space-y-3 sm:space-y-4">
        <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-red-100 dark:bg-red-950 text-red-600 dark:text-red-400 font-bold text-xs">
          <Sparkles className="h-3.5 w-3.5" /> {t('communityNav')}
        </div>
        <h1 className="text-2xl sm:text-4xl font-black text-zinc-900 dark:text-white">
          {t('communityTitle')}
        </h1>
        <p className="text-xs sm:text-sm text-zinc-500 dark:text-zinc-400 max-w-xl mx-auto">
          {t('communitySub')}
        </p>

        {/* Stats Row */}
        <div className="flex flex-wrap items-center justify-center gap-4 sm:gap-8 pt-3">
          {STATS.map((s) => (
            <div key={s.label} className="text-center">
              <div className="text-xl sm:text-3xl font-black text-red-600 dark:text-red-400">{s.value}</div>
              <div className="text-[11px] sm:text-xs font-bold text-zinc-500 dark:text-zinc-400">{s.label}</div>
            </div>
          ))}
        </div>
      </div>

      {/* Stories Grid */}
      <div className="space-y-4 sm:space-y-6">
        <div className="flex items-center justify-between">
          <h2 className="text-base sm:text-xl font-black text-zinc-900 dark:text-white">
            Real Stories from Our Community
          </h2>
          <span className="text-[11px] sm:text-xs font-bold text-zinc-400">Updated regularly</span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-6">
          {STORIES.map((s, i) => (
            <div
              key={i}
              className="p-4 sm:p-6 bg-white dark:bg-zinc-900 rounded-3xl border border-zinc-200 dark:border-zinc-800 space-y-3 sm:space-y-4 flex flex-col justify-between hover:shadow-md hover:border-red-200 dark:hover:border-red-900 transition-all"
            >
              <div className="space-y-3">
                <Quote className="h-6 w-6 sm:h-8 sm:w-8 text-red-500" />
                <p className="text-xs text-zinc-600 dark:text-zinc-300 italic leading-relaxed">
                  &ldquo;{s.quote}&rdquo;
                </p>
              </div>
              <div className="pt-2.5 sm:pt-3 border-t border-zinc-100 dark:border-zinc-800 flex items-center justify-between gap-2">
                <div className="text-xs">
                  <span className="font-extrabold text-zinc-900 dark:text-zinc-100 block">{s.name}</span>
                  <span className="text-zinc-400">{s.detail}</span>
                </div>
                <span className="px-2 py-1 rounded-lg bg-red-50 dark:bg-red-950 text-red-600 dark:text-red-400 text-[10px] font-black shrink-0">
                  {s.tag}
                </span>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Guest CTA — only shown if not logged in */}
      {!user && (
        <div className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-red-600 to-rose-700 text-white p-6 sm:p-10 text-center space-y-4 shadow-xl">
          <div className="absolute inset-0 opacity-10 bg-[radial-gradient(ellipse_at_top_right,_white_0%,_transparent_60%)]" />
          <div className="relative space-y-3">
            <div className="h-14 w-14 rounded-2xl bg-white/20 flex items-center justify-center mx-auto">
              <UserPlus className="h-7 w-7" />
            </div>
            <h2 className="text-xl sm:text-2xl font-black">Join Our Community</h2>
            <p className="text-sm text-white/80 max-w-md mx-auto">
              Register as a voluntary donor, share your story, and help save lives in Rajasthan. It takes less than 2 minutes.
            </p>
            <div className="flex flex-col sm:flex-row items-center justify-center gap-3 pt-2">
              <Link
                href="/register"
                className="w-full sm:w-auto px-6 py-3 rounded-2xl bg-white text-red-700 font-black text-sm shadow-lg hover:bg-zinc-50 transition-all hover:scale-105"
              >
                Register as Donor
              </Link>
              <Link
                href="/login"
                className="w-full sm:w-auto px-6 py-3 rounded-2xl bg-white/20 hover:bg-white/30 text-white font-black text-sm border border-white/30 transition-all"
              >
                Already have an account? Log In
              </Link>
            </div>
          </div>
        </div>
      )}

      {/* Share Your Story CTA — for logged in users */}
      {user && (
        <div className="p-5 sm:p-8 rounded-3xl border-2 border-dashed border-zinc-200 dark:border-zinc-700 text-center space-y-3 bg-zinc-50 dark:bg-zinc-900/50">
          <Quote className="h-8 w-8 text-zinc-300 dark:text-zinc-600 mx-auto" />
          <h3 className="text-base sm:text-lg font-black text-zinc-800 dark:text-zinc-200">
            Have a Story to Share?
          </h3>
          <p className="text-xs sm:text-sm text-zinc-500 max-w-sm mx-auto">
            Your experience can inspire others to donate. Send your story to our team and we&apos;ll feature it here.
          </p>
          <a
            href="mailto:stories@raktdaan.org?subject=My Donation Story"
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-2xl bg-red-600 hover:bg-red-700 text-white font-black text-xs transition-all hover:scale-105 shadow-md"
          >
            <Share2 className="h-4 w-4" />
            Share Your Story
          </a>
        </div>
      )}

    </div>
  );
}
