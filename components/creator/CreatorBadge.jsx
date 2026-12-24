'use client';

import { useState } from 'react';
import { BadgeCheck, Copy, Check } from 'lucide-react';

// „Creator bei ApeAround“-Abzeichen für die eigene Website oder den eigenen Blog.
// Freiwillig: Creator bauen es ein, wenn sie möchten. Es verlinkt auf ihr Profil.
const SITE = 'https://apearound.de';
const VARIANTS = [
  { id: 'hell',   label: 'Hell',   file: 'creator-bei-apearound.png' },
  { id: 'dunkel', label: 'Dunkel', file: 'creator-bei-apearound-dunkel.png' },
];

function embedCode(slug, file) {
  return `<a href="${SITE}/creator/${slug}" target="_blank" rel="noopener" title="Mein Profil bei ApeAround">\n  <img src="${SITE}/images/badges/${file}" alt="Creator bei ApeAround" width="280" height="80" loading="lazy">\n</a>`;
}

export default function CreatorBadge({ profile }) {
  const [variant, setVariant] = useState('hell');
  const [copied, setCopied] = useState(false);
  if (!profile?.slug) return null;

  const v = VARIANTS.find(x => x.id === variant) ?? VARIANTS[0];
  const code = embedCode(profile.slug, v.file);
  const live = profile.status === 'published';

  async function copy() {
    try {
      await navigator.clipboard.writeText(code);
    } catch {
      const ta = document.getElementById('cb-code');
      ta?.select();
      try { document.execCommand('copy'); } catch { /* ignore */ }
    }
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  }

  return (
    <section className="cb" aria-labelledby="cb-title">
      <style>{`
        .cb { margin-top: 28px; background: #FFFFFF; border: 1.5px solid #E2E8F0; border-radius: 16px; padding: clamp(18px, 3.5vw, 26px); }
        .cb-head { display: flex; align-items: center; gap: 8px; margin: 0 0 6px; font-family: var(--font-heading); font-size: 17px; font-weight: 800; color: #0F172A; }
        .cb-lead { margin: 0 0 16px; font-size: 13.5px; color: #475569; line-height: 1.6; }
        .cb-tabs { display: inline-flex; gap: 4px; padding: 4px; border-radius: 12px; background: #F1F5F9; margin-bottom: 14px; }
        .cb-tab { min-height: 36px; padding: 6px 16px; border: 0; border-radius: 9px; background: transparent; color: #475569; font: inherit; font-size: 13px; font-weight: 600; cursor: pointer; }
        .cb-tab[aria-pressed="true"] { background: #FFFFFF; color: #0284C7; box-shadow: 0 1px 4px rgba(15,23,42,.08); }
        .cb-preview { display: flex; align-items: center; justify-content: center; padding: 20px; border-radius: 12px; margin-bottom: 14px; }
        .cb-preview img { max-width: 100%; height: auto; }
        .cb-code { width: 100%; box-sizing: border-box; min-height: 92px; padding: 12px; border: 1.5px solid #E2E8F0; border-radius: 10px; background: #F8FAFC; color: #0F172A; font: 12px/1.55 ui-monospace, SFMono-Regular, Menlo, Consolas, monospace; resize: vertical; }
        .cb-actions { display: flex; flex-wrap: wrap; align-items: center; gap: 10px 16px; margin-top: 12px; }
        .cb-btn { display: inline-flex; align-items: center; justify-content: center; gap: 8px; min-height: 44px; padding: 10px 18px; border: 0; border-radius: 12px; background: linear-gradient(135deg, #0EA5E9 0%, #06B6D4 100%); color: #FFFFFF; font: inherit; font-size: 14px; font-weight: 700; cursor: pointer; }
        .cb-hint { margin: 0; font-size: 12.5px; color: #64748B; line-height: 1.5; flex: 1 1 260px; }
        .cb-note { margin: 0 0 14px; padding: 10px 14px; border-radius: 10px; background: #FFF7ED; color: #9A3412; font-size: 13px; line-height: 1.5; }
        @media (max-width: 560px) { .cb-btn { width: 100%; } .cb-tabs { display: flex; } .cb-tab { flex: 1; } }
      `}</style>
      <h3 id="cb-title" className="cb-head"><BadgeCheck size={18} strokeWidth={2.4} color="#0EA5E9" aria-hidden="true" />Abzeichen für deine Website</h3>
      <p className="cb-lead">
        Du hast einen eigenen Blog oder eine Website? Zeig dort, dass du Creator bei ApeAround bist. Das Abzeichen verlinkt auf dein Profil – so finden mehr Leute deine Beiträge. Ganz freiwillig.
      </p>
      {!live && <p className="cb-note">Dein Profil ist noch nicht veröffentlicht. Bau das Abzeichen am besten erst ein, wenn dein Profil online ist.</p>}

      <div className="cb-tabs" role="group" aria-label="Farbe des Abzeichens">
        {VARIANTS.map(x => (
          <button key={x.id} type="button" className="cb-tab" aria-pressed={variant === x.id} onClick={() => setVariant(x.id)}>{x.label}</button>
        ))}
      </div>

      <div className="cb-preview" style={{ background: variant === 'dunkel' ? '#1E293B' : '#F1F5F9' }}>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={`/images/badges/${v.file}`} alt="Creator bei ApeAround" width={280} height={80} />
      </div>

      <label htmlFor="cb-code" style={{ display: 'block', fontSize: '13px', fontWeight: 700, color: '#0F172A', marginBottom: '6px' }}>Code zum Einfügen</label>
      <textarea id="cb-code" className="cb-code" readOnly value={code} onFocus={e => e.target.select()} />

      <div className="cb-actions">
        <button type="button" className="cb-btn" onClick={copy}>
          {copied ? <Check size={16} strokeWidth={2.6} aria-hidden="true" /> : <Copy size={16} strokeWidth={2.4} aria-hidden="true" />}
          {copied ? 'Kopiert' : 'Code kopieren'}
        </button>
        <p className="cb-hint">Füge den Code dort ein, wo HTML erlaubt ist – z. B. in WordPress im Block „Individuelles HTML“, in der Seitenleiste oder im Footer.</p>
      </div>
    </section>
  );
}
