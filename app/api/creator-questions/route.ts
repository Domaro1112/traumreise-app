import { NextRequest, NextResponse, after } from 'next/server';
import { createServerClient } from '@/lib/supabase/server';
import { visitorHash, clientIp, classifyUserAgent } from '@/lib/click-filter';
import { validateQuestion, MAX_PER_HOUR, MAX_OPEN_PER_CREATOR } from '@/lib/creator-questions';
import { sendCreatorNewQuestion } from '@/lib/email';
import { creatorEmail, hubUrl } from '@/lib/creator-links';

export const dynamic = 'force-dynamic';

// POST – Besucher stellt einem Creator eine Frage („Frag …“).
// Öffentlich, ohne Anmeldung. Schutz: verstecktes Feld, Bot-Erkennung, Grenze je Gerät und Stunde.
export async function POST(request: NextRequest) {
  try {
    const body = await request.json().catch(() => ({})) as Record<string, unknown>;

    // Spam-Schutz: verstecktes Feld, das nur Bots ausfüllen → still „erfolgreich“
    if (typeof body.ape_hp === 'string' && body.ape_hp.trim()) return NextResponse.json({ success: true }, { status: 201 });
    const ua = request.headers.get('user-agent') ?? '';
    if (classifyUserAgent(ua).bot) return NextResponse.json({ success: true }, { status: 201 });

    const slug = typeof body.creator === 'string' && /^[a-z0-9-]{1,120}$/.test(body.creator) ? body.creator : null;
    if (!slug) return NextResponse.json({ error: 'Creator nicht gefunden.' }, { status: 400 });
    const v = validateQuestion({ question: body.question, name: body.name });
    if ('error' in v) return NextResponse.json({ error: v.error }, { status: 400 });

    const supabase = createServerClient();
    const { data: profile } = await supabase.from('creator_profiles')
      .select('id, display_name, slug, contact_email, application_id, onboarding_token')
      .eq('slug', slug).eq('status', 'published').maybeSingle();
    if (!profile) return NextResponse.json({ error: 'Creator nicht gefunden.' }, { status: 404 });

    // Beitrag nur, wenn er zu diesem Creator gehört und veröffentlicht ist
    let submission: { id: string; title: string } | null = null;
    if (typeof body.submission_id === 'string' && /^[0-9a-f-]{36}$/i.test(body.submission_id)) {
      const { data } = await supabase.from('creator_submissions').select('id, title')
        .eq('id', body.submission_id).eq('creator_profile_id', profile.id).eq('status', 'published').maybeSingle();
      submission = data ?? null;
    }

    // Grenze je Gerät (Tages-Hash aus IP und Browser, keine Klar-IP)
    const ipHash = visitorHash(clientIp(request.headers), ua);
    const hourAgo = new Date(Date.now() - 3600_000).toISOString();
    const { count: recent, error: tblErr } = await supabase.from('creator_questions')
      .select('id', { count: 'exact', head: true }).eq('ip_hash', ipHash).gt('created_at', hourAgo);
    if (tblErr) {
      if (/creator_questions/.test(tblErr.message)) return NextResponse.json({ error: 'Fragen sind gerade noch nicht möglich. Bitte versuch es später.' }, { status: 503 });
      throw tblErr;
    }
    if ((recent ?? 0) >= MAX_PER_HOUR) return NextResponse.json({ error: 'Du hast gerade schon einige Fragen gestellt. Bitte versuch es in einer Stunde noch einmal.' }, { status: 429 });

    const { count: open } = await supabase.from('creator_questions')
      .select('id', { count: 'exact', head: true }).eq('creator_profile_id', profile.id).eq('status', 'new');
    if ((open ?? 0) >= MAX_OPEN_PER_CREATOR) return NextResponse.json({ error: `${profile.display_name.split(' ')[0]} hat gerade viele offene Fragen. Bitte versuch es in ein paar Tagen noch einmal.` }, { status: 429 });

    // Gleiche Frage nicht doppelt
    const { data: dup } = await supabase.from('creator_questions').select('id')
      .eq('creator_profile_id', profile.id).eq('question', v.question).limit(1);
    if (dup?.length) return NextResponse.json({ success: true, duplicate: true }, { status: 201 });

    const { error } = await supabase.from('creator_questions').insert({
      creator_profile_id: profile.id,
      submission_id: submission?.id ?? null,
      question: v.question,
      asker_name: v.name,
      ip_hash: ipHash,
    });
    if (error) throw error;

    // E-Mail an den Creator – höchstens eine je 6 Stunden, damit viele Fragen nicht viele Mails auslösen
    after(async () => {
      try {
        if (!profile.onboarding_token) return;
        const since = new Date(Date.now() - 6 * 3600_000).toISOString();
        const { count } = await supabase.from('creator_questions').select('id', { count: 'exact', head: true })
          .eq('creator_profile_id', profile.id).gt('created_at', since);
        if ((count ?? 0) > 1) return;
        const email = await creatorEmail(profile);
        if (!email) return;
        const mail = await sendCreatorNewQuestion(email, profile.display_name, { question: v.question, context: submission?.title ?? null, hubUrl: hubUrl(profile.onboarding_token) });
        if (!mail.sent) console.error('[creator-questions] Mail nicht versendet:', mail.error);
      } catch (e) { console.error('[creator-questions] Mail-Fehler', e); }
    });

    return NextResponse.json({ success: true }, { status: 201 });
  } catch (err) {
    console.error('[creator-questions POST]', err);
    return NextResponse.json({ error: 'Ein Fehler ist aufgetreten. Bitte versuche es erneut.' }, { status: 500 });
  }
}
