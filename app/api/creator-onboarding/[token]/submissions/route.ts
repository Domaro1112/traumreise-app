import { NextRequest, NextResponse } from 'next/server';
import { createServerClient } from '@/lib/supabase/server';
import { sendCreatorContentSubmittedNotification } from '@/lib/email';
import { normalizePartnerLinks, isMissingPartnerLinksColumn } from '@/lib/creator-partner-links';
import { consentAcceptedAt } from '@/lib/creator-consent-server';
import { normalizeExperience, experienceComplete } from '@/lib/creator-experience';

type Params = { params: Promise<{ token: string }> };

function slugify(str: string): string {
  return str
    .toLowerCase()
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .replace(/ä/g, 'ae').replace(/ö/g, 'oe').replace(/ü/g, 'ue').replace(/ß/g, 'ss')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 80);
}

async function resolveProfile(token: string) {
  const supabase = createServerClient();
  const { data } = await supabase
    .from('creator_profiles')
    .select('id, display_name, status, onboarding_token_expires_at')
    .eq('onboarding_token', token)
    .single();
  return data;
}

function tokenError(profile: { onboarding_token_expires_at?: string | null; status?: string } | null) {
  if (!profile) return 'Link nicht gefunden.';
  if (profile.status === 'archived') return 'Profil archiviert.';
  if (profile.status === 'published') return null; // freigegebene Creator behalten ihren Zugang
  if (!profile.onboarding_token_expires_at) return 'Link abgelaufen.';
  if (new Date(profile.onboarding_token_expires_at) < new Date()) return 'Link abgelaufen.';
  return null;
}

// GET /api/creator-onboarding/[token]/submissions
export async function GET(_req: NextRequest, { params }: Params) {
  const { token } = await params;
  if (!token || token.length < 32) return NextResponse.json({ error: 'Ungültiger Link.' }, { status: 400 });

  try {
    const profile = await resolveProfile(token);
    const err = tokenError(profile);
    if (err) return NextResponse.json({ error: err }, { status: err === 'Link nicht gefunden.' ? 404 : 410 });

    const supabase = createServerClient();
    const { data, error } = await supabase
      .from('creator_submissions')
      .select('*')
      .eq('creator_profile_id', profile!.id)
      .order('created_at', { ascending: false });

    if (error) throw error;
    return NextResponse.json({ submissions: data ?? [] });
  } catch (err) {
    console.error('[creator-submissions GET]', err);
    return NextResponse.json({ error: 'Fehler beim Laden.' }, { status: 500 });
  }
}

// POST /api/creator-onboarding/[token]/submissions
export async function POST(req: NextRequest, { params }: Params) {
  const { token } = await params;
  if (!token || token.length < 32) return NextResponse.json({ error: 'Ungültiger Link.' }, { status: 400 });

  try {
    const profile = await resolveProfile(token);
    const err = tokenError(profile);
    if (err) return NextResponse.json({ error: err }, { status: err === 'Link nicht gefunden.' ? 404 : 410 });

    const body = await req.json().catch(() => ({})) as Record<string, unknown>;
    const type = body.type as string;

    if (!['guide', 'tip', 'route'].includes(type)) {
      return NextResponse.json({ error: 'Ungültiger Typ. Erlaubt: guide, tip, route.' }, { status: 400 });
    }

    const title = typeof body.title === 'string' ? body.title.trim() : '';
    if (!title) return NextResponse.json({ error: 'Titel ist erforderlich.' }, { status: 400 });
    if (title.length > 220) return NextResponse.json({ error: 'Titel: max. 220 Zeichen.' }, { status: 400 });

    const supabase = createServerClient();

    // Unique slug
    const base = slugify(title);
    let slug = base;
    for (let i = 1; i <= 20; i++) {
      const { data: existing } = await supabase
        .from('creator_submissions')
        .select('id')
        .eq('slug', slug)
        .maybeSingle();
      if (!existing) break;
      slug = `${base}-${i}`;
    }

    const insert: Record<string, unknown> = {
      creator_profile_id: profile!.id,
      type,
      title,
      slug,
      excerpt:     typeof body.excerpt     === 'string' ? (body.excerpt.trim() || null)     : null,
      destination: typeof body.destination === 'string' ? (body.destination.trim() || null) : null,
      country:     typeof body.country     === 'string' ? (body.country.trim() || null)     : null,
      category:    typeof body.category    === 'string' ? (body.category.trim() || null)    : null,
      tags:        Array.isArray(body.tags)   ? (body.tags as string[]).map(String).filter(Boolean)   : [],
      images:      Array.isArray(body.images) ? (body.images as string[]).map(String).filter(Boolean) : [],
      content:     typeof body.content     === 'string' ? (body.content.trim() || null)  : null,
      route_data:  (body.route_data && typeof body.route_data === 'object') ? body.route_data : {},
      tip_data:    (body.tip_data   && typeof body.tip_data   === 'object') ? body.tip_data   : {},
      status:      'draft',
    };
    // „Zur Prüfung einreichen“ direkt beim ersten Speichern
    const submitNow = body.status === 'submitted';
    if (submitNow) {
      insert.status = 'submitted';
      insert.submitted_at = new Date().toISOString();
    }
    // Eigene Partnerlinks nur speichern, wenn der Creator die Zulässigkeit bestätigt hat (Nachweis in creator_consents).
    // Ohne Bestätigung bleiben gespeicherte Links unverändert, neue werden nicht übernommen.
    if (Array.isArray(body.partner_links)) {
      const links = normalizePartnerLinks(body.partner_links);
      if (links.length === 0 || await consentAcceptedAt(profile!.id, 'partner_links')) insert.partner_links = links;
    }
    // Erlebt-Siegel (beim Einreichen Pflicht: Reisezeit und Finanzierung)
    const experience = normalizeExperience(body.experience);
    if (submitNow && !experienceComplete(experience)) {
      return NextResponse.json({ error: 'Bitte gib beim Erlebt-Siegel an, wann du dort warst und wie die Reise bezahlt wurde.' }, { status: 400 });
    }
    if (body.experience !== undefined) insert.experience = experience;

    let { data, error: insertErr } = await supabase
      .from('creator_submissions')
      .insert(insert)
      .select()
      .single();
    // Spalte für Partnerlinks noch nicht angelegt: ohne Partnerlinks speichern
    if (insertErr && 'partner_links' in insert && isMissingPartnerLinksColumn(insertErr)) {
      delete insert.partner_links;
      ({ data, error: insertErr } = await supabase.from('creator_submissions').insert(insert).select().single());
    }
    // Spalte für das Erlebt-Siegel noch nicht angelegt: ohne speichern
    if (insertErr && 'experience' in insert && /experience/.test(insertErr.message ?? '')) {
      delete insert.experience;
      ({ data, error: insertErr } = await supabase.from('creator_submissions').insert(insert).select().single());
    }

    if (insertErr) throw insertErr;

    if (submitNow && data) {
      sendCreatorContentSubmittedNotification({
        creator_name:  profile!.display_name ?? '',
        content_type:  type,
        title:         title ?? '',
        destination:   (insert.destination as string | null) ?? null,
        submission_id: data.id,
        submitted_at:  insert.submitted_at as string,
      }).catch(e => console.error('[CONTENT_NOTIFY] Fire-and-forget error:', e));
    }

    return NextResponse.json({ submission: data }, { status: 201 });
  } catch (err) {
    console.error('[creator-submissions POST]', err);
    return NextResponse.json({ error: 'Fehler beim Erstellen.' }, { status: 500 });
  }
}
