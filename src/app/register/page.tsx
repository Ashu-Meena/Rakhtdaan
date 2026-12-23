'use client';

import React, { useState, useMemo, Suspense } from 'react';
import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import { 
  Heart, 
  Building2, 
  User, 
  PhoneCall, 
  MapPin, 
  ShieldCheck, 
  CheckCircle2, 
  HeartHandshake,
  Mail,
  Lock,
  Eye,
  EyeOff,
  AlertCircle
} from 'lucide-react';
import { useAuth } from '@/lib/auth-context';
import { useLanguage } from '@/lib/language-context';
import { BloodGroup, BLOOD_GROUPS, POPULAR_CITIES, LOCATION_DATA } from '@/lib/constants';
import { GoogleSignInButton } from '@/components/ui/GoogleSignInButton';

function RegisterContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { signup, loginWithGoogle } = useAuth();
  const { t } = useLanguage();
  const [googleLoading, setGoogleLoading] = useState(false);

  const initialTab = searchParams.get('type') === 'blood_bank' ? 'blood_bank' : 'donor';
  const [accountType, setAccountType] = useState<'donor' | 'blood_bank'>(initialTab);

  // Common / Personal fields
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [phone, setPhone] = useState('');
  const [gender, setGender] = useState('Male');
  const [dob, setDob] = useState('2000-01-01');

  // Donor Specific
  const bgParam = searchParams.get('bg') as BloodGroup | null;
  const [bloodGroup, setBloodGroup] = useState<BloodGroup>(
    bgParam && BLOOD_GROUPS.includes(bgParam) ? bgParam : 'O+'
  );
  const [hasDonatedBefore, setHasDonatedBefore] = useState(false);
  const [lastDonationDate, setLastDonationDate] = useState('');
  const [totalDonations, setTotalDonations] = useState(0);
  const [bio, setBio] = useState('Ready to donate blood in emergency.');

  // Location
  const [state, setState] = useState('Rajasthan');
  const [district, setDistrict] = useState('Jaipur');
  const [city, setCity] = useState('Jaipur');
  const [locality, setLocality] = useState('');
  const [pincode, setPincode] = useState('302001');

  // Health Declarations
  const [weightConfirmed, setWeightConfirmed] = useState(true);
  const [noRecentSurgeryTattoo, setNoRecentSurgeryTattoo] = useState(true);
  const [generalHealthGood, setGeneralHealthGood] = useState(true);
  const [voluntaryPledge, setVoluntaryPledge] = useState(true);

  // Privacy Preferences
  const [showPhoneToVerified, setShowPhoneToVerified] = useState(true);
  const [urgentAlertsOptIn, setUrgentAlertsOptIn] = useState(true);
  const [showLocality, setShowLocality] = useState(true);

  // Blood Bank Specific
  const [bankCategory, setBankCategory] = useState('Government');
  const [licenseNumber, setLicenseNumber] = useState('');
  const [openingHours, setOpeningHours] = useState('24x7 Emergency');
  const [address, setAddress] = useState('');

  const [loading, setLoading] = useState(false);
  const [authError, setAuthError] = useState('');
  const [verificationSent, setVerificationSent] = useState(false);

  // Calculate age from DOB
  const donorAge = useMemo(() => {
    if (!dob) return 25;
    const birth = new Date(dob);
    const today = new Date();
    let age = today.getFullYear() - birth.getFullYear();
    const m = today.getMonth() - birth.getMonth();
    if (m < 0 || (m === 0 && today.getDate() < birth.getDate())) {
      age--;
    }
    return age;
  }, [dob]);

  const isAgeValid = donorAge >= 18 && donorAge <= 65;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setAuthError('');

    if (!fullName.trim() || !email.trim() || !phone.trim() || !city.trim()) {
      setAuthError("Please fill in all mandatory fields: Full Name, Email ID, Phone, and City.");
      return;
    }

    if (!email.includes('@') || !email.includes('.')) {
      setAuthError("Please provide a valid email address (e.g. yourname@example.com).");
      return;
    }

    if (password && password.length < 6) {
      setAuthError("Password must be at least 6 characters long.");
      return;
    }

    if (accountType === 'donor') {
      if (!isAgeValid) {
        setAuthError("Voluntary blood donors must be between 18 and 65 years of age according to medical regulations.");
        return;
      }
      if (!weightConfirmed || !noRecentSurgeryTattoo || !generalHealthGood || !voluntaryPledge) {
        setAuthError("Please confirm all medical eligibility and voluntary declaration checkboxes.");
        return;
      }
    }

    setLoading(true);

    const res = await signup({
      full_name: fullName.trim(),
      email: email.trim(),
      password: password.trim() || 'Raktdaan123!',
      phone: phone.trim(),
      gender,
      date_of_birth: dob,
      state,
      district: district.trim() || city.trim(),
      city: city.trim(),
      locality: locality.trim(),
      pincode: pincode.trim(),
      bloodGroup: accountType === 'donor' ? bloodGroup : undefined,
      isDonor: accountType === 'donor',
      isBloodBank: accountType === 'blood_bank',
      licenseNumber: licenseNumber.trim(),
      category: bankCategory,
      address: address.trim() || locality.trim(),
      openingHours,
      lastDonationDate: hasDonatedBefore ? lastDonationDate : undefined,
      totalDonations: hasDonatedBefore ? Number(totalDonations) : 0,
      preferredContactMethod: 'PHONE',
      privacyShowPhone: showPhoneToVerified,
      privacyShowLocality: showLocality,
      privacyUrgentOptIn: urgentAlertsOptIn,
      bio: bio.trim()
    });

    setLoading(false);

    if (res.success) {
      if (res.needsEmailVerification) {
        setVerificationSent(true);
      } else {
        router.push('/dashboard');
      }
    } else {
      setAuthError(res.error || 'Failed to complete registration. Please try again.');
    }
  };

  return (
    <div className="max-w-2xl mx-auto my-5 sm:my-8 px-3.5 sm:px-6">
      <div className="bg-white dark:bg-zinc-900 rounded-3xl border-2 border-zinc-200 dark:border-zinc-800 p-4 sm:p-10 shadow-2xl space-y-6 sm:space-y-8">
        
        {/* Header */}
        <div className="text-center space-y-1.5 sm:space-y-2">
          <div className="h-12 w-12 sm:h-14 sm:w-14 rounded-2xl bg-red-600 text-white flex items-center justify-center mx-auto shadow-lg shadow-red-600/30">
            {accountType === 'donor' ? <Heart className="h-6 w-6 sm:h-7 sm:w-7" /> : <Building2 className="h-6 w-6 sm:h-7 sm:w-7" />}
          </div>
          <h1 className="text-xl sm:text-3xl font-black text-zinc-900 dark:text-white leading-tight">
            {accountType === 'donor' ? 'Official Voluntary Donor Registration' : 'Register Licensed Blood Bank / Hospital'}
          </h1>
          <p className="text-xs sm:text-sm text-zinc-500 max-w-md mx-auto">
            {accountType === 'donor' 
              ? 'Join India\'s 100% free voluntary blood donor network. Connect directly with emergency hospital attendants.' 
              : 'Register your licensed government, charitable, or private blood center to manage real-time inventory.'}
          </p>
        </div>

        {/* Tab Selector */}
        <div className="grid grid-cols-2 p-1.5 bg-zinc-100 dark:bg-zinc-800 rounded-2xl border border-zinc-200 dark:border-zinc-700 text-xs font-black">
          <button
            type="button"
            onClick={() => setAccountType('donor')}
            className={`py-2.5 rounded-xl transition-all flex items-center justify-center gap-2 ${
              accountType === 'donor'
                ? 'bg-white dark:bg-zinc-900 text-red-600 dark:text-red-400 shadow-sm'
                : 'text-zinc-500 hover:text-zinc-900 dark:hover:text-white'
            }`}
          >
            <Heart className="h-4 w-4" />
            <span>Voluntary Donor</span>
          </button>
          <button
            type="button"
            onClick={() => setAccountType('blood_bank')}
            className={`py-2.5 rounded-xl transition-all flex items-center justify-center gap-2 ${
              accountType === 'blood_bank'
                ? 'bg-white dark:bg-zinc-900 text-red-600 dark:text-red-400 shadow-sm'
                : 'text-zinc-500 hover:text-zinc-900 dark:hover:text-white'
            }`}
          >
            <Building2 className="h-4 w-4" />
            <span>Blood Bank / Hospital</span>
          </button>
        </div>

        {/* Google Quick Signup */}
        <div className="space-y-3">
          <GoogleSignInButton
            onClick={async () => {
              setAuthError('');
              setGoogleLoading(true);
              const res = await loginWithGoogle('/dashboard');
              if (!res.success) {
                setGoogleLoading(false);
                setAuthError(res.error || 'Unable to start Google sign-in.');
              }
            }}
            loading={googleLoading}
            label="Sign up with Google"
          />
          <div className="relative flex items-center justify-center">
            <span className="h-px w-full bg-zinc-200 dark:bg-zinc-800" />
            <span className="px-3 text-[10px] font-black uppercase tracking-wider text-zinc-400 bg-white dark:bg-zinc-900 shrink-0">
              or complete full registration below
            </span>
            <span className="h-px w-full bg-zinc-200 dark:bg-zinc-800" />
          </div>
        </div>

        {/* Email Verification Success Banner */}
        {verificationSent && (
          <div className="p-4 bg-emerald-50 dark:bg-emerald-950/50 border-2 border-emerald-500 rounded-2xl flex items-start gap-3 text-emerald-800 dark:text-emerald-200 text-xs">
            <CheckCircle2 className="h-5 w-5 shrink-0 mt-0.5 text-emerald-600" />
            <div className="space-y-1">
              <span className="font-black block text-sm">Check Your Email to Confirm Account</span>
              <p className="font-medium">
                We sent a verification link to <strong>{email}</strong>. Click the link in your inbox, then log in from the{' '}
                <Link href="/login" className="underline font-black">Login page</Link>.
              </p>
            </div>
          </div>
        )}

        {/* Auth Error Banner */}
        {authError && (
          <div className="p-4 bg-red-50 dark:bg-red-950/50 border-2 border-red-500 rounded-2xl flex items-start gap-3 text-red-700 dark:text-red-300 text-xs">
            <AlertCircle className="h-5 w-5 shrink-0 mt-0.5" />
            <div className="space-y-0.5">
              <span className="font-black block text-sm">Registration Error</span>
              <p className="font-bold">{authError}</p>
            </div>
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-6">
          
          {/* ======================================================== */}
          {/* SECTION 1: PERSONAL & CONTACT IDENTITY */}
          {/* ======================================================== */}
          <div className="space-y-4 pt-2">
            <h3 className="text-sm font-black uppercase tracking-wider text-zinc-800 dark:text-zinc-200 flex items-center gap-2">
              <User className="h-4 w-4 text-red-600" />
              1. Account & Personal Details
            </h3>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              
              {/* Full Name */}
              <div className="space-y-1">
                <label className="block text-xs font-black text-zinc-700 dark:text-zinc-300">
                  {accountType === 'donor' ? 'Full Legal Name *' : 'Blood Bank / Hospital Name *'}
                </label>
                <input
                  type="text"
                  required
                  placeholder={accountType === 'donor' ? 'e.g. Ramesh Chandra Sharma' : 'e.g. Rotary Blood Center'}
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  className="w-full px-3.5 py-3 text-xs sm:text-sm font-bold rounded-2xl bg-zinc-50 dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700 text-zinc-900 dark:text-zinc-100 focus:ring-2 focus:ring-red-500"
                />
              </div>

              {/* Email Address (Supabase Login ID) */}
              <div className="space-y-1">
                <label className="block text-xs font-black text-zinc-700 dark:text-zinc-300">
                  Email Address (Login ID) *
                </label>
                <div className="relative">
                  <Mail className="h-4 w-4 text-zinc-400 absolute left-3.5 top-3.5" />
                  <input
                    type="email"
                    required
                    placeholder="e.g. yourname@example.com"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="w-full pl-10 pr-3.5 py-3 text-xs sm:text-sm font-bold rounded-2xl bg-zinc-50 dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700 text-zinc-900 dark:text-zinc-100 focus:ring-2 focus:ring-red-500"
                  />
                </div>
              </div>

              {/* Mobile Phone */}
              <div className="space-y-1">
                <label className="block text-xs font-black text-zinc-700 dark:text-zinc-300">
                  Primary Mobile Number *
                </label>
                <div className="relative">
                  <PhoneCall className="h-4 w-4 text-zinc-400 absolute left-3.5 top-3.5" />
                  <input
                    type="tel"
                    required
                    placeholder="10-digit mobile (e.g. 9829012345)"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    className="w-full pl-10 pr-3.5 py-3 text-xs sm:text-sm font-bold rounded-2xl bg-zinc-50 dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700 text-zinc-900 dark:text-zinc-100 focus:ring-2 focus:ring-red-500"
                  />
                </div>
              </div>

              {/* Password */}
              <div className="space-y-1">
                <div className="flex items-center justify-between">
                  <label className="block text-xs font-black text-zinc-700 dark:text-zinc-300">
                    Account Password *
                  </label>
                  <span className="text-[10px] font-bold text-zinc-400">
                    Min 6 chars
                  </span>
                </div>
                <div className="relative">
                  <Lock className="h-4 w-4 text-zinc-400 absolute left-3.5 top-3.5" />
                  <input
                    type={showPassword ? "text" : "password"}
                    required
                    placeholder="Create secure password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    className="w-full pl-10 pr-10 py-3 text-xs sm:text-sm font-bold rounded-2xl bg-zinc-50 dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700 text-zinc-900 dark:text-zinc-100 focus:ring-2 focus:ring-red-500"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-3.5 top-3.5 text-zinc-400 hover:text-zinc-600"
                  >
                    {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                  </button>
                </div>
              </div>

              {/* Gender (For Donors) */}
              {accountType === 'donor' && (
                <div className="space-y-1">
                  <label className="block text-xs font-black text-zinc-700 dark:text-zinc-300">
                    Gender *
                  </label>
                  <select
                    value={gender}
                    onChange={(e) => setGender(e.target.value)}
                    className="w-full px-3.5 py-3 text-xs sm:text-sm font-bold rounded-2xl bg-zinc-50 dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700 text-zinc-900 dark:text-zinc-100"
                  >
                    <option value="Male">Male</option>
                    <option value="Female">Female</option>
                    <option value="Other">Other</option>
                  </select>
                </div>
              )}

              {/* Date of Birth & Age Check */}
              {accountType === 'donor' && (
                <div className="space-y-1">
                  <div className="flex items-center justify-between">
                    <label className="block text-xs font-black text-zinc-700 dark:text-zinc-300">
                      Date of Birth *
                    </label>
                    <span className={`text-[11px] font-black px-2 py-0.5 rounded-lg ${isAgeValid ? 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300' : 'bg-red-100 text-red-700'}`}>
                      Age: {donorAge} yrs {isAgeValid ? '✓' : '(Must be 18-65)'}
                    </span>
                  </div>
                  <input
                    type="date"
                    required
                    value={dob}
                    onChange={(e) => setDob(e.target.value)}
                    className="w-full px-3.5 py-3 text-xs sm:text-sm font-bold rounded-2xl bg-zinc-50 dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700 text-zinc-900 dark:text-zinc-100"
                  />
                </div>
              )}

            </div>
          </div>

          {/* ======================================================== */}
          {/* SECTION 2: BLOOD GROUP & DONATION HISTORY (DONOR ONLY) */}
          {/* ======================================================== */}
          {accountType === 'donor' && (
            <div className="space-y-4 pt-4 border-t border-zinc-100 dark:border-zinc-800">
              <h3 className="text-sm font-black uppercase tracking-wider text-zinc-800 dark:text-zinc-200 flex items-center gap-2">
                <HeartHandshake className="h-4 w-4 text-red-600" />
                2. Blood Group & Donation History
              </h3>

              {/* Blood Group Selection Grid */}
              <div className="space-y-1.5">
                <label className="block text-xs font-black text-zinc-700 dark:text-zinc-300">
                  Select Verified Blood Group *
                </label>
                <div className="grid grid-cols-4 sm:grid-cols-8 gap-2">
                  {BLOOD_GROUPS.map((bg) => (
                    <button
                      type="button"
                      key={bg}
                      onClick={() => setBloodGroup(bg)}
                      className={`py-3 rounded-2xl font-black text-sm transition-all border-2 flex flex-col items-center justify-center ${
                        bloodGroup === bg 
                          ? 'bg-red-600 border-red-600 text-white shadow-md scale-105' 
                          : 'bg-zinc-50 dark:bg-zinc-800 border-zinc-200 dark:border-zinc-700 text-zinc-800 dark:text-zinc-200 hover:bg-zinc-100'
                      }`}
                    >
                      <span>{bg}</span>
                    </button>
                  ))}
                </div>
              </div>

              {/* Donation Experience */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => setHasDonatedBefore(false)}
                  className={`p-3.5 rounded-2xl border-2 text-left transition-all ${
                    !hasDonatedBefore
                      ? 'border-red-600 bg-red-50 dark:bg-red-950/40'
                      : 'border-zinc-200 dark:border-zinc-700 bg-zinc-50 dark:bg-zinc-800'
                  }`}
                >
                  <span className="font-extrabold text-xs block text-zinc-900 dark:text-white">🎉 First-Time Hero Donor</span>
                  <span className="text-[11px] text-zinc-500">I am donating blood for the very first time.</span>
                </button>

                <button
                  type="button"
                  onClick={() => setHasDonatedBefore(true)}
                  className={`p-3.5 rounded-2xl border-2 text-left transition-all ${
                    hasDonatedBefore
                      ? 'border-red-600 bg-red-50 dark:bg-red-950/40'
                      : 'border-zinc-200 dark:border-zinc-700 bg-zinc-50 dark:bg-zinc-800'
                  }`}
                >
                  <span className="font-extrabold text-xs block text-zinc-900 dark:text-white">⭐ Experienced Donor</span>
                  <span className="text-[11px] text-zinc-500">I have previously donated whole blood/platelets.</span>
                </button>
              </div>

              {/* Previous Donation Details */}
              {hasDonatedBefore && (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 p-4 rounded-2xl bg-zinc-50 dark:bg-zinc-800/60 border border-zinc-200 dark:border-zinc-700">
                  <div className="space-y-1">
                    <label className="block text-xs font-black text-zinc-700 dark:text-zinc-300">
                      Approx. Total Times Donated
                    </label>
                    <input
                      type="number"
                      min="1"
                      max="150"
                      value={totalDonations}
                      onChange={(e) => setTotalDonations(Number(e.target.value))}
                      className="w-full px-3 py-2 text-xs font-bold rounded-xl bg-white dark:bg-zinc-900 border"
                    />
                  </div>
                  <div className="space-y-1">
                    <label className="block text-xs font-black text-zinc-700 dark:text-zinc-300">
                      Last Donation Date (if known)
                    </label>
                    <input
                      type="date"
                      value={lastDonationDate}
                      onChange={(e) => setLastDonationDate(e.target.value)}
                      className="w-full px-3 py-2 text-xs font-bold rounded-xl bg-white dark:bg-zinc-900 border"
                    />
                  </div>
                </div>
              )}

            </div>
          )}

          {/* ======================================================== */}
          {/* SECTION 2 (B): BLOOD BANK DETAILS (BLOOD BANK ONLY) */}
          {/* ======================================================== */}
          {accountType === 'blood_bank' && (
            <div className="space-y-4 pt-4 border-t border-zinc-100 dark:border-zinc-800">
              <h3 className="text-sm font-black uppercase tracking-wider text-zinc-800 dark:text-zinc-200 flex items-center gap-2">
                <Building2 className="h-4 w-4 text-red-600" />
                2. Blood Bank License & Facility Information
              </h3>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-1">
                  <label className="block text-xs font-black text-zinc-700 dark:text-zinc-300">
                    Center Category *
                  </label>
                  <select
                    value={bankCategory}
                    onChange={(e) => setBankCategory(e.target.value)}
                    className="w-full px-3.5 py-3 text-xs sm:text-sm font-bold rounded-2xl bg-zinc-50 dark:bg-zinc-800 border"
                  >
                    <option value="Government Hospital">Government Hospital</option>
                    <option value="Indian Red Cross">Indian Red Cross</option>
                    <option value="Charitable Trust">Charitable Trust</option>
                    <option value="Private Licensed">Private Licensed Center</option>
                  </select>
                </div>

                <div className="space-y-1">
                  <label className="block text-xs font-black text-zinc-700 dark:text-zinc-300">
                    State Drug Control License No. *
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. DL-RAJ-1249/BB"
                    value={licenseNumber}
                    onChange={(e) => setLicenseNumber(e.target.value)}
                    className="w-full px-3.5 py-3 text-xs sm:text-sm font-bold rounded-2xl bg-zinc-50 dark:bg-zinc-800 border"
                  />
                </div>

                <div className="space-y-1 sm:col-span-2">
                  <label className="block text-xs font-black text-zinc-700 dark:text-zinc-300">
                    Operating Hours *
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. 24x7 Emergency Services / 8:00 AM - 8:00 PM"
                    value={openingHours}
                    onChange={(e) => setOpeningHours(e.target.value)}
                    className="w-full px-3.5 py-3 text-xs sm:text-sm font-bold rounded-2xl bg-zinc-50 dark:bg-zinc-800 border"
                  />
                </div>

                <div className="space-y-1 sm:col-span-2">
                  <label className="block text-xs font-black text-zinc-700 dark:text-zinc-300">
                    Facility Street Address *
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. Main Hospital Road, Near Gate 2"
                    value={address}
                    onChange={(e) => setAddress(e.target.value)}
                    className="w-full px-3.5 py-3 text-xs sm:text-sm font-bold rounded-2xl bg-zinc-50 dark:bg-zinc-800 border"
                  />
                </div>
              </div>
            </div>
          )}

          {/* ======================================================== */}
          {/* SECTION 3: LOCATION & NEIGHBORHOOD */}
          {/* ======================================================== */}
          <div className="space-y-4 pt-4 border-t border-zinc-100 dark:border-zinc-800">
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-black uppercase tracking-wider text-zinc-800 dark:text-zinc-200 flex items-center gap-2">
                <MapPin className="h-4 w-4 text-red-600" />
                3. Location & Locality
              </h3>
              <button
                type="button"
                onClick={() => {
                  if (navigator.geolocation) {
                    navigator.geolocation.getCurrentPosition(
                      () => setCity('Jaipur'),
                      () => setCity('Jaipur')
                    );
                  } else {
                    setCity('Jaipur');
                  }
                }}
                className="px-2.5 py-1 text-[11px] font-black rounded-xl bg-red-50 dark:bg-red-950 text-red-600 flex items-center gap-1"
              >
                <MapPin className="h-3 w-3" /> Auto-Detect
              </button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="space-y-1">
                <label className="block text-xs font-black text-zinc-700 dark:text-zinc-300">State *</label>
                <select
                  value={state}
                  onChange={(e) => setState(e.target.value)}
                  className="w-full px-3.5 py-3 text-xs sm:text-sm font-bold rounded-2xl bg-zinc-50 dark:bg-zinc-800 border"
                >
                  {LOCATION_DATA.map(s => (
                    <option key={s.state} value={s.state}>{s.state}</option>
                  ))}
                </select>
              </div>

              <div className="space-y-1">
                <label className="block text-xs font-black text-zinc-700 dark:text-zinc-300">District *</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Jaipur"
                  value={district}
                  onChange={(e) => setDistrict(e.target.value)}
                  className="w-full px-3.5 py-3 text-xs sm:text-sm font-bold rounded-2xl bg-zinc-50 dark:bg-zinc-800 border"
                />
              </div>

              <div className="space-y-1">
                <label className="block text-xs font-black text-zinc-700 dark:text-zinc-300">City *</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Jaipur"
                  value={city}
                  onChange={(e) => setCity(e.target.value)}
                  className="w-full px-3.5 py-3 text-xs sm:text-sm font-bold rounded-2xl bg-zinc-50 dark:bg-zinc-800 border"
                />
              </div>

              <div className="space-y-1">
                <label className="block text-xs font-black text-zinc-700 dark:text-zinc-300">Neighborhood / Locality</label>
                <input
                  type="text"
                  placeholder="e.g. Malviya Nagar, Sector 4"
                  value={locality}
                  onChange={(e) => setLocality(e.target.value)}
                  className="w-full px-3.5 py-3 text-xs sm:text-sm font-bold rounded-2xl bg-zinc-50 dark:bg-zinc-800 border"
                />
              </div>

              <div className="space-y-1">
                <label className="block text-xs font-black text-zinc-700 dark:text-zinc-300">Pincode</label>
                <input
                  type="text"
                  placeholder="e.g. 302017"
                  value={pincode}
                  onChange={(e) => setPincode(e.target.value)}
                  className="w-full px-3.5 py-3 text-xs sm:text-sm font-bold rounded-2xl bg-zinc-50 dark:bg-zinc-800 border"
                />
              </div>
            </div>

            {/* Popular Cities Chips */}
            <div className="flex flex-wrap gap-1.5 pt-1">
              <span className="text-[11px] font-bold text-zinc-400 self-center mr-1">Quick Select:</span>
              {POPULAR_CITIES.slice(0, 6).map(c => (
                <button
                  type="button"
                  key={c}
                  onClick={() => setCity(c)}
                  className={`px-2.5 py-1 rounded-xl text-[11px] font-bold transition-all ${
                    city.toLowerCase() === c.toLowerCase()
                      ? 'bg-red-600 text-white font-black'
                      : 'bg-zinc-100 dark:bg-zinc-800 text-zinc-600 dark:text-zinc-300'
                  }`}
                >
                  {c}
                </button>
              ))}
            </div>
          </div>

          {/* ======================================================== */}
          {/* SECTION 4: MEDICAL HEALTH & VOLUNTARY PLEDGE (DONOR ONLY) */}
          {/* ======================================================== */}
          {accountType === 'donor' && (
            <div className="space-y-4 pt-4 border-t border-zinc-100 dark:border-zinc-800">
              <h3 className="text-sm font-black uppercase tracking-wider text-zinc-800 dark:text-zinc-200 flex items-center gap-2">
                <ShieldCheck className="h-4 w-4 text-emerald-600" />
                4. Mandatory Medical Declarations & Voluntary Pledge
              </h3>

              <div className="space-y-2.5 text-xs">
                
                <label className="flex items-start gap-3 p-3 rounded-2xl bg-emerald-50/70 dark:bg-emerald-950/30 border border-emerald-200 dark:border-emerald-900 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={weightConfirmed}
                    onChange={(e) => setWeightConfirmed(e.target.checked)}
                    className="h-4 w-4 mt-0.5 rounded text-emerald-600 focus:ring-emerald-500 shrink-0"
                  />
                  <div>
                    <span className="font-black text-emerald-950 dark:text-emerald-200 block">
                      Body Weight &ge; 45 kg (100 lbs)
                    </span>
                    <span className="text-[11px] text-emerald-800 dark:text-emerald-400">
                      I confirm my current body weight meets the minimum medical requirement for safe whole blood donation.
                    </span>
                  </div>
                </label>

                <label className="flex items-start gap-3 p-3 rounded-2xl bg-emerald-50/70 dark:bg-emerald-950/30 border border-emerald-200 dark:border-emerald-900 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={noRecentSurgeryTattoo}
                    onChange={(e) => setNoRecentSurgeryTattoo(e.target.checked)}
                    className="h-4 w-4 mt-0.5 rounded text-emerald-600 focus:ring-emerald-500 shrink-0"
                  />
                  <div>
                    <span className="font-black text-emerald-950 dark:text-emerald-200 block">
                      No Tattoo, Piercing or Major Surgery in Past 6 Months
                    </span>
                    <span className="text-[11px] text-emerald-800 dark:text-emerald-400">
                      I confirm I have not undergone any tattoo procedure or invasive surgery in the last 180 days.
                    </span>
                  </div>
                </label>

                <label className="flex items-start gap-3 p-3 rounded-2xl bg-emerald-50/70 dark:bg-emerald-950/30 border border-emerald-200 dark:border-emerald-900 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={generalHealthGood}
                    onChange={(e) => setGeneralHealthGood(e.target.checked)}
                    className="h-4 w-4 mt-0.5 rounded text-emerald-600 focus:ring-emerald-500 shrink-0"
                  />
                  <div>
                    <span className="font-black text-emerald-950 dark:text-emerald-200 block">
                      Good General Health & No Chronic Blood/Heart Disease
                    </span>
                    <span className="text-[11px] text-emerald-800 dark:text-emerald-400">
                      I am free from active fever, infection, hepatitis, HIV, or heart conditions.
                    </span>
                  </div>
                </label>

                <label className="flex items-start gap-3 p-3.5 rounded-2xl bg-red-50 dark:bg-red-950/40 border border-red-200 dark:border-red-900 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={voluntaryPledge}
                    onChange={(e) => setVoluntaryPledge(e.target.checked)}
                    className="h-4 w-4 mt-0.5 rounded text-red-600 focus:ring-red-500 shrink-0"
                  />
                  <div>
                    <span className="font-black text-red-950 dark:text-red-200 block">
                      100% Voluntary & Non-Commercial Donation Pledge *
                    </span>
                    <span className="text-[11px] text-red-800 dark:text-red-300">
                      I solemnly declare that I am registering as a voluntary, unpaid blood donor. I will never demand or accept financial payment for donating blood to save lives.
                    </span>
                  </div>
                </label>

              </div>
            </div>
          )}

          {/* ======================================================== */}
          {/* SECTION 5: PRIVACY & EMERGENCY CONTACT PREFERENCES */}
          {/* ======================================================== */}
          <div className="space-y-3 pt-4 border-t border-zinc-100 dark:border-zinc-800 text-xs">
            <h3 className="text-sm font-black uppercase tracking-wider text-zinc-800 dark:text-zinc-200">
              {accountType === 'donor' ? '5. Privacy & Alert Preferences' : '4. Contact Verification'}
            </h3>

            <label className="flex items-center gap-2.5 cursor-pointer">
              <input
                type="checkbox"
                checked={showPhoneToVerified}
                onChange={(e) => setShowPhoneToVerified(e.target.checked)}
                className="rounded text-red-600 focus:ring-red-500"
              />
              <span className="font-bold text-zinc-700 dark:text-zinc-300">
                Allow direct Call & WhatsApp from verified hospital attendants in emergency
              </span>
            </label>

            <label className="flex items-center gap-2.5 cursor-pointer">
              <input
                type="checkbox"
                checked={showLocality}
                onChange={(e) => setShowLocality(e.target.checked)}
                className="rounded text-red-600 focus:ring-red-500"
              />
              <span className="font-bold text-zinc-700 dark:text-zinc-300">
                Display my neighborhood/locality to nearby requesters
              </span>
            </label>

            {accountType === 'donor' && (
              <>
                <label className="flex items-center gap-2.5 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={urgentAlertsOptIn}
                    onChange={(e) => setUrgentAlertsOptIn(e.target.checked)}
                    className="rounded text-red-600 focus:ring-red-500"
                  />
                  <span className="font-bold text-zinc-700 dark:text-zinc-300">
                    Notify me when critical emergency requests matching my blood group are posted in {city}
                  </span>
                </label>

                <div className="space-y-1 pt-1">
                  <label className="block text-xs font-black text-zinc-700 dark:text-zinc-300">
                    Donor Motivation / Bio (Optional)
                  </label>
                  <input
                    type="text"
                    placeholder="e.g. Ready to donate whole blood for emergency cases anytime."
                    value={bio}
                    onChange={(e) => setBio(e.target.value)}
                    className="w-full px-3.5 py-2.5 text-xs font-bold rounded-2xl bg-zinc-50 dark:bg-zinc-800 border"
                  />
                </div>
              </>
            )}
          </div>

          {/* Submit CTA */}
          <div className="pt-4">
            <button
              type="submit"
              disabled={loading}
              className="w-full py-4 rounded-2xl bg-red-600 hover:bg-red-700 active:scale-98 text-white font-black text-sm sm:text-base shadow-xl shadow-red-600/30 transition-all flex items-center justify-center gap-2 cursor-pointer"
            >
              <CheckCircle2 className="h-5 w-5" />
              <span>
                {loading 
                  ? 'Completing Registration...' 
                  : accountType === 'donor' 
                    ? 'Complete Voluntary Donor Registration' 
                    : 'Submit Blood Bank Registration'}
              </span>
            </button>
          </div>

        </form>

        {/* Existing account link */}
        <div className="pt-2 text-center border-t border-zinc-100 dark:border-zinc-800 text-xs font-bold text-zinc-500">
          <span>{t('alreadyRegistered')} </span>
          <Link href="/login" className="text-red-600 hover:underline font-black">
            {t('logInHere')}
          </Link>
        </div>

      </div>
    </div>
  );
}

export default function RegisterPage() {
  return (
    <Suspense fallback={<div className="p-8 text-center text-xs font-bold text-zinc-500">Loading Register...</div>}>
      <RegisterContent />
    </Suspense>
  );
}
