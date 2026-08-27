'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { CheckCircle2, AlertTriangle, HelpCircle, ArrowRight, RotateCcw, Heart, ShieldCheck } from 'lucide-react';
import { APP_CONFIG } from '@/lib/constants';

export default function EducationPage() {
  const [ageOk, setAgeOk] = useState<boolean | null>(null);
  const [weightOk, setWeightOk] = useState<boolean | null>(null);
  const [recentDonation, setRecentDonation] = useState<boolean | null>(null);
  const [healthIssues, setHealthIssues] = useState<boolean | null>(null);

  const isCompleted = ageOk !== null && weightOk !== null && recentDonation !== null && healthIssues !== null;
  const isEligible = isCompleted && ageOk && weightOk && !recentDonation && !healthIssues;

  const handleReset = () => {
    setAgeOk(null);
    setWeightOk(null);
    setRecentDonation(null);
    setHealthIssues(null);
  };

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-10">
      
      <div className="space-y-3">
        <h1 className="text-3xl sm:text-4xl font-black text-zinc-900 dark:text-white">
          Blood Donation Medical Education & Eligibility Guide
        </h1>
        <p className="text-sm text-zinc-500 max-w-3xl">
          Everything you need to know about voluntary blood donation eligibility, preparation, safety, and post-donation care.
        </p>
      </div>

      {/* Mandatory Disclaimer */}
      <div className="p-5 bg-amber-50 dark:bg-amber-950/60 rounded-3xl border border-amber-200 dark:border-amber-900 text-xs text-amber-900 dark:text-amber-200 flex items-start gap-3">
        <AlertTriangle className="h-6 w-6 text-amber-600 shrink-0 mt-0.5" />
        <div className="space-y-1">
          <strong className="block text-sm">Medical Professional Advice Required</strong>
          <p className="leading-relaxed">
            {APP_CONFIG.medicalDisclaimer}
          </p>
        </div>
      </div>

      {/* ---------------------------------------------------------------- */}
      {/* INTERACTIVE ELIGIBILITY CHECKER QUIZ */}
      {/* ---------------------------------------------------------------- */}
      <div className="bg-white dark:bg-zinc-900 rounded-3xl border-2 border-red-500/80 dark:border-red-500/60 p-6 sm:p-8 space-y-6 shadow-md">
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
          <div className="space-y-1">
            <span className="px-3 py-1 bg-red-100 dark:bg-red-950 text-red-600 dark:text-red-400 font-extrabold text-xs rounded-full inline-flex items-center gap-1.5">
              <HelpCircle className="h-3.5 w-3.5" /> Interactive Quick Tool
            </span>
            <h2 className="text-xl sm:text-2xl font-black text-zinc-900 dark:text-white">
              Can I Donate Blood Today?
            </h2>
            <p className="text-xs text-zinc-500">
              Answer 4 simple questions for an instant initial eligibility assessment.
            </p>
          </div>

          <button
            onClick={handleReset}
            className="px-3.5 py-1.5 rounded-xl border border-zinc-200 dark:border-zinc-700 text-zinc-600 dark:text-zinc-400 hover:bg-zinc-100 dark:hover:bg-zinc-800 text-xs font-bold flex items-center gap-1.5 transition-colors"
          >
            <RotateCcw className="h-3.5 w-3.5" /> Reset Checker
          </button>
        </div>

        {/* 4 Interactive Questions */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
          
          {/* Q1: Age */}
          <div className="p-4 rounded-2xl bg-zinc-50 dark:bg-zinc-800/60 border border-zinc-200 dark:border-zinc-700 space-y-2">
            <span className="font-extrabold text-zinc-900 dark:text-white block">
              1. Are you between 18 and 65 years old?
            </span>
            <div className="flex gap-2">
              <button
                type="button"
                onClick={() => setAgeOk(true)}
                className={`flex-1 py-2 rounded-xl font-black transition-all ${ageOk === true ? 'bg-emerald-600 text-white' : 'bg-white dark:bg-zinc-700 text-zinc-700 dark:text-zinc-200'}`}
              >
                Yes
              </button>
              <button
                type="button"
                onClick={() => setAgeOk(false)}
                className={`flex-1 py-2 rounded-xl font-black transition-all ${ageOk === false ? 'bg-red-600 text-white' : 'bg-white dark:bg-zinc-700 text-zinc-700 dark:text-zinc-200'}`}
              >
                No
              </button>
            </div>
          </div>

          {/* Q2: Weight */}
          <div className="p-4 rounded-2xl bg-zinc-50 dark:bg-zinc-800/60 border border-zinc-200 dark:border-zinc-700 space-y-2">
            <span className="font-extrabold text-zinc-900 dark:text-white block">
              2. Do you weigh at least 45 kg (100 lbs)?
            </span>
            <div className="flex gap-2">
              <button
                type="button"
                onClick={() => setWeightOk(true)}
                className={`flex-1 py-2 rounded-xl font-black transition-all ${weightOk === true ? 'bg-emerald-600 text-white' : 'bg-white dark:bg-zinc-700 text-zinc-700 dark:text-zinc-200'}`}
              >
                Yes
              </button>
              <button
                type="button"
                onClick={() => setWeightOk(false)}
                className={`flex-1 py-2 rounded-xl font-black transition-all ${weightOk === false ? 'bg-red-600 text-white' : 'bg-white dark:bg-zinc-700 text-zinc-700 dark:text-zinc-200'}`}
              >
                No
              </button>
            </div>
          </div>

          {/* Q3: Recent Donation */}
          <div className="p-4 rounded-2xl bg-zinc-50 dark:bg-zinc-800/60 border border-zinc-200 dark:border-zinc-700 space-y-2">
            <span className="font-extrabold text-zinc-900 dark:text-white block">
              3. Have you donated blood in the last 3 months (90 days)?
            </span>
            <div className="flex gap-2">
              <button
                type="button"
                onClick={() => setRecentDonation(true)}
                className={`flex-1 py-2 rounded-xl font-black transition-all ${recentDonation === true ? 'bg-amber-600 text-white' : 'bg-white dark:bg-zinc-700 text-zinc-700 dark:text-zinc-200'}`}
              >
                Yes (Recently Donated)
              </button>
              <button
                type="button"
                onClick={() => setRecentDonation(false)}
                className={`flex-1 py-2 rounded-xl font-black transition-all ${recentDonation === false ? 'bg-emerald-600 text-white' : 'bg-white dark:bg-zinc-700 text-zinc-700 dark:text-zinc-200'}`}
              >
                No
              </button>
            </div>
          </div>

          {/* Q4: Health / Tattoo */}
          <div className="p-4 rounded-2xl bg-zinc-50 dark:bg-zinc-800/60 border border-zinc-200 dark:border-zinc-700 space-y-2">
            <span className="font-extrabold text-zinc-900 dark:text-white block">
              4. Any active fever, cold, surgery or tattoo in last 6 months?
            </span>
            <div className="flex gap-2">
              <button
                type="button"
                onClick={() => setHealthIssues(true)}
                className={`flex-1 py-2 rounded-xl font-black transition-all ${healthIssues === true ? 'bg-amber-600 text-white' : 'bg-white dark:bg-zinc-700 text-zinc-700 dark:text-zinc-200'}`}
              >
                Yes
              </button>
              <button
                type="button"
                onClick={() => setHealthIssues(false)}
                className={`flex-1 py-2 rounded-xl font-black transition-all ${healthIssues === false ? 'bg-emerald-600 text-white' : 'bg-white dark:bg-zinc-700 text-zinc-700 dark:text-zinc-200'}`}
              >
                No
              </button>
            </div>
          </div>

        </div>

        {/* Live Quiz Result Banner */}
        {isCompleted && (
          <div className={`p-5 rounded-2xl border transition-all ${
            isEligible 
              ? 'bg-emerald-50 dark:bg-emerald-950/40 border-emerald-300 dark:border-emerald-800 text-emerald-900 dark:text-emerald-200' 
              : 'bg-amber-50 dark:bg-amber-950/40 border-amber-300 dark:border-amber-800 text-amber-900 dark:text-amber-200'
          }`}>
            <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
              <div className="space-y-1">
                <div className="flex items-center gap-2">
                  {isEligible ? (
                    <CheckCircle2 className="h-6 w-6 text-emerald-600 shrink-0" />
                  ) : (
                    <AlertTriangle className="h-6 w-6 text-amber-600 shrink-0" />
                  )}
                  <h4 className="text-base font-black">
                    {isEligible ? 'You Are Likely Eligible to Donate Blood!' : 'Temporary Medical Deferral'}
                  </h4>
                </div>
                <p className="text-xs leading-relaxed max-w-xl">
                  {isEligible 
                    ? 'You meet all standard preliminary criteria. A medical technician at the blood bank or camp will perform final screening (hemoglobin test, BP, pulse) before donation.' 
                    : 'Based on your selections, you may need to wait for a recovery period or deferral window before donating. Please consult your physician or blood bank staff for guidance.'}
                </p>
              </div>

              {isEligible ? (
                <div className="flex flex-wrap items-center gap-2">
                  <Link
                    href="/register"
                    className="px-4 py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white font-black text-xs rounded-xl shadow-xs flex items-center gap-1.5 transition-all"
                  >
                    <Heart className="h-4 w-4" /> Register as Donor
                  </Link>
                  <Link
                    href="/blood-banks"
                    className="px-4 py-2.5 bg-zinc-900 dark:bg-white text-white dark:text-zinc-900 font-bold text-xs rounded-xl flex items-center gap-1.5"
                  >
                    Find Blood Banks <ArrowRight className="h-3.5 w-3.5" />
                  </Link>
                </div>
              ) : (
                <Link
                  href="/blood-banks"
                  className="px-4 py-2.5 bg-amber-600 hover:bg-amber-700 text-white font-bold text-xs rounded-xl"
                >
                  Locate Blood Centers
                </Link>
              )}
            </div>
          </div>
        )}
      </div>

      {/* Basic Eligibility Parameters */}
      <div className="bg-white dark:bg-zinc-900 rounded-3xl border border-zinc-200 dark:border-zinc-800 p-6 sm:p-8 space-y-6 shadow-xs">
        <h2 className="text-xl font-bold text-zinc-900 dark:text-white flex items-center gap-2">
          <ShieldCheck className="h-5 w-5 text-red-600" />
          General Eligibility & Preparation Guidelines
        </h2>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 text-xs">
          
          <div className="p-5 bg-zinc-50 dark:bg-zinc-800/60 rounded-2xl space-y-3">
            <span className="font-extrabold text-sm text-emerald-600 block">Who CAN Donate</span>
            <ul className="space-y-2 text-zinc-600 dark:text-zinc-300">
              <li className="flex items-center gap-2"><CheckCircle2 className="h-4 w-4 text-emerald-500 shrink-0" /> Healthy individuals aged 18 to 65</li>
              <li className="flex items-center gap-2"><CheckCircle2 className="h-4 w-4 text-emerald-500 shrink-0" /> Minimum body weight of 45 kg (100 lbs)</li>
              <li className="flex items-center gap-2"><CheckCircle2 className="h-4 w-4 text-emerald-500 shrink-0" /> Hemoglobin level &ge; 12.5 g/dL</li>
              <li className="flex items-center gap-2"><CheckCircle2 className="h-4 w-4 text-emerald-500 shrink-0" /> Gap of 3 months since last whole blood donation</li>
            </ul>
          </div>

          <div className="p-5 bg-zinc-50 dark:bg-zinc-800/60 rounded-2xl space-y-3">
            <span className="font-extrabold text-sm text-red-600 block">Temporary Deferral Reasons</span>
            <ul className="space-y-2 text-zinc-600 dark:text-zinc-300">
              <li className="flex items-center gap-2"><AlertTriangle className="h-4 w-4 text-red-500 shrink-0" /> Recent fever, cold, or flu symptoms</li>
              <li className="flex items-center gap-2"><AlertTriangle className="h-4 w-4 text-red-500 shrink-0" /> Tattoo / body piercing within past 6 months</li>
              <li className="flex items-center gap-2"><AlertTriangle className="h-4 w-4 text-red-500 shrink-0" /> Major surgery within past 6-12 months</li>
              <li className="flex items-center gap-2"><AlertTriangle className="h-4 w-4 text-red-500 shrink-0" /> Pregnant or breastfeeding mothers</li>
            </ul>
          </div>

        </div>
      </div>

    </div>
  );
}
