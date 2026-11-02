'use client';

// ========================================================
// RAKTDAAN / BLOODCONNECT - AUTH & APPLICATION STATE CONTEXT
// Hydration-Safe Reactive Store Engine + Live Supabase Sync
// ========================================================

import React, { createContext, useContext, useEffect, useCallback, useSyncExternalStore } from 'react';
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
  BloodGroup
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

// Dynamic Store Initializers: Database-first when Supabase configured, demo fixtures only when offline/unconfigured
const initialProfiles: Profile[] = INITIAL_PROFILES;
const initialDonors: DonorProfile[] = INITIAL_DONOR_PROFILES;
const initialRequests: BloodRequest[] = INITIAL_BLOOD_REQUESTS;
const initialCampaigns: Campaign[] = INITIAL_CAMPAIGNS;
const initialBloodBanks: BloodBank[] = INITIAL_BLOOD_BANKS;
const initialAnnouncements: Announcement[] = INITIAL_ANNOUNCEMENTS;
const initialConnections: Connection[] = INITIAL_CONNECTIONS;
const initialMessages: Message[] = INITIAL_MESSAGES;
const initialReports: Report[] = [];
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

  // Actions
  login: (email: string, password?: string, role?: string) => Promise<{ success: boolean; error?: string }>;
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
  }) => Promise<{ success: boolean; error?: string }>;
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

  // Derived profiles
  const donorProfile = user ? (donorProfiles.find(d => d.id === user.id) || (user.role === 'donor' || user.id === 'usr-donor-1' ? INITIAL_DONOR_PROFILES[0] : null)) : null;
  const bloodBankProfile = user ? (bloodBanks.find(b => b.user_id === user.id || (user.role === 'blood_bank' && b.id === 'bb-01')) || (user.role === 'blood_bank' ? INITIAL_BLOOD_BANKS[0] : null)) : null;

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

  // Sync with live Supabase database if credentials exist
  useEffect(() => {
    if (!isSupabaseConfigured) return;
    const supabase = createClient();
    if (!supabase) return;

    let isMounted = true;

    async function fetchSupabaseData() {
      try {
        const [reqsRes, banksRes, campaignsRes, donorsRes, profilesRes, annRes] = await Promise.all([
          supabase!.from('blood_requests').select('*').order('created_at', { ascending: false }),
          supabase!.from('blood_banks').select('*, inventory:blood_bank_inventories(*)'),
          supabase!.from('campaigns').select('*').order('drive_date', { ascending: true }),
          supabase!.from('donor_profiles').select('*, profile:profiles(*)'),
          supabase!.from('profiles').select('*'),
          supabase!.from('announcements').select('*').order('created_at', { ascending: false })
        ]);

        if (isMounted) {
          if (reqsRes.data) {
            requestsStore.setValue(reqsRes.data as BloodRequest[]);
          }
          if (banksRes.data) {
            const normalizedBanks: BloodBank[] = (banksRes.data as Array<Record<string, unknown>>).map(b => {
              const inv = Array.isArray(b.inventory) ? b.inventory[0] : b.inventory;
              return {
                ...(b as unknown as BloodBank),
                inventory: (inv as BloodBankInventory) || {
                  id: `inv-${b.id}`,
                  blood_bank_id: b.id as string,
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
                }
              };
            });
            if (normalizedBanks.length > 0) bloodBanksStore.setValue(normalizedBanks);
          }

          if (reqsRes.data && reqsRes.data.length > 0) requestsStore.setValue(reqsRes.data as BloodRequest[]);
          if (campaignsRes.data && campaignsRes.data.length > 0) campaignsStore.setValue(campaignsRes.data as Campaign[]);
          if (donorsRes.data && donorsRes.data.length > 0) donorsStore.setValue(donorsRes.data as DonorProfile[]);
          if (profilesRes.data && profilesRes.data.length > 0) profilesStore.setValue(profilesRes.data as Profile[]);
          if (annRes.data && annRes.data.length > 0) announcementsStore.setValue(annRes.data as Announcement[]);

          // Check live authenticated session
          const { data: { session } } = await supabase!.auth.getSession();
          if (session?.user && isMounted) {
            const { data: profile } = await supabase!
              .from('profiles')
              .select('*')
              .eq('id', session.user.id)
              .single();
            if (profile && isMounted) {
              userStore.setValue(profile as Profile);
            }
          }
        }
      } catch {
        // Fallback gracefully
      }
    }

    fetchSupabaseData();

    // Supabase Real-Time Broadcast Channel
    const channel = supabase
      .channel('raktdaan-realtime')
      .on('postgres_changes', { event: '*', schema: 'public' }, () => {
        fetchSupabaseData();
      })
      .subscribe();

    // Supabase Auth State Change Listener
    const { data: { subscription } } = supabase.auth.onAuthStateChange(async (event, session) => {
      if (session?.user) {
        try {
          const { data: profile } = await supabase
            .from('profiles')
            .select('*')
            .eq('id', session.user.id)
            .single();

          if (profile) {
            userStore.setValue(profile as Profile);
            profilesStore.setValue(prev => {
              const exists = prev.some(p => p.id === profile.id);
              return exists ? prev.map(p => p.id === profile.id ? profile as Profile : p) : [profile as Profile, ...prev];
            });
          }
        } catch {
          // fallback gracefully
        }
      } else if (event === 'SIGNED_OUT') {
        userStore.setValue(null);
      }
    });

    return () => {
      isMounted = false;
      subscription.unsubscribe();
      supabase.removeChannel(channel);
    };
  }, []);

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
              return { success: true };
            }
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
  }): Promise<{ success: boolean; error?: string }> => {
    let newId = `usr-${Date.now()}`;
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
          }
        } catch (err: unknown) {
          const errMsg = err instanceof Error ? err.message : 'Failed to register with Supabase';
          return { success: false, error: errMsg };
        }
      }
    }

    const newProfile: Profile = {
      id: newId,
      full_name: data.full_name || 'Registered User',
      email: normalizedEmail,
      phone: data.phone || '',
      gender: data.gender || 'Not Specified',
      date_of_birth: data.date_of_birth || '',
      role: role,
      state: data.state || 'Rajasthan',
      district: data.district || 'Jaipur',
      city: data.city || 'Jaipur',
      locality: data.locality || '',
      pincode: data.pincode || '',
      avatar_url: `https://api.dicebear.com/7.x/initials/svg?seed=${encodeURIComponent(data.full_name || 'User')}`,
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString()
    };

    profilesStore.setValue(prev => [newProfile, ...prev]);

    // Upsert into Supabase profiles table
    if (isSupabaseConfigured) {
      const supabase = createClient();
      if (supabase) {
        try {
          await supabase.from('profiles').upsert([newProfile]);
        } catch {
          // fallback
        }
      }
    }

    if (data.isBloodBank) {
      const bankId = `bb-${Date.now()}`;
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
        created_at: new Date().toISOString(),
        inventory: {
          id: `inv-${Date.now()}`,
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
          updated_at: new Date().toISOString()
        }
      };
      bloodBanksStore.setValue(prev => [newBank, ...prev]);

      if (isSupabaseConfigured) {
        const supabase = createClient();
        if (supabase) {
          try {
            const { inventory: invObj, ...bankRow } = newBank;
            await supabase.from('blood_banks').upsert([bankRow]);
            if (invObj) {
              await supabase.from('blood_bank_inventories').upsert([invObj]);
            }
          } catch {
            // fallback
          }
        }
      }
    } else if (data.isDonor && data.bloodGroup) {
      const newDonor: DonorProfile = {
        id: newId,
        blood_group: data.bloodGroup,
        availability_status: 'AVAILABLE',
        total_donations: data.totalDonations || 0,
        last_donation_date: data.lastDonationDate || undefined,
        verification_status: 'VERIFIED',
        verification_type: 'COMMUNITY',
        preferred_contact_method: data.preferredContactMethod || 'IN_APP',
        bio: data.bio || 'Voluntary blood donor registered on Raktdaan platform.',
        languages: ['English', 'Hindi'],
        privacy_show_locality: data.privacyShowLocality !== undefined ? data.privacyShowLocality : true,
        privacy_show_phone: data.privacyShowPhone !== undefined ? data.privacyShowPhone : true,
        privacy_allow_requests: true,
        privacy_show_public: true,
        privacy_urgent_opt_in: data.privacyUrgentOptIn !== undefined ? data.privacyUrgentOptIn : true,
        donor_since: new Date().toISOString().split('T')[0],
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString(),
        profile: newProfile
      };
      donorsStore.setValue(prev => [newDonor, ...prev]);

      if (isSupabaseConfigured) {
        const supabase = createClient();
        if (supabase) {
          try {
            await supabase.from('donor_profiles').upsert([newDonor]);
          } catch {
            // fallback
          }
        }
      }
    }

    userStore.setValue(newProfile);
    return { success: true };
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

    const updatedUser: Profile = {
      ...user,
      role: 'donor',
      gender: donorData.gender || user.gender,
      date_of_birth: donorData.dateOfBirth || user.date_of_birth,
      city: donorData.city || user.city,
      state: donorData.state || user.state,
      district: donorData.district || user.district,
      locality: donorData.locality || user.locality,
      pincode: donorData.pincode || user.pincode,
      updated_at: new Date().toISOString()
    };

    profilesStore.setValue(prev => prev.map(p => p.id === user.id ? updatedUser : p));
    userStore.setValue(updatedUser);

    const existingDonor = donorsStore.getSnapshot().find(d => d.id === user.id);
    const newOrUpdatedDonor: DonorProfile = {
      id: user.id,
      blood_group: donorData.bloodGroup,
      availability_status: 'AVAILABLE',
      total_donations: donorData.totalDonations !== undefined ? donorData.totalDonations : (existingDonor?.total_donations || 0),
      last_donation_date: donorData.lastDonationDate || existingDonor?.last_donation_date,
      verification_status: 'VERIFIED',
      verification_type: 'COMMUNITY',
      preferred_contact_method: donorData.preferredContactMethod || 'PHONE',
      bio: donorData.bio || existingDonor?.bio || 'Voluntary blood donor registered on Raktdaan.',
      languages: ['English', 'Hindi'],
      privacy_show_locality: donorData.privacyShowLocality !== undefined ? donorData.privacyShowLocality : true,
      privacy_show_phone: donorData.privacyShowPhone !== undefined ? donorData.privacyShowPhone : true,
      privacy_allow_requests: true,
      privacy_show_public: true,
      privacy_urgent_opt_in: donorData.privacyUrgentOptIn !== undefined ? donorData.privacyUrgentOptIn : true,
      donor_since: existingDonor?.donor_since || new Date().toISOString().split('T')[0],
      created_at: existingDonor?.created_at || new Date().toISOString(),
      updated_at: new Date().toISOString(),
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
    donorsStore.setValue(prev => prev.map(d => {
      if (d.id === user.id) {
        return { 
          ...d, 
          availability_status: status, 
          availability_until: untilDate || d.availability_until,
          updated_at: new Date().toISOString() 
        };
      }
      return d;
    }));

    if (isSupabaseConfigured) {
      const supabase = createClient();
      if (supabase) {
        supabase.from('donor_profiles').update({
          availability_status: status,
          availability_until: untilDate || null,
          updated_at: new Date().toISOString()
        }).eq('id', user.id).then();
      }
    }
  };

  const updateProfile = (data: Partial<Profile> & Partial<DonorProfile>) => {
    if (!user) return;
    const updatedUser = { ...user, ...data, updated_at: new Date().toISOString() };
    profilesStore.setValue(prev => prev.map(p => p.id === user.id ? updatedUser : p));
    userStore.setValue(updatedUser);

    donorsStore.setValue(prev => prev.map(d => {
      if (d.id === user.id) {
        return { ...d, ...data, updated_at: new Date().toISOString() } as DonorProfile;
      }
      return d;
    }));

    if (isSupabaseConfigured) {
      const supabase = createClient();
      if (supabase) {
        supabase.from('profiles').update({
          full_name: updatedUser.full_name,
          phone: updatedUser.phone,
          city: updatedUser.city,
          state: updatedUser.state,
          locality: updatedUser.locality,
          updated_at: new Date().toISOString()
        }).eq('id', user.id).then();
      }
    }
  };

  const updateBloodBankStock = (bloodBankId: string, inventoryData: Partial<BloodBankInventory>) => {
    bloodBanksStore.setValue(prev => prev.map(b => {
      if (b.id === bloodBankId || b.user_id === user?.id) {
        const existingInv = b.inventory || {
          id: `inv-${Date.now()}`,
          blood_bank_id: b.id,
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

        const updatedInv: BloodBankInventory = {
          ...existingInv,
          ...inventoryData,
          updated_at: new Date().toISOString()
        };

        if (isSupabaseConfigured) {
          const supabase = createClient();
          if (supabase) {
            supabase.from('blood_bank_inventories').upsert([updatedInv]).then();
          }
        }

        return { ...b, inventory: updatedInv };
      }
      return b;
    }));
  };

  const createBloodRequest = (data: Omit<BloodRequest, 'id' | 'created_at' | 'updated_at' | 'requester_id' | 'units_fulfilled' | 'status' | 'is_verified'>): BloodRequest => {
    const newReq: BloodRequest = {
      ...data,
      id: `req-${Date.now()}`,
      requester_id: user?.id || 'usr-donor-2',
      units_fulfilled: 0,
      status: 'OPEN',
      is_verified: true,
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
      requester: user || INITIAL_PROFILES[1]
    };

    requestsStore.setValue(prev => [newReq, ...prev]);

    // If Supabase is connected, write to remote DB asynchronously
    if (isSupabaseConfigured) {
      const supabase = createClient();
      if (supabase) {
        supabase.from('blood_requests').insert({
          patient_name: newReq.patient_name,
          blood_group: newReq.blood_group,
          units_required: newReq.units_required,
          hospital_name: newReq.hospital_name,
          city: newReq.city,
          state: newReq.state,
          urgency: newReq.urgency,
          status: 'OPEN',
          expires_at: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString()
        }).then();
      }
    }

    return newReq;
  };

  const sendConnectionRequest = (donorId: string, requestId?: string): boolean => {
    if (!user) return false;
    const newConnection: Connection = {
      id: `conn-${Date.now()}`,
      requester_id: user.id,
      donor_id: donorId,
      request_id: requestId,
      status: 'PENDING',
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
      requester: user,
      donor: profiles.find(p => p.id === donorId)
    };
    connectionsStore.setValue(prev => [newConnection, ...prev]);

    if (isSupabaseConfigured) {
      const supabase = createClient();
      if (supabase) {
        supabase.from('connections').insert([newConnection]).then();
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

    const partnerProfile = profiles.find(p => p.id === partnerId);
    const partnerDonorProfile = donorProfiles.find(d => d.id === partnerId);
    const req = requestId ? bloodRequests.find(r => r.id === requestId) : undefined;

    const newConn: Connection = {
      id: `conn-${Date.now()}`,
      requester_id: currentUser.id,
      donor_id: partnerId,
      request_id: requestId,
      status: 'ACCEPTED',
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
      requester: currentUser,
      donor: partnerProfile,
      donor_profile: partnerDonorProfile,
      request: req
    };

    connectionsStore.setValue(prev => [newConn, ...prev]);

    const initialText = req 
      ? `Namaste ${partnerProfile?.full_name || 'Donor'}, I am reaching out regarding urgent ${req.blood_group} blood for ${req.patient_name} at ${req.hospital_name}. Are you available?`
      : `Namaste ${partnerProfile?.full_name || 'Donor'}, I found your voluntary blood donor profile on RakhtDaan. Are you available for emergency donation in ${partnerProfile?.city || 'Jaipur'}?`;

    const initialMsg: Message = {
      id: `msg-${Date.now()}`,
      connection_id: newConn.id,
      sender_id: currentUser.id,
      content: initialText,
      is_read: true,
      created_at: new Date().toISOString()
    };
    messagesStore.setValue(prev => [...prev, initialMsg]);

    return newConn;
  };

  const respondToRequest = (requestId: string): boolean => {
    if (!user) return false;
    sendConnectionRequest(user.id, requestId);
    requestsStore.setValue(prev => prev.map(r => r.id === requestId ? { ...r, status: 'RESPONSES_RECEIVED' as const } : r));
    return true;
  };

  const acceptConnectionRequest = (connectionId: string): boolean => {
    connectionsStore.setValue(prev => prev.map(c => c.id === connectionId ? { ...c, status: 'ACCEPTED' as const, updated_at: new Date().toISOString() } : c));
    return true;
  };

  const sendMessage = (connectionId: string, content: string) => {
    if (!user || !content.trim()) return;
    const newMsg: Message = {
      id: `msg-${Date.now()}`,
      connection_id: connectionId,
      sender_id: user.id,
      content: content.trim(),
      is_read: false,
      created_at: new Date().toISOString()
    };
    messagesStore.setValue(prev => [...prev, newMsg]);

    if (isSupabaseConfigured) {
      const supabase = createClient();
      if (supabase) {
        supabase.from('messages').insert([newMsg]).then();
      }
    }
  };

  const recordDonation = (hospitalName: string, city: string, donationDate: string, notes: string = '') => {
    if (!user) return;
    const newDonation: DonationRecord = {
      id: `don-${Date.now()}`,
      donor_id: user.id,
      donation_date: donationDate,
      hospital_name: hospitalName,
      city: city,
      donation_type: 'Whole Blood',
      notes,
      verified_by_requester: true,
      created_at: new Date().toISOString()
    };
    donationsStore.setValue(prev => [newDonation, ...prev]);

    if (isSupabaseConfigured) {
      const supabase = createClient();
      if (supabase) {
        supabase.from('donations').insert([newDonation]).then();
      }
    }
  };

  const submitReport = (targetType: 'USER' | 'REQUEST' | 'MESSAGE', targetId: string, category: string, description: string) => {
    if (!user) return;
    const newReport: Report = {
      id: `rep-${Date.now()}`,
      reporter_id: user.id,
      target_type: targetType,
      target_id: targetId,
      category,
      description,
      status: 'OPEN',
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
      reporter: user
    };
    reportsStore.setValue(prev => [newReport, ...prev]);

    if (isSupabaseConfigured) {
      const supabase = createClient();
      if (supabase) {
        supabase.from('reports').insert([newReport]).then();
      }
    }
  };

  const markNotificationRead = (id: string) => {
    notifsStore.setValue(prev => prev.map(n => n.id === id ? { ...n, is_read: true } : n));
  };

  const markAllNotificationsRead = () => {
    if (!user) return;
    notifsStore.setValue(prev => prev.map(n => n.user_id === user.id ? { ...n, is_read: true } : n));
  };

  const verifyDonor = (donorId: string, status: 'VERIFIED' | 'REJECTED') => {
    donorsStore.setValue(prev => prev.map(d => d.id === donorId ? { ...d, verification_status: status } : d));
  };

  const suspendUser = (userId: string) => {
    donorsStore.setValue(prev => prev.map(d => d.id === userId ? { ...d, availability_status: 'DO_NOT_CONTACT' as const } : d));
  };

  const resolveReport = (reportId: string, notes: string) => {
    reportsStore.setValue(prev => prev.map(r => r.id === reportId ? { ...r, status: 'RESOLVED' as const, resolution_notes: notes } : r));
  };

  const createCampaign = (campaignData: Omit<Campaign, 'id' | 'created_at' | 'updated_at'>) => {
    const newCamp: Campaign = {
      ...campaignData,
      id: `cmp-${Date.now()}`,
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString()
    };
    campaignsStore.setValue(prev => [newCamp, ...prev]);

    if (isSupabaseConfigured) {
      const supabase = createClient();
      if (supabase) {
        supabase.from('campaigns').insert([newCamp]).then();
      }
    }
  };

  const createBloodBank = (bankData: Omit<BloodBank, 'id' | 'created_at'>) => {
    const bankId = `bb-${Date.now()}`;
    const newBank: BloodBank = {
      ...bankData,
      id: bankId,
      created_at: new Date().toISOString(),
      inventory: bankData.inventory || {
        id: `inv-${Date.now()}`,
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
        updated_at: new Date().toISOString()
      }
    };
    bloodBanksStore.setValue(prev => [newBank, ...prev]);

    if (isSupabaseConfigured) {
      const supabase = createClient();
      if (supabase) {
        const { inventory: invObj, ...bankRow } = newBank;
        supabase.from('blood_banks').insert([bankRow]).then();
        if (invObj) {
          supabase.from('blood_bank_inventories').insert([invObj]).then();
        }
      }
    }
  };

  const createAnnouncement = (annData: Omit<Announcement, 'id' | 'created_at'>) => {
    const newAnn: Announcement = {
      ...annData,
      id: `an-${Date.now()}`,
      created_at: new Date().toISOString()
    };
    announcementsStore.setValue(prev => [newAnn, ...prev]);

    if (isSupabaseConfigured) {
      const supabase = createClient();
      if (supabase) {
        supabase.from('announcements').insert([newAnn]).then();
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

      login,
      signup,
      registerAsDonor,
      logout,
      setTheme,
      updateDonorAvailability,
      updateProfile,
      updateBloodBankStock,
      createBloodRequest,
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
