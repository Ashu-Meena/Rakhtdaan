// ========================================================
// RAKTDAAN / BLOODCONNECT - UTILITY FUNCTIONS
// ========================================================

import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';
import { format, formatDistanceToNow, isAfter } from 'date-fns';

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function formatDate(dateString?: string | null): string {
  if (!dateString) return 'N/A';
  try {
    return format(new Date(dateString), 'dd MMM yyyy');
  } catch {
    return dateString;
  }
}

export function formatDateTime(dateString?: string | null): string {
  if (!dateString) return 'N/A';
  try {
    return format(new Date(dateString), 'dd MMM yyyy, hh:mm a');
  } catch {
    return dateString;
  }
}

export function formatRelativeTime(dateString?: string | null): string {
  if (!dateString) return '';
  try {
    return formatDistanceToNow(new Date(dateString), { addSuffix: true });
  } catch {
    return dateString;
  }
}

// Mask full name for privacy if configured (e.g. "Ashu Sharma" -> "Ashu S.")
export function maskName(name: string, privacyShowPublic: boolean = true): string {
  if (!name) return 'Anonymous Donor';
  if (privacyShowPublic) return name;
  const cleaned = name.replace(/\s*\([^)]*\)\s*/g, ' ').trim();
  const parts = cleaned.split(/\s+/).filter(Boolean);
  if (parts.length === 0) return 'Anonymous Donor';
  if (parts.length === 1) return parts[0];
  return `${parts[0]} ${parts[parts.length - 1][0]}.`;
}

// Mask phone number (e.g. "+91 98765 43210" -> "+91 98765 *****")
export function maskPhone(phone?: string, allow: boolean = false): string {
  if (!phone) return 'Hidden';
  if (allow) return phone;
  if (phone.length < 6) return 'Hidden';
  return phone.slice(0, phone.length - 5) + '*****';
}

// Check if donor availability expired
export function isDonorAvailable(status: string, expirationDate?: string | null): boolean {
  if (status === 'UNAVAILABLE' || status === 'DO_NOT_CONTACT') return false;
  if (expirationDate) {
    return isAfter(new Date(expirationDate), new Date());
  }
  return status === 'AVAILABLE' || status === 'URGENT_ONLY';
}

// Generate social share links (Free Web Share APIs / Native Web Share API)
export function getShareUrls(title: string, text: string, url: string) {
  const encodedText = encodeURIComponent(`${title}: ${text} ${url}`);
  const encodedUrl = encodeURIComponent(url);

  return {
    whatsapp: `https://api.whatsapp.com/send?text=${encodedText}`,
    telegram: `https://t.me/share/url?url=${encodedUrl}&text=${encodeURIComponent(title)}`,
    twitter: `https://twitter.com/intent/tweet?text=${encodedText}`,
    facebook: `https://www.facebook.com/sharer/sharer.php?u=${encodedUrl}`
  };
}

// Age calculator from Date of Birth
export function getAgeRange(dobString?: string): string {
  if (!dobString) return 'Adult';
  try {
    const dob = new Date(dobString);
    const diffMs = Date.now() - dob.getTime();
    const ageDate = new Date(diffMs);
    const age = Math.abs(ageDate.getUTCFullYear() - 1970);
    if (age < 18) return 'Under 18';
    if (age <= 25) return '18 - 25 yrs';
    if (age <= 35) return '26 - 35 yrs';
    if (age <= 50) return '36 - 50 yrs';
    if (age <= 65) return '51 - 65 yrs';
    return 'Over 65 yrs';
  } catch {
    return 'Adult';
  }
}
