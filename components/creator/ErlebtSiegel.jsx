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

  const facts = [
    e.visited && { key: 'visited', Icon: CalendarCheck, label: 'Zuletzt dort', value: visitedLabel(e.visited) },
    e.funding && { key: 'funding', Icon: sponsored ? Gift : Wallet, label: 'Finanzierung', value: FUNDING[e.funding], warn: sponsored },
    party && { key: 'party', Icon: Users, label: 'Unterwegs', value: party },
  ].filter(Boolean);

  return (
    <aside className={`es${sponsored ? ' is-sponsored' : ''}`} aria-label="Erlebt-Siegel">
      <div className="es-top">
        <span className="es-seal" aria-hidden="true">
          <svg viewBox="0 0 64 64" width="64" height="64">
            <circle cx="32" cy="32" r="30" className="es-seal-bg" />
            <circle cx="32" cy="32" r="25.5" fill="none" stroke="#fff" strokeOpacity=".55" strokeWidth="1.2" strokeDasharray="2.2 2.6" />
            <path d="M22.5 32.5 29 39l12.5-13" fill="none" stroke="#fff" strokeWidth="4.2" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
        </span>
        <div className="es-titles">
          <span className="es-kicker">ApeAround · Erlebt-Siegel</span>
          <p className="es-title">{sponsored ? 'Vor Ort erlebt – mit Unterstützung' : 'Selbst vor Ort erlebt'}</p>
          <span className="es-sub">Angaben von {name} zu diesem Beitrag</span>
        </div>
        {fresh && <span className="es-fresh"><i aria-hidden="true" />Aktuell</span>}
      </div>
      {facts.length > 0 && (
        <dl className={`es-facts n${facts.length}`}>
          {facts.map(({ key, Icon, label, value, warn }) => (
            <div key={key} className={`es-fact${warn ? ' is-warn' : ''}`}>
              <dt><Icon size={14} strokeWidth={2.3} aria-hidden="true" />{label}</dt>
              <dd>{value}</dd>
            </div>
          ))}
        </dl>
      )}
      {old && <p className="es-hint">Der Besuch liegt über zwei Jahre zurück – Preise und Öffnungszeiten können sich geändert haben.</p>}
      {sponsored && (
        <p className="es-note">
          <b>Werbung:</b> Die Reise wurde {e.funding === 'sponsored' ? 'von einem Anbieter bezahlt' : 'teilweise von einem Anbieter unterstützt'}. Die Erfahrungen und Meinungen im Beitrag sind die von {name}.
        </p>
      )}
      <style>{`
.es{--es-c:#047857;--es-c2:#10B981;--es-bg:#ECFDF5;--es-line:#D1FAE5;position:relative;margin:0 0 28px;padding:20px 22px;border-radius:18px;background:#fff;border:1px solid #E2E8F0;box-shadow:0 10px 30px rgba(15,23,42,.06);overflow:hidden}
.es::before{content:'';position:absolute;left:0;top:0;bottom:0;width:4px;background:linear-gradient(180deg,var(--es-c2),var(--es-c))}
.es.is-sponsored{--es-c:#B45309;--es-c2:#F59E0B;--es-bg:#FFFBEB;--es-line:#FDE68A}
.es-top{display:flex;align-items:center;gap:16px}
.es-seal{flex-shrink:0;width:64px;height:64px;filter:drop-shadow(0 6px 12px rgba(4,120,87,.25))}
.es.is-sponsored .es-seal{filter:drop-shadow(0 6px 12px rgba(180,83,9,.25))}
.es-seal-bg{fill:var(--es-c)}
.es-titles{display:flex;flex-direction:column;gap:2px;min-width:0}
.es-kicker{font-size:11.5px;font-weight:700;letter-spacing:.12em;text-transform:uppercase;color:var(--es-c)}
.es-title{margin:0;font:700 18px/1.25 var(--font-heading,Poppins),sans-serif;color:#0F172A;letter-spacing:-.01em}
.es-sub{font-size:13.5px;color:#64748B}
.es-fresh{margin-left:auto;align-self:flex-start;display:inline-flex;align-items:center;gap:7px;padding:5px 11px;border-radius:999px;background:var(--es-bg);color:var(--es-c);font-size:12px;font-weight:700;white-space:nowrap}
.es-fresh i{width:7px;height:7px;border-radius:50%;background:var(--es-c2);box-shadow:0 0 0 3px var(--es-line)}
.es-facts{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));margin:18px 0 0;border-top:1px solid #F1F5F9}
.es-facts.n2{grid-template-columns:repeat(2,minmax(0,1fr))}
.es-facts.n1{grid-template-columns:minmax(0,1fr)}
.es-fact{padding:14px 14px 0 0;min-width:0}
.es-fact + .es-fact{padding-left:16px;border-left:1px solid #F1F5F9}
.es-fact dt{display:flex;align-items:center;gap:6px;font-size:11.5px;font-weight:700;letter-spacing:.08em;text-transform:uppercase;color:#94A3B8}
.es-fact dt svg{color:var(--es-c)}
.es-fact dd{margin:5px 0 0;font:700 15.5px/1.3 var(--font-heading,Poppins),sans-serif;color:#0F172A}
.es-fact.is-warn dd{color:#B45309}
.es-hint{margin:14px 0 0;font-size:13px;line-height:1.5;color:#92400E}
.es-note{margin:14px 0 0;padding:10px 12px;border-radius:10px;background:var(--es-bg);font-size:13px;line-height:1.55;color:#92400E}
@media (max-width:560px){
  .es{padding:16px 16px 16px 18px}
  .es-top{gap:12px;flex-wrap:wrap}
  .es-titles{flex:1 1 calc(100% - 76px)}
  .es-seal{width:52px;height:52px}
  .es-seal svg{width:52px;height:52px}
  .es-title{font-size:16px}
  .es-fresh{order:3;margin-left:64px;align-self:auto}
  .es-facts,.es-facts.n2,.es-facts.n1{grid-template-columns:minmax(0,1fr)}
  .es-fact{display:flex;align-items:center;justify-content:space-between;gap:12px;padding:11px 0}
  .es-fact + .es-fact{padding-left:0;border-left:0;border-top:1px solid #F1F5F9}
  .es-fact dd{margin:0;text-align:right}
}
      `}</style>
    </aside>
  );
}
