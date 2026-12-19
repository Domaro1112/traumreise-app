import { createServerClient } from '@/lib/supabase/server';
import CreatorProfilesListClient from '@/components/admin/CreatorProfiles/CreatorProfilesListClient';

export const dynamic = 'force-dynamic';
export const metadata = { title: 'Creator-Profile | ApeAround Admin' };

export default async function AdminCreatorProfilesPage() {
  let profiles = [];
  try {
    const supabase = createServerClient();
    const { data } = await supabase
      .from('creator_profiles')
      .select('id, slug, display_name, creator_type, status, created_at, published_at, short_bio, application_id, submitted_at')
      .order('created_at', { ascending: false });

    // Eingereichte Änderungen veröffentlichter Profile – separat, falls die Spalte noch fehlt
    const { data: pend, error: pendErr } = await supabase
      .from('creator_profiles').select('id, pending_submitted_at').not('pending_submitted_at', 'is', null);
    const pendingAt = new Map((pendErr ? [] : pend ?? []).map(p => [p.id, p.pending_submitted_at]));

    // Zuletzt im Creator-Bereich – separat, falls die Spalte noch fehlt
    const { data: seen, error: seenErr } = await supabase
      .from('creator_profiles').select('id, hub_last_seen_at').not('hub_last_seen_at', 'is', null);
    const seenAt = new Map((seenErr ? [] : seen ?? []).map(p => [p.id, p.hub_last_seen_at]));

    // Löschanträge und bereits gelöschte (gesperrte) Einträge – separat, falls die Spalten fehlen
    const { data: del, error: delErr } = await supabase
      .from('creator_profiles').select('id, deletion_requested_at, deleted_at')
      .or('deletion_requested_at.not.is.null,deleted_at.not.is.null');
    const delInfo = new Map((delErr ? [] : del ?? []).map(p => [p.id, p]));

    // Zu prüfende Profile zuerst (eingereicht oder mit eingereichten Änderungen), sonst Reihenfolge der Abfrage
    const needsReview = p => p.status === 'submitted' || !!p.pending_submitted_at || !!p.deletion_requested_at;
    profiles = (data ?? [])
      .map(p => ({ ...p, pending_submitted_at: pendingAt.get(p.id) ?? null, hub_last_seen_at: seenAt.get(p.id) ?? null, deletion_requested_at: delInfo.get(p.id)?.deletion_requested_at ?? null }))
      .filter(p => !delInfo.get(p.id)?.deleted_at)
      .sort((a, b) => Number(needsReview(b)) - Number(needsReview(a)));
  } catch {}

  const counts = {
    all:       profiles.length,
    draft:     profiles.filter(p => p.status === 'draft').length,
    submitted: profiles.filter(p => p.status === 'submitted').length,
    published: profiles.filter(p => p.status === 'published').length,
    archived:  profiles.filter(p => p.status === 'archived').length,
    changes:   profiles.filter(p => p.status === 'published' && p.pending_submitted_at).length,
  };

  return (
    <div>
      <div style={{ marginBottom: '28px' }}>
        <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', gap: '16px', flexWrap: 'wrap' }}>
          <div>
            <h2 style={{
              fontFamily: 'var(--font-heading, "Poppins", system-ui, sans-serif)',
              fontSize: 'clamp(18px, 2.5vw, 24px)', fontWeight: 800, color: '#0F172A',
              margin: '0 0 6px', letterSpacing: '-0.02em',
            }}>
              Creator-Profile
            </h2>
            <p style={{ fontSize: '14px', color: '#64748B', margin: 0 }}>
              Öffentliche Creator-Profile verwalten und veröffentlichen.
            </p>
          </div>
        </div>

        {/* Zähler */}
        <div style={{ display: 'flex', gap: '10px', flexWrap: 'wrap', marginTop: '18px' }}>
          {[
            { label: 'Gesamt',           count: counts.all,       color: '#0F172A', bg: '#F1F5F9'                   },
            { label: 'Entwurf',          count: counts.draft,     color: '#D97706', bg: 'rgba(245,158,11,0.10)'     },
            { label: 'Eingereicht',      count: counts.submitted, color: '#0EA5E9', bg: 'rgba(14,165,233,0.10)'     },
            { label: 'Veröffentlicht',   count: counts.published, color: '#059669', bg: 'rgba(5,150,105,0.10)'      },
            { label: 'Archiviert',       count: counts.archived,  color: '#64748B', bg: 'rgba(100,116,139,0.10)'   },
          ].map(({ label, count, color, bg }) => (
            <div key={label} style={{ padding: '6px 14px', borderRadius: '20px', background: bg, color, fontSize: '13px', fontWeight: 600 }}>
              {label}: {count}
            </div>
          ))}
        </div>
      </div>

      {/* Banner für eingereichte Profile */}
      {counts.submitted > 0 && (
        <div style={{
          background: 'linear-gradient(135deg, rgba(14,165,233,0.08) 0%, rgba(6,182,212,0.06) 100%)',
          border: '1.5px solid rgba(14,165,233,0.30)',
          borderRadius: '14px',
          padding: '14px 20px',
          marginBottom: '20px',
          display: 'flex',
          alignItems: 'center',
          gap: '12px',
          flexWrap: 'wrap',
        }}>
          <div style={{ fontSize: '20px' }}>📋</div>
          <div style={{ flex: 1, minWidth: '200px' }}>
            <p style={{ margin: 0, fontSize: '14px', fontWeight: 700, color: '#0EA5E9' }}>
              {counts.submitted === 1
                ? '1 Creator-Profil wartet auf Prüfung'
                : `${counts.submitted} Creator-Profile warten auf Prüfung`}
            </p>
            <p style={{ margin: '2px 0 0', fontSize: '13px', color: '#64748B' }}>
              Eingereichte Profile sind unten hervorgehoben und oben in der Liste zu finden.
            </p>
          </div>
          <a
            href="#submitted-profiles"
            style={{
              padding: '8px 18px', borderRadius: '10px',
              background: '#0EA5E9', color: '#FFFFFF',
              fontSize: '13px', fontWeight: 700, textDecoration: 'none',
              flexShrink: 0,
            }}
          >
            Jetzt prüfen →
          </a>
        </div>
      )}

      {counts.changes > 0 && (
        <div style={{ background: '#FFFBEB', border: '1.5px solid #FCD34D', borderRadius: '14px', padding: '14px 20px', marginBottom: '20px', display: 'flex', alignItems: 'center', gap: '12px', flexWrap: 'wrap' }}>
          <div style={{ fontSize: '20px' }}>✏️</div>
          <div style={{ flex: 1, minWidth: '200px' }}>
            <p style={{ margin: 0, fontSize: '14px', fontWeight: 700, color: '#B45309' }}>
              {counts.changes === 1 ? '1 veröffentlichtes Profil hat Änderungen eingereicht' : `${counts.changes} veröffentlichte Profile haben Änderungen eingereicht`}
            </p>
            <p style={{ margin: '2px 0 0', fontSize: '13px', color: '#78350F' }}>
              Profil öffnen (Stift-Symbol), Vorschau ansehen und die Änderungen übernehmen oder verwerfen.
            </p>
          </div>
        </div>
      )}

      <CreatorProfilesListClient initialProfiles={profiles} />
    </div>
  );
}
