'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { 
  Droplet, 
  PlusCircle, 
  Award, 
  ShieldCheck,
  User,
  Settings,
  Building2,
  Edit3,
  Heart,
  UserPlus
} from 'lucide-react';
import { useAuth } from '@/lib/auth-context';
import { useLanguage } from '@/lib/language-context';
import { Badge } from '@/components/ui/Badge';
import { Modal } from '@/components/ui/Modal';
import { Tabs } from '@/components/ui/Tabs';
import { formatDate } from '@/lib/utils';
import { CreateRequestModal } from '@/components/requests/CreateRequestModal';
import { StockUpdateModal } from '@/components/blood-bank/StockUpdateModal';
import { BloodBankStockCard } from '@/components/blood-bank/BloodBankStockCard';
import { BloodGroup, BLOOD_GROUPS } from '@/lib/constants';

export default function DashboardPage() {
  const { 
    user, 
    donorProfile, 
    bloodBankProfile,
    bloodRequests, 
    connections, 
    donations, 
    updateDonorAvailability,
    updateBloodRequestStatus,
    acceptConnectionRequest,
    declineConnectionRequest,
    recordDonation,
    updateProfile,
    registerAsDonor
  } = useAuth();
  const { t } = useLanguage();

  const [tabOverride, setTabOverride] = useState<string | null>(null);
  const [createReqOpen, setCreateReqOpen] = useState(false);
  const [recordDonationOpen, setRecordDonationOpen] = useState(false);
  const [editProfileOpen, setEditProfileOpen] = useState(false);
  const [stockUpdateOpen, setStockUpdateOpen] = useState(false);
  const [registerDonorModalOpen, setRegisterDonorModalOpen] = useState(false);

  // Form States for Donor Registration on Dashboard
  const [regBloodGroup, setRegBloodGroup] = useState<BloodGroup>('O+');
  const [regPhone, setRegPhone] = useState('');
  const [regState, setRegState] = useState('Rajasthan');
  const [regCity, setRegCity] = useState('Jaipur');
  const [regGender, setRegGender] = useState('Male');
  const [regDob, setRegDob] = useState('2000-01-01');
  const [regWeightOk, setRegWeightOk] = useState(true);
  const [regHealthOk, setRegHealthOk] = useState(true);
  const [regPledgeOk, setRegPledgeOk] = useState(true);

  // Form States for Donation Record
  const [hospitalName, setHospitalName] = useState('');
  const [city, setCity] = useState(user?.city || 'Jaipur');
  const [donationDate, setDonationDate] = useState(new Date().toISOString().split('T')[0]);

  // Form States for Profile Edit
  const [fullName, setFullName] = useState(user?.full_name || '');
  const [phone, setPhone] = useState(user?.phone || '');
  const [editCity, setEditCity] = useState(user?.city || '');
  const [editLocality, setEditLocality] = useState(user?.locality || '');
  const [editBio, setEditBio] = useState(donorProfile?.bio || '');
  const [privacyPhone, setPrivacyPhone] = useState<boolean>(donorProfile?.privacy_show_phone ?? false);
  const [privacyLocality, setPrivacyLocality] = useState<boolean>(donorProfile?.privacy_show_locality ?? true);

  if (!user) {
    return (
      <div className="max-w-md mx-auto my-16 p-8 bg-white dark:bg-zinc-900 rounded-3xl border text-center space-y-4">
        <User className="h-12 w-12 text-red-600 mx-auto" />
        <h2 className="text-xl font-bold">Log In Required</h2>
        <p className="text-xs text-zinc-500">Please log in to access your donor dashboard and connections.</p>
        <Link href="/login" className="px-6 py-2.5 bg-red-600 text-white font-bold text-xs rounded-xl inline-block">
          Log In Now
        </Link>
      </div>
    );
  }

  const myRequests = bloodRequests.filter(r => r.requester_id === user.id);
  const myConnections = connections.filter(c => c.requester_id === user.id || c.donor_id === user.id);
  const myDonations = donations.filter(d => d.donor_id === user.id);

  const isAvailable = donorProfile?.availability_status === 'AVAILABLE';

  const handleRecordDonationSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    recordDonation(hospitalName, city, donationDate);
    setRecordDonationOpen(false);
    setHospitalName('');
  };

  const handleProfileUpdateSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    updateProfile({
      full_name: fullName,
      phone,
      city: editCity || user.city,
      locality: editLocality,
      bio: editBio,
      privacy_show_phone: privacyPhone,
      privacy_show_locality: privacyLocality
    });
    setEditProfileOpen(false);
  };

  const isBloodBank = user.role === 'blood_bank' || Boolean(bloodBankProfile);
  const isDonor = Boolean(donorProfile) || user.role === 'donor';
  const isAdmin = user.role === 'admin' || user.role === 'super_admin' || user.role === 'moderator';
  const activeTab = tabOverride || (isBloodBank ? 'inventory' : 'overview');

  const totalDonationCount = Math.max(donorProfile?.total_donations || 0, myDonations.length);
  const latestDonationDate = donorProfile?.last_donation_date || myDonations[0]?.donation_date;
  const nextEligibleDate = latestDonationDate
    ? new Date(new Date(latestDonationDate).getTime() + 90 * 24 * 60 * 60 * 1000).toISOString().split('T')[0]
    : null;
  const isCoolingDown = nextEligibleDate ? new Date(nextEligibleDate) > new Date() : false;

  const earnedBadges = [
    ...(totalDonationCount >= 1 ? [{ title: 'First Life Saved', desc: 'Recorded your first voluntary blood donation.', tone: 'amber' as const }] : []),
    ...(totalDonationCount >= 3 ? [{ title: 'Lifesaver (3+)', desc: 'Completed 3 or more voluntary donations.', tone: 'amber' as const }] : []),
    ...(totalDonationCount >= 5 ? [{ title: 'Community Hero (5+)', desc: 'Completed 5 or more voluntary donations.', tone: 'amber' as const }] : []),
    ...(totalDonationCount >= 10 ? [{ title: 'Master Lifesaver (10+)', desc: 'Elite recognition for 10+ voluntary donations.', tone: 'amber' as const }] : []),
    ...(donorProfile?.verification_status === 'VERIFIED' ? [{ title: 'Community Verified', desc: 'Identity & donor profile verified by moderators.', tone: 'emerald' as const }] : []),
  ];

  const tabs = isBloodBank
    ? [
        { id: 'inventory', label: 'Blood Stock Inventory' },
        { id: 'requests', label: 'Hospital Blood Requests', count: myRequests.length },
      ]
    : isDonor
    ? [
        { id: 'overview', label: 'Dashboard Overview' },
        { id: 'requests', label: 'My Blood Requests', count: myRequests.length },
        { id: 'connections', label: 'Active Connections', count: myConnections.length },
        { id: 'donations', label: 'My Donation Log', count: myDonations.length },
      ]
    : [
        { id: 'overview', label: 'Dashboard Overview' },
        { id: 'requests', label: 'My Blood Requests', count: myRequests.length },
        { id: 'connections', label: 'Active Connections', count: myConnections.length },
      ];

  const handleDonorRegistrationSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!regPhone.trim() || !regCity.trim()) {
      alert("Please enter your contact phone number and city.");
      return;
    }
    if (!regWeightOk || !regHealthOk || !regPledgeOk) {
      alert("Please confirm all medical eligibility and voluntary donation declarations.");
      return;
    }
    registerAsDonor({
      bloodGroup: regBloodGroup,
      phone: regPhone.trim(),
      gender: regGender,
      dateOfBirth: regDob,
      state: regState.trim() || user.state,
      city: regCity.trim() || user.city,
      district: regCity.trim() || user.district,
      privacyShowPhone: true,
      privacyShowLocality: true,
      privacyUrgentOptIn: true
    });
    setRegisterDonorModalOpen(false);
  };

  return (
    <div className="max-w-7xl mx-auto px-3.5 sm:px-6 lg:px-8 py-6 sm:py-10 space-y-6 sm:space-y-8">
      
      {/* Admin Quick Portal Access Banner */}
      {isAdmin && (
        <div className="p-4 sm:p-6 bg-gradient-to-r from-zinc-900 to-zinc-800 rounded-3xl text-white shadow-xl flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 sm:gap-4 border border-zinc-700">
          <div className="space-y-1">
            <span className="px-2.5 py-0.5 rounded-full bg-amber-500/20 text-amber-300 text-[10px] sm:text-xs font-black inline-flex items-center gap-1.5 border border-amber-500/30">
              <ShieldCheck className="h-3.5 w-3.5" /> Administrator Mode
            </span>
            <h3 className="text-lg sm:text-xl font-black">Platform Moderation & Verification Portal</h3>
            <p className="text-xs text-zinc-300 max-w-xl">
              Access the master administrative console to verify licensed blood banks, moderate open requests, and review reports.
            </p>
          </div>
          <Link
            href="/admin"
            className="w-full sm:w-auto px-5 py-2.5 sm:py-3 bg-amber-500 hover:bg-amber-400 text-zinc-950 font-black text-xs rounded-2xl shadow-lg shrink-0 flex items-center justify-center gap-1.5 transition-all hover:scale-102 cursor-pointer text-center"
          >
            <ShieldCheck className="h-4 w-4" /> Open Admin Console
          </Link>
        </div>
      )}

      {/* Non-Donor Customer Callout Banner (Only for regular customers who are NOT blood banks) */}
      {!isDonor && !isBloodBank && !isAdmin && (
        <div className="p-4 sm:p-6 bg-gradient-to-r from-red-600 to-rose-700 rounded-3xl text-white shadow-xl flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 sm:gap-4">
          <div className="space-y-1">
            <span className="px-2.5 py-0.5 rounded-full bg-white/20 text-[10px] sm:text-xs font-black inline-flex items-center gap-1.5">
              <Heart className="h-3.5 w-3.5" /> Become an Active Life Saver
            </span>
            <h3 className="text-lg sm:text-xl font-black">Register as an Official Blood Donor</h3>
            <p className="text-xs text-red-100 max-w-xl">
              Complete your 1-minute medical declaration & blood group profile to receive emergency match alerts and help patients in need.
            </p>
          </div>
          <button
            onClick={() => {
              setRegPhone(user.phone || '');
              setRegState(user.state || 'Rajasthan');
              setRegCity(user.city || 'Jaipur');
              setRegisterDonorModalOpen(true);
            }}
            className="w-full sm:w-auto px-5 py-2.5 sm:py-3 bg-white text-red-700 hover:bg-red-50 font-black text-xs rounded-2xl shadow-lg shrink-0 flex items-center justify-center gap-1.5 transition-all hover:scale-102 cursor-pointer text-center"
          >
            <UserPlus className="h-4 w-4" /> Complete Donor Registration
          </button>
        </div>
      )}

      {/* Header / Hero Stats */}
      <div className="p-4 sm:p-8 bg-gradient-to-r from-red-600 to-red-700 rounded-3xl text-white shadow-xl flex flex-col md:flex-row items-start md:items-center justify-between gap-4 sm:gap-6">
        <div className="space-y-1.5 sm:space-y-2">
          <span className="px-2.5 py-0.5 sm:px-3 sm:py-1 bg-white/20 backdrop-blur-md rounded-full text-[10px] sm:text-xs font-bold uppercase tracking-wider">
            {isBloodBank 
              ? 'Official Registered Blood Bank' 
              : isAdmin 
                ? 'Administrator' 
                : isDonor 
                  ? 'Active Voluntary Donor'
                  : 'Community Member'}
          </span>
          <h1 className="text-xl sm:text-3xl font-black leading-tight">
            {t('welcomeBack')}, {user.full_name}!
          </h1>
          <p className="text-[11px] sm:text-xs text-red-100 max-w-xl">
            Location: {user.city}, {user.state} | Registered since {formatDate(user.created_at)}
          </p>
        </div>

        {/* Quick Action Toggle for Donors */}
        {donorProfile && !isBloodBank && (
          <div className="w-full sm:w-auto p-3.5 sm:p-4 bg-white/10 backdrop-blur-md rounded-2xl border border-white/20 space-y-1.5 sm:space-y-2 min-w-[240px]">
            <span className="text-[11px] sm:text-xs font-bold block text-red-100">Donor Availability Toggle</span>
            <div className="flex items-center justify-between gap-3">
              <span className="text-xs sm:text-sm font-black">
                {isAvailable ? 'AVAILABLE TO DONATE' : 'UNAVAILABLE'}
              </span>
              <button
                onClick={() => updateDonorAvailability(isAvailable ? 'UNAVAILABLE' : 'AVAILABLE')}
                className={`px-3 py-1.5 rounded-xl font-bold text-xs transition-colors shadow-xs cursor-pointer ${
                  isAvailable ? 'bg-emerald-500 text-white' : 'bg-white text-zinc-900'
                }`}
              >
                {isAvailable ? 'Available' : 'Set Available'}
              </button>
            </div>
          </div>
        )}

        {/* Quick Stock Update CTA for Blood Banks */}
        {isBloodBank && (
          <button
            onClick={() => setStockUpdateOpen(true)}
            className="w-full sm:w-auto px-5 py-2.5 sm:py-3 bg-white text-red-700 hover:bg-red-50 font-extrabold text-xs rounded-2xl shadow-md flex items-center justify-center gap-2 cursor-pointer transition-all hover:scale-102"
          >
            <Edit3 className="h-4 w-4" /> Update Blood Stock
          </button>
        )}
      </div>

      {/* Main Action CTAs Bar (Tailored to Role) */}
      {!isAdmin && (
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 sm:gap-4">
        {isBloodBank ? (
          <>
            <button
              onClick={() => setStockUpdateOpen(true)}
              className="p-5 bg-white dark:bg-zinc-900 rounded-2xl border border-zinc-200 dark:border-zinc-800 shadow-xs hover:border-red-500 transition-colors flex items-center justify-between group cursor-pointer"
            >
              <div className="flex items-center gap-3">
                <div className="p-3 rounded-xl bg-red-100 text-red-600">
                  <Edit3 className="h-6 w-6" />
                </div>
                <div className="text-left">
                  <span className="font-extrabold text-sm block">Update Blood Stock</span>
                  <span className="text-xs text-zinc-500">Edit real-time inventory</span>
                </div>
              </div>
            </button>

            <button
              onClick={() => setCreateReqOpen(true)}
              className="p-5 bg-white dark:bg-zinc-900 rounded-2xl border border-zinc-200 dark:border-zinc-800 shadow-xs hover:border-red-500 transition-colors flex items-center justify-between group cursor-pointer"
            >
              <div className="flex items-center gap-3">
                <div className="p-3 rounded-xl bg-blue-100 text-blue-600">
                  <PlusCircle className="h-6 w-6" />
                </div>
                <div className="text-left">
                  <span className="font-extrabold text-sm block">Hospital Blood Request</span>
                  <span className="text-xs text-zinc-500">Broadcast patient need</span>
                </div>
              </div>
            </button>

            <Link
              href="/campaigns"
              className="p-5 bg-white dark:bg-zinc-900 rounded-2xl border border-zinc-200 dark:border-zinc-800 shadow-xs hover:border-red-500 transition-colors flex items-center justify-between group cursor-pointer"
            >
              <div className="flex items-center gap-3">
                <div className="p-3 rounded-xl bg-emerald-100 text-emerald-600">
                  <Building2 className="h-6 w-6" />
                </div>
                <div className="text-left">
                  <span className="font-extrabold text-sm block">Blood Camps & Drives</span>
                  <span className="text-xs text-zinc-500">Organize donation drives</span>
                </div>
              </div>
            </Link>
          </>
        ) : isDonor ? (
          <>
            <button
              onClick={() => setCreateReqOpen(true)}
              className="p-5 bg-white dark:bg-zinc-900 rounded-2xl border border-zinc-200 dark:border-zinc-800 shadow-xs hover:border-red-500 transition-colors flex items-center justify-between group cursor-pointer"
            >
              <div className="flex items-center gap-3">
                <div className="p-3 rounded-xl bg-red-100 text-red-600">
                  <PlusCircle className="h-6 w-6" />
                </div>
                <div className="text-left">
                  <span className="font-extrabold text-sm block">Create Blood Request</span>
                  <span className="text-xs text-zinc-500">Post urgent requirement</span>
                </div>
              </div>
            </button>

            <Link
              href="/blood-banks"
              className="p-5 bg-white dark:bg-zinc-900 rounded-2xl border border-zinc-200 dark:border-zinc-800 shadow-xs hover:border-red-500 transition-colors flex items-center justify-between group cursor-pointer"
            >
              <div className="flex items-center gap-3">
                <div className="p-3 rounded-xl bg-blue-100 text-blue-600">
                  <Building2 className="h-6 w-6" />
                </div>
                <div className="text-left">
                  <span className="font-extrabold text-sm block">Blood Bank Directory</span>
                  <span className="text-xs text-zinc-500">View available stock</span>
                </div>
              </div>
            </Link>

            <button
              onClick={() => setRecordDonationOpen(true)}
              className="p-5 bg-white dark:bg-zinc-900 rounded-2xl border border-zinc-200 dark:border-zinc-800 shadow-xs hover:border-red-500 transition-colors flex items-center justify-between group cursor-pointer"
            >
              <div className="flex items-center gap-3">
                <div className="p-3 rounded-xl bg-emerald-100 text-emerald-600">
                  <Droplet className="h-6 w-6" />
                </div>
                <div className="text-left">
                  <span className="font-extrabold text-sm block">Record Donation</span>
                  <span className="text-xs text-zinc-500">Maintain voluntary log</span>
                </div>
              </div>
            </button>
          </>
        ) : (
          <>
            <button
              onClick={() => setCreateReqOpen(true)}
              className="p-5 bg-white dark:bg-zinc-900 rounded-2xl border border-zinc-200 dark:border-zinc-800 shadow-xs hover:border-red-500 transition-colors flex items-center justify-between group cursor-pointer"
            >
              <div className="flex items-center gap-3">
                <div className="p-3 rounded-xl bg-red-100 text-red-600">
                  <PlusCircle className="h-6 w-6" />
                </div>
                <div className="text-left">
                  <span className="font-extrabold text-sm block">Post Blood Requirement</span>
                  <span className="text-xs text-zinc-500">Find voluntary donors</span>
                </div>
              </div>
            </button>

            <Link
              href="/find-donors"
              className="p-5 bg-white dark:bg-zinc-900 rounded-2xl border border-zinc-200 dark:border-zinc-800 shadow-xs hover:border-red-500 transition-colors flex items-center justify-between group cursor-pointer"
            >
              <div className="flex items-center gap-3">
                <div className="p-3 rounded-xl bg-emerald-100 text-emerald-600">
                  <User className="h-6 w-6" />
                </div>
                <div className="text-left">
                  <span className="font-extrabold text-sm block">Find Nearby Donors</span>
                  <span className="text-xs text-zinc-500">Direct Call & WhatsApp</span>
                </div>
              </div>
            </Link>

            <Link
              href="/blood-banks"
              className="p-5 bg-white dark:bg-zinc-900 rounded-2xl border border-zinc-200 dark:border-zinc-800 shadow-xs hover:border-red-500 transition-colors flex items-center justify-between group cursor-pointer"
            >
              <div className="flex items-center gap-3">
                <div className="p-3 rounded-xl bg-blue-100 text-blue-600">
                  <Building2 className="h-6 w-6" />
                </div>
                <div className="text-left">
                  <span className="font-extrabold text-sm block">Blood Bank Stock</span>
                  <span className="text-xs text-zinc-500">Check live hospital units</span>
                </div>
              </div>
            </Link>
          </>
        )}
      </div>
      )}

      {/* Tabs Navbar */}
      {!isAdmin && (
        <Tabs tabs={tabs} activeTab={activeTab} onChange={setTabOverride} />
      )}

      {/* Tab: Blood Stock Inventory (For Blood Bank Accounts) */}
      {activeTab === 'inventory' && (
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="font-black text-xl text-zinc-900 dark:text-white">
              Official Blood Stock Inventory Management
            </h3>
            {bloodBankProfile && (
              <button
                onClick={() => setStockUpdateOpen(true)}
                className="px-4 py-2 bg-red-600 text-white font-bold text-xs rounded-xl shadow-xs flex items-center gap-1.5"
              >
                <Edit3 className="h-4 w-4" /> Edit Inventory Units
              </button>
            )}
          </div>

          {bloodBankProfile ? (
            <BloodBankStockCard bloodBank={bloodBankProfile} />
          ) : (
            <div className="p-6 bg-white dark:bg-zinc-900 rounded-2xl border text-center space-y-2">
              <p className="text-xs text-zinc-500">No blood bank registered to this user account yet.</p>
              <Link href="/register?type=blood_bank" className="px-4 py-2 bg-red-600 text-white font-bold text-xs rounded-xl inline-block">
                Register Official Blood Bank
              </Link>
            </div>
          )}
        </div>
      )}

      {/* Tab 1: Overview */}
      {!isAdmin && activeTab === 'overview' && (
        <div className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            
            {/* Profile Details */}
            <div className="p-6 bg-white dark:bg-zinc-900 rounded-3xl border border-zinc-200 dark:border-zinc-800 space-y-4">
              <div className="flex justify-between items-start">
                <h3 className="font-extrabold text-base">Account Profile</h3>
                <button
                  onClick={() => {
                    setFullName(user.full_name || '');
                    setPhone(user.phone || '');
                    setEditCity(user.city || '');
                    setEditLocality(user.locality || '');
                    setEditBio(donorProfile?.bio || '');
                    setPrivacyPhone(donorProfile?.privacy_show_phone ?? false);
                    setPrivacyLocality(donorProfile?.privacy_show_locality ?? true);
                    setEditProfileOpen(true);
                  }}
                  className="p-1.5 rounded-lg text-zinc-400 hover:text-zinc-700 dark:hover:text-white cursor-pointer"
                >
                  <Settings className="h-4 w-4" />
                </button>
              </div>

              <div className="space-y-1.5 text-xs pb-2 border-b border-zinc-100 dark:border-zinc-800">
                <div className="flex items-center justify-between">
                  <span className="text-zinc-500">Email:</span>
                  <span className="font-bold text-zinc-900 dark:text-zinc-100 truncate max-w-[180px]">{user.email}</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-zinc-500">Phone:</span>
                  <span className="font-bold text-zinc-900 dark:text-zinc-100">{user.phone || 'Not set'}</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-zinc-500">Location:</span>
                  <span className="font-bold text-zinc-900 dark:text-zinc-100">{user.city}, {user.state}</span>
                </div>
              </div>

              {donorProfile ? (
                <div className="space-y-3 text-xs">
                  <div className="flex items-center justify-between p-3 bg-zinc-50 dark:bg-zinc-800 rounded-xl">
                    <span className="font-bold">Blood Group</span>
                    <span className="px-3 py-1 bg-red-600 text-white font-black text-sm rounded-lg">
                      {donorProfile.blood_group}
                    </span>
                  </div>

                  <div className="flex items-center justify-between">
                    <span className="text-zinc-500 font-medium">Verification Status:</span>
                    <Badge variant={donorProfile.verification_status === 'VERIFIED' ? 'success' : 'warning'}>
                      {donorProfile.verification_status}
                    </Badge>
                  </div>

                  <div className="flex items-center justify-between">
                    <span className="text-zinc-500 font-medium">Recorded Donations:</span>
                    <span className="font-bold text-zinc-900 dark:text-zinc-100">{totalDonationCount} Times</span>
                  </div>

                  {nextEligibleDate && (
                    <div className="flex items-center justify-between">
                      <span className="text-zinc-500 font-medium">Next Eligible Date:</span>
                      <Badge variant={isCoolingDown ? 'warning' : 'success'} size="sm">
                        {isCoolingDown ? formatDate(nextEligibleDate) : 'Eligible Now'}
                      </Badge>
                    </div>
                  )}
                </div>
              ) : bloodBankProfile ? (
                <div className="space-y-2 text-xs">
                  <p className="font-bold">{bloodBankProfile.name}</p>
                  <p className="text-zinc-500">License: {bloodBankProfile.license_number}</p>
                  <Badge variant={bloodBankProfile.is_verified ? 'success' : 'warning'}>
                    {bloodBankProfile.is_verified ? 'Official Licensed Unit' : 'Pending Verification'}
                  </Badge>
                </div>
              ) : (
                <p className="text-xs text-zinc-500">Registered community account.</p>
              )}
            </div>

            {/* Badges Earned */}
            <div className="p-6 bg-white dark:bg-zinc-900 rounded-3xl border border-zinc-200 dark:border-zinc-800 space-y-4">
              <h3 className="font-extrabold text-base flex items-center gap-2">
                <Award className="h-5 w-5 text-amber-500" /> Community Badges
              </h3>

              {earnedBadges.length === 0 ? (
                <div className="p-4 bg-zinc-50 dark:bg-zinc-800/60 rounded-2xl text-xs text-zinc-500 space-y-1">
                  <p className="font-bold text-zinc-700 dark:text-zinc-300">No badges earned yet</p>
                  <p>Record your first voluntary blood donation or complete verification to unlock community badges.</p>
                </div>
              ) : (
                <div className="space-y-2 text-xs">
                  {earnedBadges.map((badge) => (
                    <div
                      key={badge.title}
                      className={`p-3 rounded-2xl border flex items-center gap-3 ${
                        badge.tone === 'emerald'
                          ? 'bg-emerald-50 dark:bg-emerald-950/40 border-emerald-200 dark:border-emerald-900'
                          : 'bg-amber-50 dark:bg-amber-950/40 border-amber-200 dark:border-amber-900'
                      }`}
                    >
                      {badge.tone === 'emerald' ? (
                        <ShieldCheck className="h-6 w-6 text-emerald-600 shrink-0" />
                      ) : (
                        <Award className="h-6 w-6 text-amber-600 shrink-0" />
                      )}
                      <div>
                        <span className="font-extrabold text-zinc-900 dark:text-zinc-100 block">{badge.title}</span>
                        <span className="text-zinc-600 dark:text-zinc-300 text-[11px]">{badge.desc}</span>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Active Connections List */}
            <div className="p-6 bg-white dark:bg-zinc-900 rounded-3xl border border-zinc-200 dark:border-zinc-800 space-y-4">
              <div className="flex justify-between items-center">
                <h3 className="font-extrabold text-base">Active Connections</h3>
                <Link href="/messages" className="text-xs font-bold text-red-600">Open Chat</Link>
              </div>

              {myConnections.length === 0 ? (
                <p className="text-xs text-zinc-500">No active connection requests yet.</p>
              ) : (
                <div className="space-y-2 text-xs">
                  {myConnections.slice(0, 4).map(c => {
                    const partner = c.requester_id === user.id ? c.donor : c.requester;
                    return (
                      <Link
                        key={c.id}
                        href={`/messages?connId=${c.id}`}
                        className="p-3 bg-zinc-50 dark:bg-zinc-800 rounded-xl flex items-center justify-between hover:bg-zinc-100 dark:hover:bg-zinc-700/60 transition-colors"
                      >
                        <span className="font-bold truncate pr-2">{partner?.full_name || `Connection #${c.id.slice(-4)}`}</span>
                        <Badge variant={c.status === 'ACCEPTED' ? 'success' : c.status === 'PENDING' ? 'warning' : 'default'}>
                          {c.status}
                        </Badge>
                      </Link>
                    );
                  })}
                </div>
              )}
            </div>

          </div>
        </div>
      )}

      {/* Tab 2: My Blood Requests */}
      {!isAdmin && activeTab === 'requests' && (
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="font-black text-lg text-zinc-900 dark:text-white">
              My Blood Requests ({myRequests.length})
            </h3>
            <button
              onClick={() => setCreateReqOpen(true)}
              className="px-4 py-2 bg-red-600 hover:bg-red-700 text-white font-bold text-xs rounded-xl flex items-center gap-1.5 cursor-pointer"
            >
              <PlusCircle className="h-4 w-4" /> Post New Request
            </button>
          </div>
          {myRequests.length === 0 ? (
            <div className="p-8 bg-white dark:bg-zinc-900 rounded-3xl border border-zinc-200 dark:border-zinc-800 text-center text-xs text-zinc-500">
              You have not posted any blood requests yet.
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {myRequests.map(req => (
                <div key={req.id} className="p-5 bg-white dark:bg-zinc-900 rounded-2xl border border-zinc-200 dark:border-zinc-800 space-y-3 text-xs">
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <Link href={`/blood-requests/${req.id}`} className="font-black text-sm text-zinc-900 dark:text-white hover:text-red-600 block">
                        {req.patient_name}
                      </Link>
                      <span className="text-zinc-500">{req.hospital_name}, {req.city}</span>
                      <span className="block text-[11px] text-zinc-500 mt-0.5">
                        Units: {req.units_fulfilled}/{req.units_required} fulfilled • {req.response_count || 0} response(s)
                      </span>
                    </div>
                    <span className="px-2.5 py-1 rounded-xl bg-red-600 text-white font-black">{req.blood_group}</span>
                  </div>
                  <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-zinc-100 dark:border-zinc-800">
                    <Badge variant={req.status === 'FULFILLED' ? 'success' : req.status === 'CANCELLED' ? 'default' : 'warning'}>
                      {req.status}
                    </Badge>
                    <div className="flex flex-wrap items-center gap-1.5">
                      {req.status !== 'FULFILLED' && req.status !== 'CANCELLED' && (
                        <>
                          {req.units_fulfilled + 1 < req.units_required && (
                            <button
                              onClick={() => updateBloodRequestStatus(req.id, 'PARTIALLY_FULFILLED', req.units_fulfilled + 1)}
                              className="px-2.5 py-1 rounded-lg bg-blue-600 hover:bg-blue-700 text-white font-bold cursor-pointer"
                            >
                              +1 Unit
                            </button>
                          )}
                          <button
                            onClick={() => updateBloodRequestStatus(req.id, 'FULFILLED', req.units_required)}
                            className="px-2.5 py-1 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white font-bold cursor-pointer"
                          >
                            Mark Fulfilled
                          </button>
                        </>
                      )}
                      {(req.status === 'OPEN' || req.status === 'RESPONSES_RECEIVED') && (
                        <button
                          onClick={() => updateBloodRequestStatus(req.id, 'CANCELLED')}
                          className="px-2.5 py-1 rounded-lg bg-zinc-100 dark:bg-zinc-800 text-zinc-700 dark:text-zinc-300 font-bold cursor-pointer"
                        >
                          Cancel
                        </button>
                      )}
                      <Link href={`/blood-requests/${req.id}`} className="px-2.5 py-1 rounded-lg bg-zinc-100 dark:bg-zinc-800 font-bold">
                        Details
                      </Link>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* Tab 3: Active Connections */}
      {!isAdmin && activeTab === 'connections' && (
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="font-black text-lg text-zinc-900 dark:text-white">
              Active Connections ({myConnections.length})
            </h3>
            <Link href="/messages" className="px-4 py-2 bg-red-600 text-white font-bold text-xs rounded-xl">
              Open Messages
            </Link>
          </div>
          {myConnections.length === 0 ? (
            <div className="p-8 bg-white dark:bg-zinc-900 rounded-3xl border border-zinc-200 dark:border-zinc-800 text-center text-xs text-zinc-500">
              No connections yet. Connect with donors or requesters to start chatting.
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {myConnections.map(c => {
                const partner = c.requester_id === user.id ? c.donor : c.requester;
                const isPendingForMe = c.donor_id === user.id && c.status === 'PENDING';
                return (
                  <div key={c.id} className="p-4 bg-white dark:bg-zinc-900 rounded-2xl border border-zinc-200 dark:border-zinc-800 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs">
                    <div>
                      <span className="font-black text-sm text-zinc-900 dark:text-white block">
                        {partner?.full_name || `Connection #${c.id.slice(-4)}`}
                      </span>
                      <span className="text-zinc-500">{partner?.city || user.city}</span>
                    </div>
                    <div className="flex flex-wrap items-center gap-2">
                      <Badge variant={c.status === 'ACCEPTED' ? 'success' : c.status === 'PENDING' ? 'warning' : 'default'}>{c.status}</Badge>
                      {isPendingForMe ? (
                        <>
                          <button
                            onClick={() => acceptConnectionRequest(c.id)}
                            className="px-3 py-1.5 rounded-xl bg-emerald-600 text-white font-bold cursor-pointer"
                          >
                            Accept
                          </button>
                          <button
                            onClick={() => declineConnectionRequest(c.id)}
                            className="px-3 py-1.5 rounded-xl bg-zinc-100 dark:bg-zinc-800 text-zinc-700 dark:text-zinc-300 font-bold cursor-pointer"
                          >
                            Decline
                          </button>
                        </>
                      ) : (
                        <Link href={`/messages?connId=${c.id}`} className="px-3 py-1.5 rounded-xl bg-zinc-900 dark:bg-zinc-100 text-white dark:text-zinc-900 font-bold">
                          Chat
                        </Link>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}

      {/* Tab 4: My Donation Log */}
      {!isAdmin && activeTab === 'donations' && (
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="font-black text-lg text-zinc-900 dark:text-white">
              My Donation Log ({myDonations.length})
            </h3>
            <button
              onClick={() => setRecordDonationOpen(true)}
              className="px-4 py-2 bg-red-600 hover:bg-red-700 text-white font-bold text-xs rounded-xl flex items-center gap-1.5 cursor-pointer"
            >
              <Droplet className="h-4 w-4" /> Record Donation
            </button>
          </div>
          {myDonations.length === 0 ? (
            <div className="p-8 bg-white dark:bg-zinc-900 rounded-3xl border border-zinc-200 dark:border-zinc-800 text-center text-xs text-zinc-500">
              No donations recorded yet.
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {myDonations.map(d => (
                <div key={d.id} className="p-4 bg-white dark:bg-zinc-900 rounded-2xl border border-zinc-200 dark:border-zinc-800 flex items-center justify-between text-xs">
                  <div>
                    <span className="font-black text-sm text-zinc-900 dark:text-white block">{d.hospital_name}</span>
                    <span className="text-zinc-500">{d.city} • {formatDate(d.donation_date)}</span>
                  </div>
                  <Badge variant="success">{d.donation_type}</Badge>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* Modals */}
      {bloodBankProfile && (
        <StockUpdateModal
          isOpen={stockUpdateOpen}
          onClose={() => setStockUpdateOpen(false)}
          bloodBank={bloodBankProfile}
        />
      )}

      <CreateRequestModal
        isOpen={createReqOpen}
        onClose={() => setCreateReqOpen(false)}
      />

      {/* Record Donation Modal */}
      <Modal
        isOpen={recordDonationOpen}
        onClose={() => setRecordDonationOpen(false)}
        title="Record Voluntary Blood Donation"
        description="Log your blood donation history to track your life-saving impact."
      >
        <form onSubmit={handleRecordDonationSubmit} className="space-y-3.5 text-xs">
          <div className="space-y-1">
            <label className="block font-black text-zinc-700 dark:text-zinc-300">Hospital / Camp Name</label>
            <input
              type="text"
              required
              placeholder="e.g. SMS Hospital / Rotary Blood Camp"
              value={hospitalName}
              onChange={(e) => setHospitalName(e.target.value)}
              className="w-full px-3 py-2.5 rounded-xl border dark:bg-zinc-800 font-bold"
            />
          </div>
          <div className="space-y-1">
            <label className="block font-black text-zinc-700 dark:text-zinc-300">City</label>
            <input
              type="text"
              required
              value={city}
              onChange={(e) => setCity(e.target.value)}
              className="w-full px-3 py-2.5 rounded-xl border dark:bg-zinc-800 font-bold"
            />
          </div>
          <div className="space-y-1">
            <label className="block font-black text-zinc-700 dark:text-zinc-300">Donation Date</label>
            <input
              type="date"
              required
              value={donationDate}
              onChange={(e) => setDonationDate(e.target.value)}
              className="w-full px-3 py-2.5 rounded-xl border dark:bg-zinc-800 font-bold"
            />
          </div>
          <div className="pt-2">
            <button
              type="submit"
              className="w-full py-2.5 bg-red-600 hover:bg-red-700 text-white font-black rounded-xl shadow-md"
            >
              Save Donation Record
            </button>
          </div>
        </form>
      </Modal>

      {/* Edit Profile Modal */}
      <Modal
        isOpen={editProfileOpen}
        onClose={() => setEditProfileOpen(false)}
        title="Edit Profile & Privacy Settings"
        description="Manage your display information and donor contact preferences."
      >
        <form onSubmit={handleProfileUpdateSubmit} className="space-y-3.5 text-xs">
          <div className="space-y-1">
            <label className="block font-black text-zinc-700 dark:text-zinc-300">Full Name</label>
            <input
              type="text"
              required
              value={fullName}
              onChange={(e) => setFullName(e.target.value)}
              className="w-full px-3 py-2.5 rounded-xl border dark:bg-zinc-800 font-bold"
            />
          </div>
          <div className="space-y-1">
            <label className="block font-black text-zinc-700 dark:text-zinc-300">Phone Number</label>
            <input
              type="tel"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              className="w-full px-3 py-2.5 rounded-xl border dark:bg-zinc-800 font-bold"
            />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1">
              <label className="block font-black text-zinc-700 dark:text-zinc-300">City</label>
              <input
                type="text"
                value={editCity}
                onChange={(e) => setEditCity(e.target.value)}
                className="w-full px-3 py-2.5 rounded-xl border dark:bg-zinc-800 font-bold"
              />
            </div>
            <div className="space-y-1">
              <label className="block font-black text-zinc-700 dark:text-zinc-300">Locality</label>
              <input
                type="text"
                value={editLocality}
                onChange={(e) => setEditLocality(e.target.value)}
                className="w-full px-3 py-2.5 rounded-xl border dark:bg-zinc-800 font-bold"
              />
            </div>
          </div>
          {donorProfile && (
            <div className="space-y-1">
              <label className="block font-black text-zinc-700 dark:text-zinc-300">Donor Bio</label>
              <input
                type="text"
                value={editBio}
                onChange={(e) => setEditBio(e.target.value)}
                className="w-full px-3 py-2.5 rounded-xl border dark:bg-zinc-800 font-bold"
              />
            </div>
          )}
          <div className="space-y-2 pt-2 border-t dark:border-zinc-800">
            <label className="flex items-center gap-2 cursor-pointer">
              <input
                type="checkbox"
                checked={privacyPhone}
                onChange={(e) => setPrivacyPhone(e.target.checked)}
                className="rounded text-red-600 focus:ring-red-500"
              />
              <span className="font-bold">Show Phone Number to Verified Requesters</span>
            </label>
            <label className="flex items-center gap-2 cursor-pointer">
              <input
                type="checkbox"
                checked={privacyLocality}
                onChange={(e) => setPrivacyLocality(e.target.checked)}
                className="rounded text-red-600 focus:ring-red-500"
              />
              <span className="font-bold">Show Neighborhood / Locality in Search</span>
            </label>
          </div>
          <div className="pt-2">
            <button
              type="submit"
              className="w-full py-2.5 bg-red-600 hover:bg-red-700 text-white font-black rounded-xl shadow-md"
            >
              Update Settings
            </button>
          </div>
        </form>
      </Modal>

      {/* Complete Donor Registration Modal */}
      <Modal
        isOpen={registerDonorModalOpen}
        onClose={() => setRegisterDonorModalOpen(false)}
        title="Official Voluntary Donor Registration"
        description="Fill your medical eligibility details and blood group to become an official registered donor."
      >
        <form onSubmit={handleDonorRegistrationSubmit} className="space-y-4 text-xs">
          <div className="space-y-1.5">
            <label className="block font-black text-zinc-700 dark:text-zinc-300">
              Select Verified Blood Group *
            </label>
            <div className="grid grid-cols-4 gap-2">
              {BLOOD_GROUPS.map(bg => (
                <button
                  type="button"
                  key={bg}
                  onClick={() => setRegBloodGroup(bg)}
                  className={`py-2 rounded-xl font-black transition-all border-2 ${
                    regBloodGroup === bg
                      ? 'bg-red-600 border-red-600 text-white shadow-xs'
                      : 'bg-zinc-100 dark:bg-zinc-800 border-transparent text-zinc-800 dark:text-zinc-200'
                  }`}
                >
                  {bg}
                </button>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div className="space-y-1">
              <label className="block font-black text-zinc-700 dark:text-zinc-300">Mobile Number *</label>
              <input
                type="tel"
                required
                placeholder="10-digit mobile"
                value={regPhone}
                onChange={(e) => setRegPhone(e.target.value)}
                className="w-full px-3 py-2 rounded-xl border dark:bg-zinc-800 font-bold"
              />
            </div>
            <div className="space-y-1">
              <label className="block font-black text-zinc-700 dark:text-zinc-300">State *</label>
              <input
                type="text"
                required
                value={regState}
                onChange={(e) => setRegState(e.target.value)}
                className="w-full px-3 py-2 rounded-xl border dark:bg-zinc-800 font-bold"
              />
            </div>
            <div className="space-y-1">
              <label className="block font-black text-zinc-700 dark:text-zinc-300">City *</label>
              <input
                type="text"
                required
                value={regCity}
                onChange={(e) => setRegCity(e.target.value)}
                className="w-full px-3 py-2 rounded-xl border dark:bg-zinc-800 font-bold"
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1">
              <label className="block font-black text-zinc-700 dark:text-zinc-300">Gender *</label>
              <select
                value={regGender}
                onChange={(e) => setRegGender(e.target.value)}
                className="w-full px-3 py-2 rounded-xl border dark:bg-zinc-800 font-bold"
              >
                <option value="Male">Male</option>
                <option value="Female">Female</option>
                <option value="Other">Other</option>
              </select>
            </div>
            <div className="space-y-1">
              <label className="block font-black text-zinc-700 dark:text-zinc-300">Date of Birth *</label>
              <input
                type="date"
                required
                value={regDob}
                onChange={(e) => setRegDob(e.target.value)}
                className="w-full px-3 py-2 rounded-xl border dark:bg-zinc-800 font-bold"
              >
              </input>
            </div>
          </div>

          <div className="space-y-2 pt-2 border-t dark:border-zinc-800">
            <label className="flex items-start gap-2.5 cursor-pointer">
              <input
                type="checkbox"
                checked={regWeightOk}
                onChange={(e) => setRegWeightOk(e.target.checked)}
                className="h-4 w-4 mt-0.5 rounded text-red-600 focus:ring-red-500 shrink-0"
              />
              <span className="font-bold">I confirm my body weight is &ge; 45 kg (100 lbs)</span>
            </label>
            <label className="flex items-start gap-2.5 cursor-pointer">
              <input
                type="checkbox"
                checked={regHealthOk}
                onChange={(e) => setRegHealthOk(e.target.checked)}
                className="h-4 w-4 mt-0.5 rounded text-red-600 focus:ring-red-500 shrink-0"
              />
              <span className="font-bold">No tattoo, piercing, surgery, or active infection in past 6 months</span>
            </label>
            <label className="flex items-start gap-2.5 cursor-pointer">
              <input
                type="checkbox"
                checked={regPledgeOk}
                onChange={(e) => setRegPledgeOk(e.target.checked)}
                className="h-4 w-4 mt-0.5 rounded text-red-600 focus:ring-red-500 shrink-0"
              />
              <span className="font-bold text-red-600 dark:text-red-400">
                I pledge 100% voluntary, unpaid blood donation to help emergency patients
              </span>
            </label>
          </div>

          <div className="pt-2">
            <button
              type="submit"
              className="w-full py-3 bg-red-600 hover:bg-red-700 text-white font-black rounded-xl shadow-md"
            >
              Complete Registration & Save
            </button>
          </div>
        </form>
      </Modal>

    </div>
  );
}
