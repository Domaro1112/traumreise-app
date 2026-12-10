import {
  MapPin, FileText, Users, TrendingUp, Zap, Edit3, Star, BadgeCheck, PenLine,
} from 'lucide-react';
import Link from 'next/link';
import AdminStatCard from '@/components/admin/AdminStatCard';
import QuickLinksSection from '@/components/admin/QuickLinksSection';
import { listDestinationsAdmin } from '@/repositories/destinations-cms';
import { listBlogAdmin } from '@/repositories/blog-cms';
import { createServerClient } from '@/lib/supabase/server';
import { berlinStartOfDay } from '@/lib/berlin-time';

export const metadata = {
  title: 'Dashboard | ApeAround Admin',
};

const STATUS_BADGE = {
  published: { bg: '#ECFDF5', color: '#059669', label: 'Veröffentlicht' },
  draft:     { bg: '#FEF9EC', color: '#D97706', label: 'Entwurf'        },
  archived:  { bg: '#F1F5F9', color: '#64748B', label: 'Archiviert'     },
};

export default async function AdminDashboard() {
  let destinations = [];
  let articles = null; // null = Fehlerfall, [] = erfolgreich aber leer
  let creatorTotal          = 0;
  let creatorNew            = 0;
  let profilePublished      = 0;
  let profileDraft          = 0;
  let profileSubmitted      = 0;
  let profileTotal          = 0;
  let contentPublished      = 0;
  let contentSubmitted      = 0;
  let contentTotal          = 0;
  // Analytics counters
  let newsletterCount = 0;
  let contactCount    = 0;
  let affiliateTotal  = 0;
  let affiliateToday  = 0;
  let funnelTotal     = 0;
  let funnelToday     = 0;
  let funnelSingle    = 0;

  try {
    destinations = await listDestinationsAdmin();
  } catch { /* Supabase not yet available */ }
  try {
    articles = await listBlogAdmin();
  } catch { /* Supabase not yet available */ }
  try {
    const supabase = createServerClient();
    const [
      { count: total }, { count: newCount },
      { count: profPub }, { count: profDraft }, { count: profSub }, { count: profTotal },
      { count: contPub }, { count: contSub }, { count: contTotal },
    ] = await Promise.all([
      supabase.from('creator_applications').select('*', { count: 'exact', head: true }),
      supabase.from('creator_applications').select('*', { count: 'exact', head: true }).eq('status', 'new'),
      supabase.from('creator_profiles').select('*', { count: 'exact', head: true }).eq('status', 'published'),
      supabase.from('creator_profiles').select('*', { count: 'exact', head: true }).eq('status', 'draft'),
      supabase.from('creator_profiles').select('*', { count: 'exact', head: true }).eq('status', 'submitted'),
      supabase.from('creator_profiles').select('*', { count: 'exact', head: true }),
      supabase.from('creator_submissions').select('*', { count: 'exact', head: true }).eq('status', 'published'),
      supabase.from('creator_submissions').select('*', { count: 'exact', head: true }).eq('status', 'submitted'),
      supabase.from('creator_submissions').select('*', { count: 'exact', head: true }),
    ]);
    creatorTotal      = total     ?? 0;
    creatorNew        = newCount  ?? 0;
    profilePublished  = profPub   ?? 0;
    profileDraft      = profDraft ?? 0;
    profileSubmitted  = profSub   ?? 0;
    profileTotal      = profTotal ?? 0;
    contentPublished  = contPub   ?? 0;
    contentSubmitted  = contSub   ?? 0;
    contentTotal      = contTotal ?? 0;
  } catch { /* Tabellen noch nicht angelegt */ }
  try {
    const supabase = createServerClient();
    const todayStart = berlinStartOfDay();
    const todayISO = todayStart.toISOString();
    const [
      { count: nlCount },
      { count: ciCount },
      { count: affAll },
      { count: affDay },
      { count: fsAll },
      { count: fsDay },
      { count: fsSingle },
    ] = await Promise.all([
      supabase.from('newsletter_subscribers').select('*', { count: 'exact', head: true }),
      supabase.from('contact_inquiries').select('*', { count: 'exact', head: true }),
      supabase.from('affiliate_clicks').select('*', { count: 'exact', head: true }),
      supabase.from('affiliate_clicks').select('*', { count: 'exact', head: true }).gte('created_at', todayISO),
      supabase.from('travel_funnel_sessions').select('*', { count: 'exact', head: true }),
      supabase.from('travel_funnel_sessions').select('*', { count: 'exact', head: true }).gte('created_at', todayISO),
      supabase.from('travel_funnel_sessions').select('*', { count: 'exact', head: true }).eq('funnel_type', 'single_parent'),
    ]);
    newsletterCount = nlCount  ?? 0;
    contactCount    = ciCount  ?? 0;
    affiliateTotal  = affAll   ?? 0;
    affiliateToday  = affDay   ?? 0;
    // Nur echte Klicks (ohne Bots, Doppelklicks, eigene Klicks) – falls der Klick-Filter aktiv ist
    const [realAll, realDay] = await Promise.all([
      supabase.from('affiliate_clicks').select('*', { count: 'exact', head: true }).eq('is_bot', false),
      supabase.from('affiliate_clicks').select('*', { count: 'exact', head: true }).eq('is_bot', false).gte('created_at', todayISO),
    ]);
    if (!realAll.error && !realDay.error) {
      affiliateTotal = realAll.count ?? 0;
      affiliateToday = realDay.count ?? 0;
    }
    funnelTotal     = fsAll    ?? 0;
    funnelToday     = fsDay    ?? 0;
    funnelSingle    = fsSingle ?? 0;
  } catch { /* Analytics-Tabellen noch nicht verfügbar */ }

  const totalDests         = destinations.length;
  const publishedCount     = destinations.filter(d => d.status === 'published').length;
  const draftCount         = destinations.filter(d => d.status === 'draft').length;

  const blogAvailable      = articles !== null;
  const totalBlog          = blogAvailable ? articles.length : null;
  const publishedBlog      = blogAvailable ? articles.filter(a => a.status === 'published').length : null;
  const draftBlog          = blogAvailable ? articles.filter(a => a.status === 'draft').length : null;
  const archivedBlog       = blogAvailable ? articles.filter(a => a.status === 'archived').length : null;

  const totalFeedbacks     = blogAvailable ? articles.reduce((s, a) => s + (a.helpful_count ?? 0) + (a.not_helpful_count ?? 0), 0) : 0;
  const totalHelpful       = blogAvailable ? articles.reduce((s, a) => s + (a.helpful_count ?? 0), 0) : 0;
  const avgScore           = totalFeedbacks > 0 ? Math.round((totalHelpful / totalFeedbacks) * 100) : null;

  const blogSubtitle = blogAvailable
    ? [
        `${publishedBlog} veröffentlicht · ${draftBlog} Entwürfe · ${archivedBlog} archiviert`,
        totalFeedbacks > 0 ? `${totalFeedbacks} Feedbacks · Ø ${avgScore} % hilfreich` : null,
      ].filter(Boolean).join(' · ')
    : 'Daten nicht verfügbar';

  const STAT_CARDS = [
    {
      title:    'Reiseziele',
      value:    String(totalDests || '–'),
      subtitle: `${publishedCount} veröffentlicht · ${draftCount} Entwürfe`,
      icon:     MapPin,
      color:    '#0EA5E9',
      bgColor:  '#EFF6FF',
    },
    {
      title:    'Blogartikel',
      value:    blogAvailable ? String(totalBlog) : '–',
      subtitle: blogSubtitle,
      icon:     FileText,
      color:    '#7C3AED',
      bgColor:  '#F5F3FF',
    },
    {
      title:    'Leads',
      value:    String((newsletterCount + contactCount + creatorTotal) || '–'),
      subtitle: `Newsletter: ${newsletterCount} · Kontakt: ${contactCount} · Bewerbungen: ${creatorTotal}`,
      icon:     Users,
      color:    '#059669',
      bgColor:  '#ECFDF5',
      href:     '/admin/leads',
    },
    {
      title:    'Affiliate-Klicks',
      value:    String(affiliateTotal || '–'),
      subtitle: `Heute: ${affiliateToday}`,
      icon:     TrendingUp,
      color:    '#D97706',
      bgColor:  '#FFFBEB',
      href:     '/admin/affiliate-clicks',
    },
    {
      title:    'Funnel-Nutzungen',
      value:    String(funnelTotal || '–'),
      subtitle: `Heute: ${funnelToday} · Alleinerziehend: ${funnelSingle}`,
      icon:     Zap,
      color:    '#0891B2',
      bgColor:  '#ECFEFF',
      href:     '/admin/funnel-nutzungen',
    },
    {
      title:    'Offene Entwürfe',
      value:    String(draftCount || '–'),
      subtitle: 'Im CMS bearbeitbar',
      icon:     Edit3,
      color:    '#E2001A',
      bgColor:  '#FEF2F2',
    },
    {
      title:    'Creator-Bewerbungen',
      value:    String(creatorNew || '–'),
      subtitle: `${creatorTotal} gesamt · ${creatorNew} neu`,
      icon:     Star,
      color:    '#7C3AED',
      bgColor:  '#F5F3FF',
      href:     '/admin/creator-applications',
      hint:     creatorNew > 0 ? 'Neue Bewerbungen prüfen' : undefined,
    },
    {
      title:    'Creator-Profile',
      value:    String(profilePublished || '–'),
      subtitle: `${profileTotal} gesamt · ${profilePublished} live · ${profileDraft} Entwürfe`,
      icon:     BadgeCheck,
      color:    '#059669',
      bgColor:  '#ECFDF5',
      href:     '/admin/creator-profiles',
      hint:     profileSubmitted > 0 ? `${profileSubmitted} ${profileSubmitted === 1 ? 'Profil wartet' : 'Profile warten'} auf Prüfung` : undefined,
    },
    {
      title:    'Creator-Inhalte',
      value:    String(contentPublished || '–'),
      subtitle: `${contentTotal} gesamt · ${contentPublished} live`,
      icon:     PenLine,
      color:    '#0891B2',
      bgColor:  '#ECFEFF',
      href:     '/admin/creator-submissions',
      hint:     contentSubmitted > 0 ? `${contentSubmitted} ${contentSubmitted === 1 ? 'Inhalt wartet' : 'Inhalte warten'} auf Prüfung` : undefined,
    },
  ];

  const preview = destinations.slice(0, 8);

  return (
    <div>
      {/* Welcome */}
      <div style={{ marginBottom: '32px' }}>
        <h2 style={{
          fontFamily: 'var(--font-heading, "Poppins", system-ui, sans-serif)',
          fontSize: 'clamp(20px, 2.5vw, 26px)',
          fontWeight: 800,
          color: '#0F172A',
          margin: '0 0 6px',
          letterSpacing: '-0.02em',
        }}>
          Willkommen im Admin-Bereich
        </h2>
        <p style={{ fontSize: '14px', color: '#64748B', margin: 0 }}>
          Hier verwaltest du Inhalte, SEO-Daten, Leads und Affiliate-Statistiken von ApeAround.
        </p>
      </div>

      {/* Stat cards */}
      <div style={{
        display: 'grid',
        gridTemplateColumns: 'repeat(auto-fill, minmax(200px, 1fr))',
        gap: '16px',
        marginBottom: '36px',
      }}>
        {STAT_CARDS.map(card => (
          <AdminStatCard key={card.title} {...card} />
        ))}
      </div>

      {/* Quick actions */}
      <QuickLinksSection />

      {/* Reiseziele status overview */}
      <div style={{
        background: '#FFFFFF',
        borderRadius: '16px',
        border: '1.5px solid #E2E8F0',
        padding: '22px 24px',
      }}>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '16px' }}>
          <h3 style={{
            fontFamily: 'var(--font-heading)',
            fontSize: '15px', fontWeight: 700, color: '#0F172A',
            margin: 0, letterSpacing: '-0.01em',
          }}>
            Reiseziele – Übersicht
          </h3>
          <Link href="/admin/reiseziele" style={{ fontSize: '13px', color: '#0EA5E9', fontWeight: 600, textDecoration: 'none' }}>
            Alle verwalten →
          </Link>
        </div>

        {preview.length > 0 ? (
          <div style={{ overflowX: 'auto' }}>
            <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '13px' }}>
              <thead>
                <tr style={{ borderBottom: '1px solid #F1F5F9' }}>
                  {['Reiseziel', 'Land', 'Status'].map(col => (
                    <th key={col} style={{
                      padding: '8px 12px 10px',
                      textAlign: 'left',
                      fontSize: '11px',
                      fontWeight: 700,
                      color: '#94A3B8',
                      letterSpacing: '0.05em',
                      textTransform: 'uppercase',
                    }}>
                      {col}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {preview.map((dest, i) => {
                  const badge = STATUS_BADGE[dest.status] ?? STATUS_BADGE.draft;
                  return (
                    <tr key={dest.id} style={{ borderBottom: i < preview.length - 1 ? '1px solid #F8FAFF' : 'none' }}>
                      <td style={{ padding: '9px 12px', fontWeight: 600, color: '#0F172A' }}>
                        <Link href={`/admin/reiseziele/${dest.id}`} style={{ color: '#0F172A', textDecoration: 'none' }}>
                          {dest.name}
                        </Link>
                      </td>
                      <td style={{ padding: '9px 12px', color: '#64748B' }}>{dest.country || '–'}</td>
                      <td style={{ padding: '9px 12px' }}>
                        <span style={{
                          display: 'inline-flex', alignItems: 'center', gap: '4px',
                          padding: '3px 9px', borderRadius: '6px',
                          fontSize: '11px', fontWeight: 700,
                          background: badge.bg, color: badge.color,
                        }}>
                          {badge.label}
                        </span>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
            {destinations.length > 8 && (
              <p style={{ fontSize: '12px', color: '#94A3B8', textAlign: 'center', margin: '12px 0 0', padding: '10px 0', borderTop: '1px solid #F1F5F9' }}>
                +{destinations.length - 8} weitere Reiseziele →{' '}
                <Link href="/admin/reiseziele" style={{ color: '#0EA5E9', textDecoration: 'none', fontWeight: 600 }}>
                  Alle anzeigen
                </Link>
              </p>
            )}
          </div>
        ) : (
          <p style={{ fontSize: '14px', color: '#94A3B8', textAlign: 'center', padding: '24px 0', margin: 0 }}>
            Noch keine Reiseziele angelegt.{' '}
            <Link href="/admin/reiseziele/import" style={{ color: '#0EA5E9', fontWeight: 600, textDecoration: 'none' }}>
              Jetzt importieren →
            </Link>
          </p>
        )}
      </div>
    </div>
  );
}
