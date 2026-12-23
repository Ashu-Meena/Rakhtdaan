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
  Connection, 
  Message, 
  Notification, 
  DonationRecord, 
  Campaign, 
  BloodBank, 
  BloodBankInventory,
  Report, 
  Announcement,
  BloodGroup,
  RequestStatus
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

// Dynamic Store Initializers: Demo fixtures for local/offline preview, overwritten live when Supabase has data
const initialProfiles: Profile[] = INITIAL_PROFILES;
const initialDonors: DonorProfile[] = INITIAL_DONOR_PROFILES;
const initialRequests: BloodRequest[] = INITIAL_BLOOD_REQUESTS;
const initialCampaigns: Campaign[] = INITIAL_CAMPAIGNS;
const initialBloodBanks: BloodBank[] = INITIAL_BLOOD_BANKS;
const initialAnnouncements: Announcement[] = INITIAL_ANNOUNCEMENTS;
const initialConnections: Connection[] = INITIAL_CONNECTIONS;
const initialMessages: Message[] = INITIAL_MESSAGES;
const initialUser: Profile | null = INITIAL_PROFILES[2]; // Ashutosh Sharma (active donor with chats)

// Stores
const themeStore = createPersistentStore<'light' | 'dark' | 'system'>('theme', 'light');
const profilesStore = createPersistentStore<Profile[]>('profiles', initialProfiles);
const donorsStore = createPersistentStore<DonorProfile[]>('donors', initialDonors);
const requestsStore = createPersistentStore<BloodRequest[]>('requests', initialRequests);
const connectionsStore = createPersistentStore<Connection[]>('connections', initialConnections);
const messagesStore = createPersistentStore<Message[]>('messages', initialMessages);
const notifsStore = createPersistentStore<Notification[]>('notifs', []);
const donationsStore = createPersistentStore<DonationRecord[]>('donations', []);
const campaignsStore = createPersistentStore<Campaign[]>('campaigns', initialCampaigns);
const bloodBanksStore = createPersistentStore<BloodBank[]>('bloodbanks', initialBloodBanks);
const reportsStore = createPersistentStore<Report[]>('reports', []);
const announcementsStore = createPersistentStore<Announcement[]>('announcements', initialAnnouncements);
const userStore = createPersistentStore<Profile | null>('user', initialUser);

export type RealtimeStatus = 'connected' | 'polling' | 'offline';

interface AuthContextType {
  user: Profile | null;
  donorProfile: DonorProfile | null;
  bloodBankProfile: BloodBank | null;
  allProfiles: Profile[];
  donorProfiles: DonorProfile[];
  bloodRequests: BloodRequest[];
  connections: Connection[];
  messages: Message[];
  notifications: Notification[];
  donations: DonationRecord[];
  campaigns: Campaign[];
  bloodBanks: BloodBank[];
  reports: Report[];
  announcements: Announcement[];
  theme: 'light' | 'dark' | 'system';
  realtimeStatus: RealtimeStatus;
  lastSyncedAt: string | null;
  isSyncing: boolean;
  refreshData: () => Promise<void>;

  // Actions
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
  createBloodRequest: (request: Omit<BloodRequest, 'id' | 'created_at' | 'updated_at' | 'requester_id' | 'units_fulfilled' | 'status' | 'is_verified'>) => BloodRequest;
  updateBloodRequestStatus: (requestId: string, status: RequestStatus) => void;
  respondToRequest: (requestId: string, note?: string) => boolean;
  sendConnectionRequest: (donorId: string, requestId?: string) => boolean;
  createOrGetConnection: (partnerId: string, requestId?: string) => Connection;
  switchDemoUser: (userId: string) => void;
  acceptConnectionRequest: (connectionId: string) => boolean;
  sendMessage: (connectionId: string, content: string) => void;
  recordDonation: (hospitalName: string, city: string, donationDate: string, notes?: string) => void;
  submitReport: (targetType: 'USER' | 'REQUEST' | 'MESSAGE', targetId: string, category: string, description: string) => void;
  markNotificationRead: (id: string) => void;
  markAllNotificationsRead: () => void;
  
  // Admin actions
  verifyDonor: (donorId: string, status: 'VERIFIED' | 'REJECTED') => void;
  suspendUser: (userId: string) => void;
  resolveReport: (reportId: string, notes: string) => void;
  createCampaign: (campaign: Omit<Campaign, 'id' | 'created_at' | 'updated_at'>) => void;
  createBloodBank: (bank: Omit<BloodBank, 'id' | 'created_at'>) => void;
  createAnnouncement: (announcement: Omit<Announcement, 'id' | 'created_at'>) => void;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  // Sync state through useSyncExternalStore for hydration-safe reactive data
  const theme = useSyncExternalStore(themeStore.subscribe, themeStore.getSnapshot, themeStore.getServerSnapshot);
  const profiles = useSyncExternalStore(profilesStore.subscribe, profilesStore.getSnapshot, profilesStore.getServerSnapshot);
  const donorProfiles = useSyncExternalStore(donorsStore.subscribe, donorsStore.getSnapshot, donorsStore.getServerSnapshot);
  const bloodRequests = useSyncExternalStore(requestsStore.subscribe, requestsStore.getSnapshot, requestsStore.getServerSnapshot);
  const connections = useSyncExternalStore(connectionsStore.subscribe, connectionsStore.getSnapshot, connectionsStore.getServerSnapshot);
  const messages = useSyncExternalStore(messagesStore.subscribe, messagesStore.getSnapshot, messagesStore.getServerSnapshot);
  const notifications = useSyncExternalStore(notifsStore.subscribe, notifsStore.getSnapshot, notifsStore.getServerSnapshot);
  const donations = useSyncExternalStore(donationsStore.subscribe, donationsStore.getSnapshot, donationsStore.getServerSnapshot);
  const campaigns = useSyncExternalStore(campaignsStore.subscribe, campaignsStore.getSnapshot, campaignsStore.getServerSnapshot);
  const bloodBanks = useSyncExternalStore(bloodBanksStore.subscribe, bloodBanksStore.getSnapshot, bloodBanksStore.getServerSnapshot);
  const reports = useSyncExternalStore(reportsStore.subscribe, reportsStore.getSnapshot, reportsStore.getServerSnapshot);
  const announcements = useSyncExternalStore(announcementsStore.subscribe, announcementsStore.getSnapshot, announcementsStore.getServerSnapshot);
  const user = useSyncExternalStore(userStore.subscribe, userStore.getSnapshot, userStore.getServerSnapshot);

  const [realtimeStatus, setRealtimeStatus] = useState<RealtimeStatus>(isSupabaseConfigured ? 'polling' : 'offline');
  const [lastSyncedAt, setLastSyncedAt] = useState<string | null>(null);
  const [isSyncing, setIsSyncing] = useState(false);

  // Track which tables have ever had real rows from Supabase so live deletions to 0 also sync accurately
  const dbActiveTablesRef = useRef<Set<string>>(new Set());
  const syncTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const isMountedRef = useRef(true);

  // Derived profiles
  const donorProfile = user
    ? (donorProfiles.find(d => d.id === user.id) || (user.role === 'donor' && !isUuid(user.id) ? INITIAL_DONOR_PROFILES[0] : null))
    : null;
  const bloodBankProfile = user
    ? (bloodBanks.find(b => b.user_id === user.id || (user.role === 'blood_bank' && !isUuid(user.id) && b.id === 'bb-01')) || (user.role === 'blood_bank' && !isUuid(user.id) ? INITIAL_BLOOD_BANKS[0] : null))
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

  // Full Supabase fetch & relational hydration
  const fetchSupabaseData = useCallback(async () => {
    if (!isSupabaseConfigured) return;
    const supabase = createClient();
    if (!supabase) return;

    if (isMountedRef.current) setIsSyncing(true);

    try {
      const [
        reqsRes,
        banksRes,
        campaignsRes,
        donorsRes,
        profilesRes,
        annRes,
        connsRes,
        msgsRes,
        notifsRes,
        donationsRes,
        reportsRes,
      ] = await Promise.all([
        supabase.from('blood_requests').select('*').order('created_at', { ascending: false }),
        supabase.from('blood_banks').select('*, inventory:blood_bank_inventories(*)').order('created_at', { ascending: false }),
        supabase.from('campaigns').select('*').order('drive_date', { ascending: true }),
        supabase.from('donor_profiles').select('*, profile:profiles(*)').order('created_at', { ascending: false }),
        supabase.from('profiles').select('*').order('created_at', { ascending: false }),
        supabase.from('announcements').select('*').order('created_at', { ascending: false }),
        supabase.from('connections').select('*').order('updated_at', { ascending: false }),
        supabase.from('messages').select('*').order('created_at', { ascending: true }),
        supabase.from('notifications').select('*').order('created_at', { ascending: false }),
        supabase.from('donations').select('*').order('donation_date', { ascending: false }),
        supabase.from('reports').select('*').order('created_at', { ascending: false }),
      ]);

      if (!isMountedRef.current) return;

      const syncedTables = dbActiveTablesRef.current;

      // Build lookup maps from live profiles/donors when present
      const liveProfiles = (!profilesRes.error && profilesRes.data && profilesRes.data.length > 0)
        ? (profilesRes.data as Profile[])
        : profilesStore.getSnapshot();
      const profileMap = new Map(liveProfiles.map(p => [p.id, p]));

      const liveDonorsRaw = (!donorsRes.error && donorsRes.data && donorsRes.data.length > 0)
        ? (donorsRes.data as DonorProfile[])
        : donorsStore.getSnapshot();
      const hydratedDonors = liveDonorsRaw.map(d => ({
        ...d,
        profile: d.profile || profileMap.get(d.id),
      }));
      const donorMap = new Map(hydratedDonors.map(d => [d.id, d]));

      // Sync profiles
      if (!profilesRes.error && profilesRes.data) {
        if (profilesRes.data.length > 0 || syncedTables.has('profiles')) {
          if (profilesRes.data.length > 0) syncedTables.add('profiles');
          profilesStore.setValue(profilesRes.data as Profile[]);
        }
      }

      // Sync donor_profiles
      if (!donorsRes.error && donorsRes.data) {
        if (donorsRes.data.length > 0 || syncedTables.has('donor_profiles')) {
          if (donorsRes.data.length > 0) syncedTables.add('donor_profiles');
          donorsStore.setValue(hydratedDonors);
        }
      }

      // Sync blood_requests (always reflect live DB state)
      if (!reqsRes.error && reqsRes.data) {
        if (reqsRes.data.length > 0) syncedTables.add('blood_requests');
        const hydratedReqs = (reqsRes.data as BloodRequest[]).map(r => ({
          ...r,
          requester: r.requester || profileMap.get(r.requester_id),
        }));
        requestsStore.setValue(hydratedReqs);
      }

      const requestMap = new Map(requestsStore.getSnapshot().map(r => [r.id, r]));

      // Sync blood_banks & inventories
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
        }
      }

      // Sync campaigns
      if (!campaignsRes.error && campaignsRes.data) {
        if (campaignsRes.data.length > 0 || syncedTables.has('campaigns')) {
          if (campaignsRes.data.length > 0) syncedTables.add('campaigns');
          campaignsStore.setValue(campaignsRes.data as Campaign[]);
        }
      }

      // Sync announcements
      if (!annRes.error && annRes.data) {
        if (annRes.data.length > 0 || syncedTables.has('announcements')) {
          if (annRes.data.length > 0) syncedTables.add('announcements');
          announcementsStore.setValue(annRes.data as Announcement[]);
        }
      }

      // Sync connections
      if (!connsRes.error && connsRes.data) {
        if (connsRes.data.length > 0 || syncedTables.has('connections')) {
          if (connsRes.data.length > 0) syncedTables.add('connections');
          const hydratedConns = (connsRes.data as Connection[]).map(c => ({
            ...c,
            requester: c.requester || profileMap.get(c.requester_id),
            donor: c.donor || profileMap.get(c.donor_id),
            donor_profile: c.donor_profile || donorMap.get(c.donor_id),
            request: c.request || (c.request_id ? requestMap.get(c.request_id) : undefined),
          }));
          connectionsStore.setValue(hydratedConns);
        }
      }

      // Sync messages
      if (!msgsRes.error && msgsRes.data) {
        if (msgsRes.data.length > 0 || syncedTables.has('messages')) {
          if (msgsRes.data.length > 0) syncedTables.add('messages');
          messagesStore.setValue(msgsRes.data as Message[]);
        }
      }

      // Sync notifications, donations, reports directly from DB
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

      // Sync authenticated Supabase user session
      const { data: { session } } = await supabase.auth.getSession();
      if (session?.user && isMountedRef.current) {
        const syncedProfile = await ensureProfileForAuthUser(supabase, session.user);
        if (syncedProfile && isMountedRef.current) {
          userStore.setValue(syncedProfile);
        }
      }

      if (isMountedRef.current) {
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

    // Supabase Real-Time Broadcast Channel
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

    // Supabase Auth State Change Listener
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
      }
    });

    // Immediate refresh when tab becomes visible or window gains focus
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

    // Fallback polling every 10 seconds while visible (guarantees live updates even if Realtime replication is off)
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

    // 1. Attempt Supabase Auth signIn if Supabase is configured and password is provided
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
                error: 'Email confirmation required. Please check your email inbox for the Supabase verification link, or disable "Confirm email" in your Supabase Dashboard.' 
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
                  error: 'This is a demo preview email and is not registered in Supabase. Use the 1-Click Quick Demo Login buttons above for demo mode, or register your own email below.'
                };
              }
              return {
                success: false,
                error: 'Invalid email or password. Please double-check your credentials or register a new account.'
              };
            }
            return { success: false, error: authError.message };
          }

          if (authData?.user) {
            const { data: profile } = await supabase
              .from('profiles')
              .select('*')
              .eq('id', authData.user.id)
              .single();

            if (profile) {
              userStore.setValue(profile as Profile);
              profilesStore.setValue(prev => {
                const exists = prev.some(p => p.id === profile.id);
                return exists ? prev.map(p => p.id === profile.id ? profile as Profile : p) : [profile as Profile, ...prev];
              });
              fetchSupabaseData();
              return { success: true };
            }

            // Ensure a profile row exists if user was created via Auth directly
            const meta = authData.user.user_metadata || {};
            const fallbackProfile: Profile = {
              id: authData.user.id,
              full_name: (meta.full_name as string) || trimmedEmail.split('@')[0],
              email: trimmedEmail,
              phone: (meta.phone as string) || '',
              role: (meta.role as Profile['role']) || 'user',
              state: 'Rajasthan',
              district: 'Jaipur',
              city: 'Jaipur',
              created_at: new Date().toISOString(),
              updated_at: new Date().toISOString()
            };
            await supabase.from('profiles').upsert([fallbackProfile]);
            userStore.setValue(fallbackProfile);
            fetchSupabaseData();
            return { success: true };
          }
        } catch (err: unknown) {
          const errMsg = err instanceof Error ? err.message : 'Supabase authentication failed';
          return { success: false, error: errMsg };
        }
      }
    }

    // 2. Demo / In-Memory Mock Auth Fallback
    let target = profiles.find(p => p.email.toLowerCase() === trimmedEmail || (p.phone && p.phone.replace(/[^0-9]/g, '') === trimmedEmail.replace(/[^0-9]/g, '')));
    
    if (roleType === 'admin' || trimmedEmail.includes('admin')) {
      target = profiles.find(p => p.role === 'admin') || INITIAL_PROFILES[0];
    } else if (roleType === 'blood_bank' || trimmedEmail.includes('bank')) {
      target = profiles.find(p => p.role === 'blood_bank') || {
        id: "usr-bb-01",
        full_name: "Rotary Blood Bank Manager",
        email: "rotarybloodjaipur@example.org",
        phone: "+91 141 270 1234",
        role: "blood_bank",
        state: "Rajasthan",
        district: "Jaipur",
        city: "Jaipur",
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString()
      };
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
    } else if (roleType === 'donor' && !target) {
      target = INITIAL_PROFILES[1];
    }

    if (target) {
      userStore.setValue(target);
      return { success: true };
    }

    // Auto-create local user profile if valid email provided in demo mode
    if (trimmedEmail.includes('@')) {
      const autoProfile: Profile = {
        id: `usr-${Date.now()}`,
        full_name: trimmedEmail.split('@')[0],
        email: trimmedEmail,
        phone: '+91 98290 12345',
        role: 'donor',
        state: 'Rajasthan',
        district: 'Jaipur',
        city: 'Jaipur',
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString()
      };
      profilesStore.setValue(prev => [autoProfile, ...prev]);
      userStore.setValue(autoProfile);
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

    // 1. Supabase Auth Registration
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
      district: data.district || 'Jaipur',
      city: data.city || 'Jaipur',
      locality: data.locality || '',
      pincode: data.pincode || '',
      avatar_url: `https://api.dicebear.com/7.x/initials/svg?seed=${encodeURIComponent(data.full_name || 'User')}`,
      created_at: now,
      updated_at: now
    };

    profilesStore.setValue(prev => [newProfile, ...prev]);

    // Upsert into Supabase profiles table (null-safe DATE fields)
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
      const invObj: BloodBankInventory = {
        id: generateUuid(),
        blood_bank_id: bankId,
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
        updated_at: now
      };
      const newBank: BloodBank = {
        id: bankId,
        user_id: newId,
        name: data.full_name || 'Registered Blood Bank',
        category: data.category || 'Government',
        license_number: data.licenseNumber || 'LIC-PENDING',
        state: data.state || 'Rajasthan',
        district: data.district || 'Jaipur',
        city: data.city || 'Jaipur',
        address: data.address || 'Central Address',
        phone: data.phone || '+91 141 270 1234',
        email: normalizedEmail,
        opening_hours: data.openingHours || '24x7',
        is_verified: true,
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
        verification_status: 'VERIFIED' as const,
        verification_type: 'COMMUNITY' as const,
        preferred_contact_method: data.preferredContactMethod || 'IN_APP',
        bio: data.bio || 'Voluntary blood donor registered on Raktdaan platform.',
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
      donorsStore.setValue(prev => [newDonor, ...prev]);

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

    const now = new Date().toISOString();
    const updatedUser: Profile = {
      ...user,
      role: 'donor',
      gender: donorData.gender || user.gender,
      date_of_birth: nullIfEmpty(donorData.dateOfBirth) || user.date_of_birth,
      city: donorData.city || user.city,
      state: donorData.state || user.state,
      district: donorData.district || user.district,
      locality: donorData.locality || user.locality,
      pincode: donorData.pincode || user.pincode,
      updated_at: now
    };

    profilesStore.setValue(prev => prev.map(p => p.id === user.id ? updatedUser : p));
    userStore.setValue(updatedUser);

    const existingDonor = donorsStore.getSnapshot().find(d => d.id === user.id);
    const donorRow = {
      id: user.id,
      blood_group: donorData.bloodGroup,
      availability_status: 'AVAILABLE' as const,
      total_donations: donorData.totalDonations !== undefined ? donorData.totalDonations : (existingDonor?.total_donations || 0),
      last_donation_date: nullIfEmpty(donorData.lastDonationDate) || existingDonor?.last_donation_date,
      verification_status: 'VERIFIED' as const,
      verification_type: 'COMMUNITY' as const,
      preferred_contact_method: donorData.preferredContactMethod || 'PHONE',
      bio: donorData.bio || existingDonor?.bio || 'Voluntary blood donor registered on Raktdaan.',
      languages: ['English', 'Hindi'],
      privacy_show_locality: donorData.privacyShowLocality !== undefined ? donorData.privacyShowLocality : true,
      privacy_show_phone: donorData.privacyShowPhone !== undefined ? donorData.privacyShowPhone : true,
      privacy_allow_requests: true,
      privacy_show_public: true,
      privacy_urgent_opt_in: donorData.privacyUrgentOptIn !== undefined ? donorData.privacyUrgentOptIn : true,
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
          role: 'donor',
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
    }
    userStore.setValue(null);
  };

  const updateDonorAvailability = (status: 'AVAILABLE' | 'UNAVAILABLE' | 'URGENT_ONLY' | 'DO_NOT_CONTACT', untilDate?: string) => {
    if (!user) return;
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
    const now = new Date().toISOString();
    bloodBanksStore.setValue(prev => prev.map(b => {
      if (b.id === bloodBankId || (user && b.user_id === user.id)) {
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
      is_verified: true,
      created_at: now,
      updated_at: now,
      requester: user || INITIAL_PROFILES[1]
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

    return newReq;
  };

  const updateBloodRequestStatus = (requestId: string, status: RequestStatus) => {
    const now = new Date().toISOString();
    requestsStore.setValue(prev => prev.map(r => r.id === requestId ? { ...r, status, updated_at: now } : r));

    if (isSupabaseConfigured && isUuid(requestId)) {
      const supabase = createClient();
      if (supabase) {
        supabase.from('blood_requests').update({ status, updated_at: now }).eq('id', requestId).then(({ error }) => {
          if (error) console.warn('[RakhtDaan] updateBloodRequestStatus error:', error.message);
        });
      }
    }
  };

  const sendConnectionRequest = (donorId: string, requestId?: string): boolean => {
    if (!user) return false;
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
      donor: profiles.find(p => p.id === donorId)
    };
    connectionsStore.setValue(prev => [newConnection, ...prev]);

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
    return true;
  };

  const switchDemoUser = (userId: string) => {
    const target = profiles.find(p => p.id === userId);
    if (target) {
      userStore.setValue(target);
    }
  };

  const createOrGetConnection = (partnerId: string, requestId?: string): Connection => {
    const currentUser = user || profiles[2]; // Fallback to Ashutosh Sharma (usr-donor-1)
    if (!user) {
      userStore.setValue(currentUser);
    }

    const existing = connections.find(c => 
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

    const newConn: Connection = {
      id: connId,
      requester_id: currentUser.id,
      donor_id: partnerId,
      request_id: requestId,
      status: 'ACCEPTED',
      created_at: now,
      updated_at: now,
      requester: currentUser,
      donor: partnerProfile,
      donor_profile: partnerDonorProfile,
      request: req
    };

    connectionsStore.setValue(prev => [newConn, ...prev]);

    const initialText = req 
      ? `Namaste ${partnerProfile?.full_name || 'Donor'}, I am reaching out regarding urgent ${req.blood_group} blood for ${req.patient_name} at ${req.hospital_name}. Are you available?`
      : `Namaste ${partnerProfile?.full_name || 'Donor'}, I found your voluntary blood donor profile on RakhtDaan. Are you available for emergency donation in ${partnerProfile?.city || 'Jaipur'}?`;

    const msgId = generateUuid();
    const initialMsg: Message = {
      id: msgId,
      connection_id: connId,
      sender_id: currentUser.id,
      content: initialText,
      is_read: false,
      created_at: now
    };
    messagesStore.setValue(prev => [...prev, initialMsg]);

    if (isSupabaseConfigured && isUuid(currentUser.id) && isUuid(partnerId)) {
      const supabase = createClient();
      if (supabase) {
        supabase.from('connections').insert([{
          id: connId,
          requester_id: currentUser.id,
          donor_id: partnerId,
          request_id: isUuid(requestId) ? requestId : null,
          status: 'ACCEPTED',
          created_at: now,
          updated_at: now
        }]).then(async ({ error }) => {
          if (error) {
            console.warn('[RakhtDaan] createOrGetConnection error:', error.message);
            return;
          }
          const { error: msgErr } = await supabase.from('messages').insert([{
            id: msgId,
            connection_id: connId,
            sender_id: currentUser.id,
            content: initialText,
            is_read: false,
            created_at: now
          }]);
          if (msgErr) console.warn('[RakhtDaan] initial message error:', msgErr.message);
        });
      }
    }

    return newConn;
  };

  const respondToRequest = (requestId: string, note: string = ''): boolean => {
    if (!user) return false;
    const req = bloodRequests.find(r => r.id === requestId);
    const now = new Date().toISOString();

    if (req && req.requester_id !== user.id) {
      createOrGetConnection(req.requester_id, requestId);
    } else {
      sendConnectionRequest(user.id, requestId);
    }

    requestsStore.setValue(prev => prev.map(r => r.id === requestId ? { ...r, status: 'RESPONSES_RECEIVED' as const, updated_at: now } : r));

    if (isSupabaseConfigured && isUuid(requestId) && isUuid(user.id)) {
      const supabase = createClient();
      if (supabase) {
        supabase.from('blood_requests').update({ status: 'RESPONSES_RECEIVED', updated_at: now }).eq('id', requestId).then(({ error }) => {
          if (error) console.warn('[RakhtDaan] respondToRequest status error:', error.message);
        });
        supabase.from('blood_request_responses').upsert([{
          id: generateUuid(),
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
    connectionsStore.setValue(prev => prev.map(c => c.id === connectionId ? { ...c, status: 'ACCEPTED' as const, updated_at: now } : c));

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

  const sendMessage = (connectionId: string, content: string) => {
    if (!user || !content.trim()) return;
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

  const recordDonation = (hospitalName: string, city: string, donationDate: string, notes: string = '') => {
    if (!user) return;
    const now = new Date().toISOString();
    const newDonation: DonationRecord = {
      id: generateUuid(),
      donor_id: user.id,
      donation_date: donationDate || now.split('T')[0],
      hospital_name: hospitalName,
      city: city,
      donation_type: 'Whole Blood',
      notes,
      verified_by_requester: true,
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
          donation_date: newDonation.donation_date,
          hospital_name: newDonation.hospital_name,
          city: newDonation.city,
          donation_type: newDonation.donation_type,
          notes: newDonation.notes || '',
          verified_by_requester: true,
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
    const now = new Date().toISOString();
    donorsStore.setValue(prev => prev.map(d => d.id === donorId ? { ...d, verification_status: status, updated_at: now } : d));
    if (isSupabaseConfigured && isUuid(donorId)) {
      const supabase = createClient();
      if (supabase) {
        supabase.from('donor_profiles').update({ verification_status: status, updated_at: now }).eq('id', donorId).then(({ error }) => {
          if (error) console.warn('[RakhtDaan] verifyDonor error:', error.message);
        });
      }
    }
  };

  const suspendUser = (userId: string) => {
    const now = new Date().toISOString();
    donorsStore.setValue(prev => prev.map(d => d.id === userId ? { ...d, availability_status: 'DO_NOT_CONTACT' as const, updated_at: now } : d));
    if (isSupabaseConfigured && isUuid(userId)) {
      const supabase = createClient();
      if (supabase) {
        supabase.from('donor_profiles').update({ availability_status: 'DO_NOT_CONTACT', updated_at: now }).eq('id', userId).then(({ error }) => {
          if (error) console.warn('[RakhtDaan] suspendUser error:', error.message);
        });
      }
    }
  };

  const resolveReport = (reportId: string, notes: string) => {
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

  const createCampaign = (campaignData: Omit<Campaign, 'id' | 'created_at' | 'updated_at'>) => {
    const now = new Date().toISOString();
    const campId = generateUuid();
    const newCamp: Campaign = {
      ...campaignData,
      id: campId,
      created_at: now,
      updated_at: now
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

  return (
    <AuthContext.Provider value={{
      user,
      donorProfile,
      bloodBankProfile,
      allProfiles: profiles,
      donorProfiles,
      bloodRequests,
      connections,
      messages,
      notifications,
      donations,
      campaigns,
      bloodBanks,
      reports,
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
      respondToRequest,
      sendConnectionRequest,
      createOrGetConnection,
      switchDemoUser,
      acceptConnectionRequest,
      sendMessage,
      recordDonation,
      submitReport,
      markNotificationRead,
      markAllNotificationsRead,
      verifyDonor,
      suspendUser,
      resolveReport,
      createCampaign,
      createBloodBank,
      createAnnouncement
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
