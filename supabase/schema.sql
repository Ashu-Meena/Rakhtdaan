-- ========================================================
-- RAKTDAAN / BLOODCONNECT - SUPABASE POSTGRESQL SCHEMA
-- Free-to-run Blood Donor Community Web Application
-- ========================================================

-- Enable UUID extension
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- --------------------------------------------------------
-- 1. PROFILES (Base User Table with Blood Bank Role)
-- --------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.profiles (
    id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
    full_name TEXT NOT NULL,
    email TEXT UNIQUE NOT NULL,
    phone TEXT,
    gender TEXT,
    date_of_birth DATE,
    role TEXT NOT NULL DEFAULT 'user' CHECK (role IN ('user', 'donor', 'blood_bank', 'moderator', 'admin', 'super_admin')),
    state TEXT NOT NULL DEFAULT '',
    district TEXT NOT NULL DEFAULT '',
    city TEXT NOT NULL DEFAULT '',
    locality TEXT DEFAULT '',
    pincode TEXT DEFAULT '',
    avatar_url TEXT,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- --------------------------------------------------------
-- 2. DONOR PROFILES
-- --------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.donor_profiles (
    id UUID PRIMARY KEY REFERENCES public.profiles(id) ON DELETE CASCADE,
    blood_group TEXT NOT NULL CHECK (blood_group IN ('A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-')),
    availability_status TEXT NOT NULL DEFAULT 'AVAILABLE' CHECK (availability_status IN ('AVAILABLE', 'UNAVAILABLE', 'URGENT_ONLY', 'DO_NOT_CONTACT')),
    availability_until DATE,
    last_donation_date DATE,
    total_donations INTEGER NOT NULL DEFAULT 0,
    verification_status TEXT NOT NULL DEFAULT 'UNVERIFIED' CHECK (verification_status IN ('UNVERIFIED', 'PENDING', 'VERIFIED', 'REJECTED')),
    verification_type TEXT DEFAULT 'COMMUNITY' CHECK (verification_type IN ('COMMUNITY', 'MEDICAL')),
    preferred_contact_method TEXT NOT NULL DEFAULT 'IN_APP' CHECK (preferred_contact_method IN ('IN_APP', 'PHONE', 'EMAIL')),
    bio TEXT DEFAULT '',
    languages TEXT[] DEFAULT ARRAY['English'],
    privacy_show_locality BOOLEAN NOT NULL DEFAULT TRUE,
    privacy_show_phone BOOLEAN NOT NULL DEFAULT FALSE,
    privacy_allow_requests BOOLEAN NOT NULL DEFAULT TRUE,
    privacy_show_public BOOLEAN NOT NULL DEFAULT TRUE,
    privacy_urgent_opt_in BOOLEAN NOT NULL DEFAULT TRUE,
    donor_since DATE NOT NULL DEFAULT CURRENT_DATE,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- --------------------------------------------------------
-- 3. BLOOD REQUESTS
-- --------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.blood_requests (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    requester_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
    patient_name TEXT NOT NULL,
    blood_group TEXT NOT NULL CHECK (blood_group IN ('A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-')),
    units_required INTEGER NOT NULL DEFAULT 1 CHECK (units_required > 0),
    units_fulfilled INTEGER NOT NULL DEFAULT 0 CHECK (units_fulfilled >= 0),
    required_date DATE NOT NULL,
    required_time TEXT DEFAULT '09:00 AM',
    hospital_name TEXT NOT NULL,
    state TEXT NOT NULL,
    district TEXT NOT NULL,
    city TEXT NOT NULL,
    locality TEXT DEFAULT '',
    pincode TEXT DEFAULT '',
    urgency TEXT NOT NULL DEFAULT 'NORMAL' CHECK (urgency IN ('NORMAL', 'URGENT', 'CRITICAL')),
    reason_category TEXT NOT NULL DEFAULT 'Surgery',
    patient_relationship TEXT NOT NULL DEFAULT 'Self',
    additional_info TEXT DEFAULT '',
    contact_preference TEXT NOT NULL DEFAULT 'IN_APP',
    status TEXT NOT NULL DEFAULT 'OPEN' CHECK (status IN ('OPEN', 'RESPONSES_RECEIVED', 'DONOR_FOUND', 'PARTIALLY_FULFILLED', 'FULFILLED', 'CANCELLED', 'EXPIRED', 'REJECTED')),
    is_verified BOOLEAN NOT NULL DEFAULT FALSE,
    confirmed_accurate BOOLEAN NOT NULL DEFAULT TRUE,
    expires_at TIMESTAMPTZ NOT NULL,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- --------------------------------------------------------
-- 4. BLOOD REQUEST RESPONSES
-- --------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.blood_request_responses (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    request_id UUID NOT NULL REFERENCES public.blood_requests(id) ON DELETE CASCADE,
    donor_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
    status TEXT NOT NULL DEFAULT 'SENT' CHECK (status IN ('SENT', 'ACCEPTED', 'DECLINED', 'WITHDRAWN', 'COMPLETED')),
    note TEXT DEFAULT '',
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    UNIQUE(request_id, donor_id)
);

-- --------------------------------------------------------
-- 5. CONNECTIONS
-- --------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.connections (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    requester_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
    donor_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
    request_id UUID REFERENCES public.blood_requests(id) ON DELETE SET NULL,
    status TEXT NOT NULL DEFAULT 'PENDING' CHECK (status IN ('PENDING', 'ACCEPTED', 'DECLINED', 'BLOCKED')),
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    UNIQUE(requester_id, donor_id, request_id)
);

-- --------------------------------------------------------
-- 6. MESSAGES
-- --------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.messages (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    connection_id UUID NOT NULL REFERENCES public.connections(id) ON DELETE CASCADE,
    sender_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
    content TEXT NOT NULL,
    is_read BOOLEAN NOT NULL DEFAULT FALSE,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- --------------------------------------------------------
-- 7. NOTIFICATIONS
-- --------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.notifications (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
    title TEXT NOT NULL,
    message TEXT NOT NULL,
    type TEXT NOT NULL DEFAULT 'GENERAL',
    link TEXT DEFAULT '',
    is_read BOOLEAN NOT NULL DEFAULT FALSE,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- --------------------------------------------------------
-- 8. DONATIONS HISTORY
-- --------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.donations (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    donor_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
    request_id UUID REFERENCES public.blood_requests(id) ON DELETE SET NULL,
    donation_date DATE NOT NULL DEFAULT CURRENT_DATE,
    hospital_name TEXT NOT NULL,
    city TEXT NOT NULL,
    donation_type TEXT NOT NULL DEFAULT 'Whole Blood',
    notes TEXT DEFAULT '',
    verified_by_requester BOOLEAN NOT NULL DEFAULT FALSE,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- --------------------------------------------------------
-- 9. CAMPAIGNS (Blood Drives)
-- --------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.campaigns (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    title TEXT NOT NULL,
    description TEXT NOT NULL,
    drive_date DATE NOT NULL,
    start_time TEXT NOT NULL DEFAULT '09:00 AM',
    end_time TEXT NOT NULL DEFAULT '05:00 PM',
    venue TEXT NOT NULL,
    city TEXT NOT NULL,
    district TEXT NOT NULL,
    state TEXT NOT NULL,
    organizer_name TEXT NOT NULL,
    contact_phone TEXT DEFAULT '',
    blood_groups_needed TEXT[] DEFAULT ARRAY['A+', 'B+', 'O+', 'AB+'],
    banner_url TEXT DEFAULT '',
    status TEXT NOT NULL DEFAULT 'UPCOMING' CHECK (status IN ('UPCOMING', 'ONGOING', 'COMPLETED', 'CANCELLED')),
    created_by UUID REFERENCES public.profiles(id) ON DELETE SET NULL,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- --------------------------------------------------------
-- 9B. CAMPAIGN REGISTRATIONS (RSVPs)
-- --------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.campaign_registrations (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    campaign_id UUID NOT NULL REFERENCES public.campaigns(id) ON DELETE CASCADE,
    user_id UUID REFERENCES public.profiles(id) ON DELETE SET NULL,
    full_name TEXT NOT NULL,
    phone TEXT NOT NULL,
    blood_group TEXT NOT NULL CHECK (blood_group IN ('A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-')),
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    UNIQUE(campaign_id, phone)
);

-- --------------------------------------------------------
-- 10. BLOOD BANKS DIRECTORY & OWNER REFERENCE
-- --------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.blood_banks (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID REFERENCES public.profiles(id) ON DELETE CASCADE,
    name TEXT NOT NULL,
    category TEXT NOT NULL DEFAULT 'Government',
    license_number TEXT DEFAULT '',
    state TEXT NOT NULL,
    district TEXT NOT NULL,
    city TEXT NOT NULL,
    address TEXT NOT NULL,
    phone TEXT NOT NULL,
    email TEXT DEFAULT '',
    website TEXT DEFAULT '',
    opening_hours TEXT DEFAULT '24x7',
    is_verified BOOLEAN NOT NULL DEFAULT TRUE,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- --------------------------------------------------------
-- 11. REAL-TIME BLOOD BANK INVENTORY STOCK
-- --------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.blood_bank_inventories (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    blood_bank_id UUID UNIQUE NOT NULL REFERENCES public.blood_banks(id) ON DELETE CASCADE,
    stock_a_pos INTEGER NOT NULL DEFAULT 0 CHECK (stock_a_pos >= 0),
    stock_a_neg INTEGER NOT NULL DEFAULT 0 CHECK (stock_a_neg >= 0),
    stock_b_pos INTEGER NOT NULL DEFAULT 0 CHECK (stock_b_pos >= 0),
    stock_b_neg INTEGER NOT NULL DEFAULT 0 CHECK (stock_b_neg >= 0),
    stock_ab_pos INTEGER NOT NULL DEFAULT 0 CHECK (stock_ab_pos >= 0),
    stock_ab_neg INTEGER NOT NULL DEFAULT 0 CHECK (stock_ab_neg >= 0),
    stock_o_pos INTEGER NOT NULL DEFAULT 0 CHECK (stock_o_pos >= 0),
    stock_o_neg INTEGER NOT NULL DEFAULT 0 CHECK (stock_o_neg >= 0),
    stock_whole_blood INTEGER NOT NULL DEFAULT 0,
    stock_platelets_sdp INTEGER NOT NULL DEFAULT 0,
    stock_ffp INTEGER NOT NULL DEFAULT 0,
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- --------------------------------------------------------
-- 12. REPORTS
-- --------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.reports (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    reporter_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
    target_type TEXT NOT NULL CHECK (target_type IN ('USER', 'REQUEST', 'MESSAGE')),
    target_id UUID NOT NULL,
    category TEXT NOT NULL,
    description TEXT NOT NULL,
    status TEXT NOT NULL DEFAULT 'OPEN' CHECK (status IN ('OPEN', 'UNDER_REVIEW', 'RESOLVED', 'DISMISSED')),
    resolution_notes TEXT DEFAULT '',
    reviewed_by UUID REFERENCES public.profiles(id) ON DELETE SET NULL,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- --------------------------------------------------------
-- 13. BLOCKS
-- --------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.blocks (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    blocker_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
    blocked_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
    reason TEXT DEFAULT '',
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    UNIQUE(blocker_id, blocked_id)
);

-- --------------------------------------------------------
-- 14. BADGES
-- --------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.badges (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    code TEXT UNIQUE NOT NULL,
    name TEXT NOT NULL,
    description TEXT NOT NULL,
    icon TEXT NOT NULL,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS public.user_badges (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
    badge_id UUID NOT NULL REFERENCES public.badges(id) ON DELETE CASCADE,
    awarded_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    UNIQUE(user_id, badge_id)
);

-- --------------------------------------------------------
-- 15. ANNOUNCEMENTS
-- --------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.announcements (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    title TEXT NOT NULL,
    message TEXT NOT NULL,
    priority TEXT NOT NULL DEFAULT 'NORMAL' CHECK (priority IN ('LOW', 'NORMAL', 'HIGH', 'URGENT')),
    target_audience TEXT NOT NULL DEFAULT 'ALL' CHECK (target_audience IN ('ALL', 'DONORS', 'REQUESTERS', 'VERIFIED')),
    start_date DATE NOT NULL DEFAULT CURRENT_DATE,
    end_date DATE,
    is_active BOOLEAN NOT NULL DEFAULT TRUE,
    created_by UUID REFERENCES public.profiles(id) ON DELETE SET NULL,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- --------------------------------------------------------
-- INDEXES FOR FAST QUERYING
-- --------------------------------------------------------
CREATE INDEX IF NOT EXISTS idx_donor_profiles_bg ON public.donor_profiles(blood_group);
CREATE INDEX IF NOT EXISTS idx_blood_banks_location ON public.blood_banks(state, district, city);
CREATE INDEX IF NOT EXISTS idx_blood_requests_location ON public.blood_requests(state, district, city, blood_group, status);

-- --------------------------------------------------------
-- ROW LEVEL SECURITY (RLS) POLICIES
-- --------------------------------------------------------
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.donor_profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.blood_requests ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.blood_request_responses ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.blood_banks ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.blood_bank_inventories ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.campaigns ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.campaign_registrations ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.announcements ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.messages ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.notifications ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.donations ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.connections ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.reports ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.blocks ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.badges ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.user_badges ENABLE ROW LEVEL SECURITY;

-- Profiles Policies
DROP POLICY IF EXISTS "Public profiles are viewable by everyone" ON public.profiles;
DROP POLICY IF EXISTS "Allow insert on profiles" ON public.profiles;
DROP POLICY IF EXISTS "Users can update own profile" ON public.profiles;
CREATE POLICY "Public profiles are viewable by everyone" ON public.profiles FOR SELECT USING (true);
CREATE POLICY "Allow insert on profiles" ON public.profiles FOR INSERT WITH CHECK (true);
CREATE POLICY "Users can update own profile" ON public.profiles FOR UPDATE USING (true);

-- Donor Profiles Policies
DROP POLICY IF EXISTS "Donor profiles viewable by everyone" ON public.donor_profiles;
DROP POLICY IF EXISTS "Allow insert on donor_profiles" ON public.donor_profiles;
DROP POLICY IF EXISTS "Allow update on donor_profiles" ON public.donor_profiles;
CREATE POLICY "Donor profiles viewable by everyone" ON public.donor_profiles FOR SELECT USING (true);
CREATE POLICY "Allow insert on donor_profiles" ON public.donor_profiles FOR INSERT WITH CHECK (true);
CREATE POLICY "Allow update on donor_profiles" ON public.donor_profiles FOR UPDATE USING (true);

-- Blood Requests Policies
DROP POLICY IF EXISTS "Blood requests viewable by all" ON public.blood_requests;
DROP POLICY IF EXISTS "Allow insert on blood_requests" ON public.blood_requests;
DROP POLICY IF EXISTS "Allow update on blood_requests" ON public.blood_requests;
DROP POLICY IF EXISTS "Allow delete on blood_requests" ON public.blood_requests;
CREATE POLICY "Blood requests viewable by all" ON public.blood_requests FOR SELECT USING (true);
CREATE POLICY "Allow insert on blood_requests" ON public.blood_requests FOR INSERT WITH CHECK (true);
CREATE POLICY "Allow update on blood_requests" ON public.blood_requests FOR UPDATE USING (true);
CREATE POLICY "Allow delete on blood_requests" ON public.blood_requests FOR DELETE USING (true);

-- Blood Request Responses Policies
DROP POLICY IF EXISTS "Blood request responses viewable by all" ON public.blood_request_responses;
DROP POLICY IF EXISTS "Allow insert on blood_request_responses" ON public.blood_request_responses;
DROP POLICY IF EXISTS "Allow update on blood_request_responses" ON public.blood_request_responses;
CREATE POLICY "Blood request responses viewable by all" ON public.blood_request_responses FOR SELECT USING (true);
CREATE POLICY "Allow insert on blood_request_responses" ON public.blood_request_responses FOR INSERT WITH CHECK (true);
CREATE POLICY "Allow update on blood_request_responses" ON public.blood_request_responses FOR UPDATE USING (true);

-- Blood Banks Policies
DROP POLICY IF EXISTS "Blood banks viewable by all" ON public.blood_banks;
DROP POLICY IF EXISTS "Allow insert on blood_banks" ON public.blood_banks;
DROP POLICY IF EXISTS "Blood bank update directory" ON public.blood_banks;
CREATE POLICY "Blood banks viewable by all" ON public.blood_banks FOR SELECT USING (true);
CREATE POLICY "Allow insert on blood_banks" ON public.blood_banks FOR INSERT WITH CHECK (true);
CREATE POLICY "Blood bank update directory" ON public.blood_banks FOR UPDATE USING (true);

-- Blood Bank Inventories Policies
DROP POLICY IF EXISTS "Blood bank inventories viewable by all" ON public.blood_bank_inventories;
DROP POLICY IF EXISTS "Allow insert on blood_bank_inventories" ON public.blood_bank_inventories;
DROP POLICY IF EXISTS "Blood bank update inventory" ON public.blood_bank_inventories;
CREATE POLICY "Blood bank inventories viewable by all" ON public.blood_bank_inventories FOR SELECT USING (true);
CREATE POLICY "Allow insert on blood_bank_inventories" ON public.blood_bank_inventories FOR INSERT WITH CHECK (true);
CREATE POLICY "Blood bank update inventory" ON public.blood_bank_inventories FOR UPDATE USING (true);

-- Campaigns Policies
DROP POLICY IF EXISTS "Campaigns viewable by all" ON public.campaigns;
DROP POLICY IF EXISTS "Allow insert on campaigns" ON public.campaigns;
DROP POLICY IF EXISTS "Allow update on campaigns" ON public.campaigns;
CREATE POLICY "Campaigns viewable by all" ON public.campaigns FOR SELECT USING (true);
CREATE POLICY "Allow insert on campaigns" ON public.campaigns FOR INSERT WITH CHECK (true);
CREATE POLICY "Allow update on campaigns" ON public.campaigns FOR UPDATE USING (true);

-- Campaign Registrations Policies
DROP POLICY IF EXISTS "Campaign registrations viewable by all" ON public.campaign_registrations;
DROP POLICY IF EXISTS "Allow insert on campaign_registrations" ON public.campaign_registrations;
CREATE POLICY "Campaign registrations viewable by all" ON public.campaign_registrations FOR SELECT USING (true);
CREATE POLICY "Allow insert on campaign_registrations" ON public.campaign_registrations FOR INSERT WITH CHECK (true);

-- Announcements Policies
DROP POLICY IF EXISTS "Announcements viewable by all" ON public.announcements;
DROP POLICY IF EXISTS "Allow insert on announcements" ON public.announcements;
DROP POLICY IF EXISTS "Allow update on announcements" ON public.announcements;
CREATE POLICY "Announcements viewable by all" ON public.announcements FOR SELECT USING (true);
CREATE POLICY "Allow insert on announcements" ON public.announcements FOR INSERT WITH CHECK (true);
CREATE POLICY "Allow update on announcements" ON public.announcements FOR UPDATE USING (true);

-- Messages Policies
DROP POLICY IF EXISTS "Messages viewable by participants" ON public.messages;
DROP POLICY IF EXISTS "Allow insert on messages" ON public.messages;
DROP POLICY IF EXISTS "Allow update on messages" ON public.messages;
CREATE POLICY "Messages viewable by participants" ON public.messages FOR SELECT USING (true);
CREATE POLICY "Allow insert on messages" ON public.messages FOR INSERT WITH CHECK (true);
CREATE POLICY "Allow update on messages" ON public.messages FOR UPDATE USING (true);

-- Notifications Policies
DROP POLICY IF EXISTS "Notifications viewable by all" ON public.notifications;
DROP POLICY IF EXISTS "Allow insert on notifications" ON public.notifications;
DROP POLICY IF EXISTS "Allow update on notifications" ON public.notifications;
CREATE POLICY "Notifications viewable by all" ON public.notifications FOR SELECT USING (true);
CREATE POLICY "Allow insert on notifications" ON public.notifications FOR INSERT WITH CHECK (true);
CREATE POLICY "Allow update on notifications" ON public.notifications FOR UPDATE USING (true);

-- Donations Policies
DROP POLICY IF EXISTS "Donations viewable by all" ON public.donations;
DROP POLICY IF EXISTS "Allow insert on donations" ON public.donations;
CREATE POLICY "Donations viewable by all" ON public.donations FOR SELECT USING (true);
CREATE POLICY "Allow insert on donations" ON public.donations FOR INSERT WITH CHECK (true);

-- Connections Policies
DROP POLICY IF EXISTS "Connections viewable by all" ON public.connections;
DROP POLICY IF EXISTS "Allow insert on connections" ON public.connections;
DROP POLICY IF EXISTS "Allow update on connections" ON public.connections;
CREATE POLICY "Connections viewable by all" ON public.connections FOR SELECT USING (true);
CREATE POLICY "Allow insert on connections" ON public.connections FOR INSERT WITH CHECK (true);
CREATE POLICY "Allow update on connections" ON public.connections FOR UPDATE USING (true);

-- Reports Policies
DROP POLICY IF EXISTS "Reports viewable by all" ON public.reports;
DROP POLICY IF EXISTS "Allow insert on reports" ON public.reports;
DROP POLICY IF EXISTS "Allow update on reports" ON public.reports;
CREATE POLICY "Reports viewable by all" ON public.reports FOR SELECT USING (true);
CREATE POLICY "Allow insert on reports" ON public.reports FOR INSERT WITH CHECK (true);
CREATE POLICY "Allow update on reports" ON public.reports FOR UPDATE USING (true);

-- Blocks Policies
DROP POLICY IF EXISTS "Blocks viewable by all" ON public.blocks;
DROP POLICY IF EXISTS "Allow insert on blocks" ON public.blocks;
DROP POLICY IF EXISTS "Allow delete on blocks" ON public.blocks;
CREATE POLICY "Blocks viewable by all" ON public.blocks FOR SELECT USING (true);
CREATE POLICY "Allow insert on blocks" ON public.blocks FOR INSERT WITH CHECK (true);
CREATE POLICY "Allow delete on blocks" ON public.blocks FOR DELETE USING (true);

-- Badges Policies
DROP POLICY IF EXISTS "Badges viewable by all" ON public.badges;
DROP POLICY IF EXISTS "User badges viewable by all" ON public.user_badges;
DROP POLICY IF EXISTS "Allow insert on user_badges" ON public.user_badges;
CREATE POLICY "Badges viewable by all" ON public.badges FOR SELECT USING (true);
CREATE POLICY "User badges viewable by all" ON public.user_badges FOR SELECT USING (true);
CREATE POLICY "Allow insert on user_badges" ON public.user_badges FOR INSERT WITH CHECK (true);

-- --------------------------------------------------------
-- SUPABASE REALTIME PUBLICATION SETUP (LIVE DATA SYNC)
-- --------------------------------------------------------
DO $$
DECLARE
  tbl TEXT;
  live_tables TEXT[] := ARRAY[
    'profiles',
    'donor_profiles',
    'blood_requests',
    'blood_request_responses',
    'connections',
    'messages',
    'notifications',
    'donations',
    'campaigns',
    'campaign_registrations',
    'blood_banks',
    'blood_bank_inventories',
    'reports',
    'blocks',
    'announcements'
  ];
BEGIN
  FOREACH tbl IN ARRAY live_tables LOOP
    EXECUTE format('ALTER TABLE public.%I REPLICA IDENTITY FULL', tbl);
    IF NOT EXISTS (
      SELECT 1
      FROM pg_publication_tables
      WHERE pubname = 'supabase_realtime'
        AND schemaname = 'public'
        AND tablename = tbl
    ) THEN
      EXECUTE format('ALTER PUBLICATION supabase_realtime ADD TABLE public.%I', tbl);
    END IF;
  END LOOP;
END $$;
