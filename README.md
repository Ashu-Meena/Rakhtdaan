# Raktdaan - BloodConnect Community Web Application

A modern, trustworthy, responsive, and **100% FREE-TO-RUN** blood donation community platform connecting people in need of blood with voluntary registered donors.

---

## Key Features

1. **Voluntary Donor Registration**: Register as a voluntary blood donor, set blood group, availability status, and privacy preferences.
2. **Hierarchical Location Search**: State -> District -> City -> Locality -> Pincode search without requiring expensive paid Google Maps APIs.
3. **Smart Donor Matching Algorithm**: Transparent ranking based on blood compatibility score (+50 exact/compatible blood group, +25 city, +15 district, +10 state, +10 verified, +10 active availability, +5 urgent flag).
4. **Blood Request System & Status Lifecycle**: Create requests with urgency levels (`NORMAL`, `URGENT`, `CRITICAL`), mandatory accuracy confirmation, and fulfillment tracking (`OPEN`, `RESPONSES_RECEIVED`, `DONOR_FOUND`, `PARTIALLY_FULFILLED`, `FULFILLED`, `CANCELLED`).
5. **Safe Connection Flow**: Privacy protection guarantee—requester sends connection request -> donor accepts -> contact details exchanged per privacy preferences -> safe in-app messaging unlocks.
6. **Real-time In-App Messaging**: Safe communication thread between connected donors and requesters with reporting & blocking support.
7. **Complete Admin Moderation Panel**: Donor verification, user suspension, blood request moderation, open report resolution, system announcement broadcasting, blood drive campaigns management, and blood bank directory editing.
8. **Voluntary Donation History & Badges**: Personal donation log and community lifesaver badges (*First Life Saved*, *Helping Hand*, *Community Hero*, *Verified Donor*).
9. **Blood Donation Drives & Blood Bank Directory**: Directory of verified regional blood banks and community donation drives.
10. **Educational & Safety Disclaimers**: Comprehensive medical eligibility guide with mandatory disclaimers emphasizing that the platform does not replace emergency medical services.
11. **Mobile-First UX & PWA Ready**: Mobile bottom navigation tab bar, touch-friendly components, responsive grid layout, and dark mode support.
12. **Zero Paid API Dependencies**: Built using open-source web technologies—no Twilio, SendGrid, paid maps, or payment gateways required.

---

## Tech Stack

- **Frontend**: Next.js 14 (App Router), React 18, TypeScript, Tailwind CSS, Lucide React Icons
- **Backend & Database**: PostgreSQL on Supabase, Supabase Auth, Row Level Security (RLS) policies, Realtime, Storage
- **Localization**: central dictionary structure (`src/lib/i18n/dict.ts`)
- **Hosting**: Free tier deployable on Vercel, Netlify, or Cloudflare Pages

---

## Project Structure

```
rakhtdaan/
├── public/
│   └── manifest.json          # PWA Manifest
├── supabase/
│   ├── schema.sql             # Full PostgreSQL Schema & RLS Policies
│   └── seed.sql               # Seed Script with Initial Badges & Blood Banks
├── src/
│   ├── app/
│   │   ├── admin/             # Protected Admin Moderation Portal
│   │   ├── blood-banks/       # Blood Bank Directory
│   │   ├── blood-requests/    # Requests Directory & Detail Pages
│   │   ├── campaigns/         # Blood Donation Drives
│   │   ├── community/         # Impact Metrics & Stories
│   │   ├── dashboard/         # Donor & Requester User Dashboard
│   │   ├── education/         # Eligibility & Medical Guide
│   │   ├── find-donors font/   # Smart Donor Search Directory
│   │   ├── messages font/     # Safe Realtime In-App Messaging
│   │   ├── privacy/           # Privacy Policy
│   │   ├── terms/             # Terms of Service
│   │   ├── globals.css        # Tailwind Global Styles
│   │   ├── layout.tsx         # Root Layout
│   │   ├── page.tsx           # Homepage & Hero
│   │   ├── robots.ts          # SEO Robots configuration
│   │   └── sitemap.ts         # Dynamic Sitemap generator
│   ├── components/
│   │   ├── admin/             # Admin Dashboard UI
│   │   ├── donors/            # Donor Cards & Filters
│   │   ├── layout/            # Navbar, Footer, MobileNav
│   │   ├── messaging/         # Chat Window
│   │   ├── notifications/     # Notification Center Popover
│   │   ├── requests/          # Request Cards & Modals
│   │   └── ui text/           # Reusable Badges, Modals, Tabs, ThemeToggle
│   ├── lib/
│   │   ├── auth-context.tsx   # Reactive State & Auth Engine
│   │   ├── constants.ts       # Blood Group Matrix & Location Dataset
│   │   ├── matching.ts        # Smart Donor Matching Algorithm
│   │   ├── storage.ts         # Pre-seeded Mock & Local Storage Fallback
│   │   ├── utils.ts           # Privacy Masks, Dates, Social Share URLs
│   │   └── supabase/          # Browser & Server Supabase Clients
│   └── types/
│       └── database.ts        # TypeScript Database Models
└── package.json
```

---

## Local Development Quickstart

1. **Clone & Install Dependencies**:
   ```bash
   npm install
   ```

2. **Run Local Development Server**:
   ```bash
   npm run dev
   ```
   Open `http://localhost:3000` in your browser.

*Note: Out of the box, the app runs in dual-engine mode with realistic pre-seeded data so you can instantly test donor searching, blood requests, safe connection requests, messaging, and admin controls!*

---

## Supabase Database Setup

When connecting your production Supabase project:

1. Create a free project at [supabase.com](https://supabase.com).
2. Go to **SQL Editor** in Supabase dashboard.
3. Paste and run `supabase/schema.sql` to create tables, indexes, and Row Level Security (RLS) policies.
4. Paste and run `supabase/seed.sql` to populate initial badges, announcements, and blood bank directory.
5. Create `.env.local` based on `.env.example`:
   ```env
   NEXT_PUBLIC_SUPABASE_URL=https://your-project-id.supabase.co
   NEXT_PUBLIC_SUPABASE_ANON_KEY=your-supabase-anon-key
   ```

---

## Production Verification Checklist

- [x] Authentication & Role persistence works
- [x] Hierarchical location filtering (State -> District -> City) works
- [x] Smart donor matching algorithm scores correctly
- [x] Blood request creation & emergency mode highlights work
- [x] Privacy controls mask donor details until connection request is accepted
- [x] In-app messaging functions properly
- [x] Admin dashboard user moderation, verification & report resolution work
- [x] Zero paid API dependencies
- [x] Responsive layout on mobile (320px+) and desktop
- [x] Dark mode toggle works
- [x] TypeScript compilation and production build pass

---

## License

Free & Open Source Humanitarian Software. Built for saving lives.
