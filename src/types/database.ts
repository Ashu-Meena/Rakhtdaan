// ========================================================
// RAKTDAAN / BLOODCONNECT - TYPESCRIPT DATABASE INTERFACES
// ========================================================

import { BloodGroup } from '@/lib/constants';
export type { BloodGroup };

export type UserRole = 'user' | 'donor' | 'blood_bank' | 'moderator' | 'admin' | 'super_admin';

export interface Profile {
  id: string;
  full_name: string;
  email: string;
  phone?: string;
  gender?: string;
  date_of_birth?: string;
  role: UserRole;
  state: string;
  district: string;
  city: string;
  locality?: string;
  pincode?: string;
  avatar_url?: string;
  created_at: string;
  updated_at: string;
}

export type AvailabilityStatus = 'AVAILABLE' | 'UNAVAILABLE' | 'URGENT_ONLY' | 'DO_NOT_CONTACT';
export type VerificationStatus = 'UNVERIFIED' | 'PENDING' | 'VERIFIED' | 'REJECTED';
export type VerificationType = 'COMMUNITY' | 'MEDICAL';
export type PreferredContact = 'IN_APP' | 'PHONE' | 'EMAIL';

export interface DonorProfile {
  id: string;
  blood_group: BloodGroup;
  availability_status: AvailabilityStatus;
  availability_until?: string;
  last_donation_date?: string;
  total_donations: number;
  verification_status: VerificationStatus;
  verification_type: VerificationType;
  preferred_contact_method: PreferredContact;
  bio?: string;
  languages: string[];
  privacy_show_locality: boolean;
  privacy_show_phone: boolean;
  privacy_allow_requests: boolean;
  privacy_show_public: boolean;
  privacy_urgent_opt_in: boolean;
  donor_since: string;
  created_at: string;
  updated_at: string;
  profile?: Profile;
}

export type UrgencyLevel = 'NORMAL' | 'URGENT' | 'CRITICAL';
export type RequestStatus = 
  | 'OPEN' 
  | 'RESPONSES_RECEIVED' 
  | 'DONOR_FOUND' 
  | 'PARTIALLY_FULFILLED' 
  | 'FULFILLED' 
  | 'CANCELLED' 
  | 'EXPIRED' 
  | 'REJECTED';

export interface BloodRequest {
  id: string;
  requester_id: string;
  patient_name: string;
  blood_group: BloodGroup;
  units_required: number;
  units_fulfilled: number;
  required_date: string;
  required_time: string;
  hospital_name: string;
  state: string;
  district: string;
  city: string;
  locality?: string;
  pincode?: string;
  urgency: UrgencyLevel;
  reason_category: string;
  patient_relationship: string;
  additional_info?: string;
  contact_preference: PreferredContact;
  status: RequestStatus;
  is_verified: boolean;
  confirmed_accurate: boolean;
  expires_at: string;
  created_at: string;
  updated_at: string;
  requester?: Profile;
  response_count?: number;
}

export type ResponseStatus = 'SENT' | 'ACCEPTED' | 'DECLINED' | 'WITHDRAWN' | 'COMPLETED';

export interface BloodRequestResponse {
  id: string;
  request_id: string;
  donor_id: string;
  status: ResponseStatus;
  note?: string;
  created_at: string;
  updated_at: string;
  donor?: Profile;
  donor_profile?: DonorProfile;
  request?: BloodRequest;
}

export type ConnectionStatus = 'PENDING' | 'ACCEPTED' | 'DECLINED' | 'BLOCKED';

export interface Connection {
  id: string;
  requester_id: string;
  donor_id: string;
  request_id?: string;
  status: ConnectionStatus;
  created_at: string;
  updated_at: string;
  requester?: Profile;
  donor?: Profile;
  donor_profile?: DonorProfile;
  request?: BloodRequest;
}

export interface Message {
  id: string;
  connection_id: string;
  sender_id: string;
  content: string;
  is_read: boolean;
  created_at: string;
}

export interface Notification {
  id: string;
  user_id: string;
  title: string;
  message: string;
  type: 'REQUEST' | 'CONNECTION' | 'MESSAGE' | 'SYSTEM' | 'DONATION' | 'ANNOUNCEMENT';
  link?: string;
  is_read: boolean;
  created_at: string;
}

export interface DonationRecord {
  id: string;
  donor_id: string;
  request_id?: string;
  donation_date: string;
  hospital_name: string;
  city: string;
  donation_type: string;
  notes?: string;
  verified_by_requester: boolean;
  created_at: string;
}

export type CampaignStatus = 'UPCOMING' | 'ONGOING' | 'COMPLETED' | 'CANCELLED';

export interface Campaign {
  id: string;
  title: string;
  description: string;
  drive_date: string;
  start_time: string;
  end_time: string;
  venue: string;
  city: string;
  district: string;
  state: string;
  organizer_name: string;
  contact_phone?: string;
  blood_groups_needed: BloodGroup[];
  banner_url?: string;
  status: CampaignStatus;
  created_by?: string;
  created_at: string;
  updated_at: string;
  registration_count?: number;
}

export interface CampaignRegistration {
  id: string;
  campaign_id: string;
  user_id?: string;
  full_name: string;
  phone: string;
  blood_group: BloodGroup;
  created_at: string;
}

export interface UserBlock {
  id: string;
  blocker_id: string;
  blocked_id: string;
  reason?: string;
  created_at: string;
}

export interface BloodBankInventory {
  id: string;
  blood_bank_id: string;
  stock_a_pos: number;
  stock_a_neg: number;
  stock_b_pos: number;
  stock_b_neg: number;
  stock_ab_pos: number;
  stock_ab_neg: number;
  stock_o_pos: number;
  stock_o_neg: number;
  stock_whole_blood: number;
  stock_platelets_sdp: number;
  stock_ffp: number;
  updated_at: string;
}

export interface BloodBank {
  id: string;
  user_id?: string;
  name: string;
  category: string;
  license_number?: string;
  state: string;
  district: string;
  city: string;
  address: string;
  phone: string;
  email?: string;
  website?: string;
  opening_hours: string;
  is_verified: boolean;
  created_at: string;
  inventory?: BloodBankInventory;
}

export type ReportStatus = 'OPEN' | 'UNDER_REVIEW' | 'RESOLVED' | 'DISMISSED';

export interface Report {
  id: string;
  reporter_id: string;
  target_type: 'USER' | 'REQUEST' | 'MESSAGE';
  target_id: string;
  category: string;
  description: string;
  status: ReportStatus;
  resolution_notes?: string;
  reviewed_by?: string;
  created_at: string;
  updated_at: string;
  reporter?: Profile;
}

export interface Badge {
  id: string;
  code: string;
  name: string;
  description: string;
  icon: string;
  created_at: string;
}

export interface UserBadge {
  id: string;
  user_id: string;
  badge_id: string;
  awarded_at: string;
  badge?: Badge;
}

export interface Announcement {
  id: string;
  title: string;
  message: string;
  priority: 'LOW' | 'NORMAL' | 'HIGH' | 'URGENT';
  target_audience: 'ALL' | 'DONORS' | 'REQUESTERS' | 'VERIFIED';
  start_date: string;
  end_date?: string;
  is_active: boolean;
  created_by?: string;
  created_at: string;
}

export interface AuditLog {
  id: string;
  admin_id: string;
  action: string;
  target_type: string;
  target_id?: string;
  details?: Record<string, unknown>;
  created_at: string;
  admin?: Profile;
}

export interface DonorSearchFilter {
  blood_group?: BloodGroup;
  state?: string;
  district?: string;
  city?: string;
  availability?: AvailabilityStatus;
  verified_only?: boolean;
  urgent_only?: boolean;
}
