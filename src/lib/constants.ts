// ========================================================
// RAKTDAAN / BLOODCONNECT - CONSTANTS & CONFIGURATION
// Free-to-Run Blood Donor Community Application
// ========================================================

export const APP_CONFIG = {
  name: "RakhtDaan",
  hindiName: "रक्तदान",
  fullTitle: "RakhtDaan - Free Blood Community",
  tagline: "One Donation Can Save a Life • एक रक्तदान, जीवन दान",
  description: "A simple, free platform connecting blood requesters with verified voluntary donors across India. Quick 1-tap call & WhatsApp support.",
  contactEmail: "support@rakhtdaan.org",
  version: "2.0.0",
  medicalDisclaimer: "Eligibility depends on medical guidelines. Always consult doctors or licensed blood banks. This platform connects voluntary donors and does not charge any money."
};

// --------------------------------------------------------
// EMERGENCY HELPLINES (INDIA 24x7)
// --------------------------------------------------------
export const EMERGENCY_HELPLINES = [
  {
    number: "108",
    title: "108 Ambulance",
    hindi: "एम्बुलेंस सेवा",
    description: "Toll-Free Emergency Medical Response",
    color: "bg-red-600 hover:bg-red-700 text-white"
  },
  {
    number: "104",
    title: "104 Blood Helpline",
    hindi: "रक्त सहायता हेल्पलाइन",
    description: "National Health & Blood Availability Info",
    color: "bg-amber-600 hover:bg-amber-700 text-white"
  },
  {
    number: "112",
    title: "112 National Emergency",
    hindi: "आपातकालीन नंबर",
    description: "All-in-One Police, Fire & Medical Emergency",
    color: "bg-zinc-800 hover:bg-zinc-900 text-white"
  }
];

// --------------------------------------------------------
// BLOOD GROUPS & COMPATIBILITY MATRIX
// --------------------------------------------------------
export type BloodGroup = 'A+' | 'A-' | 'B+' | 'B-' | 'AB+' | 'AB-' | 'O+' | 'O-';

export const BLOOD_GROUPS: BloodGroup[] = ['A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-'];

// Compatibility rule: key can receive blood from array of groups
export const BLOOD_COMPATIBILITY: Record<BloodGroup, BloodGroup[]> = {
  'A+': ['A+', 'A-', 'O+', 'O-'],
  'A-': ['A-', 'O-'],
  'B+': ['B+', 'B-', 'O+', 'O-'],
  'B-': ['B-', 'O-'],
  'AB+': ['A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-'], // Universal Recipient
  'AB-': ['AB-', 'A-', 'B-', 'O-'],
  'O+': ['O+', 'O-'],
  'O-': ['O-'] // Universal Donor
};

// Can donate to: key can give blood to array of groups
export const CAN_DONATE_TO: Record<BloodGroup, BloodGroup[]> = {
  'A+': ['A+', 'AB+'],
  'A-': ['A+', 'A-', 'AB+', 'AB-'],
  'B+': ['B+', 'AB+'],
  'B-': ['B+', 'B-', 'AB+', 'AB-'],
  'AB+': ['AB+'],
  'AB-': ['AB+', 'AB-'],
  'O+': ['O+', 'A+', 'B+', 'AB+'],
  'O-': ['A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-']
};

// --------------------------------------------------------
// URGENCY & STATUS DEFINITIONS
// --------------------------------------------------------
export const URGENCY_LEVELS = [
  { value: 'CRITICAL', label: 'Immediate / Today', hindi: 'तुरंत / आज ही चाहिए', color: 'bg-red-600 text-white' },
  { value: 'URGENT', label: 'Within 24 Hours', hindi: '24 घंटे के अंदर', color: 'bg-amber-500 text-white' },
  { value: 'NORMAL', label: 'Within 2-3 Days', hindi: '2-3 दिन में', color: 'bg-blue-600 text-white' }
] as const;

export const REQUEST_STATUSES = [
  { value: 'OPEN', label: 'Open' },
  { value: 'RESPONSES_RECEIVED', label: 'Responses Received' },
  { value: 'DONOR_FOUND', label: 'Donor Found' },
  { value: 'PARTIALLY_FULFILLED', label: 'Partially Fulfilled' },
  { value: 'FULFILLED', label: 'Fulfilled' },
  { value: 'CANCELLED', label: 'Cancelled' },
  { value: 'EXPIRED', label: 'Expired' }
] as const;

// --------------------------------------------------------
// POPULAR CITIES & LOCALITIES (EASY SINGLE LIST)
// --------------------------------------------------------
export const POPULAR_CITIES = [
  "Jaipur",
  "Jodhpur",
  "Udaipur",
  "Kota",
  "Ajmer",
  "Bikaner",
  "Alwar",
  "Sikar",
  "Delhi / NCR",
  "Gurugram",
  "Noida",
  "Lucknow",
  "Kanpur",
  "Varanasi",
  "Agra",
  "Prayagraj",
  "Patna",
  "Ranchi",
  "Bhopal",
  "Indore",
  "Mumbai",
  "Pune",
  "Nagpur",
  "Ahmedabad",
  "Surat",
  "Bengaluru",
  "Hyderabad",
  "Kolkata",
  "Chandigarh"
];

// --------------------------------------------------------
// HIERARCHICAL LOCATION DATASET (INDIA PRESET)
// --------------------------------------------------------
export interface LocationHierarchy {
  state: string;
  districts: {
    district: string;
    cities: string[];
  }[];
}

export const LOCATION_DATA: LocationHierarchy[] = [
  {
    state: "Rajasthan",
    districts: [
      { district: "Jaipur", cities: ["Jaipur", "Amer", "Sanganer", "Chomu", "Bagru", "Bassie", "Phulera"] },
      { district: "Jodhpur", cities: ["Jodhpur", "Luni", "Bilara", "Phalodi", "Osian"] },
      { district: "Udaipur", cities: ["Udaipur", "Mavli", "Salumbar", "Kherwara"] },
      { district: "Kota", cities: ["Kota", "Ramganj Mandi", "Sangod"] },
      { district: "Ajmer", cities: ["Ajmer", "Beawar", "Kishangarh", "Pushkar"] },
      { district: "Bikaner", cities: ["Bikaner", "Nokha", "Lunkaransar"] }
    ]
  },
  {
    state: "Delhi NCR",
    districts: [
      { district: "New Delhi", cities: ["Connaught Place", "Chanakyapuri", "Vasant Kunj", "Lajpat Nagar"] },
      { district: "South Delhi", cities: ["Saket", "Hauz Khas", "Greater Kailash", "Malviya Nagar"] },
      { district: "Gurugram", cities: ["Gurugram DLF", "Cyber City", "Sohna Road", "Manesar"] },
      { district: "Noida", cities: ["Noida Sector 18", "Noida Sector 62", "Greater Noida"] }
    ]
  },
  {
    state: "Uttar Pradesh",
    districts: [
      { district: "Lucknow", cities: ["Lucknow", "Hazratganj", "Gomti Nagar", "Alambagh"] },
      { district: "Kanpur", cities: ["Kanpur", "Kalyanpur", "Civil Lines"] },
      { district: "Varanasi", cities: ["Varanasi", "Lanka", "Cantonment"] },
      { district: "Agra", cities: ["Agra", "Tajganj", "Kamla Nagar"] }
    ]
  },
  {
    state: "Maharashtra",
    districts: [
      { district: "Mumbai City", cities: ["South Mumbai", "Dadar", "Bandra", "Andheri", "Borivali"] },
      { district: "Pune", cities: ["Pune City", "Pimpri-Chinchwad", "Hinjewadi", "Kothrud", "Hadapsar"] },
      { district: "Nagpur", cities: ["Nagpur", "Kamptee", "Hingna"] }
    ]
  },
  {
    state: "Madhya Pradesh",
    districts: [
      { district: "Bhopal", cities: ["Bhopal", "MP Nagar", "Kolar", "Arera Colony"] },
      { district: "Indore", cities: ["Indore", "Vijay Nagar", "Palasia", "Rajwada"] }
    ]
  },
  {
    state: "Bihar",
    districts: [
      { district: "Patna", cities: ["Patna", "Kankarbagh", "Boring Road", "Danapur"] },
      { district: "Gaya", cities: ["Gaya", "Bodh Gaya", "Tekari"] }
    ]
  },
  {
    state: "Karnataka",
    districts: [
      { district: "Bengaluru Urban", cities: ["Bengaluru", "Indiranagar", "Koramangala", "Whitefield", "Jayanagar", "HSR Layout"] },
      { district: "Mysuru", cities: ["Mysuru", "Hunsur", "Nanjangud"] }
    ]
  }
];

// --------------------------------------------------------
// REASON CATEGORIES FOR BLOOD REQUESTS
// --------------------------------------------------------
export const REASON_CATEGORIES = [
  "Accident / Trauma (दुर्घटना)",
  "Emergency Surgery (सर्जरी / ऑपरेशन)",
  "Childbirth / Delivery (प्रसव / डिलीवरी)",
  "Thalassemia / Anemia (थैलेसीमिया / एनीमिया)",
  "Dengue / Platelets (डेंगू / प्लेटलेट्स)",
  "Cancer Treatment (कैंसर इलाज)",
  "Other Medical Emergency (अन्य आपातकाल)"
];
