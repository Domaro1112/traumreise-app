import { NextRequest, NextResponse } from 'next/server';
import { isAdminRequest } from '@/lib/admin-auth';
import { createServerClient } from '@/lib/supabase/server';
import { sendCreatorOnboardingLink, sendCreatorProfileLive } from '@/lib/email';
import { creatorEmail, hubUrl, onboardingUrl, profileUrl } from '@/lib/creator-links';

type Params = { params: Promise<{ id: string }> };

// POST /api/creator-profiles/[id]/send-link
// Schickt dem Creator seinen persönlichen Link: vor der Freigabe den
// Einrichtungslink, nach der Freigabe den Link zum Creator-Bereich.
export async function POST(request: NextRequest, { params }: Params) {
  if (!await isAdminRequest(request)) return NextResponse.json({ error: 'Nicht autorisiert.' }, { status: 401 });
  const { id } = await params;
  try {
    const supabase = createServerClient();
    const { data: p } = await supabase
      .from('creator_profiles')
      .select('id, display_name, slug, status, contact_email, application_id, onboarding_token, onboarding_token_expires_at')
      .eq('id', id)
      .single();
    if (!p) return NextResponse.json({ error: 'Profil nicht gefunden.' }, { status: 404 });
    if (!p.onboarding_token) return NextResponse.json({ error: 'Es gibt noch keinen Link. Bitte zuerst „Link erstellen“.' }, { status: 400 });
    if (p.status !== 'published' && p.onboarding_token_expires_at && new Date(p.onboarding_token_expires_at) < new Date()) {
      return NextResponse.json({ error: 'Der Link ist abgelaufen. Bitte zuerst „Neu erstellen“.' }, { status: 400 });
    }
    const email = await creatorEmail(p);
    if (!email) return NextResponse.json({ error: 'Keine E-Mail-Adresse hinterlegt. Bitte „Kontakt-E-Mail“ ausfüllen und speichern.' }, { status: 400 });

    const result = p.status === 'published'
      ? await sendCreatorProfileLive(email, p.display_name, profileUrl(p.slug), hubUrl(p.onboarding_token))
      : await sendCreatorOnboardingLink(email, p.display_name, onboardingUrl(p.onboarding_token), p.onboarding_token_expires_at);
    if (!result.sent) return NextResponse.json({ error: `Mail konnte nicht gesendet werden: ${result.error}` }, { status: 502 });
    return NextResponse.json({ success: true, email });
  } catch (err) {
    console.error('[creator-profiles send-link]', err);
    return NextResponse.json({ error: 'Fehler beim Senden.' }, { status: 500 });
  }
}
