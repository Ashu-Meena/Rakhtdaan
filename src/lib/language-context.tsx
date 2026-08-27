'use client';

import React, { createContext, useContext, useSyncExternalStore, useCallback } from 'react';

export type Language = 'en' | 'hi';

const subscribeLanguage = (callback: () => void) => {
  if (typeof window === 'undefined') return () => {};
  window.addEventListener('storage', callback);
  window.addEventListener('raktdaan_lang_change', callback);
  return () => {
    window.removeEventListener('storage', callback);
    window.removeEventListener('raktdaan_lang_change', callback);
  };
};

const getLanguageSnapshot = (): Language => {
  if (typeof window === 'undefined') return 'en';
  try {
    const saved = localStorage.getItem('rakhtdaan_lang');
    if (saved === 'hi' || saved === 'en') return saved;
    return 'en';
  } catch {
    return 'en';
  }
};

const getLanguageServerSnapshot = (): Language => 'en';

export const translations = {
  en: {
    // Brand
    brandName: "RakhtDaan",
    tagline: "One Donation Can Save a Life",
    freeCommunity: "100% Free Blood Community",
    
    // Helplines
    emergencyBannerTitle: "24x7 Emergency Helplines:",
    ambulance108: "108 (Ambulance)",
    bloodHelpline104: "104 (Blood Bank)",
    emergency112: "112 (Emergency)",
    call108: "Call 108",
    call104: "Call 104",
    
    // Navigation
    home: "Home",
    findDonors: "Find Donors",
    bloodRequests: "Blood Requests",
    needBlood: "Need Blood?",
    logIn: "Log In",
    register: "Register",
    account: "Account",
    dashboard: "Dashboard",
    logout: "Log Out",
    
    // Hero
    heroTitle: "One Blood Donor Can Save a Life.",
    heroSubtitle: "Find verified blood donors in your area or post an urgent blood requirement for a hospital.",
    
    // Action Tiles
    needBloodTitle: "Need Blood?",
    needBloodDesc: "Post patient requirement in 30 seconds to alert nearby voluntary donors.",
    needBloodBtn: "Create Request",
    
    findDonorsTitle: "Find Donors",
    findDonorsDesc: "Search donors by blood group & city and call or WhatsApp directly.",
    findDonorsBtn: "Search Donors",
    
    donateBloodTitle: "Donate Blood",
    donateBloodDesc: "Register your phone number to help someone in emergency in your village/city.",
    donateBloodBtn: "Join Community",
    
    // Blood Group Strip
    selectBloodGroup: "Tap Blood Group to Find Donors Instantly:",
    searchShort: "Search",
    whoCanGive: "Who can give to whom?",
    allGroups: "All Groups",
    all: "All",
    
    // Helplines section
    hotlinesTitle: "Emergency Medical Hotlines (24x7)",
    hotlinesDesc: "Direct toll-free numbers for urgent hospital ambulance and government blood banks.",
    
    // Live requests
    urgentRequestsTitle: "Emergency Patient Requirements",
    viewAll: "View All",
    unitsNeeded: "Unit(s) Needed",
    callNow: "Call Now",
    whatsapp: "WhatsApp",
    shareWhatsApp: "Share in WhatsApp Groups",
    callAttendant: "Call Attendant Now",
    forwardWhatsApp: "Forward to WhatsApp Groups",
    criticalBadge: "CRITICAL EMERGENCY",
    urgentBadge: "URGENT (24 Hours)",
    normalBadge: "Within 2-3 Days",
    
    // 3-step guide
    superEasy: "Super Easy 3 Steps",
    howItWorks: "How RakhtDaan Works",
    howItWorksSub: "No complicated steps. Connect directly with donors in your area.",
    step1Title: "1. Select Blood Group",
    step1Desc: "Choose the required blood group (A+, B+, O+, etc.) and your city or district.",
    step2Title: "2. Direct Call / WhatsApp",
    step2Desc: "Click 'Call' or 'WhatsApp' to immediately talk to nearby voluntary donors.",
    step3Title: "3. Save a Life at Hospital",
    step3Desc: "The donor visits the licensed blood bank to donate blood safely.",
    
    // Eligibility
    eligibilityTitle: "Who Can Donate Blood?",
    eligibilitySub: "Basic eligibility criteria for voluntary blood donors.",
    chartBtn: "Blood Compatibility Chart",
    ageLimit: "18 - 65 Years",
    ageLabel: "Age Limit",
    minWeight: "≥ 45 kg",
    weightLabel: "Minimum Weight",
    interval: "Every 3 Months",
    intervalLabel: "Donation Interval",
    hemoglobin: "≥ 12.5 g/dL",
    hemoLabel: "Hemoglobin",
    
    // Find Donors Page
    findDonorsHeader: "Find Voluntary Blood Donors",
    findDonorsSub: "Directly call or WhatsApp verified blood donors in your city. 100% voluntary and free.",
    foundDonorsCount: "Found {count} available voluntary donor(s)",
    forGroup: "for group",
    inCity: "in",
    oneTapCallWhatsApp: "1-Tap Call & WhatsApp",
    clearFilter: "Clear Filters",
    step1SelectGroup: "1. Select Blood Group:",
    cityVillageLabel: "2. City, Town or Village:",
    cityPlaceholder: "Type city or area name (e.g. Jaipur, Jodhpur, Lucknow)...",
    popularCities: "Popular Cities",
    callDonor: "Call Donor",
    chatWhatsApp: "WhatsApp",
    availableToday: "Available",
    urgentOnlyBadge: "Urgent Only",
    verifiedBadge: "Verified Donor",
    noDonorsFound: "No Donors Found for this Search",
    noDonorsDesc: "Try selecting 'All' blood groups or clear the city filter to see nearby donors.",
    viewAllDonorsBtn: "View All Available Donors",
    
    // Create Request Modal
    requestModalTitle: "Request Blood",
    requestModalSub: "Fill simple details in 30 seconds to alert nearby voluntary donors immediately.",
    patientNameLabel: "1. Patient Name *",
    patientNamePlaceholder: "e.g. Ramesh Kumar",
    bloodGroupNeededLabel: "2. Blood Group Needed *",
    unitsLabel: "3. Units Needed (Bottles) *",
    urgencyLabel: "Urgency Level *",
    urgencyCritical: "Immediate Emergency (Today)",
    urgencyUrgent: "Urgent (Within 24 Hours)",
    urgencyNormal: "Normal (Within 2-3 Days)",
    hospitalLabel: "4. Hospital / Blood Bank Name *",
    hospitalPlaceholder: "e.g. SMS Hospital, Ward 4",
    cityLabel: "City / Village *",
    cityModalPlaceholder: "e.g. Jaipur, Jodhpur, Kota",
    phoneLabel: "5. Contact Mobile Number *",
    phonePlaceholder: "10-digit mobile number for donor to call",
    noteLabel: "Any Other Note (Optional):",
    notePlaceholder: "e.g. Please call anytime 24x7",
    cancel: "Cancel",
    publishRequest: "Publish Blood Request",
    
    // Blood requests page
    postRequirementBtn: "Post Requirement",
    filterByGroup: "Filter by Blood Group:",
    urgencyFilterLabel: "Urgency:",
    allUrgencies: "All Urgencies",
    criticalOnly: "Critical Only",
    urgent24h: "Urgent (24h)",
    normalDays: "Normal",
    noRequestsFound: "No Blood Requests Matching this Filter",
    noRequestsDesc: "There are currently no active emergency requests matching your selected criteria.",
    postNewRequest: "Post a Blood Request",
    backToRequests: "Back to All Requests",
    
    // Register Page
    registerTitle: "Register as Blood Donor",
    registerSub: "Takes only 30 seconds to join and save lives.",
    yourNameLabel: "1. Your Full Name *",
    yourNamePlaceholder: "e.g. Rahul Sharma",
    yourPhoneLabel: "2. Mobile Phone Number *",
    yourPhonePlaceholder: "10-digit phone number (e.g. 9876543210)",
    selectBloodGroupLabel: "3. Select Blood Group *",
    yourCityLabel: "4. City / Town / Village *",
    yourCityPlaceholder: "e.g. Jaipur, Jodhpur, Udaipur",
    readyToDonate: "I am ready to donate blood in emergency",
    completeRegister: "Complete Registration",
    alreadyRegistered: "Already registered?",
    logInHere: "Log In Here",
    
    // Login Page
    loginTitle: "Log In",
    loginSub: "Access your RakhtDaan donor account & manage blood requests.",
    quickDemoLogin: "1-Click Quick Demo Login:",
    donorLoginBtn: "Donor Login",
    adminLoginBtn: "Admin Login",
    phoneOrEmailLabel: "Mobile Number or Email",
    phoneOrEmailPlaceholder: "Enter 10-digit mobile number or email",
    loginSubmit: "Log In",
    newToApp: "New to RakhtDaan?",
    registerHere: "Register Here",
    
    // Blood Banks Page
    bloodBanksNav: "Blood Banks",
    bloodBanksTitle: "Verified Blood Banks & Real-Time Stock",
    bloodBanksSub: "Directory of licensed government, charitable trust, and Red Cross blood centers showing real-time available stock units.",
    registerBloodBankBtn: "Register Blood Bank",
    filterByStock: "Filter Blood Banks by Required Group Stock:",
    allBloodGroups: "All Blood Groups",
    availableGroupUnits: "{bg} Available",
    filterByCity: "Filter by City / Location:",
    allCities: "All Cities",
    nearMe: "Near Me",
    noBanksFound: "No Blood Banks Matching Filters",
    noBanksDesc: "Try selecting a different blood group or expanding your location search.",
    unitsStock: "Units in Stock",
    viewOnMap: "View Map",
    callCenter: "Call Center",
    verifiedCenterBadge: "Verified Center",
    
    // Campaigns Page
    campaignsNav: "Blood Drives",
    campaignsTitle: "Blood Donation Drives & Community Camps",
    campaignsSub: "Join upcoming voluntary blood donation camps organized by recognized hospitals and NGOs.",
    registerForDrive: "Register for Blood Drive",
    alreadyRsvp: "✓ Registered",
    driveDate: "Date & Time",
    driveLocation: "Location",
    organizedBy: "Organized By",
    targetUnits: "Target Units",
    attendingCount: "Attending",
    noCampaigns: "No Upcoming Blood Drives",
    noCampaignsSub: "Check back later for newly scheduled community donation camps.",
    
    // Education Page
    educationNav: "Eligibility & Guide",
    educationTitle: "Blood Donation Guidelines & Eligibility",
    educationSub: "Everything you need to know about eligibility, safety, and why your voluntary donation matters.",
    quizTitle: "Instant Eligibility Checker",
    quizSub: "Answer 4 quick medical questions to check if you are eligible to donate blood today.",
    checkEligibility: "Check Eligibility",
    eligibleResult: "You Are Eligible to Donate Blood!",
    ineligibleResult: "You May Not Be Eligible Right Now",
    findDonorsCTA: "Find Donors Near You",
    registerDonorCTA: "Register as Donor",
    
    // Dashboard Page
    dashboardTitle: "Donor & Account Dashboard",
    welcomeBack: "Welcome back",
    availabilityStatus: "Emergency Availability Status",
    availableNow: "Available to Donate",
    unavailableNow: "Temporarily Unavailable",
    urgentOnlyStatus: "Urgent Emergencies Only",
    myActiveRequests: "My Active Blood Requests",
    donationHistory: "My Voluntary Donation Records",
    recordNewDonation: "Record a Donation",
    manageStock: "Manage Blood Bank Stock",
    editProfile: "Edit Profile",
    
    // Messages Page
    messagesNav: "Messages",
    messagesTitle: "Direct Chats & Connections",
    noConversations: "No Active Conversations",
    noConversationsSub: "When you connect with a donor or requester, your chat will appear here.",
    typeMessage: "Type your message...",
    sendBtn: "Send",
    
    // Community Page
    communityNav: "Community",
    communityTitle: "Lifesavers Community & Stories",
    communitySub: "Read inspiring real-life voluntary donor stories and platform impact statistics.",
    impactNumbers: "Platform Impact",
    donorStories: "Donor Stories",
    frequentlyAsked: "Frequently Asked Questions",
    
    // Admin Page
    adminPortal: "Moderation & Administration",
    manageUsers: "Manage Users",
    verifyDonors: "Verify Donors",
    reportsQueue: "Reports Queue",
    broadcastAlert: "Broadcast Announcement",
    
    // Role Badges & CTAs
    manageMyStock: "Manage My Blood Bank Stock",
    hospitalBadge: "Hospital / Blood Bank",
    donorBadge: "Verified Donor",
    adminBadge: "Administrator",
    updateStockBtn: "Update Stock",
    adminPortalBtn: "Admin Portal",
    
    // Footer
    emergencyHelpFooter: "Need Emergency Medical or Blood Help?",
    emergencyHelpSub: "Call free national toll-free helplines immediately if in urgent need of an ambulance or blood units.",
    quickActionsFooter: "Quick Actions",
    donorInfoFooter: "Donor Guidelines",
    privacyTrustFooter: "Privacy & Trust",
    privacyText: "We never sell or distribute your contact details. Voluntary donors can choose to be reached via Direct Call or WhatsApp.",
    disclaimerFooter: "MEDICAL DISCLAIMER: Eligibility depends on medical guidelines. Always consult doctors or licensed blood banks. This platform connects voluntary donors and does not charge any money."
  },
  hi: {
    // Brand
    brandName: "रक्तदान",
    tagline: "एक रक्तदान, जीवन दान",
    freeCommunity: "100% नि:शुल्क रक्तदाता सेवा",
    
    // Helplines
    emergencyBannerTitle: "24 घंटे आपातकालीन नंबर:",
    ambulance108: "108 (एम्बुलेंस)",
    bloodHelpline104: "104 (ब्लड बैंक)",
    emergency112: "112 (आपातकाल)",
    call108: "108 पर कॉल करें",
    call104: "104 पर कॉल करें",
    
    // Navigation
    home: "होम",
    findDonors: "रक्तदाता खोजें",
    bloodRequests: "रक्त अनुरोध",
    needBlood: "खून चाहिए?",
    logIn: "लॉग इन",
    register: "रजिस्टर",
    account: "प्रोफ़ाइल",
    dashboard: "डैशबोर्ड",
    logout: "लॉग आउट",
    
    // Hero
    heroTitle: "एक रक्तदान किसी की जान बचा सकता है।",
    heroSubtitle: "अपने क्षेत्र में सत्यापित रक्तदाताओं को खोजें या अस्पताल के लिए आपातकालीन रक्त की मांग दर्ज करें।",
    
    // Action Tiles
    needBloodTitle: "खून चाहिए?",
    needBloodDesc: "30 सेकंड में मरीज की जरूरत दर्ज करें ताकि नजदीकी रक्तदाताओं को तुरंत सूचना मिल सके।",
    needBloodBtn: "अनुरोध दर्ज करें",
    
    findDonorsTitle: "रक्तदाता खोजें",
    findDonorsDesc: "ब्लड ग्रुप और शहर से रक्तदाताओं को ढूंढें और सीधे फोन या व्हाट्सएप पर बात करें।",
    findDonorsBtn: "रक्तदाता खोजें",
    
    donateBloodTitle: "रक्तदान करें",
    donateBloodDesc: "अपने शहर या गाँव में किसी जरूरतमंद की मदद के लिए अपना नंबर रजिस्टर करें।",
    donateBloodBtn: "रक्तदाता बनें",
    
    // Blood Group Strip
    selectBloodGroup: "ब्लड ग्रुप चुनकर तुरंत रक्तदाता खोजें:",
    searchShort: "खोजें",
    whoCanGive: "कौन किसे रक्त दे सकता है?",
    allGroups: "सभी ग्रुप",
    all: "सभी",
    
    // Helplines section
    hotlinesTitle: "आपातकालीन स्वास्थ्य हेल्पलाइन (24 घंटे)",
    hotlinesDesc: "अस्पताल, एम्बुलेंस और सरकारी ब्लड बैंक के लिए टोल-फ्री हेल्पलाइन नंबर।",
    
    // Live requests
    urgentRequestsTitle: "आपातकालीन मरीज की जरूरतें",
    viewAll: "सभी देखें",
    unitsNeeded: "यूनिट की जरूरत",
    callNow: "फोन करें",
    whatsapp: "व्हाट्सएप",
    shareWhatsApp: "व्हाट्सएप ग्रुप में शेयर करें",
    callAttendant: "मरीज के तीमारदार को कॉल करें",
    forwardWhatsApp: "व्हाट्सएप ग्रुप में भेजें",
    criticalBadge: "तुरंत आवश्यक (Critical)",
    urgentBadge: "24 घंटे में आवश्यक (Urgent)",
    normalBadge: "2-3 दिन में आवश्यक (Normal)",
    
    // 3-step guide
    superEasy: "बहुत आसान प्रक्रिया",
    howItWorks: "रक्तदान कैसे काम करता है?",
    howItWorksSub: "कोई जटिल प्रक्रिया नहीं। अपने नजदीकी रक्तदाता से सीधे संपर्क करें।",
    step1Title: "1. ब्लड ग्रुप चुनें",
    step1Desc: "जरूरी ब्लड ग्रुप (A+, B+, O+, आदि) और अपना शहर या गाँव चुनें।",
    step2Title: "2. सीधे कॉल या व्हाट्सएप करें",
    step2Desc: "'कॉल करें' या 'व्हाट्सएप' बटन दबाकर नजदीकी रक्तदाता से सीधे बात करें।",
    step3Title: "3. अस्पताल में रक्तदान",
    step3Desc: "रक्तदाता अधिकृत ब्लड बैंक पहुंचकर सुरक्षित रक्तदान करके जान बचाते हैं।",
    
    // Eligibility
    eligibilityTitle: "कौन रक्तदान कर सकता है?",
    eligibilitySub: "स्वैच्छिक रक्तदाताओं के लिए बुनियादी स्वास्थ्य योग्यता।",
    chartBtn: "रक्त मिलान चार्ट (Compatibility)",
    ageLimit: "18 से 65 वर्ष",
    ageLabel: "उम्र सीमा",
    minWeight: "45 किलोग्राम या अधिक",
    weightLabel: "न्यूनतम वजन",
    interval: "हर 3 महीने में",
    intervalLabel: "रक्तदान का अंतराल",
    hemoglobin: "12.5 g/dL या अधिक",
    hemoLabel: "हीमोग्लोबिन",
    
    // Find Donors Page
    findDonorsHeader: "स्वैच्छिक रक्तदाता खोजें",
    findDonorsSub: "अपने शहर के सत्यापित रक्तदाताओं को सीधे कॉल या व्हाट्सएप करें। पूर्णतः निःशुल्क।",
    foundDonorsCount: "{count} उपलब्ध स्वैच्छिक रक्तदाता मिले",
    forGroup: "ब्लड ग्रुप के लिए",
    inCity: "स्थान:",
    oneTapCallWhatsApp: "1-क्लिक कॉल और व्हाट्सएप",
    clearFilter: "फ़िल्टर हटाएं",
    step1SelectGroup: "1. ब्लड ग्रुप चुनें:",
    cityVillageLabel: "2. शहर, कस्बा या गाँव:",
    cityPlaceholder: "शहर या क्षेत्र का नाम लिखें (जैसे जयपुर, जोधपुर, लखनऊ)...",
    popularCities: "प्रमुख शहर",
    callDonor: "कॉल करें",
    chatWhatsApp: "व्हाट्सएप",
    availableToday: "आज उपलब्ध",
    urgentOnlyBadge: "केवल आपातकाल",
    verifiedBadge: "सत्यापित रक्तदाता",
    noDonorsFound: "इस खोज के लिए कोई रक्तदाता नहीं मिला",
    noDonorsDesc: "'सभी' ब्लड ग्रुप चुनें या शहर फ़िल्टर हटाकर नजदीकी रक्तदाता देखें।",
    viewAllDonorsBtn: "सभी उपलब्ध रक्तदाता देखें",
    
    // Create Request Modal
    requestModalTitle: "खून की जरूरत दर्ज करें",
    requestModalSub: "30 सेकंड में आसान विवरण भरें ताकि नजदीकी रक्तदाता तुरंत मदद कर सकें।",
    patientNameLabel: "1. मरीज का पूरा नाम *",
    patientNamePlaceholder: "जैसे रमेश कुमार",
    bloodGroupNeededLabel: "2. कौन सा ब्लड ग्रुप चाहिए? *",
    unitsLabel: "3. कितनी यूनिट चाहिए? *",
    urgencyLabel: "प्राथमिकता (कितनी जल्दी चाहिए)? *",
    urgencyCritical: "तुरंत / आज ही चाहिए (Critical)",
    urgencyUrgent: "24 घंटे के अंदर (Urgent)",
    urgencyNormal: "2-3 दिन में (Normal)",
    hospitalLabel: "4. अस्पताल या ब्लड बैंक का नाम *",
    hospitalPlaceholder: "जैसे एसएमएस अस्पताल, वार्ड 4",
    cityLabel: "शहर या गाँव *",
    cityModalPlaceholder: "जैसे जयपुर, जोधपुर, कोटा",
    phoneLabel: "5. संपर्क मोबाइल नंबर *",
    phonePlaceholder: "10 अंकों का फोन नंबर",
    noteLabel: "अन्य जानकारी (वैकल्पिक):",
    notePlaceholder: "जैसे 24 घंटे में कभी भी कॉल कर सकते हैं",
    cancel: "रद्द करें",
    publishRequest: "अनुरोध प्रकाशित करें",
    
    // Blood requests page
    postRequirementBtn: "खून की जरूरत दर्ज करें",
    filterByGroup: "ब्लड ग्रुप चुनें:",
    urgencyFilterLabel: "प्राथमिकता:",
    allUrgencies: "सभी प्राथमिकताएं",
    criticalOnly: "केवल तुरंत (Critical)",
    urgent24h: "24 घंटे के अंदर",
    normalDays: "सामान्य (2-3 दिन)",
    noRequestsFound: "इस फ़िल्टर के अनुसार कोई रक्त अनुरोध नहीं मिला",
    noRequestsDesc: "वर्तमान में इस श्रेणी में कोई सक्रिय रक्त अनुरोध उपलब्ध नहीं है।",
    postNewRequest: "नया अनुरोध दर्ज करें",
    backToRequests: "सभी अनुरोधों पर वापस जाएं",
    
    // Register Page
    registerTitle: "रक्तदाता के रूप में जुड़ें",
    registerSub: "रक्तदान करने के लिए सिर्फ 30 सेकंड में पंजीकरण करें।",
    yourNameLabel: "1. आपका पूरा नाम *",
    yourNamePlaceholder: "जैसे राहुल शर्मा",
    yourPhoneLabel: "2. मोबाइल नंबर *",
    yourPhonePlaceholder: "10 अंकों का फोन नंबर (जैसे 9876543210)",
    selectBloodGroupLabel: "3. ब्लड ग्रुप चुनें *",
    yourCityLabel: "4. शहर या गाँव *",
    yourCityPlaceholder: "जैसे जयपुर, जोधपुर, उदयपुर",
    readyToDonate: "मैं आपातकाल में रक्तदान करने को तैयार हूँ",
    completeRegister: "पंजीकरण पूरा करें",
    alreadyRegistered: "पहले से खाता है?",
    logInHere: "लॉग इन करें",
    
    // Login Page
    loginTitle: "लॉग इन करें",
    loginSub: "अपने रक्तदान खाते में प्रवेश करें और अनुरोध प्रबंधित करें।",
    quickDemoLogin: "1-क्लिक डेमो लॉगिन:",
    donorLoginBtn: "रक्तदाता लॉगिन",
    adminLoginBtn: "एडमिन लॉगिन",
    phoneOrEmailLabel: "मोबाइल नंबर या ईमेल",
    phoneOrEmailPlaceholder: "10 अंकों का मोबाइल नंबर या ईमेल लिखें",
    loginSubmit: "लॉग इन करें",
    newToApp: "नए उपयोगकर्ता हैं?",
    registerHere: "नया खाता बनाएं",
    
    // Blood Banks Page
    bloodBanksNav: "ब्लड बैंक",
    bloodBanksTitle: "सत्यापित ब्लड बैंक और लाइव स्टॉक",
    bloodBanksSub: "सरकारी, चैरिटेबल और रेड क्रॉस ब्लड बैंकों की सूची और उपलब्ध रक्त यूनिट।",
    registerBloodBankBtn: "ब्लड बैंक पंजीकृत करें",
    filterByStock: "आवश्यक ब्लड ग्रुप के अनुसार फ़िल्टर करें:",
    allBloodGroups: "सभी ब्लड ग्रुप",
    availableGroupUnits: "{bg} उपलब्ध",
    filterByCity: "शहर या स्थान से खोजें:",
    allCities: "सभी शहर",
    nearMe: "नजदीकी खोजें",
    noBanksFound: "इस फ़िल्टर के लिए कोई ब्लड बैंक नहीं मिला",
    noBanksDesc: "अन्य ब्लड ग्रुप चुनें या स्थान बदलकर देखें।",
    unitsStock: "उपलब्ध यूनिट",
    viewOnMap: "मैप देखें",
    callCenter: "कॉल करें",
    verifiedCenterBadge: "सत्यापित केंद्र",
    
    // Campaigns Page
    campaignsNav: "रक्तदान शिविर",
    campaignsTitle: "रक्तदान शिविर एवं अभियान",
    campaignsSub: "अपने क्षेत्र में आयोजित होने वाले आगामी रक्तदान शिविरों में भाग लें।",
    registerForDrive: "शिविर में भाग लें",
    alreadyRsvp: "✓ पंजीकृत",
    driveDate: "दिनांक एवं समय",
    driveLocation: "स्थान",
    organizedBy: "आयोजक",
    targetUnits: "लक्ष्य",
    attendingCount: "रजिस्टर हुए",
    noCampaigns: "कोई आगामी शिविर नहीं है",
    noCampaignsSub: "नए रक्तदान शिविरों की जानकारी के लिए पुनः देखें।",
    
    // Education Page
    educationNav: "योग्यता व नियम",
    educationTitle: "रक्तदान दिशानिर्देश व पात्रता",
    educationSub: "रक्तदान करने से पहले आवश्यक महत्वपूर्ण चिकित्सीय जानकारी।",
    quizTitle: "रक्तदान पात्रता जांचें",
    quizSub: "4 आसान सवालों के जवाब देकर जानें कि क्या आप आज रक्तदान कर सकते हैं।",
    checkEligibility: "पात्रता जांचें",
    eligibleResult: "आप रक्तदान के लिए योग्य हैं!",
    ineligibleResult: "आप अभी रक्तदान के लिए पात्र नहीं हैं",
    findDonorsCTA: "नजदीकी रक्तदाता खोजें",
    registerDonorCTA: "रक्तदाता के रूप में जुड़ें",
    
    // Dashboard Page
    dashboardTitle: "रक्तदाता एवं खाता डैशबोर्ड",
    welcomeBack: "स्वागत है",
    availabilityStatus: "आपातकालीन उपलब्धता स्थिति",
    availableNow: "रक्तदान के लिए उपलब्ध",
    unavailableNow: "अस्थायी रूप से अनुपलब्ध",
    urgentOnlyStatus: "केवल आपातकाल में उपलब्ध",
    myActiveRequests: "मेरे रक्त अनुरोध",
    donationHistory: "रक्तदान इतिहास",
    recordNewDonation: "रक्तदान दर्ज करें",
    manageStock: "स्टॉक प्रबंधित करें",
    editProfile: "प्रोफ़ाइल संपादित करें",
    
    // Messages Page
    messagesNav: "संदेश",
    messagesTitle: "सीधे संदेश एवं संपर्क",
    noConversations: "कोई सक्रिय बातचीत नहीं है",
    noConversationsSub: "जब आप किसी रक्तदाता या तीमारदार से संपर्क करेंगे, तो संदेश यहाँ दिखाई देंगे।",
    typeMessage: "अपना संदेश लिखें...",
    sendBtn: "भेजें",
    
    // Community Page
    communityNav: "समुदाय",
    communityTitle: "रक्तदाता समुदाय व कहानियां",
    communitySub: "रक्तदाताओं की प्रेरक कहानियां और समुदाय का योगदान।",
    impactNumbers: "समुदाय का प्रभाव",
    donorStories: "रक्तदाताओं की कहानियां",
    frequentlyAsked: "अक्सर पूछे जाने वाले प्रश्न",
    
    // Admin Page
    adminPortal: "प्रबंधन व मॉडरेशन",
    manageUsers: "उपयोगकर्ता प्रबंधित करें",
    verifyDonors: "रक्तदाता सत्यापित करें",
    reportsQueue: "शिकायत निवारण",
    broadcastAlert: "सार्वजनिक सूचना जारी करें",
    
    // Role Badges & CTAs
    manageMyStock: "मेरे ब्लड बैंक का स्टॉक संभालें",
    hospitalBadge: "अस्पताल / ब्लड बैंक",
    donorBadge: "सत्यापित रक्तदाता",
    adminBadge: "एडमिनिस्ट्रेटर",
    updateStockBtn: "स्टॉक अपडेट करें",
    adminPortalBtn: "एडमिन पोर्टल",
    
    // Footer
    emergencyHelpFooter: "आपातकालीन चिकित्सा या रक्त सहायता चाहिए?",
    emergencyHelpSub: "यदि एम्बुलेंस या रक्त की तत्काल आवश्यकता हो, तो टोल-फ्री राष्ट्रीय हेल्पलाइन पर कॉल करें।",
    quickActionsFooter: "मुख्य कार्य",
    donorInfoFooter: "रक्तदाता दिशानिर्देश",
    privacyTrustFooter: "गोपनीयता और सुरक्षा",
    privacyText: "हम आपकी संपर्क जानकारी किसी को नहीं बेचते। स्वैच्छिक रक्तदाताओं से सीधे कॉल या व्हाट्सएप द्वारा संपर्क किया जा सकता है।",
    disclaimerFooter: "चिकित्सीय अस्वीकरण: रक्तदान की पात्रता स्वास्थ्य नियमों पर निर्भर करती है। हमेशा अधिकृत डॉक्टर या ब्लड बैंक की सलाह लें। यह मंच पूरी तरह निःशुल्क है।"
  }
};

interface LanguageContextType {
  language: Language;
  setLanguage: (lang: Language) => void;
  t: (key: keyof typeof translations['en'], params?: Record<string, string | number>) => string;
}

const LanguageContext = createContext<LanguageContextType | undefined>(undefined);

export function LanguageProvider({ children }: { children: React.ReactNode }) {
  const language = useSyncExternalStore(
    subscribeLanguage,
    getLanguageSnapshot,
    getLanguageServerSnapshot
  );

  const setLanguage = useCallback((lang: Language) => {
    try {
      localStorage.setItem('rakhtdaan_lang', lang);
      window.dispatchEvent(new Event('raktdaan_lang_change'));
    } catch {
      // ignore
    }
  }, []);

  const t = useCallback((key: keyof typeof translations['en'], params?: Record<string, string | number>): string => {
    const dict = translations[language] || translations.en;
    let str = dict[key] || translations.en[key] || (key as string);
    if (params) {
      Object.entries(params).forEach(([k, v]) => {
        str = str.replace(`{${k}}`, String(v));
      });
    }
    return str;
  }, [language]);

  return (
    <LanguageContext.Provider value={{ language, setLanguage, t }}>
      {children}
    </LanguageContext.Provider>
  );
}

export function useLanguage() {
  const context = useContext(LanguageContext);
  if (!context) {
    throw new Error('useLanguage must be used within a LanguageProvider');
  }
  return context;
}
