import { NextResponse } from 'next/server';
import { createServerSupabaseClient } from '@/lib/supabase/server';

export async function GET(request: Request) {
  const { searchParams, origin } = new URL(request.url);
  const code = searchParams.get('code');
  const rawNext = searchParams.get('next') || '/dashboard';
  const safeNext = rawNext.startsWith('/') && !rawNext.startsWith('//') ? rawNext : '/dashboard';
  const oauthError = searchParams.get('error_description') || searchParams.get('error');

  if (oauthError) {
    return NextResponse.redirect(`${origin}/login?error=${encodeURIComponent(oauthError)}`);
  }

  if (!code) {
    return NextResponse.redirect(`${origin}/login?error=${encodeURIComponent('Missing authentication code from Google.')}`);
  }

  const supabase = await createServerSupabaseClient();
  if (!supabase) {
    return NextResponse.redirect(`${origin}/login?error=${encodeURIComponent('Supabase is not configured.')}`);
  }

  const { data, error } = await supabase.auth.exchangeCodeForSession(code);

  if (error || !data?.user) {
    const msg = error?.message || 'Unable to complete Google sign-in.';
    return NextResponse.redirect(`${origin}/login?error=${encodeURIComponent(msg)}`);
  }

  // Ensure a matching row exists in public.profiles for first-time Google OAuth users
  try {
    const authUser = data.user;
    const { data: existingProfile } = await supabase
      .from('profiles')
      .select('id')
      .eq('id', authUser.id)
      .maybeSingle();

    if (!existingProfile) {
      const meta = authUser.user_metadata || {};
      const email = (authUser.email || '').toLowerCase();
      const fullName =
        (meta.full_name as string) ||
        (meta.name as string) ||
        (email ? email.split('@')[0] : 'RakhtDaan User');
      const avatarUrl =
        (meta.avatar_url as string) ||
        (meta.picture as string) ||
        null;
      const now = new Date().toISOString();

      await supabase.from('profiles').upsert([{
        id: authUser.id,
        full_name: fullName,
        email,
        phone: (meta.phone as string) || null,
        role: 'user',
        state: 'Rajasthan',
        district: 'Jaipur',
        city: 'Jaipur',
        avatar_url: avatarUrl,
        created_at: now,
        updated_at: now,
      }]);
    }
  } catch {
    // Client-side AuthProvider also ensures profile creation as a fallback
  }

  return NextResponse.redirect(`${origin}${safeNext}`);
}
