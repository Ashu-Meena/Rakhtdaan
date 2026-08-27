// ========================================================
// RAKTDAAN / BLOODCONNECT - SMART DONOR MATCHING ALGORITHM
// Hierarchical location & compatibility ranking system
// ========================================================

import { BloodGroup, BLOOD_COMPATIBILITY } from '@/lib/constants';
import { DonorProfile } from '@/types/database';

export interface MatchingCriteria {
  requestedBloodGroup: BloodGroup;
  city?: string;
  district?: string;
  state?: string;
  isUrgent?: boolean;
}

export interface ScoredDonor {
  donor: DonorProfile;
  score: number;
  matchReasons: string[];
  isCompatible: boolean;
}

/**
 * Calculates match score for a donor profile based on transparent criteria.
 * Disclaimer: The score is for search ranking convenience only, NOT a medical evaluation.
 */
export function calculateDonorScore(
  donor: DonorProfile,
  criteria: MatchingCriteria
): ScoredDonor {
  let score = 0;
  const matchReasons: string[] = [];
  const profile = donor.profile;

  // 1. Blood Compatibility Check (+50)
  const compatibleGroups = BLOOD_COMPATIBILITY[criteria.requestedBloodGroup] || [];
  const isCompatible = compatibleGroups.includes(donor.blood_group);

  if (isCompatible) {
    if (donor.blood_group === criteria.requestedBloodGroup) {
      score += 50;
      matchReasons.push(`Exact Blood Match (${donor.blood_group})`);
    } else {
      score += 40;
      matchReasons.push(`Compatible Blood Group (${donor.blood_group})`);
    }
  } else {
    matchReasons.push(`Incompatible Blood Group (${donor.blood_group})`);
  }

  // 2. Availability Status (+10)
  if (donor.availability_status === 'AVAILABLE') {
    score += 10;
    matchReasons.push("Currently Available");
  } else if (donor.availability_status === 'URGENT_ONLY') {
    if (criteria.isUrgent) {
      score += 15;
      matchReasons.push("Available for Urgent Needs");
    } else {
      score += 5;
      matchReasons.push("Urgent Only Available");
    }
  }

  // 3. Location Hierarchy Matching (City +25, District +15, State +10)
  if (profile) {
    if (criteria.city && profile.city.toLowerCase() === criteria.city.toLowerCase()) {
      score += 25;
      matchReasons.push(`Same City (${profile.city})`);
    } else if (criteria.district && profile.district.toLowerCase() === criteria.district.toLowerCase()) {
      score += 15;
      matchReasons.push(`Same District (${profile.district})`);
    } else if (criteria.state && profile.state.toLowerCase() === criteria.state.toLowerCase()) {
      score += 10;
      matchReasons.push(`Same State (${profile.state})`);
    }
  }

  // 4. Verification Status (+10)
  if (donor.verification_status === 'VERIFIED') {
    score += 10;
    matchReasons.push("Community Verified Donor");
  }

  // 5. Urgent Opt-In Bonus (+5)
  if (criteria.isUrgent && donor.privacy_urgent_opt_in) {
    score += 5;
    matchReasons.push("Opted-in for Urgent Alerts");
  }

  return {
    donor,
    score,
    matchReasons,
    isCompatible
  };
}

/**
 * Sorts array of donor profiles by smart match score descending
 */
export function rankDonors(
  donors: DonorProfile[],
  criteria: MatchingCriteria
): ScoredDonor[] {
  return donors
    .map(donor => calculateDonorScore(donor, criteria))
    // Filter out completely incompatible or do-not-contact donors unless specifically requested
    .filter(item => item.donor.availability_status !== 'DO_NOT_CONTACT' && item.isCompatible)
    .sort((a, b) => b.score - a.score);
}
