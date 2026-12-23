-- ========================================================
-- RAKTDAAN - ONE-CLICK ROLE ACCOUNTS SEED SCRIPT
-- Creates pre-confirmed Supabase Auth + Profile accounts
-- for all 6 user roles so you can test every workflow.
--
-- Default password for all 6 test accounts: Rakhtdaan@2026
-- IMPORTANT: Delete or change passwords before public launch.
-- ========================================================

CREATE EXTENSION IF NOT EXISTS pgcrypto WITH SCHEMA extensions;

DO $$
DECLARE
  v_password_hash TEXT := extensions.crypt('Rakhtdaan@2026', extensions.gen_salt('bf'));
  v_now TIMESTAMPTZ := NOW();

  v_roles RECORD;
  v_existing_uid UUID;
  v_uid UUID;
  v_bank_id UUID := 'bb000000-0000-0000-0000-000000000010';
  v_inv_id  UUID := '11000000-0000-0000-0000-000000000010';
BEGIN
  FOR v_roles IN
    SELECT * FROM (VALUES
      ('c1000000-0000-0000-0000-000000000001'::UUID, 'user@rakhtdaan.org',       'Aarav Mehta (User)',            'user',        '+91 98290 10001'),
      ('c1000000-0000-0000-0000-000000000002'::UUID, 'donor@rakhtdaan.org',      'Rohan Sharma (Donor)',          'donor',       '+91 98290 10002'),
      ('c1000000-0000-0000-0000-000000000003'::UUID, 'bloodbank@rakhtdaan.org',  'Jaipur City Blood Bank',        'blood_bank',  '+91 141 270 1003'),
      ('c1000000-0000-0000-0000-000000000004'::UUID, 'moderator@rakhtdaan.org',  'Meera Nair (Moderator)',        'moderator',   '+91 98290 10004'),
      ('c1000000-0000-0000-0000-000000000005'::UUID, 'admin@rakhtdaan.org',      'Dr. Vikram Sethi (Admin)',      'admin',       '+91 98290 10005'),
      ('c1000000-0000-0000-0000-000000000006'::UUID, 'superadmin@rakhtdaan.org', 'RakhtDaan Super Admin',         'super_admin', '+91 98290 10006')
    ) AS t(preset_id, email, full_name, app_role, phone)
  LOOP
    SELECT id INTO v_existing_uid FROM auth.users WHERE email = v_roles.email LIMIT 1;

    IF v_existing_uid IS NULL THEN
      v_uid := v_roles.preset_id;

      INSERT INTO auth.users (
        instance_id,
        id,
        aud,
        role,
        email,
        encrypted_password,
        email_confirmed_at,
        confirmation_token,
        recovery_token,
        email_change_token_new,
        email_change,
        raw_app_meta_data,
        raw_user_meta_data,
        created_at,
        updated_at,
        is_sso_user
      ) VALUES (
        '00000000-0000-0000-0000-000000000000',
        v_uid,
        'authenticated',
        'authenticated',
        v_roles.email,
        v_password_hash,
        v_now,
        '',
        '',
        '',
        '',
        jsonb_build_object('provider', 'email', 'providers', ARRAY['email']),
        jsonb_build_object('full_name', v_roles.full_name, 'phone', v_roles.phone, 'role', v_roles.app_role),
        v_now,
        v_now,
        false
      );

      INSERT INTO auth.identities (
        id,
        user_id,
        identity_data,
        provider,
        provider_id,
        last_sign_in_at,
        created_at,
        updated_at
      ) VALUES (
        gen_random_uuid(),
        v_uid,
        jsonb_build_object('sub', v_uid::text, 'email', v_roles.email, 'email_verified', true, 'phone_verified', false),
        'email',
        v_uid::text,
        v_now,
        v_now,
        v_now
      )
      ON CONFLICT DO NOTHING;
    ELSE
      v_uid := v_existing_uid;
      UPDATE auth.users
      SET encrypted_password = v_password_hash,
          email_confirmed_at = COALESCE(email_confirmed_at, v_now),
          updated_at = v_now
      WHERE id = v_uid;
    END IF;

    -- Upsert public.profiles row
    INSERT INTO public.profiles (
      id, full_name, email, phone, gender, role, state, district, city, locality, pincode, created_at, updated_at
    ) VALUES (
      v_uid,
      v_roles.full_name,
      v_roles.email,
      v_roles.phone,
      'Not Specified',
      v_roles.app_role,
      'Rajasthan',
      'Jaipur',
      'Jaipur',
      'Malviya Nagar',
      '302017',
      v_now,
      v_now
    )
    ON CONFLICT (id) DO UPDATE SET
      role = EXCLUDED.role,
      full_name = EXCLUDED.full_name,
      phone = EXCLUDED.phone,
      updated_at = v_now;

    -- Create linked donor profile for 'donor' role
    IF v_roles.app_role = 'donor' THEN
      INSERT INTO public.donor_profiles (
        id, blood_group, availability_status, total_donations, verification_status, verification_type,
        preferred_contact_method, bio, languages, privacy_show_locality, privacy_show_phone,
        privacy_allow_requests, privacy_show_public, privacy_urgent_opt_in
      ) VALUES (
        v_uid, 'O+', 'AVAILABLE', 3, 'VERIFIED', 'COMMUNITY',
        'IN_APP', 'Voluntary O+ donor available in Jaipur for emergencies.', ARRAY['English', 'Hindi'],
        true, true, true, true, true
      )
      ON CONFLICT (id) DO NOTHING;
    END IF;

    -- Create linked blood bank + inventory for 'blood_bank' role
    IF v_roles.app_role = 'blood_bank' THEN
      INSERT INTO public.blood_banks (
        id, user_id, name, category, license_number, state, district, city, address, phone, email, opening_hours, is_verified
      ) VALUES (
        v_bank_id, v_uid, 'Jaipur City Blood Bank', 'Government', 'RJ/BB/2026/001',
        'Rajasthan', 'Jaipur', 'Jaipur', 'JLN Marg, Malviya Nagar, Jaipur',
        v_roles.phone, v_roles.email, '24x7', true
      )
      ON CONFLICT (id) DO UPDATE SET user_id = v_uid;

      INSERT INTO public.blood_bank_inventories (
        id, blood_bank_id, stock_a_pos, stock_a_neg, stock_b_pos, stock_b_neg,
        stock_ab_pos, stock_ab_neg, stock_o_pos, stock_o_neg,
        stock_whole_blood, stock_platelets_sdp, stock_ffp
      ) VALUES (
        v_inv_id, v_bank_id, 15, 3, 20, 2, 7, 1, 28, 5, 14, 10, 12
      )
      ON CONFLICT (blood_bank_id) DO NOTHING;
    END IF;
  END LOOP;

  -- Ensure your primary Gmail stays admin
  UPDATE public.profiles SET role = 'admin' WHERE email = 'ashumeena2420@gmail.com';
END $$;
