'use client';

// ========================================================
// RAKTDAAN / BLOODCONNECT - AUTH & APPLICATION STATE CONTEXT
// Hydration-Safe Reactive Store Engine + Live Supabase Sync
// ========================================================

import React, { createContext, useContext, useEffect, useCallback, useRef, useState, useSyncExternalStore } from 'react';
import { 
  Profile, 
  DonorProfile, 
  BloodRequest, 
  BloodRequestResponse,
  Connection, 
  Message, 
  Notification, 
  DonationRecord, 
  Campaign, 
  CampaignRegistration,
  BloodBank, 
  BloodBankInventory,
  Report, 
  UserBlock,
  Announcement,
  BloodGroup,
  RequestStatus,
  UserRole
} from '@/types/database';
import { 
  INITIAL_PROFILES, 
  INITIAL_DONOR_PROFILES, 
  INITIAL_BLOOD_REQUESTS, 
  INITIAL_CAMPAIGNS, 
  INITIAL_BLOOD_BANKS, 
  INITIAL_ANNOUNCEMENTS,
  INITIAL_CONNECTIONS,
  INITIAL_MESSAGES
} from '@/lib/storage';
import { BLOOD_COMPATIBILITY } from '@/lib/constants';
import { createClient, isSupabaseConfigured } from '@/lib/supabase/client';

// ----------------------------------------------------------------
// UUID & SANITIZATION HELPERS FOR POSTGRESQL / SUPABASE
// ----------------------------------------------------------------
const UUID_REGEX = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

function isUuid(val?: string | null): val is string {
  return Boolean(val && UUID_REGEX.test(val));
}

function generateUuid(): string {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return crypto.randomUUID();
  }
  return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, (c) => {
    const r = (Math.random() * 16) | 0;
    const v = c === 'x' ? r : (r & 0x3) | 0x8;
    return v.toString(16);
  });
}

function nullIfEmpty(val?: string | null): string | null {
  return val && val.trim() !== '' ? val.trim() : null;
}

function emptyInventory(bloodBankId: string): BloodBankInventory {
  return {
    id: generateUuid(),
    blood_bank_id: bloodBankId,
    stock_a_pos: 0,
    stock_a_neg: 0,
    stock_b_pos: 0,
    stock_b_neg: 0,
    stock_ab_pos: 0,
    stock_ab_neg: 0,
    stock_o_pos: 0,
    stock_o_neg: 0,
    stock_whole_blood: 0,
    stock_platelets_sdp: 0,
    stock_ffp: 0,
    updated_at: new Date().toISOString()
  };
}

async function ensureProfileForAuthUser(
  supabase: NonNullable<ReturnType<typeof createClient>>,
  authUser: { id: string; email?: string; user_metadata?: Record<string, unknown> }
): Promise<Profile | null> {
  const { data: existingProfile } = await supabase
    .from('profiles')
    .select('*')
    .eq('id', authUser.id)
    .maybeSingle();

  if (existingProfile) {
    return existingProfile as Profile;
  }

  const meta = authUser.user_metadata || {};
  const email = (authUser.email || '').toLowerCase();
  const fullName =
    (meta.full_name as string) ||
    (meta.name as string) ||
    (email ? email.split('@')[0] : 'RakhtDaan User');
  const avatarUrl =
    (meta.avatar_url as string) ||
    (meta.picture as string) ||
    undefined;
  const now = new Date().toISOString();

  const newProfile: Profile = {
    id: authUser.id,
    full_name: fullName,
    email,
    phone: (meta.phone as string) || '',
    role: (meta.role as Profile['role']) || 'user',
    state: 'Rajasthan',
    district: 'Jaipur',
    city: 'Jaipur',
    avatar_url: avatarUrl,
    created_at: now,
    updated_at: now,
  };

  const { error } = await supabase.from('profiles').upsert([{
    id: newProfile.id,
    full_name: newProfile.full_name,
    email: newProfile.email,
    phone: newProfile.phone || null,
    role: newProfile.role,
    state: newProfile.state,
    district: newProfile.district,
    city: newProfile.city,
    avatar_url: avatarUrl || null,
    created_at: now,
    updated_at: now,
  }]);

  if (error) {
    console.warn('[RakhtDaan] Auto-profile upsert error:', error.message);
  }

  return newProfile;
}

// ----------------------------------------------------------------
// HYDRATION-SAFE PERSISTENT STORE FACTORY
// ----------------------------------------------------------------
function createPersistentStore<T>(key: string, initialValue: T) {
  let memoryValue: T = initialValue;
  let isHydrated = false;
  const listeners = new Set<() => void>();

  const getSnapshot = (): T => {
    if (typeof window === 'undefined') return initialValue;
    if (!isHydrated) {
      try {
        const raw = localStorage.getItem(key);
        if (raw) {
          memoryValue = JSON.parse(raw);
        }
      } catch {
        // ignore
      }
      isHydrated = true;
    }
    return memoryValue;
  };

  const getServerSnapshot = (): T => initialValue;

  const subscribe = (listener: () => void) => {
    listeners.add(listener);
    const onStorage = (e: StorageEvent) => {
      if (e.key === key || !e.key) {
        isHydrated = false;
        listener();
      }
    };
    const onCustom = () => {
      isHydrated = false;
      listener();
    };
    if (typeof window !== 'undefined') {
      window.addEventListener('storage', onStorage);
      window.addEventListener(`raktdaan_${key}_change`, onCustom);
    }
    return () => {
      listeners.delete(listener);
      if (typeof window !== 'undefined') {
        window.removeEventListener('storage', onStorage);
        window.removeEventListener(`raktdaan_${key}_change`, onCustom);
      }
    };
  };

  const setValue = (update: T | ((prev: T) => T)) => {
    const prev = getSnapshot();
    const next = typeof update === 'function' ? (update as (prev: T) => T)(prev) : update;
    memoryValue = next;
    isHydrated = true;
    if (typeof window !== 'undefined') {
      try {
        localStorage.setItem(key, JSON.stringify(next));
        window.dispatchEvent(new Event(`raktdaan_${key}_change`));
      } catch {
        // ignore
      }
    }
    listeners.forEach(l => l());
  };

  return { getSnapshot, getServerSnapshot, subscribe, setValue };
}

// Dynamic Store Initializers:
// When Supabase is configured, start unauthenticated (user = null) and empty private stores
// so real Supabase Auth (auth.uid()) is always the single source of truth.
// When offline/unconfigured, run full local demo mode with pre-seeded fixtures.
const initialProfiles: Profile[] = isSupabaseConfigured ? [] : INITIAL_PROFILES;
const initialDonors: DonorProfile[] = isSupabaseConfigured ? [] : INITIAL_DONOR_PROFILES;
const initialRequests: BloodRequest[] = isSupabaseConfigured ? [] : INITIAL_BLOOD_REQUESTS;
const initialCampaigns: Campaign[] = isSupabaseConfigured ? [] : INITIAL_CAMPAIGNS;
const initialBloodBanks: BloodBank[] = isSupabaseConfigured ? [] : INITIAL_BLOOD_BANKS;
const initialAnnouncements: Announcement[] = isSupabaseConfigured ? [] : INITIAL_ANNOUNCEMENTS;
const initialConnections: Connection[] = isSupabaseConfigured ? [] : INITIAL_CONNECTIONS;
const initialMessages: Message[] = isSupabaseConfigured ? [] : INITIAL_MESSAGES;
const initialUser: Profile | null = isSupabaseConfigured ? null : INITIAL_PROFILES[2];

// Stores (isolated between live Supabase mode and offline demo mode so stale demo IDs never leak)
const STORE_PREFIX = isSupabaseConfigured ? 'raktdaan_live_' : 'raktdaan_demo_';
const themeStore = createPersistentStore<'light' | 'dark' | 'system'>('theme', 'light');
const profilesStore = createPersistentStore<Profile[]>(`${STORE_PREFIX}profiles`, initialProfiles);
const donorsStore = createPersistentStore<DonorProfile[]>(`${STORE_PREFIX}donors`, initialDonors);
const requestsStore = createPersistentStore<BloodRequest[]>(`${STORE_PREFIX}requests`, initialRequests);
const requestResponsesStore = createPersistentStore<BloodRequestResponse[]>(`${STORE_PREFIX}request_responses`, []);
const connectionsStore = createPersistentStore<Connection[]>(`${STORE_PREFIX}connections`, initialConnections);
const messagesStore = createPersistentStore<Message[]>(`${STORE_PREFIX}messages`, initialMessages);
const notifsStore = createPersistentStore<Notification[]>(`${STORE_PREFIX}notifs`, []);
const donationsStore = createPersistentStore<DonationRecord[]>(`${STORE_PREFIX}donations`, []);
const campaignsStore = createPersistentStore<Campaign[]>(`${STORE_PREFIX}campaigns`, initialCampaigns);
const campaignRegsStore = createPersistentStore<CampaignRegistration[]>(`${STORE_PREFIX}campaign_regs`, []);
const bloodBanksStore = createPersistentStore<BloodBank[]>(`${STORE_PREFIX}bloodbanks`, initialBloodBanks);
const reportsStore = createPersistentStore<Report[]>(`${STORE_PREFIX}reports`, []);
const blocksStore = createPersistentStore<UserBlock[]>(`${STORE_PREFIX}blocks`, []);
const announcementsStore = createPersistentStore<Announcement[]>(`${STORE_PREFIX}announcements`, initialAnnouncements);
const userStore = createPersistentStore<Profile | null>(`${STORE_PREFIX}user`, initialUser);

export type RealtimeStatus = 'connected' | 'polling' | 'offline';

interface AuthContextType {
  user: Profile | null;
  donorProfile: DonorProfile | null;
  bloodBankProfile: BloodBank | null;
  allProfiles: Profile[];
  donorProfiles: DonorProfile[];
  bloodRequests: BloodRequest[];
  bloodRequestResponses: BloodRequestResponse[];
  connections: Connection[];
  messages: Message[];
  notifications: Notification[];
  donations: DonationRecord[];
  campaigns: Campaign[];
  campaignRegistrations: CampaignRegistration[];
  bloodBanks: BloodBank[];
  reports: Report[];
  blocks: UserBlock[];
  announcements: Announcement[];
  theme: 'light' | 'dark' | 'system';
  realtimeStatus: RealtimeStatus;
  lastSyncedAt: string | null;
  isSyncing: boolean;
  refreshData: () => Promise<void>;

  // Auth & Profile Actions
  login: (email: string, password?: string, role?: string) => Promise<{ success: boolean; error?: string }>;
  loginWithGoogle: (redirectTo?: string) => Promise<{ success: boolean; error?: string }>;
  signup: (data: Partial<Profile> & { 
    email: string;
    password?: string;
    bloodGroup?: BloodGroup; 
    isDonor?: boolean;
    isBloodBank?: boolean;
    licenseNumber?: string;
    category?: string;
    address?: string;
    openingHours?: string;
    lastDonationDate?: string;
    totalDonations?: number;
    preferredContactMethod?: 'IN_APP' | 'PHONE' | 'EMAIL';
    privacyShowPhone?: boolean;
    privacyShowLocality?: boolean;
    privacyUrgentOptIn?: boolean;
    bio?: string;
  }) => Promise<{ success: boolean; error?: string; needsEmailVerification?: boolean }>;
  registerAsDonor: (data: {
    bloodGroup: BloodGroup;
    phone?: string;
    gender?: string;
    dateOfBirth?: string;
    lastDonationDate?: string;
    totalDonations?: number;
    preferredContactMethod?: 'IN_APP' | 'PHONE' | 'EMAIL';
    privacyShowPhone?: boolean;
    privacyShowLocality?: boolean;
    privacyUrgentOptIn?: boolean;
    bio?: string;
    city?: string;
    state?: string;
    district?: string;
    locality?: string;
    pincode?: string;
  }) => boolean;
  logout: () => void;
  setTheme: (theme: 'light' | 'dark' | 'system') => void;
  updateDonorAvailability: (status: 'AVAILABLE' | 'UNAVAILABLE' | 'URGENT_ONLY' | 'DO_NOT_CONTACT', untilDate?: string) => void;
  updateProfile: (data: Partial<Profile> & Partial<DonorProfile>) => void;
  updateBloodBankStock: (bloodBankId: string, inventory: Partial<BloodBankInventory>) => void;

  // Blood Request & Matching Flows
  createBloodRequest: (request: Omit<BloodRequest, 'id' | 'created_at' | 'updated_at' | 'requester_id' | 'units_fulfilled' | 'status' | 'is_verified'>) => BloodRequest;
  updateBloodRequestStatus: (requestId: string, status: RequestStatus, unitsFulfilled?: number) => void;
  verifyBloodRequest: (requestId: string, isVerified: boolean) => void;
  respondToRequest: (requestId: string, note?: string) => boolean;

  // Connection, Messaging & Safety Flows
  sendConnectionRequest: (donorId: string, requestId?: string) => Connection | null;
  createOrGetConnection: (partnerId: string, requestId?: string) => Connection;
  switchDemoUser: (userId: string) => void;
  acceptConnectionRequest: (connectionId: string) => boolean;
  declineConnectionRequest: (connectionId: string) => boolean;
  sendMessage: (connectionId: string, content: string) => void;
  markMessagesRead: (connectionId: string) => void;
  blockUser: (targetUserId: string, reason?: string) => void;
  unblockUser: (targetUserId: string) => void;
  recordDonation: (hospitalName: string, city: string, donationDate: string, notes?: string, requestId?: string) => void;
  registerForCampaign: (campaignId: string, details: { fullName: string; phone: string; bloodGroup: BloodGroup }) => { success: boolean; error?: string };
  submitReport: (targetType: 'USER' | 'REQUEST' | 'MESSAGE', targetId: string, category: string, description: string) => void;
  markNotificationRead: (id: string) => void;
  markAllNotificationsRead: () => void;
  
  // Admin & Super Admin actions
  verifyDonor: (donorId: string, status: 'VERIFIED' | 'REJECTED') => void;
  verifyBloodBank: (bankId: string, isVerified: boolean) => void;
  suspendUser: (userId: string) => void;
  resolveReport: (reportId: string, notes: string) => void;
  updateUserRole: (targetUserId: string, newRole: UserRole) => void;
  createCampaign: (campaign: Omit<Campaign, 'id' | 'created_at' | 'updated_at'>) => void;
  createBloodBank: (bank: Omit<BloodBank, 'id' | 'created_at'>) => void;
  createAnnouncement: (announcement: Omit<Announcement, 'id' | 'created_at'>) => void;
  toggleAnnouncementActive: (announcementId: string, isActive: boolean) => void;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  // Sync state through useSyncExternalStore for hydration-safe reactive data
  const theme = useSyncExternalStore(themeStore.subscribe, themeStore.getSnapshot, themeStore.getServerSnapshot);
  const profiles = useSyncExternalStore(profilesStore.subscribe, profilesStore.getSnapshot, profilesStore.getServerSnapshot);
  const donorProfiles = useSyncExternalStore(donorsStore.subscribe, donorsStore.getSnapshot, donorsStore.getServerSnapshot);
  const bloodRequests = useSyncExternalStore(requestsStore.subscribe, requestsStore.getSnapshot, requestsStore.getServerSnapshot);
  const bloodRequestResponses = useSyncExternalStore(requestResponsesStore.subscribe, requestResponsesStore.getSnapshot, requestResponsesStore.getServerSnapshot);
  const connections = useSyncExternalStore(connectionsStore.subscribe, connectionsStore.getSnapshot, connectionsStore.getServerSnapshot);
  const messages = useSyncExternalStore(messagesStore.subscribe, messagesStore.getSnapshot, messagesStore.getServerSnapshot);
  const notifications = useSyncExternalStore(notifsStore.subscribe, notifsStore.getSnapshot, notifsStore.getServerSnapshot);
  const donations = useSyncExternalStore(donationsStore.subscribe, donationsStore.getSnapshot, donationsStore.getServerSnapshot);
  const campaigns = useSyncExternalStore(campaignsStore.subscribe, campaignsStore.getSnapshot, campaignsStore.getServerSnapshot);
  const campaignRegistrations = useSyncExternalStore(campaignRegsStore.subscribe, campaignRegsStore.getSnapshot, campaignRegsStore.getServerSnapshot);
  const bloodBanks = useSyncExternalStore(bloodBanksStore.subscribe, bloodBanksStore.getSnapshot, bloodBanksStore.getServerSnapshot);
  const reports = useSyncExternalStore(reportsStore.subscribe, reportsStore.getSnapshot, reportsStore.getServerSnapshot);
  const blocks = useSyncExternalStore(blocksStore.subscribe, blocksStore.getSnapshot, blocksStore.getServerSnapshot);
  const announcements = useSyncExternalStore(announcementsStore.subscribe, announcementsStore.getSnapshot, announcementsStore.getServerSnapshot);
  const user = useSyncExternalStore(userStore.subscribe, userStore.getSnapshot, userStore.getServerSnapshot);

  const [realtimeStatus, setRealtimeStatus] = useState<RealtimeStatus>(isSupabaseConfigured ? 'polling' : 'offline');
  const [lastSyncedAt, setLastSyncedAt] = useState<string | null>(null);
  const [isSyncing, setIsSyncing] = useState(false);

  const dbActiveTablesRef = useRef<Set<string>>(new Set());
  const syncTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const isMountedRef = useRef(true);

  // Derived role profiles strictly matched to authenticated user.id
  const donorProfile = user
    ? (donorProfiles.find(d => d.id === user.id) || (!isSupabaseConfigured && user.role === 'donor' ? INITIAL_DONOR_PROFILES[0] : null))
    : null;
  const bloodBankProfile = user
    ? (bloodBanks.find(b => b.user_id === user.id) || (!isSupabaseConfigured && user.role === 'blood_bank' ? INITIAL_BLOOD_BANKS[0] : null))
    : null;

  // Apply dark mode theme class to html element
  const applyTheme = useCallback((targetTheme: 'light' | 'dark' | 'system') => {
    if (typeof window === 'undefined') return;
    const isDark = targetTheme === 'dark' || (targetTheme === 'system' && window.matchMedia('(prefers-color-scheme: dark)').matches);
    if (isDark) {
      document.documentElement.classList.add('dark');
      document.documentElement.setAttribute('data-theme', 'dark');
    } else {
      document.documentElement.classList.remove('dark');
      document.documentElement.setAttribute('data-theme', 'light');
    }
  }, []);

  useEffect(() => {
    applyTheme(theme);

    if (theme === 'system' && typeof window !== 'undefined') {
      const mediaQuery = window.matchMedia('(prefers-color-scheme: dark)');
      const handleMediaChange = () => {
        applyTheme('system');
      };
      mediaQuery.addEventListener('change', handleMediaChange);
      return () => mediaQuery.removeEventListener('change', handleMediaChange);
    }
  }, [theme, applyTheme]);

  // Helper to push notifications cleanly
  const createNotification = useCallback((
    targetUserId: string,
    title: string,
    message: string,
    type: Notification['type'],
    link: string = ''
  ) => {
    if (!targetUserId) return;
    const now = new Date().toISOString();
    const notif: Notification = {
      id: generateUuid(),
      user_id: targetUserId,
      title,
      message,
      type,
      link,
      is_read: false,
      created_at: now
    };
    notifsStore.setValue(prev => [notif, ...prev]);

    if (isSupabaseConfigured && isUuid(targetUserId)) {
      const supabase = createClient();
      if (supabase) {
        supabase.from('notifications').insert([notif]).then(({ error }) => {
          if (error) console.warn('[RakhtDaan] Notification insert error:', error.message);
        });
      }
    }
  }, []);

  // Full Supabase fetch & relational hydration
  const fetchSupabaseData = useCallback(async () => {
    if (!isSupabaseConfigured) return;
    const supabase = createClient();
    if (!supabase) return;

    if (isMountedRef.current) setIsSyncing(true);

    try {
      const [
        reqsRes,
        reqRespRes,
        banksRes,
        campaignsRes,
        campRegsRes,
        donorsRes,
        profilesRes,
        annRes,
        connsRes,
        msgsRes,
        notifsRes,
        donationsRes,
        reportsRes,
        blocksRes,
      ] = await Promise.all([
        supabase.from('blood_requests').select('*').order('created_at', { ascending: false }),
        supabase.from('blood_request_responses').select('*').order('created_at', { ascending: false }),
        supabase.from('blood_banks').select('*, inventory:blood_bank_inventories(*)').order('created_at', { ascending: false }),
        supabase.from('campaigns').select('*').order('drive_date', { ascending: true }),
        supabase.from('campaign_registrations').select('*').order('created_at', { ascending: false }),
        supabase.from('donor_profiles').select('*, profile:profiles(*)').order('created_at', { ascending: false }),
        supabase.from('profiles').select('*').order('created_at', { ascending: false }),
        supabase.from('announcements').select('*').order('created_at', { ascending: false }),
        supabase.from('connections').select('*').order('updated_at', { ascending: false }),
        supabase.from('messages').select('*').order('created_at', { ascending: true }),
        supabase.from('notifications').select('*').order('created_at', { ascending: false }),
        supabase.from('donations').select('*').order('donation_date', { ascending: false }),
        supabase.from('reports').select('*').order('created_at', { ascending: false }),
        supabase.from('blocks').select('*').order('created_at', { ascending: false }),
      ]);

      if (!isMountedRef.current) return;

      const syncedTables = dbActiveTablesRef.current;

      // 1. Profiles
      const liveProfiles = !profilesRes.error && profilesRes.data
        ? (profilesRes.data as Profile[])
        : profilesStore.getSnapshot();
      if (!profilesRes.error && profilesRes.data) {
        profilesStore.setValue(liveProfiles);
      }
      const profileMap = new Map(liveProfiles.map(p => [p.id, p]));

      // 2. Donor Profiles
      const liveDonorsRaw = !donorsRes.error && donorsRes.data
        ? (donorsRes.data as DonorProfile[])
        : donorsStore.getSnapshot();
      const hydratedDonors = liveDonorsRaw.map(d => ({
        ...d,
        profile: d.profile || profileMap.get(d.id),
      }));
      if (!donorsRes.error && donorsRes.data) {
        donorsStore.setValue(hydratedDonors);
      }
      const donorMap = new Map(hydratedDonors.map(d => [d.id, d]));

      // 3. Blood Requests & Responses
      const liveResponses = !reqRespRes.error && reqRespRes.data
        ? (reqRespRes.data as BloodRequestResponse[])
        : requestResponsesStore.getSnapshot();

      if (!reqsRes.error && reqsRes.data) {
        const hydratedReqs = (reqsRes.data as BloodRequest[]).map(r => ({
          ...r,
          requester: r.requester || profileMap.get(r.requester_id),
          response_count: liveResponses.filter(resp => resp.request_id === r.id).length,
        }));
        requestsStore.setValue(hydratedReqs);
      }

      const requestMap = new Map(requestsStore.getSnapshot().map(r => [r.id, r]));

      if (!reqRespRes.error && reqRespRes.data) {
        const hydratedResponses = liveResponses.map(resp => ({
          ...resp,
          donor: resp.donor || profileMap.get(resp.donor_id),
          donor_profile: resp.donor_profile || donorMap.get(resp.donor_id),
          request: resp.request || requestMap.get(resp.request_id),
        }));
        requestResponsesStore.setValue(hydratedResponses);
      }

      // 4. Blood Banks & Inventories
      if (!banksRes.error && banksRes.data) {
        if (banksRes.data.length > 0 || syncedTables.has('blood_banks')) {
          if (banksRes.data.length > 0) syncedTables.add('blood_banks');
          const normalizedBanks: BloodBank[] = (banksRes.data as Array<Record<string, unknown>>).map(b => {
            const inv = Array.isArray(b.inventory) ? b.inventory[0] : b.inventory;
            return {
              ...(b as unknown as BloodBank),
              inventory: (inv as BloodBankInventory) || emptyInventory(b.id as string),
            };
          });
          bloodBanksStore.setValue(normalizedBanks);
        } else if (bloodBanksStore.getSnapshot().length === 0) {
          bloodBanksStore.setValue(INITIAL_BLOOD_BANKS);
        }
      }

      // 5. Campaign Registrations & Campaigns
      const liveCampRegs = !campRegsRes.error && campRegsRes.data
        ? (campRegsRes.data as CampaignRegistration[])
        : campaignRegsStore.getSnapshot();
      if (!campRegsRes.error && campRegsRes.data) {
        campaignRegsStore.setValue(liveCampRegs);
      }

      if (!campaignsRes.error && campaignsRes.data) {
        if (campaignsRes.data.length > 0 || syncedTables.has('campaigns')) {
          if (campaignsRes.data.length > 0) syncedTables.add('campaigns');
          const hydratedCampaigns = (campaignsRes.data as Campaign[]).map(c => ({
            ...c,
            registration_count: liveCampRegs.filter(r => r.campaign_id === c.id).length,
          }));
          campaignsStore.setValue(hydratedCampaigns);
        } else if (campaignsStore.getSnapshot().length === 0) {
          campaignsStore.setValue(INITIAL_CAMPAIGNS);
        }
      }

      // 6. Announcements
      if (!annRes.error && annRes.data) {
        if (annRes.data.length > 0 || syncedTables.has('announcements')) {
          if (annRes.data.length > 0) syncedTables.add('announcements');
          announcementsStore.setValue(annRes.data as Announcement[]);
        }
      }

      // 7. Connections & Messages
      if (!connsRes.error && connsRes.data) {
        const hydratedConns = (connsRes.data as Connection[]).map(c => ({
          ...c,
          requester: c.requester || profileMap.get(c.requester_id),
          donor: c.donor || profileMap.get(c.donor_id),
          donor_profile: c.donor_profile || donorMap.get(c.donor_id),
          request: c.request || (c.request_id ? requestMap.get(c.request_id) : undefined),
        }));
        connectionsStore.setValue(hydratedConns);
      }

      if (!msgsRes.error && msgsRes.data) {
        messagesStore.setValue(msgsRes.data as Message[]);
      }

      if (!notifsRes.error && notifsRes.data) {
        notifsStore.setValue(notifsRes.data as Notification[]);
      }

      if (!donationsRes.error && donationsRes.data) {
        donationsStore.setValue(donationsRes.data as DonationRecord[]);
      }

      if (!reportsRes.error && reportsRes.data) {
        const hydratedReports = (reportsRes.data as Report[]).map(r => ({
          ...r,
          reporter: r.reporter || profileMap.get(r.reporter_id),
        }));
        reportsStore.setValue(hydratedReports);
      }

      if (!blocksRes.error && blocksRes.data) {
        blocksStore.setValue(blocksRes.data as UserBlock[]);
      }

      // 8. Strictly sync authenticated Supabase user session (auth.uid())
      const { data: { session } } = await supabase.auth.getSession();
      if (isMountedRef.current) {
        if (session?.user) {
          const syncedProfile = await ensureProfileForAuthUser(supabase, session.user);
          if (syncedProfile && isMountedRef.current) {
            userStore.setValue(syncedProfile);
            profilesStore.setValue(prev => {
              const exists = prev.some(p => p.id === syncedProfile.id);
              return exists ? prev.map(p => p.id === syncedProfile.id ? syncedProfile : p) : [syncedProfile, ...prev];
            });
          }
        } else {
          // Ensure no stale user remains when Supabase session is signed out
          userStore.setValue(null);
        }
        setLastSyncedAt(new Date().toISOString());
      }
    } catch (err) {
      console.warn('[RakhtDaan LiveSync] Sync error:', err);
    } finally {
      if (isMountedRef.current) setIsSyncing(false);
    }
  }, []);

  // Debounced sync trigger for burst Realtime events
  const scheduleSync = useCallback(() => {
    if (syncTimerRef.current) clearTimeout(syncTimerRef.current);
    syncTimerRef.current = setTimeout(() => {
      fetchSupabaseData();
    }, 150);
  }, [fetchSupabaseData]);

  // Sync with live Supabase database + Realtime + visibility/focus + polling fallback
  useEffect(() => {
    isMountedRef.current = true;
    if (!isSupabaseConfigured) {
      return;
    }

    const supabase = createClient();
    if (!supabase) {
      return;
    }

    queueMicrotask(() => {
      if (isMountedRef.current) {
        fetchSupabaseData();
      }
    });

    const channel = supabase
      .channel('raktdaan-realtime')
      .on('postgres_changes', { event: '*', schema: 'public' }, () => {
        scheduleSync();
      })
      .subscribe((status) => {
        if (!isMountedRef.current) return;
        if (status === 'SUBSCRIBED') {
          setRealtimeStatus('connected');
        } else if (status === 'CHANNEL_ERROR' || status === 'TIMED_OUT' || status === 'CLOSED') {
          setRealtimeStatus('polling');
        }
      });

    const { data: { subscription } } = supabase.auth.onAuthStateChange(async (event, session) => {
      if (session?.user) {
        try {
          const profile = await ensureProfileForAuthUser(supabase, session.user);
          if (profile) {
            userStore.setValue(profile);
            profilesStore.setValue(prev => {
              const exists = prev.some(p => p.id === profile.id);
              return exists ? prev.map(p => p.id === profile.id ? profile : p) : [profile, ...prev];
            });
          }
          scheduleSync();
        } catch {
          // fallback gracefully
        }
      } else if (event === 'SIGNED_OUT') {
        userStore.setValue(null);
        notifsStore.setValue([]);
      }
    });

    const handleVisibility = () => {
      if (document.visibilityState === 'visible') {
        fetchSupabaseData();
      }
    };
    const handleFocus = () => {
      fetchSupabaseData();
    };
    window.addEventListener('focus', handleFocus);
    document.addEventListener('visibilitychange', handleVisibility);

    const pollInterval = setInterval(() => {
      if (document.visibilityState === 'visible') {
        fetchSupabaseData();
      }
    }, 10000);

    return () => {
      isMountedRef.current = false;
      if (syncTimerRef.current) clearTimeout(syncTimerRef.current);
      clearInterval(pollInterval);
      window.removeEventListener('focus', handleFocus);
      document.removeEventListener('visibilitychange', handleVisibility);
      subscription.unsubscribe();
      supabase.removeChannel(channel);
    };
  }, [fetchSupabaseData, scheduleSync]);

  const setTheme = (newTheme: 'light' | 'dark' | 'system') => {
    themeStore.setValue(newTheme);
    applyTheme(newTheme);
  };

  const login = async (email: string, password?: string, roleType?: string): Promise<{ success: boolean; error?: string }> => {
    const trimmedEmail = email.trim().toLowerCase();

    // 1. Supabase Auth signIn
    if (isSupabaseConfigured && password) {
      const supabase = createClient();
      if (supabase) {
        try {
          const { data: authData, error: authError } = await supabase.auth.signInWithPassword({
            email: trimmedEmail,
            password: password
          });

          if (authError) {
            if (authError.message.toLowerCase().includes('email not confirmed')) {
              return { 
                success: false, 
                error: 'Email confirmation required. Please check your email inbox for the verification link.' 
              };
            }
            const demoEmails = new Set([
              'ashu.sharma@example.com',
              'admin@raktdaan.org',
              'rotarybloodjaipur@example.org',
              'coordinator@cityhospital.example.org'
            ]);
            if (authError.message.toLowerCase().includes('invalid login credentials')) {
              if (demoEmails.has(trimmedEmail)) {
                return {
                  success: false,
                  error: 'That is an offline demo email and is not registered in Supabase. Please sign in with your registered email or Google account.'
                };
              }
              return {
                success: false,
                error: 'Invalid email or password. Please check your credentials or register a new account.'
              };
            }
            return { success: false, error: authError.message };
          }

          if (authData?.user) {
            const profile = await ensureProfileForAuthUser(supabase, authData.user);
            if (profile) {
              userStore.setValue(profile);
              profilesStore.setValue(prev => {
                const exists = prev.some(p => p.id === profile.id);
                return exists ? prev.map(p => p.id === profile.id ? profile : p) : [profile, ...prev];
              });
            }
            await fetchSupabaseData();
            return { success: true };
          }
        } catch (err: unknown) {
          const errMsg = err instanceof Error ? err.message : 'Supabase authentication failed';
          return { success: false, error: errMsg };
        }
      }
    }

    // If Supabase is configured, do not silently fall back to local demo accounts on form submit
    if (isSupabaseConfigured) {
      return { success: false, error: 'Please sign in with your email and password or Continue with Google.' };
    }

    // 2. Offline Demo Fallback (only when Supabase is not configured)
    let target = profiles.find(p => p.email.toLowerCase() === trimmedEmail || (p.phone && p.phone.replace(/[^0-9]/g, '') === trimmedEmail.replace(/[^0-9]/g, '')));
    
    if (roleType === 'super_admin' || trimmedEmail.startsWith('superadmin@')) {
      target = profiles.find(p => p.role === 'super_admin') || {
        ...INITIAL_PROFILES[0],
        id: 'usr-superadmin-1',
        full_name: 'RakhtDaan Super Admin',
        email: 'superadmin@rakhtdaan.org',
        role: 'super_admin',
      };
    } else if (roleType === 'moderator' || trimmedEmail.startsWith('moderator@')) {
      target = profiles.find(p => p.role === 'moderator') || {
        ...INITIAL_PROFILES[0],
        id: 'usr-moderator-1',
        full_name: 'Meera Nair (Moderator)',
        email: 'moderator@rakhtdaan.org',
        role: 'moderator',
      };
    } else if (roleType === 'admin' || trimmedEmail.includes('admin')) {
      target = profiles.find(p => p.role === 'admin') || INITIAL_PROFILES[0];
    } else if (roleType === 'blood_bank' || trimmedEmail.includes('bank')) {
      target = profiles.find(p => p.role === 'blood_bank') || INITIAL_PROFILES[1];
    } else if (roleType === 'hospital' || trimmedEmail.includes('hospital')) {
      target = profiles.find(p => p.email.includes('hospital')) || {
        id: "usr-hosp-01",
        full_name: "City Hospital Coordinator",
        email: "coordinator@cityhospital.example.org",
        phone: "+91 141 555 1234",
        role: "user",
        state: "Rajasthan",
        district: "Jaipur",
        city: "Jaipur",
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString()
      };
    } else if (roleType === 'user' || trimmedEmail.startsWith('user@')) {
      target = profiles.find(p => p.email === 'user@rakhtdaan.org') || {
        ...INITIAL_PROFILES[3],
        id: 'usr-member-1',
        full_name: 'Aarav Mehta (User)',
        email: 'user@rakhtdaan.org',
        role: 'user',
      };
    } else if (roleType === 'donor' && !target) {
      target = INITIAL_PROFILES[2];
    }

    if (target) {
      userStore.setValue(target);
      return { success: true };
    }

    return { success: false, error: 'User account not found. Please register or check credentials.' };
  };

  const loginWithGoogle = async (redirectTo?: string): Promise<{ success: boolean; error?: string }> => {
    if (!isSupabaseConfigured) {
      return {
        success: false,
        error: 'Supabase is not configured in this environment. Add NEXT_PUBLIC_SUPABASE_URL and NEXT_PUBLIC_SUPABASE_ANON_KEY to use Google Login.'
      };
    }

    const supabase = createClient();
    if (!supabase) {
      return { success: false, error: 'Unable to initialize Supabase client.' };
    }

    try {
      const safeNext = redirectTo && redirectTo.startsWith('/') && !redirectTo.startsWith('//')
        ? redirectTo
        : '/dashboard';
      const callbackUrl = `${window.location.origin}/auth/callback?next=${encodeURIComponent(safeNext)}`;

      const { error } = await supabase.auth.signInWithOAuth({
        provider: 'google',
        options: {
          redirectTo: callbackUrl,
          queryParams: {
            access_type: 'offline',
            prompt: 'select_account',
          },
        },
      });

      if (error) {
        return { success: false, error: error.message };
      }

      return { success: true };
    } catch (err: unknown) {
      const errMsg = err instanceof Error ? err.message : 'Google authentication failed.';
      return { success: false, error: errMsg };
    }
  };

  const signup = async (data: Partial<Profile> & { 
    email: string;
    password?: string;
    bloodGroup?: BloodGroup; 
    isDonor?: boolean;
    isBloodBank?: boolean;
    licenseNumber?: string;
    category?: string;
    address?: string;
    openingHours?: string;
    lastDonationDate?: string;
    totalDonations?: number;
    preferredContactMethod?: 'IN_APP' | 'PHONE' | 'EMAIL';
    privacyShowPhone?: boolean;
    privacyShowLocality?: boolean;
    privacyUrgentOptIn?: boolean;
    bio?: string;
  }): Promise<{ success: boolean; error?: string; needsEmailVerification?: boolean }> => {
    let newId = generateUuid();
    let needsEmailVerification = false;
    const role: Profile['role'] = data.isBloodBank ? 'blood_bank' : data.isDonor ? 'donor' : 'user';
    const normalizedEmail = data.email.trim().toLowerCase();

    if (isSupabaseConfigured) {
      const supabase = createClient();
      if (supabase) {
        try {
          const { data: authData, error: authError } = await supabase.auth.signUp({
            email: normalizedEmail,
            password: data.password || 'Raktdaan123!',
            options: {
              data: {
                full_name: data.full_name,
                phone: data.phone,
                role: role
              }
            }
          });

          if (authError) {
            return { success: false, error: authError.message };
          }

          if (authData?.user) {
            newId = authData.user.id;
            if (!authData.session) {
              needsEmailVerification = true;
            }
          }
        } catch (err: unknown) {
          const errMsg = err instanceof Error ? err.message : 'Failed to register with Supabase';
          return { success: false, error: errMsg };
        }
      }
    }

    const now = new Date().toISOString();
    const newProfile: Profile = {
      id: newId,
      full_name: data.full_name || 'Registered User',
      email: normalizedEmail,
      phone: data.phone || '',
      gender: data.gender || 'Not Specified',
      date_of_birth: nullIfEmpty(data.date_of_birth) || undefined,
      role: role,
      state: data.state || 'Rajasthan',
      district: data.district || data.city || 'Jaipur',
      city: data.city || 'Jaipur',
      locality: data.locality || '',
      pincode: data.pincode || '',
      avatar_url: `https://api.dicebear.com/7.x/initials/svg?seed=${encodeURIComponent(data.full_name || 'User')}`,
      created_at: now,
      updated_at: now
    };

    profilesStore.setValue(prev => [newProfile, ...prev.filter(p => p.id !== newId)]);

    if (isSupabaseConfigured) {
      const supabase = createClient();
      if (supabase) {
        const { error: profileErr } = await supabase.from('profiles').upsert([{
          id: newProfile.id,
          full_name: newProfile.full_name,
          email: newProfile.email,
          phone: newProfile.phone || null,
          gender: newProfile.gender || null,
          date_of_birth: nullIfEmpty(data.date_of_birth),
          role: newProfile.role,
          state: newProfile.state,
          district: newProfile.district,
          city: newProfile.city,
          locality: newProfile.locality || '',
          pincode: newProfile.pincode || '',
          avatar_url: newProfile.avatar_url || null,
          created_at: now,
          updated_at: now
        }]);
        if (profileErr) {
          console.warn('[RakhtDaan] Profile upsert error:', profileErr.message);
        }
      }
    }

    if (data.isBloodBank) {
      const bankId = generateUuid();
      const invObj = emptyInventory(bankId);
      const newBank: BloodBank = {
        id: bankId,
        user_id: newId,
        name: data.full_name || 'Registered Blood Bank',
        category: data.category || 'Government',
        license_number: data.licenseNumber || 'LIC-PENDING',
        state: data.state || 'Rajasthan',
        district: data.district || data.city || 'Jaipur',
        city: data.city || 'Jaipur',
        address: data.address || 'Central Address',
        phone: data.phone || '',
        email: normalizedEmail,
        opening_hours: data.openingHours || '24x7',
        is_verified: false,
        created_at: now,
        inventory: invObj
      };
      bloodBanksStore.setValue(prev => [newBank, ...prev]);

      if (isSupabaseConfigured) {
        const supabase = createClient();
        if (supabase) {
          const { inventory: _inv, ...bankRow } = newBank;
          void _inv;
          const { error: bankErr } = await supabase.from('blood_banks').upsert([bankRow]);
          if (bankErr) console.warn('[RakhtDaan] Blood bank upsert error:', bankErr.message);
          const { error: invErr } = await supabase.from('blood_bank_inventories').upsert([invObj]);
          if (invErr) console.warn('[RakhtDaan] Inventory upsert error:', invErr.message);
        }
      }
    } else if (data.isDonor && data.bloodGroup) {
      const donorRow = {
        id: newId,
        blood_group: data.bloodGroup,
        availability_status: 'AVAILABLE' as const,
        total_donations: data.totalDonations || 0,
        last_donation_date: nullIfEmpty(data.lastDonationDate) || undefined,
        verification_status: 'PENDING' as const,
        verification_type: 'COMMUNITY' as const,
        preferred_contact_method: data.preferredContactMethod || 'IN_APP',
        bio: data.bio || 'Voluntary blood donor registered on RakhtDaan.',
        languages: ['English', 'Hindi'],
        privacy_show_locality: data.privacyShowLocality !== undefined ? data.privacyShowLocality : true,
        privacy_show_phone: data.privacyShowPhone !== undefined ? data.privacyShowPhone : true,
        privacy_allow_requests: true,
        privacy_show_public: true,
        privacy_urgent_opt_in: data.privacyUrgentOptIn !== undefined ? data.privacyUrgentOptIn : true,
        donor_since: now.split('T')[0],
        created_at: now,
        updated_at: now,
      };
      const newDonor: DonorProfile = {
        ...donorRow,
        profile: newProfile
      };
      donorsStore.setValue(prev => [newDonor, ...prev.filter(d => d.id !== newId)]);

      if (isSupabaseConfigured) {
        const supabase = createClient();
        if (supabase) {
          const { error: donorErr } = await supabase.from('donor_profiles').upsert([{
            ...donorRow,
            last_donation_date: nullIfEmpty(data.lastDonationDate)
          }]);
          if (donorErr) console.warn('[RakhtDaan] Donor upsert error:', donorErr.message);
        }
      }
    }

    if (!needsEmailVerification) {
      userStore.setValue(newProfile);
    }
    return { success: true, needsEmailVerification };
  };

  const registerAsDonor = (donorData: {
    bloodGroup: BloodGroup;
    phone?: string;
    gender?: string;
    dateOfBirth?: string;
    lastDonationDate?: string;
    totalDonations?: number;
    preferredContactMethod?: 'IN_APP' | 'PHONE' | 'EMAIL';
    privacyShowPhone?: boolean;
    privacyShowLocality?: boolean;
    privacyUrgentOptIn?: boolean;
    bio?: string;
    city?: string;
    state?: string;
    district?: string;
    locality?: string;
    pincode?: string;
  }): boolean => {
    if (!user) return false;
    if (user.role !== 'user' && user.role !== 'donor') return false;

    const now = new Date().toISOString();
    const updatedUser: Profile = {
      ...user,
      role: 'donor',
      phone: donorData.phone !== undefined ? donorData.phone : user.phone,
      gender: donorData.gender || user.gender,
      date_of_birth: nullIfEmpty(donorData.dateOfBirth) || user.date_of_birth,
      city: donorData.city || user.city,
      state: donorData.state || user.state,
      district: donorData.district || donorData.city || user.district,
      locality: donorData.locality !== undefined ? donorData.locality : user.locality,
      pincode: donorData.pincode !== undefined ? donorData.pincode : user.pincode,
      updated_at: now
    };

    profilesStore.setValue(prev => prev.map(p => p.id === user.id ? updatedUser : p));
    userStore.setValue(updatedUser);

    const existingDonor = donorsStore.getSnapshot().find(d => d.id === user.id);
    const donorRow = {
      id: user.id,
      blood_group: donorData.bloodGroup,
      availability_status: existingDonor?.availability_status || ('AVAILABLE' as const),
      total_donations: donorData.totalDonations !== undefined ? donorData.totalDonations : (existingDonor?.total_donations || 0),
      last_donation_date: nullIfEmpty(donorData.lastDonationDate) || existingDonor?.last_donation_date,
      verification_status: existingDonor?.verification_status || ('PENDING' as const),
      verification_type: 'COMMUNITY' as const,
      preferred_contact_method: donorData.preferredContactMethod || existingDonor?.preferred_contact_method || 'IN_APP',
      bio: donorData.bio || existingDonor?.bio || 'Voluntary blood donor registered on RakhtDaan.',
      languages: existingDonor?.languages || ['English', 'Hindi'],
      privacy_show_locality: donorData.privacyShowLocality !== undefined ? donorData.privacyShowLocality : (existingDonor?.privacy_show_locality ?? true),
      privacy_show_phone: donorData.privacyShowPhone !== undefined ? donorData.privacyShowPhone : (existingDonor?.privacy_show_phone ?? false),
      privacy_allow_requests: true,
      privacy_show_public: true,
      privacy_urgent_opt_in: donorData.privacyUrgentOptIn !== undefined ? donorData.privacyUrgentOptIn : (existingDonor?.privacy_urgent_opt_in ?? true),
      donor_since: existingDonor?.donor_since || now.split('T')[0],
      created_at: existingDonor?.created_at || now,
      updated_at: now,
    };

    const newOrUpdatedDonor: DonorProfile = {
      ...donorRow,
      profile: updatedUser
    };

    donorsStore.setValue(prev => {
      const idx = prev.findIndex(d => d.id === user.id);
      if (idx >= 0) {
        const copy = [...prev];
        copy[idx] = newOrUpdatedDonor;
        return copy;
      }
      return [newOrUpdatedDonor, ...prev];
    });

    if (isSupabaseConfigured && isUuid(user.id)) {
      const supabase = createClient();
      if (supabase) {
        supabase.from('profiles').update({
          role: updatedUser.role,
          phone: updatedUser.phone || null,
          gender: updatedUser.gender || null,
          date_of_birth: nullIfEmpty(updatedUser.date_of_birth),
          city: updatedUser.city,
          state: updatedUser.state,
          district: updatedUser.district,
          locality: updatedUser.locality || '',
          pincode: updatedUser.pincode || '',
          updated_at: now
        }).eq('id', user.id).then(({ error }) => {
          if (error) console.warn('[RakhtDaan] registerAsDonor profile error:', error.message);
        });

        supabase.from('donor_profiles').upsert([{
          ...donorRow,
          last_donation_date: nullIfEmpty(donorRow.last_donation_date)
        }]).then(({ error }) => {
          if (error) console.warn('[RakhtDaan] registerAsDonor donor error:', error.message);
        });
      }
    }

    return true;
  };

  const logout = () => {
    if (isSupabaseConfigured) {
      const supabase = createClient();
      if (supabase) {
        supabase.auth.signOut().catch(() => {});
      }
      notifsStore.setValue([]);
    }
    userStore.setValue(null);
  };

  const updateDonorAvailability = (status: 'AVAILABLE' | 'UNAVAILABLE' | 'URGENT_ONLY' | 'DO_NOT_CONTACT', untilDate?: string) => {
    if (!user || (user.role !== 'donor' && !donorProfile)) return;
    const now = new Date().toISOString();
    donorsStore.setValue(prev => prev.map(d => {
      if (d.id === user.id) {
        return { 
          ...d, 
          availability_status: status, 
          availability_until: untilDate || d.availability_until,
          updated_at: now 
        };
      }
      return d;
    }));

    if (isSupabaseConfigured && isUuid(user.id)) {
      const supabase = createClient();
      if (supabase) {
        supabase.from('donor_profiles').update({
          availability_status: status,
          availability_until: nullIfEmpty(untilDate),
          updated_at: now
        }).eq('id', user.id).then(({ error }) => {
          if (error) console.warn('[RakhtDaan] Availability update error:', error.message);
        });
      }
    }
  };

  const updateProfile = (data: Partial<Profile> & Partial<DonorProfile>) => {
    if (!user) return;
    const now = new Date().toISOString();
    const updatedUser: Profile = {
      ...user,
      ...(data.full_name !== undefined ? { full_name: data.full_name } : {}),
      ...(data.phone !== undefined ? { phone: data.phone } : {}),
      ...(data.city !== undefined ? { city: data.city } : {}),
      ...(data.state !== undefined ? { state: data.state } : {}),
      ...(data.district !== undefined ? { district: data.district } : {}),
      ...(data.locality !== undefined ? { locality: data.locality } : {}),
      ...(data.pincode !== undefined ? { pincode: data.pincode } : {}),
      updated_at: now
    };
    profilesStore.setValue(prev => prev.map(p => p.id === user.id ? updatedUser : p));
    userStore.setValue(updatedUser);

    donorsStore.setValue(prev => prev.map(d => {
      if (d.id === user.id) {
        return {
          ...d,
          ...(data.blood_group !== undefined ? { blood_group: data.blood_group } : {}),
          ...(data.bio !== undefined ? { bio: data.bio } : {}),
          ...(data.preferred_contact_method !== undefined ? { preferred_contact_method: data.preferred_contact_method } : {}),
          ...(data.privacy_show_phone !== undefined ? { privacy_show_phone: data.privacy_show_phone } : {}),
          ...(data.privacy_show_locality !== undefined ? { privacy_show_locality: data.privacy_show_locality } : {}),
          ...(data.privacy_allow_requests !== undefined ? { privacy_allow_requests: data.privacy_allow_requests } : {}),
          ...(data.privacy_show_public !== undefined ? { privacy_show_public: data.privacy_show_public } : {}),
          ...(data.privacy_urgent_opt_in !== undefined ? { privacy_urgent_opt_in: data.privacy_urgent_opt_in } : {}),
          profile: updatedUser,
          updated_at: now
        };
      }
      return d;
    }));

    if (isSupabaseConfigured && isUuid(user.id)) {
      const supabase = createClient();
      if (supabase) {
        supabase.from('profiles').update({
          full_name: updatedUser.full_name,
          phone: updatedUser.phone || null,
          city: updatedUser.city,
          state: updatedUser.state,
          district: updatedUser.district,
          locality: updatedUser.locality || '',
          pincode: updatedUser.pincode || '',
          updated_at: now
        }).eq('id', user.id).then(({ error }) => {
          if (error) console.warn('[RakhtDaan] Profile update error:', error.message);
        });

        const donorPatch: Record<string, unknown> = {};
        if (data.blood_group !== undefined) donorPatch.blood_group = data.blood_group;
        if (data.preferred_contact_method !== undefined) donorPatch.preferred_contact_method = data.preferred_contact_method;
        if (data.privacy_show_phone !== undefined) donorPatch.privacy_show_phone = data.privacy_show_phone;
        if (data.privacy_show_locality !== undefined) donorPatch.privacy_show_locality = data.privacy_show_locality;
        if (data.privacy_allow_requests !== undefined) donorPatch.privacy_allow_requests = data.privacy_allow_requests;
        if (data.privacy_show_public !== undefined) donorPatch.privacy_show_public = data.privacy_show_public;
        if (data.privacy_urgent_opt_in !== undefined) donorPatch.privacy_urgent_opt_in = data.privacy_urgent_opt_in;
        if (data.bio !== undefined) donorPatch.bio = data.bio;
        if (Object.keys(donorPatch).length > 0) {
          donorPatch.updated_at = now;
          supabase.from('donor_profiles').update(donorPatch).eq('id', user.id).then(({ error }) => {
            if (error) console.warn('[RakhtDaan] Donor privacy update error:', error.message);
          });
        }
      }
    }
  };

  const updateBloodBankStock = (bloodBankId: string, inventoryData: Partial<BloodBankInventory>) => {
    if (!user) return;
    const isAdminOrSuper = user.role === 'admin' || user.role === 'super_admin';
    if (user.role !== 'blood_bank' && !isAdminOrSuper) return;

    const now = new Date().toISOString();
    bloodBanksStore.setValue(prev => prev.map(b => {
      const canEditThisBank = isAdminOrSuper ? b.id === bloodBankId : (b.id === bloodBankId && b.user_id === user.id);
      if (canEditThisBank) {
        const existingInv = b.inventory;
        const invId = existingInv && isUuid(existingInv.id) ? existingInv.id : generateUuid();

        const updatedInv: BloodBankInventory = {
          ...(existingInv || emptyInventory(b.id)),
          ...inventoryData,
          id: invId,
          blood_bank_id: b.id,
          updated_at: now
        };

        if (isSupabaseConfigured && isUuid(b.id)) {
          const supabase = createClient();
          if (supabase) {
            supabase.from('blood_bank_inventories').upsert([updatedInv], { onConflict: 'blood_bank_id' }).then(({ error }) => {
              if (error) console.warn('[RakhtDaan] Inventory upsert error:', error.message);
            });
          }
        }

        return { ...b, inventory: updatedInv };
      }
      return b;
    }));
  };

  const createBloodRequest = (data: Omit<BloodRequest, 'id' | 'created_at' | 'updated_at' | 'requester_id' | 'units_fulfilled' | 'status' | 'is_verified'>): BloodRequest => {
    const now = new Date().toISOString();
    const newId = generateUuid();
    const requesterId = user?.id || 'usr-donor-2';

    const newReq: BloodRequest = {
      ...data,
      id: newId,
      requester_id: requesterId,
      units_fulfilled: 0,
      status: 'OPEN',
      is_verified: Boolean(user),
      created_at: now,
      updated_at: now,
      requester: user || INITIAL_PROFILES[1],
      response_count: 0
    };

    requestsStore.setValue(prev => [newReq, ...prev]);

    if (isSupabaseConfigured && isUuid(requesterId)) {
      const supabase = createClient();
      if (supabase) {
        supabase.from('blood_requests').insert({
          id: newReq.id,
          requester_id: requesterId,
          patient_name: newReq.patient_name,
          blood_group: newReq.blood_group,
          units_required: newReq.units_required,
          units_fulfilled: 0,
          required_date: newReq.required_date || now.split('T')[0],
          required_time: newReq.required_time || '09:00 AM',
          hospital_name: newReq.hospital_name,
          state: newReq.state || 'Rajasthan',
          district: newReq.district || newReq.city,
          city: newReq.city,
          locality: newReq.locality || '',
          pincode: newReq.pincode || '',
          urgency: newReq.urgency,
          reason_category: newReq.reason_category || 'Medical Emergency',
          patient_relationship: newReq.patient_relationship || 'Self',
          additional_info: newReq.additional_info || '',
          contact_preference: newReq.contact_preference || 'IN_APP',
          status: 'OPEN',
          is_verified: true,
          confirmed_accurate: newReq.confirmed_accurate ?? true,
          expires_at: newReq.expires_at || new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString(),
          created_at: now,
          updated_at: now
        }).then(({ error }) => {
          if (error) console.warn('[RakhtDaan] createBloodRequest error:', error.message);
        });
      }
    }

    // Notify compatible donors opted-in for urgent alerts in the same city/state
    if (newReq.urgency === 'CRITICAL' || newReq.urgency === 'URGENT') {
      const compatibleGroups = BLOOD_COMPATIBILITY[newReq.blood_group] || [];
      const matchedDonors = donorsStore.getSnapshot().filter(d =>
        d.id !== requesterId &&
        d.privacy_urgent_opt_in &&
        (d.availability_status === 'AVAILABLE' || d.availability_status === 'URGENT_ONLY') &&
        compatibleGroups.includes(d.blood_group) &&
        d.profile &&
        (d.profile.city.toLowerCase() === newReq.city.toLowerCase() || d.profile.state.toLowerCase() === newReq.state.toLowerCase())
      ).slice(0, 10);

      matchedDonors.forEach(d => {
        createNotification(
          d.id,
          `${newReq.urgency === 'CRITICAL' ? '🚨 Critical' : 'Urgent'} ${newReq.blood_group} Needed in ${newReq.city}`,
          `${newReq.units_required} unit(s) needed at ${newReq.hospital_name} for ${newReq.patient_name}.`,
          'REQUEST',
          `/blood-requests/${newReq.id}`
        );
      });
    }

    return newReq;
  };

  const updateBloodRequestStatus = (requestId: string, status: RequestStatus, unitsFulfilled?: number) => {
    if (!user) return;
    const isStaff = user.role === 'moderator' || user.role === 'admin' || user.role === 'super_admin';
    const targetReq = requestsStore.getSnapshot().find(r => r.id === requestId);
    if (!targetReq) return;
    if (targetReq.requester_id !== user.id && !isStaff) return;

    const now = new Date().toISOString();
    requestsStore.setValue(prev => prev.map(r => {
      if (r.id !== requestId) return r;
      const nextUnits = unitsFulfilled !== undefined
        ? Math.max(0, Math.min(r.units_required, unitsFulfilled))
        : (status === 'FULFILLED' ? r.units_required : r.units_fulfilled);
      return { ...r, status, units_fulfilled: nextUnits, updated_at: now };
    }));

    if (isSupabaseConfigured && isUuid(requestId)) {
      const supabase = createClient();
      if (supabase) {
        const target = requestsStore.getSnapshot().find(r => r.id === requestId);
        supabase.from('blood_requests').update({
          status,
          units_fulfilled: target?.units_fulfilled ?? 0,
          updated_at: now
        }).eq('id', requestId).then(({ error }) => {
          if (error) console.warn('[RakhtDaan] updateBloodRequestStatus error:', error.message);
        });
      }
    }
  };

  const verifyBloodRequest = (requestId: string, isVerified: boolean) => {
    if (!user || !['moderator', 'admin', 'super_admin'].includes(user.role)) return;
    const now = new Date().toISOString();
    requestsStore.setValue(prev => prev.map(r => r.id === requestId ? { ...r, is_verified: isVerified, updated_at: now } : r));
    if (isSupabaseConfigured && isUuid(requestId)) {
      const supabase = createClient();
      if (supabase) {
        supabase.from('blood_requests').update({ is_verified: isVerified, updated_at: now }).eq('id', requestId).then(({ error }) => {
          if (error) console.warn('[RakhtDaan] verifyBloodRequest error:', error.message);
        });
      }
    }
  };

  const sendConnectionRequest = (donorId: string, requestId?: string): Connection | null => {
    if (!user || user.id === donorId) return null;

    const existing = connectionsStore.getSnapshot().find(c =>
      ((c.requester_id === user.id && c.donor_id === donorId) ||
       (c.requester_id === donorId && c.donor_id === user.id)) &&
      (!requestId || c.request_id === requestId)
    );
    if (existing) return existing;

    const now = new Date().toISOString();
    const connId = generateUuid();
    const newConnection: Connection = {
      id: connId,
      requester_id: user.id,
      donor_id: donorId,
      request_id: requestId,
      status: 'PENDING',
      created_at: now,
      updated_at: now,
      requester: user,
      donor: profiles.find(p => p.id === donorId),
      donor_profile: donorProfiles.find(d => d.id === donorId),
      request: requestId ? bloodRequests.find(r => r.id === requestId) : undefined
    };
    connectionsStore.setValue(prev => [newConnection, ...prev]);

    createNotification(
      donorId,
      'New Blood Connection Request',
      `${user.full_name} sent you a connection request for blood donation coordination.`,
      'CONNECTION',
      `/messages?connId=${connId}`
    );

    if (isSupabaseConfigured && isUuid(user.id) && isUuid(donorId)) {
      const supabase = createClient();
      if (supabase) {
        supabase.from('connections').insert([{
          id: connId,
          requester_id: user.id,
          donor_id: donorId,
          request_id: isUuid(requestId) ? requestId : null,
          status: 'PENDING',
          created_at: now,
          updated_at: now
        }]).then(({ error }) => {
          if (error) console.warn('[RakhtDaan] sendConnectionRequest error:', error.message);
        });
      }
    }
    return newConnection;
  };

  const switchDemoUser = (userId: string) => {
    if (isSupabaseConfigured) return;
    const target = profiles.find(p => p.id === userId);
    if (target) {
      userStore.setValue(target);
    }
  };

  const createOrGetConnection = (partnerId: string, requestId?: string): Connection => {
    const currentUser = user || profiles[2];
    if (!user && !isSupabaseConfigured) {
      userStore.setValue(currentUser);
    }

    const existing = connectionsStore.getSnapshot().find(c => 
      (c.requester_id === currentUser.id && c.donor_id === partnerId) ||
      (c.requester_id === partnerId && c.donor_id === currentUser.id)
    );

    if (existing) {
      return existing;
    }

    const now = new Date().toISOString();
    const connId = generateUuid();
    const partnerProfile = profiles.find(p => p.id === partnerId);
    const partnerDonorProfile = donorProfiles.find(d => d.id === partnerId);
    const req = requestId ? bloodRequests.find(r => r.id === requestId) : undefined;

    // Respect donor privacy: if contacting a donor directly without them initiating, start as PENDING unless donor allows open requests or initiated from response
    const initialStatus: Connection['status'] = partnerDonorProfile && partnerDonorProfile.privacy_show_phone === false && !requestId
      ? 'PENDING'
      : 'ACCEPTED';

    const newConn: Connection = {
      id: connId,
      requester_id: currentUser.id,
      donor_id: partnerId,
      request_id: requestId,
      status: initialStatus,
      created_at: now,
      updated_at: now,
      requester: currentUser,
      donor: partnerProfile,
      donor_profile: partnerDonorProfile,
      request: req
    };

    connectionsStore.setValue(prev => [newConn, ...prev]);

    createNotification(
      partnerId,
      initialStatus === 'PENDING' ? 'New Connection Request' : 'New Direct Chat Started',
      req
        ? `${currentUser.full_name} connected regarding ${req.blood_group} blood at ${req.hospital_name}.`
        : `${currentUser.full_name} wants to connect with you on RakhtDaan.`,
      'CONNECTION',
      `/messages?connId=${connId}`
    );

    const initialText = req 
      ? `Namaste ${partnerProfile?.full_name || 'Member'}, reaching out regarding ${req.blood_group} blood for ${req.patient_name} at ${req.hospital_name}.`
      : `Namaste ${partnerProfile?.full_name || 'Donor'}, I found your voluntary blood donor profile on RakhtDaan. Are you available to help in ${partnerProfile?.city || 'your city'}?`;

    const msgId = generateUuid();
    const initialMsg: Message = {
      id: msgId,
      connection_id: connId,
      sender_id: currentUser.id,
      content: initialText,
      is_read: false,
      created_at: now
    };
    if (initialStatus === 'ACCEPTED') {
      messagesStore.setValue(prev => [...prev, initialMsg]);
    }

    if (isSupabaseConfigured && isUuid(currentUser.id) && isUuid(partnerId)) {
      const supabase = createClient();
      if (supabase) {
        supabase.from('connections').insert([{
          id: connId,
          requester_id: currentUser.id,
          donor_id: partnerId,
          request_id: isUuid(requestId) ? requestId : null,
          status: initialStatus,
          created_at: now,
          updated_at: now
        }]).then(async ({ error }) => {
          if (error) {
            console.warn('[RakhtDaan] createOrGetConnection error:', error.message);
            return;
          }
          if (initialStatus === 'ACCEPTED') {
            const { error: msgErr } = await supabase.from('messages').insert([{
              id: msgId,
              connection_id: connId,
              sender_id: currentUser.id,
              content: initialText,
              is_read: false,
              created_at: now
            }]);
            if (msgErr) console.warn('[RakhtDaan] initial message error:', msgErr.message);
          }
        });
      }
    }

    return newConn;
  };

  const respondToRequest = (requestId: string, note: string = ''): boolean => {
    if (!user || (user.role !== 'donor' && !donorProfile)) return false;
    const req = bloodRequests.find(r => r.id === requestId);
    if (!req || req.requester_id === user.id) return false;
    const now = new Date().toISOString();

    const conn = createOrGetConnection(req.requester_id, requestId);

    // Ensure connection is accepted when a donor pledges help
    if (conn.status === 'PENDING') {
      acceptConnectionRequest(conn.id);
    }

    const respRecord: BloodRequestResponse = {
      id: generateUuid(),
      request_id: requestId,
      donor_id: user.id,
      status: 'SENT',
      note,
      created_at: now,
      updated_at: now,
      donor: user,
      donor_profile: donorProfile || undefined,
      request: req
    };

    requestResponsesStore.setValue(prev => {
      const exists = prev.some(r => r.request_id === requestId && r.donor_id === user.id);
      return exists ? prev : [respRecord, ...prev];
    });

    requestsStore.setValue(prev => prev.map(r => r.id === requestId ? {
      ...r,
      status: r.status === 'OPEN' ? ('RESPONSES_RECEIVED' as const) : r.status,
      response_count: (r.response_count || 0) + 1,
      updated_at: now
    } : r));

    createNotification(
      req.requester_id,
      `Donor Responded to ${req.blood_group} Request`,
      `${user.full_name} offered to donate for ${req.patient_name} at ${req.hospital_name}.`,
      'REQUEST',
      `/messages?connId=${conn.id}`
    );

    if (isSupabaseConfigured && isUuid(requestId) && isUuid(user.id)) {
      const supabase = createClient();
      if (supabase) {
        if (req.status === 'OPEN') {
          supabase.from('blood_requests').update({ status: 'RESPONSES_RECEIVED', updated_at: now }).eq('id', requestId).then(({ error }) => {
            if (error) console.warn('[RakhtDaan] respondToRequest status error:', error.message);
          });
        }
        supabase.from('blood_request_responses').upsert([{
          id: respRecord.id,
          request_id: requestId,
          donor_id: user.id,
          status: 'SENT',
          note,
          created_at: now,
          updated_at: now
        }], { onConflict: 'request_id,donor_id' }).then(({ error }) => {
          if (error) console.warn('[RakhtDaan] blood_request_responses error:', error.message);
        });
      }
    }

    return true;
  };

  const acceptConnectionRequest = (connectionId: string): boolean => {
    const now = new Date().toISOString();
    const target = connectionsStore.getSnapshot().find(c => c.id === connectionId);
    connectionsStore.setValue(prev => prev.map(c => c.id === connectionId ? { ...c, status: 'ACCEPTED' as const, updated_at: now } : c));

    if (target && user) {
      const recipientId = target.requester_id === user.id ? target.donor_id : target.requester_id;
      createNotification(
        recipientId,
        'Connection Request Accepted',
        `${user.full_name} accepted your connection request. You can now coordinate safely in Messages.`,
        'CONNECTION',
        `/messages?connId=${connectionId}`
      );
    }

    if (isSupabaseConfigured && isUuid(connectionId)) {
      const supabase = createClient();
      if (supabase) {
        supabase.from('connections').update({ status: 'ACCEPTED', updated_at: now }).eq('id', connectionId).then(({ error }) => {
          if (error) console.warn('[RakhtDaan] acceptConnectionRequest error:', error.message);
        });
      }
    }
    return true;
  };

  const declineConnectionRequest = (connectionId: string): boolean => {
    const now = new Date().toISOString();
    connectionsStore.setValue(prev => prev.map(c => c.id === connectionId ? { ...c, status: 'DECLINED' as const, updated_at: now } : c));

    if (isSupabaseConfigured && isUuid(connectionId)) {
      const supabase = createClient();
      if (supabase) {
        supabase.from('connections').update({ status: 'DECLINED', updated_at: now }).eq('id', connectionId).then(({ error }) => {
          if (error) console.warn('[RakhtDaan] declineConnectionRequest error:', error.message);
        });
      }
    }
    return true;
  };

  const sendMessage = (connectionId: string, content: string) => {
    if (!user || !content.trim()) return;
    const conn = connectionsStore.getSnapshot().find(c => c.id === connectionId);
    if (!conn || conn.status !== 'ACCEPTED') return;

    const partnerId = conn.requester_id === user.id ? conn.donor_id : conn.requester_id;
    const isBlocked = blocksStore.getSnapshot().some(
      b => (b.blocker_id === user.id && b.blocked_id === partnerId) || (b.blocker_id === partnerId && b.blocked_id === user.id)
    );
    if (isBlocked) return;

    const now = new Date().toISOString();
    const newMsg: Message = {
      id: generateUuid(),
      connection_id: connectionId,
      sender_id: user.id,
      content: content.trim(),
      is_read: false,
      created_at: now
    };
    messagesStore.setValue(prev => [...prev, newMsg]);

    if (isSupabaseConfigured && isUuid(connectionId) && isUuid(user.id)) {
      const supabase = createClient();
      if (supabase) {
        supabase.from('messages').insert([newMsg]).then(({ error }) => {
          if (error) console.warn('[RakhtDaan] sendMessage error:', error.message);
        });
      }
    }
  };

  const markMessagesRead = useCallback((connectionId: string) => {
    if (!user) return;
    const unreadIds = messagesStore.getSnapshot()
      .filter(m => m.connection_id === connectionId && m.sender_id !== user.id && !m.is_read)
      .map(m => m.id);
    if (unreadIds.length === 0) return;

    messagesStore.setValue(prev =>
      prev.map(m => (m.connection_id === connectionId && m.sender_id !== user.id && !m.is_read) ? { ...m, is_read: true } : m)
    );

    if (isSupabaseConfigured && isUuid(connectionId) && isUuid(user.id)) {
      const supabase = createClient();
      if (supabase) {
        supabase.from('messages')
          .update({ is_read: true })
          .eq('connection_id', connectionId)
          .neq('sender_id', user.id)
          .eq('is_read', false)
          .then(({ error }) => {
            if (error) console.warn('[RakhtDaan] markMessagesRead error:', error.message);
          });
      }
    }
  }, [user]);

  const blockUser = (targetUserId: string, reason: string = '') => {
    if (!user || user.id === targetUserId) return;
    const now = new Date().toISOString();
    const block: UserBlock = {
      id: generateUuid(),
      blocker_id: user.id,
      blocked_id: targetUserId,
      reason,
      created_at: now
    };

    blocksStore.setValue(prev => {
      const exists = prev.some(b => b.blocker_id === user.id && b.blocked_id === targetUserId);
      return exists ? prev : [block, ...prev];
    });

    connectionsStore.setValue(prev =>
      prev.map(c =>
        ((c.requester_id === user.id && c.donor_id === targetUserId) ||
         (c.requester_id === targetUserId && c.donor_id === user.id))
          ? { ...c, status: 'BLOCKED' as const, updated_at: now }
          : c
      )
    );

    if (isSupabaseConfigured && isUuid(user.id) && isUuid(targetUserId)) {
      const supabase = createClient();
      if (supabase) {
        supabase.from('blocks').upsert([block], { onConflict: 'blocker_id,blocked_id' }).then(({ error }) => {
          if (error) console.warn('[RakhtDaan] blockUser error:', error.message);
        });
        supabase.from('connections')
          .update({ status: 'BLOCKED', updated_at: now })
          .or(`and(requester_id.eq.${user.id},donor_id.eq.${targetUserId}),and(requester_id.eq.${targetUserId},donor_id.eq.${user.id})`)
          .then();
      }
    }
  };

  const unblockUser = (targetUserId: string) => {
    if (!user) return;
    blocksStore.setValue(prev => prev.filter(b => !(b.blocker_id === user.id && b.blocked_id === targetUserId)));

    if (isSupabaseConfigured && isUuid(user.id) && isUuid(targetUserId)) {
      const supabase = createClient();
      if (supabase) {
        supabase.from('blocks').delete().eq('blocker_id', user.id).eq('blocked_id', targetUserId).then(({ error }) => {
          if (error) console.warn('[RakhtDaan] unblockUser error:', error.message);
        });
      }
    }
  };

  const recordDonation = (hospitalName: string, city: string, donationDate: string, notes: string = '', requestId?: string) => {
    if (!user || (user.role !== 'donor' && !donorProfile)) return;
    const now = new Date().toISOString();
    const newDonation: DonationRecord = {
      id: generateUuid(),
      donor_id: user.id,
      request_id: requestId,
      donation_date: donationDate || now.split('T')[0],
      hospital_name: hospitalName,
      city: city,
      donation_type: 'Whole Blood',
      notes,
      verified_by_requester: Boolean(requestId),
      created_at: now
    };
    donationsStore.setValue(prev => [newDonation, ...prev]);

    donorsStore.setValue(prev => prev.map(d => {
      if (d.id === user.id) {
        return {
          ...d,
          total_donations: (d.total_donations || 0) + 1,
          last_donation_date: newDonation.donation_date,
          updated_at: now
        };
      }
      return d;
    }));

    if (isSupabaseConfigured && isUuid(user.id)) {
      const supabase = createClient();
      if (supabase) {
        supabase.from('donations').insert([{
          id: newDonation.id,
          donor_id: newDonation.donor_id,
          request_id: isUuid(requestId) ? requestId : null,
          donation_date: newDonation.donation_date,
          hospital_name: newDonation.hospital_name,
          city: newDonation.city,
          donation_type: newDonation.donation_type,
          notes: newDonation.notes || '',
          verified_by_requester: newDonation.verified_by_requester,
          created_at: now
        }]).then(({ error }) => {
          if (error) console.warn('[RakhtDaan] recordDonation error:', error.message);
        });

        const currentDonor = donorsStore.getSnapshot().find(d => d.id === user.id);
        if (currentDonor) {
          supabase.from('donor_profiles').update({
            total_donations: currentDonor.total_donations,
            last_donation_date: newDonation.donation_date,
            updated_at: now
          }).eq('id', user.id).then(({ error }) => {
            if (error) console.warn('[RakhtDaan] donor total_donations update error:', error.message);
          });
        }
      }
    }
  };

  const registerForCampaign = (
    campaignId: string,
    details: { fullName: string; phone: string; bloodGroup: BloodGroup }
  ): { success: boolean; error?: string } => {
    if (user && user.role !== 'user' && user.role !== 'donor') {
      return { success: false, error: 'Only individual community members or voluntary donors can RSVP to blood drives.' };
    }
    const cleanPhone = details.phone.trim();
    const alreadyRegistered = campaignRegsStore.getSnapshot().some(
      r => r.campaign_id === campaignId && (r.phone === cleanPhone || (user && r.user_id === user.id))
    );
    if (alreadyRegistered) {
      return { success: false, error: 'You are already registered for this blood drive.' };
    }

    const now = new Date().toISOString();
    const newReg: CampaignRegistration = {
      id: generateUuid(),
      campaign_id: campaignId,
      user_id: user?.id,
      full_name: details.fullName.trim(),
      phone: cleanPhone,
      blood_group: details.bloodGroup,
      created_at: now
    };

    campaignRegsStore.setValue(prev => [newReg, ...prev]);
    campaignsStore.setValue(prev => prev.map(c =>
      c.id === campaignId ? { ...c, registration_count: (c.registration_count || 0) + 1 } : c
    ));

    if (isSupabaseConfigured && isUuid(campaignId)) {
      const supabase = createClient();
      if (supabase) {
        supabase.from('campaign_registrations').insert([{
          id: newReg.id,
          campaign_id: campaignId,
          user_id: isUuid(user?.id) ? user.id : null,
          full_name: newReg.full_name,
          phone: newReg.phone,
          blood_group: newReg.blood_group,
          created_at: now
        }]).then(({ error }) => {
          if (error) console.warn('[RakhtDaan] campaign registration error:', error.message);
        });
      }
    }

    return { success: true };
  };

  const submitReport = (targetType: 'USER' | 'REQUEST' | 'MESSAGE', targetId: string, category: string, description: string) => {
    if (!user) return;
    const now = new Date().toISOString();
    const newReport: Report = {
      id: generateUuid(),
      reporter_id: user.id,
      target_type: targetType,
      target_id: targetId,
      category,
      description,
      status: 'OPEN',
      created_at: now,
      updated_at: now,
      reporter: user
    };
    reportsStore.setValue(prev => [newReport, ...prev]);

    if (isSupabaseConfigured && isUuid(user.id) && isUuid(targetId)) {
      const supabase = createClient();
      if (supabase) {
        supabase.from('reports').insert([{
          id: newReport.id,
          reporter_id: newReport.reporter_id,
          target_type: newReport.target_type,
          target_id: newReport.target_id,
          category: newReport.category,
          description: newReport.description,
          status: 'OPEN',
          created_at: now,
          updated_at: now
        }]).then(({ error }) => {
          if (error) console.warn('[RakhtDaan] submitReport error:', error.message);
        });
      }
    }
  };

  const markNotificationRead = (id: string) => {
    notifsStore.setValue(prev => prev.map(n => n.id === id ? { ...n, is_read: true } : n));
    if (isSupabaseConfigured && isUuid(id)) {
      const supabase = createClient();
      if (supabase) {
        supabase.from('notifications').update({ is_read: true }).eq('id', id).then();
      }
    }
  };

  const markAllNotificationsRead = () => {
    if (!user) return;
    notifsStore.setValue(prev => prev.map(n => n.user_id === user.id ? { ...n, is_read: true } : n));
    if (isSupabaseConfigured && isUuid(user.id)) {
      const supabase = createClient();
      if (supabase) {
        supabase.from('notifications').update({ is_read: true }).eq('user_id', user.id).then();
      }
    }
  };

  const verifyDonor = (donorId: string, status: 'VERIFIED' | 'REJECTED') => {
    if (!user || !['moderator', 'admin', 'super_admin'].includes(user.role)) return;
    const now = new Date().toISOString();
    donorsStore.setValue(prev => prev.map(d => d.id === donorId ? { ...d, verification_status: status, updated_at: now } : d));
    createNotification(
      donorId,
      status === 'VERIFIED' ? 'Donor Profile Verified' : 'Donor Verification Rejected',
      status === 'VERIFIED'
        ? 'Your voluntary donor profile has been verified by community moderators.'
        : 'Your donor verification could not be approved. Please review your profile details.',
      'SYSTEM',
      '/dashboard'
    );
    if (isSupabaseConfigured && isUuid(donorId)) {
      const supabase = createClient();
      if (supabase) {
        supabase.from('donor_profiles').update({ verification_status: status, updated_at: now }).eq('id', donorId).then(({ error }) => {
          if (error) console.warn('[RakhtDaan] verifyDonor error:', error.message);
        });
      }
    }
  };

  const verifyBloodBank = (bankId: string, isVerified: boolean) => {
    if (!user || !['admin', 'super_admin'].includes(user.role)) return;
    bloodBanksStore.setValue(prev => prev.map(b => b.id === bankId ? { ...b, is_verified: isVerified } : b));
    if (isSupabaseConfigured && isUuid(bankId)) {
      const supabase = createClient();
      if (supabase) {
        supabase.from('blood_banks').update({ is_verified: isVerified }).eq('id', bankId).then(({ error }) => {
          if (error) console.warn('[RakhtDaan] verifyBloodBank error:', error.message);
        });
      }
    }
  };

  const suspendUser = (userId: string) => {
    if (!user || !['moderator', 'admin', 'super_admin'].includes(user.role)) return;
    if (userId === user.id) return;
    const target = profilesStore.getSnapshot().find(p => p.id === userId);
    if (target) {
      if (target.role === 'super_admin') return;
      if (user.role === 'moderator' && ['moderator', 'admin', 'super_admin'].includes(target.role)) return;
    }
    const now = new Date().toISOString();
    donorsStore.setValue(prev => prev.map(d => d.id === userId ? { ...d, availability_status: 'DO_NOT_CONTACT' as const, privacy_show_public: false, updated_at: now } : d));
    if (isSupabaseConfigured && isUuid(userId)) {
      const supabase = createClient();
      if (supabase) {
        supabase.from('donor_profiles').update({ availability_status: 'DO_NOT_CONTACT', privacy_show_public: false, updated_at: now }).eq('id', userId).then(({ error }) => {
          if (error) console.warn('[RakhtDaan] suspendUser error:', error.message);
        });
      }
    }
  };

  const resolveReport = (reportId: string, notes: string) => {
    if (!user || !['moderator', 'admin', 'super_admin'].includes(user.role)) return;
    const now = new Date().toISOString();
    reportsStore.setValue(prev => prev.map(r => r.id === reportId ? { ...r, status: 'RESOLVED' as const, resolution_notes: notes, updated_at: now } : r));
    if (isSupabaseConfigured && isUuid(reportId)) {
      const supabase = createClient();
      if (supabase) {
        supabase.from('reports').update({
          status: 'RESOLVED',
          resolution_notes: notes,
          reviewed_by: isUuid(user?.id) ? user.id : null,
          updated_at: now
        }).eq('id', reportId).then(({ error }) => {
          if (error) console.warn('[RakhtDaan] resolveReport error:', error.message);
        });
      }
    }
  };

  const updateUserRole = (targetUserId: string, newRole: UserRole) => {
    if (!user || user.role !== 'super_admin') return;
    if (targetUserId === user.id && newRole !== 'super_admin') return;
    const now = new Date().toISOString();
    profilesStore.setValue(prev => prev.map(p => p.id === targetUserId ? { ...p, role: newRole, updated_at: now } : p));
    if (isSupabaseConfigured && isUuid(targetUserId)) {
      const supabase = createClient();
      if (supabase) {
        supabase.from('profiles').update({ role: newRole, updated_at: now }).eq('id', targetUserId).then(({ error }) => {
          if (error) console.warn('[RakhtDaan] updateUserRole error:', error.message);
        });
      }
    }
  };

  const createCampaign = (campaignData: Omit<Campaign, 'id' | 'created_at' | 'updated_at'>) => {
    if (!user || !['blood_bank', 'admin', 'super_admin'].includes(user.role)) return;
    const now = new Date().toISOString();
    const campId = generateUuid();
    const newCamp: Campaign = {
      ...campaignData,
      id: campId,
      created_at: now,
      updated_at: now,
      registration_count: 0
    };
    campaignsStore.setValue(prev => [newCamp, ...prev]);

    if (isSupabaseConfigured) {
      const supabase = createClient();
      if (supabase) {
        const { registration_count: _rc, ...campRow } = newCamp;
        void _rc;
        supabase.from('campaigns').insert([{
          ...campRow,
          created_by: isUuid(campaignData.created_by) ? campaignData.created_by : (isUuid(user?.id) ? user.id : null)
        }]).then(({ error }) => {
          if (error) console.warn('[RakhtDaan] createCampaign error:', error.message);
        });
      }
    }
  };

  const createBloodBank = (bankData: Omit<BloodBank, 'id' | 'created_at'>) => {
    if (!user || !['admin', 'super_admin'].includes(user.role)) return;
    const now = new Date().toISOString();
    const bankId = generateUuid();
    const invObj: BloodBankInventory = bankData.inventory
      ? { ...bankData.inventory, id: isUuid(bankData.inventory.id) ? bankData.inventory.id : generateUuid(), blood_bank_id: bankId, updated_at: now }
      : emptyInventory(bankId);

    const newBank: BloodBank = {
      ...bankData,
      id: bankId,
      created_at: now,
      inventory: invObj
    };
    bloodBanksStore.setValue(prev => [newBank, ...prev]);

    if (isSupabaseConfigured) {
      const supabase = createClient();
      if (supabase) {
        const { inventory: _inv, ...bankRow } = newBank;
        void _inv;
        supabase.from('blood_banks').insert([{
          ...bankRow,
          user_id: isUuid(bankData.user_id) ? bankData.user_id : null
        }]).then(async ({ error }) => {
          if (error) {
            console.warn('[RakhtDaan] createBloodBank error:', error.message);
            return;
          }
          const { error: invErr } = await supabase.from('blood_bank_inventories').insert([invObj]);
          if (invErr) console.warn('[RakhtDaan] createBloodBank inventory error:', invErr.message);
        });
      }
    }
  };

  const createAnnouncement = (annData: Omit<Announcement, 'id' | 'created_at'>) => {
    if (!user || !['admin', 'super_admin'].includes(user.role)) return;
    const now = new Date().toISOString();
    const newAnn: Announcement = {
      ...annData,
      id: generateUuid(),
      created_at: now
    };
    announcementsStore.setValue(prev => [newAnn, ...prev]);

    if (isSupabaseConfigured) {
      const supabase = createClient();
      if (supabase) {
        supabase.from('announcements').insert([{
          ...newAnn,
          end_date: nullIfEmpty(annData.end_date),
          created_by: isUuid(annData.created_by) ? annData.created_by : (isUuid(user?.id) ? user.id : null)
        }]).then(({ error }) => {
          if (error) console.warn('[RakhtDaan] createAnnouncement error:', error.message);
        });
      }
    }
  };

  const toggleAnnouncementActive = (announcementId: string, isActive: boolean) => {
    if (!user || !['admin', 'super_admin'].includes(user.role)) return;
    announcementsStore.setValue(prev => prev.map(a => a.id === announcementId ? { ...a, is_active: isActive } : a));
    if (isSupabaseConfigured && isUuid(announcementId)) {
      const supabase = createClient();
      if (supabase) {
        supabase.from('announcements').update({ is_active: isActive }).eq('id', announcementId).then(({ error }) => {
          if (error) console.warn('[RakhtDaan] toggleAnnouncementActive error:', error.message);
        });
      }
    }
  };

  return (
    <AuthContext.Provider value={{
      user,
      donorProfile,
      bloodBankProfile,
      allProfiles: profiles,
      donorProfiles,
      bloodRequests,
      bloodRequestResponses,
      connections,
      messages,
      notifications,
      donations,
      campaigns,
      campaignRegistrations,
      bloodBanks,
      reports,
      blocks,
      announcements,
      theme,
      realtimeStatus,
      lastSyncedAt,
      isSyncing,
      refreshData: fetchSupabaseData,

      login,
      loginWithGoogle,
      signup,
      registerAsDonor,
      logout,
      setTheme,
      updateDonorAvailability,
      updateProfile,
      updateBloodBankStock,
      createBloodRequest,
      updateBloodRequestStatus,
      verifyBloodRequest,
      respondToRequest,
      sendConnectionRequest,
      createOrGetConnection,
      switchDemoUser,
      acceptConnectionRequest,
      declineConnectionRequest,
      sendMessage,
      markMessagesRead,
      blockUser,
      unblockUser,
      recordDonation,
      registerForCampaign,
      submitReport,
      markNotificationRead,
      markAllNotificationsRead,
      verifyDonor,
      verifyBloodBank,
      suspendUser,
      resolveReport,
      updateUserRole,
      createCampaign,
      createBloodBank,
      createAnnouncement,
      toggleAnnouncementActive
    }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}
