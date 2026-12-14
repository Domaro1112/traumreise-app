'use client';

// Fertige Themen-Links für Creator: jede Seite schon mit dem persönlichen Code.
// Am besten passend zum Beitrag verlinken (Kreta-Reel → Kreta-Seite), dann klicken
// Besucher eher direkt auf ein Angebot – und genau dann zählt die Provision.

import { useMemo, useState, useSyncExternalStore } from 'react';
import { Copy, Check, Share2, ExternalLink, Search, MapPin, Compass, BookOpen } from 'lucide-react';

const THEMES = [
  { title: 'Mietwagen vergleichen', sub: 'CHECK24-Mietwagensuche', path: '/mietwagen' },
  { title: 'Reisefinder', sub: 'Passende Reiseziele in 2 Minuten', path: '/finder' },
  { title: 'Motorradurlaub', sub: 'Routen, Tipps & Planer', path: '/motorradurlaub' },
  { title: 'Campingurlaub', sub: 'Campingplätze & Tipps', path: '/campingurlaub' },
  { title: 'Ferienparks', sub: 'Ferienparks vergleichen', path: '/ferienparks' },
  { title: 'Urlaub für Alleinerziehende', sub: 'Ideen & Reiseplaner', path: '/urlaub-fuer-alleinerziehende' },
  { title: 'Koffer & Gepäck', sub: 'Koffer, Rucksäcke & Packhilfen', path: '/koffer-gepaeck' },
];

const GROUPS = [
  { id: 'reiseziel', label: 'Reiseziele', icon: MapPin },
  { id: 'thema', label: 'Themen', icon: Compass },
  { id: 'blog', label: 'Blog', icon: BookOpen },
];

const norm = s => String(s || '').toLowerCase()
  .replace(/ä/g, 'ae').replace(/ö/g, 'oe').replace(/ü/g, 'ue').replace(/ß/g, 'ss')
  .normalize('NFD').replace(/[̀-ͯ]/g, '');

const noop = () => () => {};

export default function ThemeLinks({ siteUrl, code, destinations = [], articles = [] }) {
  const [group, setGroup] = useState('reiseziel');
  const [q, setQ] = useState('');
  const [copied, setCopied] = useState('');
  const canShare = useSyncExternalStore(noop, () => !!navigator.share, () => false);

  const all = useMemo(() => ({
    reiseziel: destinations.map(d => ({ key: `${d.name} ${d.country || ''}`, title: d.name, sub: d.country ? `Reiseziel · ${d.country}` : 'Reiseziel', path: `/reiseziele/${d.slug}` })),
    thema: THEMES,
    blog: articles.map(a => ({ key: a.title, title: a.title, sub: 'Blogartikel', path: `/reiseblog/${a.slug}` })),
  }), [destinations, articles]);

  const items = useMemo(() => {
    const n = norm(q).trim();
    const list = n
      ? [...all.reiseziel, ...all.thema, ...all.blog].filter(i => norm(i.key ?? `${i.title} ${i.sub}`).includes(n))
      : all[group];
    return list.slice(0, n ? 30 : 60);
  }, [all, group, q]);

  const linkFor = path => {
    const u = new URL(path, siteUrl);
    u.searchParams.set('ref', code);
    return u.toString();
  };

  const copy = async (text, id) => {
    try { await navigator.clipboard.writeText(text); }
    catch {
      const ta = document.createElement('textarea');
      ta.value = text; document.body.appendChild(ta); ta.select();
      try { document.execCommand('copy'); } catch {}
      ta.remove();
    }
    setCopied(id);
    setTimeout(() => setCopied(''), 1800);
  };

  return (
    <div className="tl">
      <style>{CSS}</style>
      <div className="tl-head">
        <h2 className="ch-h2">Fertige Themen-Links</h2>
        <p className="tl-lead">Verlinke passend zu deinem Beitrag, z. B. dein Kreta-Reel auf die Kreta-Seite. Dort finden deine Follower direkt passende Angebote – und klicken sie darauf, zählt das für dich.</p>
      </div>

      <div className="tl-search">
        <Search size={16} aria-hidden="true" />
        <label className="ch-sr" htmlFor="tl-q">Seite suchen</label>
        <input id="tl-q" value={q} onChange={e => setQ(e.target.value)} placeholder="Seite suchen, z. B. Kreta" autoCapitalize="off" autoCorrect="off" />
      </div>

      {!q && (
        <div className="ch-chips" role="tablist" aria-label="Bereich wählen">
          {GROUPS.map(g => {
            const Icon = g.icon;
            const count = all[g.id].length;
            if (!count) return null;
            return (
              <button key={g.id} type="button" role="tab" aria-selected={group === g.id} className={`ch-chip tl-chip${group === g.id ? ' is-on' : ''}`} onClick={() => setGroup(g.id)}>
                <Icon size={15} aria-hidden="true" />{g.label} <span className="tl-count">{count}</span>
              </button>
            );
          })}
        </div>
      )}

      <ul className="tl-list">
        {items.map(i => {
          const link = linkFor(i.path);
          const done = copied === i.path;
          return (
            <li key={i.path} className="tl-item">
              <div className="tl-text">
                <span className="tl-title">{i.title}</span>
                <span className="tl-sub">{i.sub}</span>
              </div>
              <div className="tl-actions">
                <button type="button" className={`tl-btn tl-copy${done ? ' is-done' : ''}`} onClick={() => copy(link, i.path)} aria-label={`Link zu ${i.title} kopieren`}>
                  {done ? <Check size={17} aria-hidden="true" /> : <Copy size={17} aria-hidden="true" />}
                  <span>{done ? 'Kopiert' : 'Kopieren'}</span>
                </button>
                {canShare ? (
                  <button type="button" className="tl-btn tl-icon" onClick={() => navigator.share({ title: i.title, url: link }).catch(() => {})} aria-label={`${i.title} teilen`}>
                    <Share2 size={17} aria-hidden="true" />
                  </button>
                ) : (
                  <a className="tl-btn tl-icon" href={link} target="_blank" rel="noopener noreferrer" aria-label={`${i.title} öffnen`}>
                    <ExternalLink size={17} aria-hidden="true" />
                  </a>
                )}
              </div>
            </li>
          );
        })}
        {!items.length && <li className="tl-empty">Nichts gefunden. Du kannst oben im Generator auch jede andere Seite von apearound.de einfügen.</li>}
      </ul>
    </div>
  );
}

const CSS = `
.tl{display:flex;flex-direction:column;gap:14px}
.tl-head{display:flex;flex-direction:column;gap:6px}
.tl-lead{margin:0;font-size:14.5px;color:#475569;line-height:1.55}
.tl-search{display:flex;align-items:center;gap:8px;border:1px solid #CBD5E1;border-radius:12px;padding:0 14px;color:#64748B;background:#fff}
.tl-search:focus-within{outline:2px solid #0EA5E9;outline-offset:1px}
.tl-search input{flex:1;min-width:0;border:0;outline:0;min-height:48px;font-size:16px;font-family:inherit;color:#0F172A;background:transparent}
.tl-chip{display:inline-flex;align-items:center;gap:6px;flex-shrink:0}
.tl-count{font-size:12px;opacity:.7}
.tl-list{list-style:none;margin:0;padding:0;display:flex;flex-direction:column;border:1px solid #E2E8F0;border-radius:14px;overflow:hidden;max-height:520px;overflow-y:auto;-webkit-overflow-scrolling:touch}
.tl-item{display:flex;align-items:center;gap:12px;padding:10px 12px 10px 16px;border-bottom:1px solid #F1F5F9;background:#fff}
.tl-item:last-child{border-bottom:0}
.tl-text{flex:1;min-width:0;display:flex;flex-direction:column;gap:2px}
.tl-title{font-size:15px;font-weight:600;color:#0F172A;line-height:1.3;overflow:hidden;text-overflow:ellipsis;display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical}
.tl-sub{font-size:12.5px;color:#64748B;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.tl-actions{display:flex;gap:6px;flex-shrink:0}
.tl-btn{min-height:44px;min-width:44px;display:inline-flex;align-items:center;justify-content:center;gap:6px;border-radius:10px;border:1px solid #E2E8F0;background:#fff;color:#0F172A;font-family:inherit;font-size:14px;font-weight:600;cursor:pointer;text-decoration:none;padding:0 12px;-webkit-tap-highlight-color:transparent}
.tl-btn:hover{background:#F8FAFC}
.tl-copy{background:#0F172A;border-color:#0F172A;color:#fff}
.tl-copy:hover{background:#1E293B}
.tl-copy.is-done{background:#16A34A;border-color:#16A34A}
.tl-icon{padding:0}
.tl-empty{padding:16px;font-size:14px;color:#64748B}
@media (max-width:480px){
  .tl-item{padding:10px 10px 10px 12px}
  .tl-copy span{display:none}
  .tl-copy{padding:0}
}
`;
