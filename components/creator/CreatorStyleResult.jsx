import Link from 'next/link';
import { Sparkles, ArrowRight } from 'lucide-react';
import { createServerClient } from '@/lib/supabase/server';
import { loadMoreFromCreator } from '@/lib/creator-content-server';
import CreatorContentPreview from '@/components/creator/CreatorContentPreview';
import { cdnDeep } from '@/lib/image-cdn';

const norm = v => String(v ?? '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/\(.*?\)/g, '').trim();

// Kopf über dem Reisefinder-Ergebnis, wenn es über „Reise wie …“ entstanden ist:
// zeigt den Creator und seine Beiträge – passende Ziele zuerst.
export default async function CreatorStyleResult({ slug, destinations = [], part = 'head' }) {
  let profile = null;
  try {
    const { data } = await createServerClient().from('creator_profiles')
      .select('id, slug, display_name, profile_image_url, status').eq('slug', slug).eq('status', 'published').maybeSingle();
    profile = data ? cdnDeep(data) : null;
  } catch { /* ohne Datenbank: kein Kasten */ }
  if (!profile) return null;
  const first = String(profile.display_name ?? '').split(' ')[0];
  const wanted = destinations.map(d => norm(d.destination ?? d)).filter(Boolean);
  const matches = it => wanted.some(w => w && (norm(it.destination).includes(w.split(' ')[0]) || w.includes(norm(it.destination)) || w.includes(norm(it.country))));
  const items = (await loadMoreFromCreator(profile.id, null, 12))
    .sort((a, b) => Number(matches(b)) - Number(matches(a)))
    .slice(0, 3);
  const anyMatch = items.some(matches);

  if (part === 'posts') {
    if (!items.length) return null;
    return (
      <section className="csr csr-posts" aria-label={`Tipps von ${profile.display_name}`}>
        <div className="csr-in">
          <CreatorContentPreview
            variant="section"
            items={items}
            title={anyMatch ? `Passend zu deinem Ergebnis: ${first}s Tipps` : `Mehr von ${first}`}
            subtitle={`Selbst erlebt – Reiseguides, Routen und Tipps von ${profile.display_name}.`}
            moreHref={`/creator/${profile.slug}`}
            moreLabel={`Alle Beiträge von ${first}`}
          />
        </div>
        <style>{CSS}</style>
      </section>
    );
  }

  return (
    <section className="csr" aria-label={`Im Stil von ${profile.display_name}`}>
      <div className="csr-in">
        <div className="csr-head">
          {profile.profile_image_url
            ? <img src={profile.profile_image_url} alt={`Profilbild von ${profile.display_name}`} className="csr-ava" />
            : <span className="csr-ava csr-ava-txt">{first.slice(0, 1)}</span>}
          <div className="csr-txt">
            <span className="csr-kicker"><Sparkles size={13} strokeWidth={2.4} aria-hidden="true" />Reise wie {first}</span>
            <p className="csr-h">Dein Ergebnis im Stil von {profile.display_name}</p>
          </div>
          <Link href={`/creator/${profile.slug}`} className="csr-link">Profil ansehen<ArrowRight size={15} strokeWidth={2.4} aria-hidden="true" /></Link>
        </div>
      </div>
      <style>{CSS}</style>
    </section>
  );
}

const CSS = `
.csr{padding:clamp(16px,3vw,28px) 0 0}
.csr-in{width:100%;max-width:1200px;margin:0 auto;padding:0 clamp(16px,4vw,40px);box-sizing:border-box}
.csr-head{display:flex;align-items:center;gap:14px;flex-wrap:wrap;padding:16px 18px;border-radius:20px;background:linear-gradient(135deg,#F5F3FF 0%,#EFF6FF 100%);border:1px solid #DDD6FE;margin-bottom:8px}
.csr-ava{width:56px;height:56px;border-radius:50%;object-fit:cover;border:3px solid #fff;box-shadow:0 4px 14px rgba(124,58,237,.25);flex-shrink:0}
.csr-ava-txt{display:grid;place-items:center;background:linear-gradient(135deg,#7C3AED,#0EA5E9);color:#fff;font:800 22px/1 var(--font-heading,Poppins),sans-serif}
.csr-txt{flex:1 1 200px;min-width:0}
.csr-kicker{display:inline-flex;align-items:center;gap:6px;color:#6D28D9;font:800 11.5px/1 var(--font-heading,Poppins),sans-serif;letter-spacing:.12em;text-transform:uppercase}
.csr-h{margin:6px 0 0;font:800 clamp(18px,2.4vw,22px)/1.25 var(--font-heading,Poppins),sans-serif;color:#0F172A}
.csr-link{display:inline-flex;align-items:center;gap:6px;min-height:44px;padding:0 16px;border-radius:12px;background:#fff;border:1px solid #DDD6FE;color:#5B21B6;font-weight:700;font-size:14px;text-decoration:none}
.csr .ccp-section{margin-bottom:12px}
.csr-posts{padding:clamp(24px,5vw,48px) 0}
@media (max-width:560px){.csr-link{width:100%;justify-content:center}}
`;
