-- ========================================================
-- RAKTDAAN / BLOODCONNECT - DEMO & SEED DATA
-- ========================================================

-- Insert Badges
INSERT INTO public.badges (id, code, name, description, icon) VALUES
('b1000000-0000-0000-0000-000000000001', 'FIRST_DONATION', 'First Life Saved', 'Awarded for recording your first voluntary blood donation.', 'HeartHandshake'),
('b1000000-0000-0000-0000-000000000002', 'HELPING_HAND', 'Helping Hand', 'Awarded for responding to a critical blood request in your area.', 'Activity'),
('b1000000-0000-0000-0000-000000000003', 'DONOR_3', 'Lifesaver (3+)', 'Recognized for completing 3 voluntary blood donations.', 'Award'),
('b1000000-0000-0000-0000-000000000004', 'DONOR_5', 'Community Hero (5+)', 'Recognized for completing 5 voluntary blood donations.', 'ShieldCheck'),
('b1000000-0000-0000-0000-000000000005', 'DONOR_10', 'Master Lifesaver (10+)', 'Elite recognition for 10+ voluntary blood donations.', 'Crown'),
('b1000000-0000-0000-0000-000000000006', 'VERIFIED_DONOR', 'Community Verified', 'Profile and identity verified by community moderators.', 'CheckCircle2')
ON CONFLICT (code) DO NOTHING;

-- Insert Blood Banks
INSERT INTO public.blood_banks (id, name, category, state, district, city, address, phone, email, website, opening_hours, is_verified) VALUES
('bb000000-0000-0000-0000-000000000001', 'Rotary Blood Centre & Regional Transfusion Center', 'Trust / Charitable', 'Rajasthan', 'Jaipur', 'Jaipur', 'Plot 4, Institutional Area, Jhalana Doongri', '+91 141 270 1234', 'rotarybloodjaipur@example.org', 'https://rotarybloodcenter.org', '24x7', true),
('bb000000-0000-0000-0000-000000000002', 'SMS Hospital Central Blood Bank', 'Government', 'Rajasthan', 'Jaipur', 'Jaipur', 'JLN Marg, Ashok Nagar, Jaipur', '+91 141 256 0291', 'smshospital@rajasthan.gov.in', 'https://smshospital.rajasthan.gov.in', '24x7', true),
('bb000000-0000-0000-0000-000000000003', 'AIIMS Blood Bank & Component Unit', 'Government', 'Delhi', 'New Delhi', 'New Delhi', 'Ansari Nagar, New Delhi', '+91 11 2658 8500', 'bloodbank@aiims.edu', 'https://aiims.edu', '24x7', true),
('bb000000-0000-0000-0000-000000000004', 'Red Cross Society Blood Bank', 'NGO / Red Cross', 'Maharashtra', 'Mumbai', 'Mumbai', '141 Bhagat Singh Road, Fort, Mumbai', '+91 22 2266 1515', 'mumbai@redcross.org', 'https://indianredcross.org', '24x7', true),
('bb000000-0000-0000-0000-000000000005', 'Narayana Health City Blood Center', 'Private Hospital', 'Karnataka', 'Bengaluru', 'Bengaluru', '258/A, Hosur Road, Bommasandra, Bengaluru', '+91 80 7122 2222', 'bloodbank.blr@narayanahealth.org', 'https://narayanahealth.org', '24x7', true)
ON CONFLICT (id) DO NOTHING;

-- Insert Announcements
INSERT INTO public.announcements (id, title, message, priority, target_audience, start_date, end_date, is_active) VALUES
('an000000-0000-0000-0000-000000000001', 'Urgent Need for O-Negative & AB-Negative Donors in Jaipur', 'Hospitals in Jaipur report a temporary deficit of O-Negative and AB-Negative blood units. Verified donors are requested to check nearby active requests.', 'URGENT', 'DONORS', CURRENT_DATE, CURRENT_DATE + INTERVAL '14 days', true),
('an000000-0000-0000-0000-000000000002', 'National Voluntary Blood Donation Drive Registration Open', 'Join community blood donation drives across major cities this weekend. Safe, hygienic, and medically supervised.', 'HIGH', 'ALL', CURRENT_DATE, CURRENT_DATE + INTERVAL '30 days', true)
ON CONFLICT (id) DO NOTHING;
