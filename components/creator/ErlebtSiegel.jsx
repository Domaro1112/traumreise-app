import { ShieldCheck, CalendarCheck, Wallet, Users, Gift } from 'lucide-react';
import { FUNDING, visitedLabel, visitedShort, partyLabel, monthsSince, normalizeExperience } from '@/lib/creator-experience';

// „Erlebt-Siegel“ eines Creator-Beitrags.
// variant="full": Kasten auf der Beitragsseite · variant="inline": kurze Zeile für Karten
export default function ErlebtSiegel({ experience, creatorName, variant = 'full' }) {
  const e = normalizeExperience(experience);
  if (!e || (!e.visited && !e.funding)) return null;
  const sponsored = e.funding === 'sponsored' || e.funding === 'partly';
  const party = partyLabel(e);

  if (variant === 'inline') {
    return (
      <span className={`es-inline${sponsored ? ' is-sponsored' : ''}`}>
        <ShieldCheck size={13} strokeWidth={2.4} aria-hidden="true" />
        {[e.visited && `Erlebt ${visitedShort(e.visited)}`, sponsored && (e.funding === 'sponsored' ? 'Gesponsert' : 'Unterstützt')].filter(Boolean).join(' · ')}
        <style>{`.es-inline{display:inline-flex;align-items:center;gap:5px;font-size:12.5px;font-weight:700;color:#047857}.es-inline.is-sponsored{color:#B45309}`}</style>
      </span>
    );
  }

  const age = monthsSince(e.visited);
  const fresh = age != null && age <= 12;
  const old = age != null && age > 24;
  const name = creatorName ? String(creatorName).split(' ')[0] : 'Der Creator';

  return (
    <aside className={`es${sponsored ? ' is-sponsored' : ''}`} aria-label="Erlebt-Siegel">
      <div className="es-head">
        <span className="es-badge"><ShieldCheck size={18} strokeWidth={2.4} aria-hidden="true" /></span>
        <span className="es-title">Erlebt-Siegel</span>
        {fresh && <span className="es-fresh">Aktuell</span>}
      </div>
      <ul className="es-list">
        {e.visited && (
          <li><CalendarCheck size={16} strokeWidth={2.2} aria-hidden="true" /><span>Zuletzt dort: <b>{visitedLabel(e.visited)}</b>{old ? ' · liegt über zwei Jahre zurück' : ''}</span></li>
        )}
        {e.funding && (
          <li className={sponsored ? 'is-warn' : ''}>
            {sponsored ? <Gift size={16} strokeWidth={2.2} aria-hidden="true" /> : <Wallet size={16} strokeWidth={2.2} aria-hidden="true" />}
            <span><b>{FUNDING[e.funding]}</b></span>
          </li>
        )}
        {party && <li><Users size={16} strokeWidth={2.2} aria-hidden="true" /><span>{party}</span></li>}
      </ul>
      {sponsored && (
        <p className="es-note">
          Werbung: Die Reise wurde {e.funding === 'sponsored' ? 'von einem Anbieter bezahlt' : 'teilweise von einem Anbieter unterstützt'}. Die Erfahrungen und Meinungen im Beitrag sind die von {name}.
        </p>
      )}
      <style>{`
.es{margin:0 0 28px;padding:16px 18px;border-radius:16px;background:linear-gradient(135deg,#ECFDF5 0%,#F0FDFA 100%);border:1px solid #A7F3D0}
.es.is-sponsored{background:linear-gradient(135deg,#FFFBEB 0%,#FFF7ED 100%);border-color:#FCD34D}
.es-head{display:flex;align-items:center;gap:10px;margin-bottom:10px}
.es-badge{display:grid;place-items:center;width:32px;height:32px;border-radius:10px;background:#059669;color:#fff;flex-shrink:0}
.es.is-sponsored .es-badge{background:#D97706}
.es-title{font:800 15px/1.2 var(--font-heading,Poppins),sans-serif;color:#064E3B;letter-spacing:-.01em}
.es.is-sponsored .es-title{color:#78350F}
.es-fresh{margin-left:auto;padding:4px 10px;border-radius:999px;background:#fff;border:1px solid #6EE7B7;color:#047857;font-size:11.5px;font-weight:800;text-transform:uppercase;letter-spacing:.06em}
.es-list{list-style:none;margin:0;padding:0;display:flex;flex-wrap:wrap;gap:8px 18px}
.es-list li{display:flex;align-items:center;gap:7px;font-size:14.5px;color:#065F46;line-height:1.4}
.es-list li b{font-weight:700}
.es-list svg{flex-shrink:0;color:#059669}
.es.is-sponsored .es-list li{color:#78350F}
.es.is-sponsored .es-list svg{color:#D97706}
.es-note{margin:10px 0 0;font-size:13px;line-height:1.55;color:#92400E}
@media (max-width:560px){.es{padding:14px}.es-list{flex-direction:column;gap:8px}}
      `}</style>
    </aside>
  );
}
