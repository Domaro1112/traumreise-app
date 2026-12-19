import { NextRequest, NextResponse, after } from 'next/server';
import { createServerClient } from '@/lib/supabase/server';
import { profileByHubToken } from '@/lib/creator-program';
import { uploadCreatorFeedbackImage } from '@/lib/supabase/storage-creator';
import { sendCreatorAdminNotice } from '@/lib/email';
import { validateFeedback, kindOf, FEEDBACK_MAX_PER_DAY, SCREENSHOT_MAX_BYTES } from '@/lib/creator-feedback';

export const dynamic = 'force-dynamic';
type Ctx = { params: Promise<{ token: string }> };

const FIELDS = 'id, kind, message, screenshot_url, status, admin_reply, replied_at, created_at';
const missing = (msg: string) => /creator_feedback|schema cache|does not exist/i.test(msg);

// GET – eigene Einsendungen
export async function GET(_request: NextRequest, { params }: Ctx) {
  const { token } = await params;
  const profile = await profileByHubToken(token).catch(() => null);
  if (!profile) return NextResponse.json({ error: 'Nicht gefunden.' }, { status: 404 });
  const { data, error } = await createServerClient().from('creator_feedback').select(FIELDS)
    .eq('creator_profile_id', profile.id).order('created_at', { ascending: false }).limit(50);
  if (error) return NextResponse.json({ items: [], missing: missing(error.message) });
  return NextResponse.json({ items: data ?? [] }, { headers: { 'Cache-Control': 'no-store' } });
}

// POST (multipart) – kind, message, screenshot (optional)
export async function POST(request: NextRequest, { params }: Ctx) {
  const { token } = await params;
  const profile = await profileByHubToken(token).catch(() => null);
  if (!profile) return NextResponse.json({ error: 'Nicht gefunden.' }, { status: 404 });

  let form: FormData;
  try { form = await request.formData(); } catch { return NextResponse.json({ error: 'Ungültige Anfrage.' }, { status: 400 }); }
  const kind = String(form.get('kind') ?? '');
  const message = String(form.get('message') ?? '').trim();
  const err = validateFeedback({ kind, message });
  if (err) return NextResponse.json({ error: err }, { status: 400 });

  const supabase = createServerClient();
  const dayAgo = new Date(Date.now() - 864e5).toISOString();
  const { count, error: cErr } = await supabase.from('creator_feedback').select('id', { count: 'exact', head: true })
    .eq('creator_profile_id', profile.id).gt('created_at', dayAgo);
  if (cErr && missing(cErr.message)) return NextResponse.json({ error: 'Feedback ist gleich verfügbar – bitte versuch es etwas später noch einmal.' }, { status: 503 });
  if ((count ?? 0) >= FEEDBACK_MAX_PER_DAY) return NextResponse.json({ error: 'Danke für so viel Feedback! Für heute ist das Maximum erreicht – morgen geht es weiter.' }, { status: 429 });

  // Screenshot: prüfen, verkleinern und dabei Metadaten (z. B. Standort) entfernen
  let shot: { url: string | null; path: string } | null = null;
  const file = form.get('screenshot');
  if (file && typeof file === 'object' && 'arrayBuffer' in file && (file as File).size > 0) {
    const f = file as File;
    if (f.size > SCREENSHOT_MAX_BYTES) return NextResponse.json({ error: 'Der Screenshot ist zu groß (höchstens 6 MB).' }, { status: 400 });
    let out: Buffer;
    try {
      const { default: sharp } = await import('sharp');
      out = await sharp(Buffer.from(await f.arrayBuffer()), { failOn: 'error' })
        .rotate().resize({ width: 1600, height: 3200, fit: 'inside', withoutEnlargement: true })
        .jpeg({ quality: 82 }).toBuffer();
    } catch {
      return NextResponse.json({ error: 'Der Screenshot konnte nicht gelesen werden. Bitte nutze ein JPG-, PNG- oder WebP-Bild.' }, { status: 400 });
    }
    try {
      shot = await uploadCreatorFeedbackImage(out, 'image/jpeg', 'jpg', profile.id);
    } catch (e) {
      console.error('[creator feedback upload]', e);
      return NextResponse.json({ error: 'Der Screenshot konnte gerade nicht gespeichert werden. Schick dein Feedback gern ohne Bild oder versuch es später noch einmal.' }, { status: 502 });
    }
  }

  const { data, error } = await supabase.from('creator_feedback').insert({
    creator_profile_id: profile.id, kind, message,
    screenshot_url: shot?.url ?? null, screenshot_path: shot?.path ?? null,
  }).select(FIELDS).single();
  if (error) return NextResponse.json({ error: 'Das hat leider nicht geklappt. Bitte versuch es später noch einmal.' }, { status: 500 });

  after(async () => {
    try {
      await sendCreatorAdminNotice({
        subject: `${kindOf(kind).label} von ${profile.display_name}`,
        title: `Neues Creator-Feedback: ${kindOf(kind).label}`,
        intro: `${profile.display_name} hat dir über den Creator-Bereich geschrieben.`,
        rows: [['Creator', profile.display_name], ['Art', kindOf(kind).label], ['Nachricht', message], ['Screenshot', shot?.url ? 'angehängt (im Admin ansehen)' : null]],
        href: '/admin/creator-feedback',
        button: 'Im Admin beantworten',
      });
    } catch (e) { console.error('[creator feedback mail]', e); }
  });

  return NextResponse.json({ item: data });
}
