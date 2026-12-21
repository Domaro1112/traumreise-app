import { NextRequest, NextResponse } from 'next/server';
import { isAdminRequest } from '@/lib/admin-auth';
import { createServerClient } from '@/lib/supabase/server';
import { NOTIFY_SOURCES } from '@/lib/admin-notifications';

export const dynamic = 'force-dynamic';

type Item = { source: string; title: string; at: string; href: string };

// GET /api/admin/notifications?since_newsletter=…&since_leads=…&since_funnel=…
// Liefert je Bereich die Anzahl neuer Einträge und die letzten Einträge.
export async function GET(request: NextRequest) {
  if (!await isAdminRequest(request)) return NextResponse.json({ error: 'Nicht autorisiert.' }, { status: 401 });

  const supabase = createServerClient();
  const sp = request.nextUrl.searchParams;
  const weekAgo = new Date(Date.now() - 7 * 864e5).toISOString();
  const since = (key: string) => {
    const v = sp.get(`since_${key}`);
    const d = v ? new Date(v) : null;
    return d && !Number.isNaN(d.getTime()) ? d.toISOString() : weekAgo;
  };

  // Zählt Einträge; fehlt eine Tabelle, zählt der Bereich einfach 0
  async function count(table: string, apply: (q: any) => any) {
    try {
      const { count: c, error } = await apply(supabase.from(table).select('*', { count: 'exact', head: true }));
      return error ? 0 : (c ?? 0);
    } catch { return 0; }
  }
  async function latest(table: string, columns: string, apply: (q: any) => any, toItem: (r: any) => Item) {
    try {
      const { data, error } = await apply(supabase.from(table).select(columns)).limit(5);
      return error || !data ? [] : data.map(toItem);
    } catch { return []; }
  }

  const s = {
    newsletter: since('newsletter'),
    leads: since('leads'),
    funnel: since('funnel'),
  };

  // KI-Reisefinder: Ideen, die oft genug vorgeschlagen wurden (Schwelle im Admin)
  let ideaThreshold = 5;
  try {
    const { data } = await supabase.from('site_settings').select('ki_idea_threshold').eq('id', 'default').maybeSingle();
    if (data?.ki_idea_threshold) ideaThreshold = Number(data.ki_idea_threshold) || 5;
  } catch { /* Spalte fehlt noch */ }
  const nowIso = new Date().toISOString();
  const openIdeas = (q: any) => q.gte('times', ideaThreshold).or(`status.eq.new,and(status.eq.later,snooze_until.lt.${nowIso})`);

  const [contact, partner, application, profile, submission, newsletter, leads, funnel, feedback, awin, ideas, items] = await Promise.all([
    count('contact_inquiries',    q => q.eq('status', 'new')),
    count('partner_inquiries',    q => q.eq('status', 'new')),
    count('creator_applications', q => q.eq('status', 'new')),
    // Neue Profile zur Prüfung + eingereichte Änderungen an Live-Profilen
    Promise.all([
      count('creator_profiles',   q => q.eq('status', 'submitted')),
      count('creator_profiles',   q => q.neq('status', 'submitted').not('pending_submitted_at', 'is', null)),
      // Löschanträge, die noch nicht ausgeführt sind
      count('creator_profiles',   q => q.not('deletion_requested_at', 'is', null).is('deleted_at', null)),
    ]).then(([a, b, c]) => a + b + c),
    // Eingereichte Inhalte: Guides/Tipps/Routen und Videos zusammen
    Promise.all([
      count('creator_submissions', q => q.eq('status', 'submitted')),
      count('creator_videos',      q => q.eq('status', 'submitted')),
      count('creator_questions',   q => q.eq('status', 'answered')),
    ]).then(([a, b, c]) => a + b + c),
    count('newsletter_subscribers', q => q.eq('status', 'confirmed').gt('confirmed_at', s.newsletter)),
    count('travel_leads',         q => q.gt('created_at', s.leads)),
    count('travel_funnel_sessions', q => q.gt('created_at', s.funnel)),
    count('creator_feedback',     q => q.eq('status', 'new')),
    // Eigene Awin-ID eines Creators, die noch bestätigt werden muss
    count('creator_profiles',     q => q.not('awin_check_requested_at', 'is', null)),
    count('ki_destination_ideas', openIdeas),
    Promise.all([
      latest('contact_inquiries', 'name, subject, created_at', q => q.eq('status', 'new').order('created_at', { ascending: false }),
        r => ({ source: 'contact', title: `${r.name}: ${r.subject}`, at: r.created_at, href: '/admin/contact-inquiries' })),
      latest('partner_inquiries', 'name, company, created_at', q => q.eq('status', 'new').order('created_at', { ascending: false }),
        r => ({ source: 'partner', title: r.company ? `${r.company} (${r.name})` : r.name, at: r.created_at, href: '/admin/partner-inquiries' })),
      latest('creator_applications', 'name, creator_type, created_at', q => q.eq('status', 'new').order('created_at', { ascending: false }),
        r => ({ source: 'application', title: r.creator_type ? `${r.name} · ${r.creator_type}` : r.name, at: r.created_at, href: '/admin/creator-applications' })),
      latest('creator_profiles', 'id, display_name, updated_at', q => q.eq('status', 'submitted').order('updated_at', { ascending: false }),
        r => ({ source: 'profile', title: r.display_name, at: r.updated_at, href: `/admin/creator-profiles/${r.id}` })),
      latest('creator_profiles', 'id, display_name, pending_submitted_at', q => q.neq('status', 'submitted').not('pending_submitted_at', 'is', null).order('pending_submitted_at', { ascending: false }),
        r => ({ source: 'profile', title: `${r.display_name}: Änderungen eingereicht`, at: r.pending_submitted_at, href: `/admin/creator-profiles/${r.id}` })),
      latest('creator_submissions', 'title, created_at, updated_at', q => q.eq('status', 'submitted').order('updated_at', { ascending: false }),
        r => ({ source: 'submission', title: r.title, at: r.updated_at ?? r.created_at, href: '/admin/creator-submissions' })),
      latest('creator_videos', 'title, submitted_at', q => q.eq('status', 'submitted').order('submitted_at', { ascending: false }),
        r => ({ source: 'submission', title: `Video: ${r.title}`, at: r.submitted_at, href: '/admin/creator-submissions#videos' })),
      latest('creator_questions', 'question, answered_at', q => q.eq('status', 'answered').order('answered_at', { ascending: false }),
        r => ({ source: 'submission', title: `Antwort auf Frage: ${String(r.question).slice(0, 60)}`, at: r.answered_at, href: '/admin/creator-submissions#fragen' })),
      latest('newsletter_subscribers', 'email, confirmed_at', q => q.eq('status', 'confirmed').gt('confirmed_at', s.newsletter).order('confirmed_at', { ascending: false }),
        r => ({ source: 'newsletter', title: r.email, at: r.confirmed_at, href: '/admin/newsletter' })),
      latest('travel_leads', 'email, created_at', q => q.gt('created_at', s.leads).order('created_at', { ascending: false }),
        r => ({ source: 'leads', title: r.email, at: r.created_at, href: '/admin/leads' })),
      latest('creator_profiles', 'id, display_name, deletion_requested_at', q => q.not('deletion_requested_at', 'is', null).is('deleted_at', null).order('deletion_requested_at', { ascending: false }),
        r => ({ source: 'profile', title: `${r.display_name}: Löschung beantragt`, at: r.deletion_requested_at, href: `/admin/creator-profiles/${r.id}` })),
      latest('creator_feedback', 'kind, message, created_at', q => q.eq('status', 'new').order('created_at', { ascending: false }),
        r => ({ source: 'feedback', title: String(r.message).slice(0, 70), at: r.created_at, href: '/admin/creator-feedback' })),
      latest('creator_profiles', 'display_name, awin_check_requested_at', q => q.not('awin_check_requested_at', 'is', null).order('awin_check_requested_at', { ascending: false }),
        r => ({ source: 'awin', title: `${r.display_name}: eigene Awin-ID prüfen`, at: r.awin_check_requested_at, href: '/admin/creator-programm' })),
      latest('ki_destination_ideas', 'destination, country, times, last_seen', q => openIdeas(q).order('last_seen', { ascending: false }),
        r => ({ source: 'ideas', title: `Reiseziel-Idee: ${r.destination} (${r.country}), ${r.times}× vorgeschlagen`, at: r.last_seen, href: '/admin/ki-reisefinder' })),
    ]).then(groups => groups.flat().filter(i => i.at).sort((a, b) => (a.at < b.at ? 1 : -1)).slice(0, 12)),
  ]);

  const counts: Record<string, number> = { contact, partner, application, profile, submission, newsletter, leads, funnel, feedback, awin, ideas };
  const sources = NOTIFY_SOURCES.map(src => ({ ...src, count: counts[src.key] ?? 0 }));
  const total = sources.reduce((n, src) => n + src.count, 0);

  return NextResponse.json({ total, sources, items, checkedAt: new Date().toISOString() }, { headers: { 'Cache-Control': 'no-store' } });
}
