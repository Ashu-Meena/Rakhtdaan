// ========================================================
// RAKTDAAN / BLOODCONNECT - INTERNATIONALIZATION DICTIONARY
// ========================================================

export const dictionary = {
  en: {
    app: {
      name: "Raktdaan",
      tagline: "One Donation Can Save a Life",
      findDonor: "Find a Donor",
      becomeDonor: "Become a Donor",
      createRequest: "Create Blood Request",
      emergencyNotice: "For life-threatening medical emergencies, always contact local emergency medical services or nearby hospital blood banks immediately."
    },
    nav: {
      home: "Home",
      findDonors: "Find Donors",
      requests: "Blood Requests",
      campaigns: "Blood Drives",
      bloodBanks: "Blood Banks",
      community: "Community",
      about: "About & Eligibility",
      dashboard: "Dashboard",
      profile: "Profile",
      messages: "Messages",
      admin: "Admin Moderation",
      login: "Log In",
      register: "Register"
    },
    hero: {
      headline: "One Donation Can Save a Life.",
      subheadline: "Find blood donors, respond to urgent requests, and become part of a transparent community dedicated to saving lives.",
      statDonors: "Registered Donors",
      statRequests: "Blood Requests",
      statConnections: "Successful Connections",
      statDonations: "Donations Recorded"
    },
    eligibility: {
      title: "Who Can Donate Blood?",
      disclaimer: "Eligibility to donate blood depends on applicable medical guidelines and individual health. Always follow advice from a qualified medical professional.",
      ruleAge: "Age between 18 and 65 years",
      ruleWeight: "Weight at least 45 kg (100 lbs)",
      ruleInterval: "At least 3 months gap since last whole blood donation",
      ruleHealth: "Must be in good general health with healthy hemoglobin level (>=12.5 g/dL)"
    }
  }
};

export type Language = 'en';

export function t(key: string, lang: Language = 'en'): string {
  const parts = key.split('.');
  let obj: Record<string, unknown> | unknown = dictionary[lang] || dictionary.en;
  for (const part of parts) {
    if (obj && typeof obj === 'object' && part in (obj as Record<string, unknown>)) {
      obj = (obj as Record<string, unknown>)[part];
    } else {
      return key;
    }
  }
  return typeof obj === 'string' ? obj : key;
}
