'use client';

import React, { useState } from 'react';
import { 
  Users, 
  ShieldCheck, 
  HeartHandshake, 
  AlertTriangle, 
  CheckCircle2, 
  PlusCircle
} from 'lucide-react';
import { useAuth } from '@/lib/auth-context';
import { Tabs } from '@/components/ui/Tabs';
import { Badge } from '@/components/ui/Badge';
import { Modal } from '@/components/ui/Modal';
import { formatDate } from '@/lib/utils';
import { UserRole } from '@/types/database';

const ALL_ROLES: UserRole[] = ['user', 'donor', 'blood_bank', 'moderator', 'admin', 'super_admin'];

export function AdminDashboard() {
  const { 
    user,
    allProfiles, 
    donorProfiles, 
    bloodRequests, 
    reports, 
    announcements, 
    campaigns, 
    bloodBanks,
    verifyDonor,
    verifyBloodBank,
    suspendUser,
    resolveReport,
    updateUserRole,
    updateBloodRequestStatus,
    verifyBloodRequest,
    createAnnouncement,
    toggleAnnouncementActive,
    createCampaign,
    createBloodBank
  } = useAuth();

  const [activeTab, setActiveTab] = useState('users');
  const [annModalOpen, setAnnModalOpen] = useState(false);
  const [campModalOpen, setCampModalOpen] = useState(false);
  const [bbModalOpen, setBbModalOpen] = useState(false);

  // New Announcement Form State
  const [annTitle, setAnnTitle] = useState('');
  const [annMessage, setAnnMessage] = useState('');
  const [annPriority, setAnnPriority] = useState<'LOW' | 'NORMAL' | 'HIGH' | 'URGENT'>('NORMAL');

  // New Campaign Form State
  const [campTitle, setCampTitle] = useState('');
  const [campDesc, setCampDesc] = useState('');
  const [campDate, setCampDate] = useState(new Date().toISOString().split('T')[0]);
  const [campVenue, setCampVenue] = useState('');
  const [campCity, setCampCity] = useState('Jaipur');
  const [campState, setCampState] = useState('Rajasthan');

  // New Blood Bank State
  const [bbName, setBbName] = useState('');
  const [bbCategory, setBbCategory] = useState('Government');
  const [bbState, setBbState] = useState('Rajasthan');
  const [bbCity, setBbCity] = useState('Jaipur');
  const [bbPhone, setBbPhone] = useState('');
  const [bbAddress, setBbAddress] = useState('');

  const isSuperAdmin = user?.role === 'super_admin';
  const isAdminOrSuper = user?.role === 'admin' || isSuperAdmin;

  const verifiedDonorsCount = donorProfiles.filter(d => d.verification_status === 'VERIFIED').length;
  const pendingVerifications = donorProfiles.filter(d => d.verification_status === 'UNVERIFIED' || d.verification_status === 'PENDING');
  const openReports = reports.filter(r => r.status === 'OPEN' || r.status === 'UNDER_REVIEW');

  const tabs = [
    { id: 'users', label: 'Donors & Users', count: allProfiles.length },
    { id: 'verifications', label: 'Pending Verifications', count: pendingVerifications.length },
    { id: 'requests', label: 'Blood Requests', count: bloodRequests.length },
    { id: 'reports', label: 'Safety Reports', count: openReports.length },
    ...(isAdminOrSuper
      ? [
          { id: 'announcements', label: 'Announcements', count: announcements.length },
          { id: 'campaigns', label: 'Drives & Campaigns', count: campaigns.length },
          { id: 'bloodbanks', label: 'Blood Banks', count: bloodBanks.length },
        ]
      : []),
    ...(isSuperAdmin
      ? [{ id: 'governance', label: 'Role Governance', count: allProfiles.length }]
      : []),
  ];

  const handleCreateAnnouncement = (e: React.FormEvent) => {
    e.preventDefault();
    createAnnouncement({
      title: annTitle,
      message: annMessage,
      priority: annPriority,
      target_audience: 'ALL',
      start_date: new Date().toISOString().split('T')[0],
      is_active: true
    });
    setAnnModalOpen(false);
    setAnnTitle('');
    setAnnMessage('');
  };

  const handleCreateCampaign = (e: React.FormEvent) => {
    e.preventDefault();
    createCampaign({
      title: campTitle,
      description: campDesc,
      drive_date: campDate,
      start_time: '09:00 AM',
      end_time: '05:00 PM',
      venue: campVenue,
      city: campCity,
      district: campCity,
      state: campState,
      organizer_name: 'Raktdaan Community',
      blood_groups_needed: ['O-', 'B+', 'A+', 'AB+'],
      status: 'UPCOMING'
    });
    setCampModalOpen(false);
    setCampTitle('');
    setCampDesc('');
    setCampVenue('');
  };

  const handleCreateBloodBank = (e: React.FormEvent) => {
    e.preventDefault();
    createBloodBank({
      name: bbName,
      category: bbCategory,
      state: bbState,
      district: bbCity,
      city: bbCity,
      address: bbAddress,
      phone: bbPhone,
      opening_hours: '24x7',
      is_verified: true
    });
    setBbModalOpen(false);
    setBbName('');
    setBbAddress('');
    setBbPhone('');
  };

  return (
    <div className="space-y-6">
      
      {/* Overview Stat Cards */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <div className="p-4 bg-white dark:bg-zinc-900 rounded-2xl border border-zinc-200 dark:border-zinc-800 shadow-xs">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-zinc-500">Total Users</span>
            <Users className="h-5 w-5 text-blue-500" />
          </div>
          <span className="text-2xl font-black text-zinc-900 dark:text-zinc-100 block mt-2">
            {allProfiles.length}
          </span>
          <span className="text-[11px] text-zinc-400">Registered platform users</span>
        </div>

        <div className="p-4 bg-white dark:bg-zinc-900 rounded-2xl border border-zinc-200 dark:border-zinc-800 shadow-xs">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-zinc-500">Verified Donors</span>
            <ShieldCheck className="h-5 w-5 text-emerald-500" />
          </div>
          <span className="text-2xl font-black text-zinc-900 dark:text-zinc-100 block mt-2">
            {verifiedDonorsCount}
          </span>
          <span className="text-[11px] text-emerald-600 font-semibold">Community Verified</span>
        </div>

        <div className="p-4 bg-white dark:bg-zinc-900 rounded-2xl border border-zinc-200 dark:border-zinc-800 shadow-xs">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-zinc-500">Active Requests</span>
            <HeartHandshake className="h-5 w-5 text-red-500" />
          </div>
          <span className="text-2xl font-black text-zinc-900 dark:text-zinc-100 block mt-2">
            {bloodRequests.length}
          </span>
          <span className="text-[11px] text-red-600 font-semibold">
            {bloodRequests.filter(r => r.urgency === 'CRITICAL').length} Critical
          </span>
        </div>

        <div className="p-4 bg-white dark:bg-zinc-900 rounded-2xl border border-zinc-200 dark:border-zinc-800 shadow-xs">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-zinc-500">Open Reports</span>
            <AlertTriangle className="h-5 w-5 text-amber-500" />
          </div>
          <span className="text-2xl font-black text-zinc-900 dark:text-zinc-100 block mt-2">
            {openReports.length}
          </span>
          <span className="text-[11px] text-amber-600 font-semibold">Requires Moderation</span>
        </div>
      </div>

      {/* Tabs */}
      <Tabs tabs={tabs} activeTab={activeTab} onChange={setActiveTab} />

      {/* Tab Content 1: Users & Donors */}
      {activeTab === 'users' && (
        <div className="bg-white dark:bg-zinc-900 rounded-2xl border border-zinc-200 dark:border-zinc-800 overflow-hidden">
          <div className="p-4 bg-zinc-50 dark:bg-zinc-800/80 border-b border-zinc-200 dark:border-zinc-800 font-extrabold text-xs">
            User Directory Management
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-zinc-100 dark:bg-zinc-800 text-zinc-600 dark:text-zinc-300">
                <tr>
                  <th className="p-3">User</th>
                  <th className="p-3">Role</th>
                  <th className="p-3">Blood Group</th>
                  <th className="p-3">Location</th>
                  <th className="p-3">Verification</th>
                  <th className="p-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-zinc-100 dark:divide-zinc-800">
                {allProfiles.map((p) => {
                  const donor = donorProfiles.find(d => d.id === p.id);
                  const canSuspend =
                    p.id !== user?.id &&
                    p.role !== 'super_admin' &&
                    (isAdminOrSuper || !['moderator', 'admin', 'super_admin'].includes(p.role));
                  return (
                    <tr key={p.id} className="hover:bg-zinc-50 dark:hover:bg-zinc-800/40">
                      <td className="p-3 font-bold text-zinc-900 dark:text-zinc-100">
                        {p.full_name}
                        <span className="block text-[10px] font-normal text-zinc-400">{p.email}</span>
                      </td>
                      <td className="p-3">
                        <Badge variant={p.role === 'admin' || p.role === 'super_admin' ? 'danger' : p.role === 'moderator' ? 'warning' : 'default'} size="sm">
                          {p.role}
                        </Badge>
                      </td>
                      <td className="p-3 font-extrabold text-red-600">
                        {donor?.blood_group || 'N/A'}
                      </td>
                      <td className="p-3 text-zinc-600 dark:text-zinc-300">
                        {p.city}, {p.state}
                      </td>
                      <td className="p-3">
                        {donor ? (
                          <Badge variant={donor.verification_status === 'VERIFIED' ? 'success' : 'warning'} size="sm">
                            {donor.verification_status}
                          </Badge>
                        ) : 'Non-donor'}
                      </td>
                      <td className="p-3 text-right space-x-1">
                        {donor && donor.verification_status !== 'VERIFIED' && (
                          <button
                            onClick={() => verifyDonor(p.id, 'VERIFIED')}
                            className="px-2 py-1 bg-emerald-600 text-white rounded-lg text-[10px] font-bold cursor-pointer"
                          >
                            Verify
                          </button>
                        )}
                        {canSuspend && (
                          <button
                            onClick={() => suspendUser(p.id)}
                            className="px-2 py-1 bg-red-100 text-red-700 hover:bg-red-200 rounded-lg text-[10px] font-bold cursor-pointer"
                          >
                            Suspend
                          </button>
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Tab Content: Pending Verifications */}
      {activeTab === 'verifications' && (
        <div className="bg-white dark:bg-zinc-900 rounded-2xl border border-zinc-200 dark:border-zinc-800 p-5 space-y-4">
          <h4 className="text-sm font-extrabold text-zinc-900 dark:text-zinc-100">
            Pending Donor Verification Requests ({pendingVerifications.length})
          </h4>
          {pendingVerifications.length === 0 ? (
            <p className="text-xs text-zinc-500">All registered donors are verified!</p>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {pendingVerifications.map((d) => (
                <div key={d.id} className="p-4 rounded-xl border border-zinc-200 dark:border-zinc-800 space-y-2 text-xs">
                  <div className="flex justify-between items-start">
                    <div>
                      <h5 className="font-extrabold text-sm">{d.profile?.full_name || 'Donor'}</h5>
                      <p className="text-zinc-500">{d.profile?.city}, {d.profile?.state}</p>
                    </div>
                    <span className="px-2 py-1 rounded bg-red-600 text-white font-black">{d.blood_group}</span>
                  </div>
                  <p className="text-zinc-600 dark:text-zinc-300 italic font-mono text-[11px]">
                    &ldquo;{d.bio || 'No bio provided.'}&rdquo;
                  </p>
                  <div className="flex justify-end gap-2 pt-2 border-t border-zinc-100 dark:border-zinc-800">
                    <button
                      onClick={() => verifyDonor(d.id, 'REJECTED')}
                      className="px-3 py-1 bg-zinc-100 text-zinc-700 rounded-lg font-bold"
                    >
                      Reject
                    </button>
                    <button
                      onClick={() => verifyDonor(d.id, 'VERIFIED')}
                      className="px-3 py-1 bg-emerald-600 text-white rounded-lg font-bold flex items-center gap-1"
                    >
                      <CheckCircle2 className="h-3.5 w-3.5" /> Approve Verification
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* Tab Content: Blood Requests */}
      {activeTab === 'requests' && (
        <div className="bg-white dark:bg-zinc-900 rounded-2xl border border-zinc-200 dark:border-zinc-800 p-5 space-y-4">
          <h4 className="text-sm font-extrabold text-zinc-900 dark:text-zinc-100">
            Live Blood Requests ({bloodRequests.length})
          </h4>
          {bloodRequests.length === 0 ? (
            <p className="text-xs text-zinc-500">No blood requests currently in the system.</p>
          ) : (
            <div className="space-y-3">
              {bloodRequests.map((r) => (
                <div key={r.id} className="p-4 rounded-xl border border-zinc-200 dark:border-zinc-800 text-xs flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <div className="space-y-1">
                    <div className="flex items-center gap-2">
                      <span className="px-2 py-0.5 rounded bg-red-600 text-white font-black">{r.blood_group}</span>
                      <span className="font-extrabold text-sm text-zinc-900 dark:text-zinc-100">{r.patient_name}</span>
                      <Badge variant={r.urgency === 'CRITICAL' ? 'danger' : r.urgency === 'URGENT' ? 'warning' : 'info'} size="sm">
                        {r.urgency}
                      </Badge>
                    </div>
                    <p className="text-zinc-500">{r.hospital_name}, {r.city} • {r.units_required} unit(s)</p>
                  </div>
                  <div className="flex flex-wrap items-center gap-2">
                    <Badge variant={r.is_verified ? 'success' : 'warning'} size="sm">
                      {r.is_verified ? 'Verified' : 'Unverified'}
                    </Badge>
                    <Badge variant={r.status === 'FULFILLED' ? 'success' : r.status === 'CANCELLED' ? 'default' : 'warning'} size="sm">
                      {r.status}
                    </Badge>
                    <button
                      onClick={() => verifyBloodRequest(r.id, !r.is_verified)}
                      className="px-2.5 py-1 bg-blue-600 text-white rounded-lg font-bold cursor-pointer"
                    >
                      {r.is_verified ? 'Unverify' : 'Verify'}
                    </button>
                    {r.status !== 'FULFILLED' && (
                      <button
                        onClick={() => updateBloodRequestStatus(r.id, 'FULFILLED')}
                        className="px-2.5 py-1 bg-emerald-600 text-white rounded-lg font-bold cursor-pointer"
                      >
                        Fulfill
                      </button>
                    )}
                    {r.status === 'OPEN' && (
                      <button
                        onClick={() => updateBloodRequestStatus(r.id, 'CANCELLED')}
                        className="px-2.5 py-1 bg-zinc-100 dark:bg-zinc-800 text-zinc-700 dark:text-zinc-300 rounded-lg font-bold cursor-pointer"
                      >
                        Cancel
                      </button>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* Tab Content: Open Reports */}
      {activeTab === 'reports' && (
        <div className="bg-white dark:bg-zinc-900 rounded-2xl border border-zinc-200 dark:border-zinc-800 p-5 space-y-4">
          <h4 className="text-sm font-extrabold text-zinc-900 dark:text-zinc-100">
            Safety & Moderation Reports ({reports.length})
          </h4>
          {reports.length === 0 ? (
            <p className="text-xs text-zinc-500">No open safety reports.</p>
          ) : (
            <div className="space-y-3">
              {reports.map((r) => (
                <div key={r.id} className="p-4 rounded-xl border border-amber-200 dark:border-amber-900/60 bg-amber-50/40 dark:bg-amber-950/20 text-xs space-y-2">
                  <div className="flex justify-between">
                    <span className="font-extrabold text-amber-800 dark:text-amber-300">Category: {r.category}</span>
                    <Badge variant="warning">{r.status}</Badge>
                  </div>
                  <p className="text-zinc-700 dark:text-zinc-300">{r.description}</p>
                  <div className="flex justify-end gap-2 pt-2 border-t border-amber-200/60">
                    <button
                      onClick={() => resolveReport(r.id, "Reviewed and resolved by admin.")}
                      className="px-3 py-1 bg-emerald-600 text-white rounded-lg font-bold"
                    >
                      Dismiss & Resolve
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* Tab Content: Announcements (Admin & Super Admin only) */}
      {isAdminOrSuper && activeTab === 'announcements' && (
        <div className="bg-white dark:bg-zinc-900 rounded-2xl border border-zinc-200 dark:border-zinc-800 p-5 space-y-4">
          <div className="flex justify-between items-center">
            <h4 className="text-sm font-extrabold">Active System Announcements</h4>
            <button
              onClick={() => setAnnModalOpen(true)}
              className="px-3 py-1.5 bg-red-600 text-white font-bold text-xs rounded-xl flex items-center gap-1"
            >
              <PlusCircle className="h-4 w-4" /> New Announcement
            </button>
          </div>
          <div className="space-y-3">
            {announcements.map((a) => (
              <div key={a.id} className="p-4 rounded-xl border border-zinc-200 dark:border-zinc-800 text-xs space-y-2">
                <div className="flex justify-between items-center font-bold gap-2">
                  <span className="text-sm">{a.title}</span>
                  <div className="flex items-center gap-2">
                    <Badge variant={a.priority === 'URGENT' ? 'danger' : 'info'}>{a.priority}</Badge>
                    <button
                      onClick={() => toggleAnnouncementActive(a.id, !a.is_active)}
                      className={`px-2.5 py-1 rounded-lg font-bold cursor-pointer ${
                        a.is_active
                          ? 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300'
                          : 'bg-zinc-100 text-zinc-600 dark:bg-zinc-800 dark:text-zinc-400'
                      }`}
                    >
                      {a.is_active ? 'Active' : 'Paused'}
                    </button>
                  </div>
                </div>
                <p className="text-zinc-600 dark:text-zinc-300">{a.message}</p>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Tab Content: Campaigns (Admin & Super Admin only) */}
      {isAdminOrSuper && activeTab === 'campaigns' && (
        <div className="bg-white dark:bg-zinc-900 rounded-2xl border border-zinc-200 dark:border-zinc-800 p-5 space-y-4">
          <div className="flex justify-between items-center">
            <h4 className="text-sm font-extrabold">Voluntary Blood Drives</h4>
            <button
              onClick={() => setCampModalOpen(true)}
              className="px-3 py-1.5 bg-red-600 text-white font-bold text-xs rounded-xl flex items-center gap-1"
            >
              <PlusCircle className="h-4 w-4" /> Create Drive
            </button>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {campaigns.map((c) => (
              <div key={c.id} className="p-3 border rounded-xl space-y-1 text-xs">
                <h5 className="font-extrabold">{c.title}</h5>
                <p className="text-zinc-500">{c.venue}, {c.city} | Date: {formatDate(c.drive_date)}</p>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Tab Content: Blood Banks (Admin & Super Admin only) */}
      {isAdminOrSuper && activeTab === 'bloodbanks' && (
        <div className="bg-white dark:bg-zinc-900 rounded-2xl border border-zinc-200 dark:border-zinc-800 p-5 space-y-4">
          <div className="flex justify-between items-center">
            <h4 className="text-sm font-extrabold">Verified Blood Bank Directory</h4>
            <button
              onClick={() => setBbModalOpen(true)}
              className="px-3 py-1.5 bg-red-600 text-white font-bold text-xs rounded-xl flex items-center gap-1"
            >
              <PlusCircle className="h-4 w-4" /> Add Blood Bank
            </button>
          </div>
          <div className="space-y-2 text-xs">
            {bloodBanks.map((b) => (
              <div key={b.id} className="p-3 border rounded-xl flex flex-col sm:flex-row sm:justify-between sm:items-center gap-2">
                <div>
                  <h5 className="font-bold">{b.name}</h5>
                  <p className="text-zinc-500">{b.address}, {b.city}, {b.state} | Phone: {b.phone}</p>
                </div>
                <div className="flex items-center gap-2">
                  <Badge variant={b.is_verified ? 'success' : 'warning'}>
                    {b.is_verified ? 'Verified' : 'Pending'}
                  </Badge>
                  <button
                    onClick={() => verifyBloodBank(b.id, !b.is_verified)}
                    className="px-2.5 py-1 rounded-lg bg-zinc-900 dark:bg-zinc-100 text-white dark:text-zinc-900 font-bold cursor-pointer"
                  >
                    {b.is_verified ? 'Revoke' : 'Approve'}
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Tab Content: Role Governance (Super Admin only) */}
      {isSuperAdmin && activeTab === 'governance' && (
        <div className="bg-white dark:bg-zinc-900 rounded-2xl border border-zinc-200 dark:border-zinc-800 p-5 space-y-4">
          <div>
            <h4 className="text-sm font-extrabold text-zinc-900 dark:text-zinc-100">
              Super Admin Role & Access Governance
            </h4>
            <p className="text-xs text-zinc-500 mt-0.5">
              Assign or update account roles across the platform. Changes persist directly to Supabase.
            </p>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-zinc-100 dark:bg-zinc-800 text-zinc-600 dark:text-zinc-300">
                <tr>
                  <th className="p-3">Account</th>
                  <th className="p-3">Location</th>
                  <th className="p-3">Current Role</th>
                  <th className="p-3 text-right">Change Role</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-zinc-100 dark:divide-zinc-800">
                {allProfiles.map((p) => (
                  <tr key={p.id} className="hover:bg-zinc-50 dark:hover:bg-zinc-800/40">
                    <td className="p-3 font-bold text-zinc-900 dark:text-zinc-100">
                      {p.full_name}
                      <span className="block text-[10px] font-normal text-zinc-400">{p.email}</span>
                    </td>
                    <td className="p-3 text-zinc-600 dark:text-zinc-300">{p.city}, {p.state}</td>
                    <td className="p-3">
                      <Badge variant={p.role === 'super_admin' || p.role === 'admin' ? 'danger' : p.role === 'moderator' ? 'warning' : 'default'} size="sm">
                        {p.role}
                      </Badge>
                    </td>
                    <td className="p-3 text-right">
                      <select
                        value={p.role}
                        disabled={p.id === user?.id}
                        onChange={(e) => updateUserRole(p.id, e.target.value as UserRole)}
                        className="px-2.5 py-1.5 rounded-xl border border-zinc-200 dark:border-zinc-700 bg-zinc-50 dark:bg-zinc-800 font-bold text-xs disabled:opacity-50"
                      >
                        {ALL_ROLES.map((r) => (
                          <option key={r} value={r}>{r}</option>
                        ))}
                      </select>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Modal Announcement */}
      <Modal isOpen={annModalOpen} onClose={() => setAnnModalOpen(false)} title="Broadcast Announcement">
        <form onSubmit={handleCreateAnnouncement} className="space-y-3 text-xs">
          <input
            required
            placeholder="Title"
            value={annTitle}
            onChange={(e) => setAnnTitle(e.target.value)}
            className="w-full p-2.5 rounded-xl border dark:bg-zinc-800"
          />
          <select
            value={annPriority}
            onChange={(e) => setAnnPriority(e.target.value as 'LOW' | 'NORMAL' | 'HIGH' | 'URGENT')}
            className="w-full p-2.5 rounded-xl border dark:bg-zinc-800"
          >
            <option value="NORMAL">Normal Priority</option>
            <option value="HIGH">High Priority</option>
            <option value="URGENT">Urgent / Critical</option>
            <option value="LOW">Low Priority</option>
          </select>
          <textarea
            required
            placeholder="Announcement message..."
            value={annMessage}
            onChange={(e) => setAnnMessage(e.target.value)}
            className="w-full p-2.5 rounded-xl border dark:bg-zinc-800"
          />
          <button type="submit" className="w-full py-2 bg-red-600 text-white font-bold rounded-xl">Broadcast</button>
        </form>
      </Modal>

      {/* Modal Campaign */}
      <Modal isOpen={campModalOpen} onClose={() => setCampModalOpen(false)} title="Create Blood Drive">
        <form onSubmit={handleCreateCampaign} className="space-y-3 text-xs">
          <input required placeholder="Drive Title" value={campTitle} onChange={(e) => setCampTitle(e.target.value)} className="w-full p-2.5 rounded-xl border dark:bg-zinc-800" />
          <textarea required placeholder="Description" value={campDesc} onChange={(e) => setCampDesc(e.target.value)} className="w-full p-2.5 rounded-xl border dark:bg-zinc-800" />
          <input required type="date" value={campDate} onChange={(e) => setCampDate(e.target.value)} className="w-full p-2.5 rounded-xl border dark:bg-zinc-800" />
          <input required placeholder="Venue Address" value={campVenue} onChange={(e) => setCampVenue(e.target.value)} className="w-full p-2.5 rounded-xl border dark:bg-zinc-800" />
          <div className="grid grid-cols-2 gap-2">
            <input required placeholder="State" value={campState} onChange={(e) => setCampState(e.target.value)} className="w-full p-2.5 rounded-xl border dark:bg-zinc-800" />
            <input required placeholder="City" value={campCity} onChange={(e) => setCampCity(e.target.value)} className="w-full p-2.5 rounded-xl border dark:bg-zinc-800" />
          </div>
          <button type="submit" className="w-full py-2 bg-red-600 text-white font-bold rounded-xl">Create Drive</button>
        </form>
      </Modal>

      {/* Modal Blood Bank */}
      <Modal isOpen={bbModalOpen} onClose={() => setBbModalOpen(false)} title="Add Blood Bank">
        <form onSubmit={handleCreateBloodBank} className="space-y-3 text-xs">
          <input required placeholder="Blood Bank Name" value={bbName} onChange={(e) => setBbName(e.target.value)} className="w-full p-2.5 rounded-xl border dark:bg-zinc-800" />
          <select
            value={bbCategory}
            onChange={(e) => setBbCategory(e.target.value)}
            className="w-full p-2.5 rounded-xl border dark:bg-zinc-800"
          >
            <option value="Government">Government / Red Cross</option>
            <option value="Charitable Trust">Charitable Trust / NGO</option>
            <option value="Private Hospital">Private Hospital Attached</option>
          </select>
          <div className="grid grid-cols-2 gap-2">
            <input required placeholder="State" value={bbState} onChange={(e) => setBbState(e.target.value)} className="w-full p-2.5 rounded-xl border dark:bg-zinc-800" />
            <input required placeholder="City" value={bbCity} onChange={(e) => setBbCity(e.target.value)} className="w-full p-2.5 rounded-xl border dark:bg-zinc-800" />
          </div>
          <input required placeholder="Address" value={bbAddress} onChange={(e) => setBbAddress(e.target.value)} className="w-full p-2.5 rounded-xl border dark:bg-zinc-800" />
          <input required placeholder="Phone Number" value={bbPhone} onChange={(e) => setBbPhone(e.target.value)} className="w-full p-2.5 rounded-xl border dark:bg-zinc-800" />
          <button type="submit" className="w-full py-2 bg-red-600 text-white font-bold rounded-xl">Save Blood Bank</button>
        </form>
      </Modal>

    </div>
  );
}
