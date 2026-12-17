import { notFound } from 'next/navigation';
import { getSession } from '@/repositories/travel-funnel';
import { getResultImage } from '@/lib/traumreise/result-image';
import { SITE_URL } from '@/lib/site-config';
import PrintToolbar from './PrintToolbar';

// Druckbare Packliste zur Traumreise (A4) – im Stil der Camping-Packliste.
// „Drucken“ im Browser → ausdrucken oder als PDF speichern.
export const dynamic = 'force-dynamic';

export async function generateMetadata({ params }) {
  const { id } = await params;
  try {
    const s = await getSession(id);
    const d = s?.generated_destinations?.destinations?.[0];
    return { title: `Packliste${d ? ` für ${d.destination}` : ''} | ApeAround`, robots: { index: false, follow: false } };
  } catch {
    return { title: 'Packliste | ApeAround', robots: { index: false, follow: false } };
  }
}

const ICON = {
  documents: <><path d="M14 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8z" /><path d="M14 3v5h5M9 13h6M9 17h6" /></>,
  clothes:   <path d="M8 3 4 6l2 4 2-1v12h8V9l2 1 2-4-4-3a4 4 0 0 1-8 0z" />,
  tech:      <><rect x="7" y="2" width="10" height="20" rx="2" /><path d="M11 18h2" /></>,
  health:    <path d="M12 20s-7-4.4-7-10a4 4 0 0 1 7-2.6A4 4 0 0 1 19 10c0 5.6-7 10-7 10Z" />,
  misc:      <><path d="M21 8 12 3 3 8v8l9 5 9-5z" /><path d="m3 8 9 5 9-5M12 13v8" /></>,
  notes:     <path d="M12 20h9M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4z" />,
};
const CATS = [
  { key: 'documents', label: 'Dokumente' },
  { key: 'clothes',   label: 'Kleidung' },
  { key: 'tech',      label: 'Technik' },
  { key: 'health',    label: 'Gesundheit' },
  { key: 'misc',      label: 'Sonstiges' },
];
const BEFORE = ['Ausweis oder Reisepass gültig', 'Online eingecheckt, Unterlagen griffbereit', 'Fenster zu, Stecker gezogen', 'Handy und Powerbank geladen'];

const Svg = ({ k }) => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">{ICON[k]}</svg>
);

export default async function PacklistePage({ params }) {
  const { id } = await params;
  let session;
  try { session = await getSession(id); } catch { notFound(); }
  const analysis = session?.generated_destinations;
  const list = analysis?.packingList;
  const dest = analysis?.destinations?.[0];
  if (!list || !dest) notFound();

  const photo = await getResultImage(dest, session.mood_selection ?? [], session.season ?? null);
  const cats = CATS.map(c => ({ ...c, items: (list[c.key] || []).slice(0, 9) })).filter(c => c.items.length);
  // Viele Punkte oder langer Reiseziel-Name: etwas kompakter setzen, damit alles auf eine A4-Seite passt
  const destLen = String(dest?.destination || '').length;
  const itemCount = cats.reduce((n, c) => n + c.items.length, 0);
  const dense = itemCount + (destLen > 14 ? 3 : 0) > 20;
  const resultUrl = `${SITE_URL.replace(/^https?:\/\//, '')}/traumreise/${id}`;

  return (
    <div className="pl-page">
      <PrintToolbar back={`/traumreise/${id}`} />
      <div className="pl-wrap">
      <div className={dense ? 'pl-sheet is-dense' : 'pl-sheet'}>
        <header className="pl-hero">
          <div className="pl-hero-text">
            <img className="pl-logo" src="/images/logo/apearound-logo-hell.png" alt="ApeAround.de" />
            <div className="pl-badge">Zum Abhaken</div>
            <h1 className={String(dest.destination || '').length > 26 ? 'is-xlong' : String(dest.destination || '').length > 14 ? 'is-long' : undefined}>Packliste für <span>{dest.destination}</span></h1>
            <p className="pl-sub">Passend zu deiner Traumreise{dest.country ? ` (${dest.country})` : ''} – ausdrucken, abhaken und entspannt losreisen.</p>
          </div>
          <div className="pl-hero-img" style={{ backgroundImage: `url('${String(photo).split('#')[0]}')` }} />
        </header>

        <main className="pl-main">
          <div className="pl-grid">
            {cats.map(c => (
              <section key={c.key} className="pl-card">
                <h2><span className="pl-ic"><Svg k={c.key} /></span>{c.label}</h2>
                <ul>{c.items.map((it, i) => <li key={i}><span className="pl-box" />{it}</li>)}</ul>
              </section>
            ))}
            <section className="pl-card pl-notes">
              <h2><span className="pl-ic"><Svg k="notes" /></span>Meine Extras</h2>
              {Array.from({ length: 5 }).map((_, i) => <div key={i} className="pl-line" />)}
            </section>
          </div>
          <div className="pl-before">
            <h3>Kurz vor der Abreise</h3>
            <ul>{BEFORE.map(b => <li key={b}><span className="pl-box" />{b}</li>)}</ul>
          </div>
        </main>

        <footer className="pl-foot">
          <div>
            <div className="pl-t1">Deine Traumreise im Überblick</div>
            <div className="pl-t2">Reiseziele, Kosten und Angebote jederzeit online:<br /><b>{resultUrl}</b></div>
          </div>
          <img className="pl-logo2" src="/images/logo/apearound-logo-hell.png" alt="" />
        </footer>
      </div>
      </div>

      <style>{`
        .pl-page { background: #E2E8F0; min-height: 100vh; padding: 16px 0 40px; overflow-x: hidden; }
        .pl-wrap { width: calc(210mm * var(--pl-fit, 1)); height: calc(297mm * var(--pl-fit, 1)); margin: 0 auto; }
        .pl-sheet { width: 210mm; height: 297mm; transform: scale(var(--pl-fit, 1)); transform-origin: 0 0; background: #F8FAFC; position: relative; overflow: hidden; font-family: Inter, system-ui, sans-serif; color: #0F172A; box-shadow: 0 10px 40px #94A3B8; -webkit-print-color-adjust: exact; print-color-adjust: exact; }
        .pl-sheet * { box-sizing: border-box; margin: 0; padding: 0; }
        .pl-hero { min-height: 66mm; display: flex; background: #0B1B36; }
        .pl-hero-text { width: 58%; padding: 8mm 8mm 5.5mm 14mm; }
        .pl-hero h1.is-long { font-size: 21pt; }
        .pl-hero h1.is-xlong { font-size: 18pt; }
        .pl-logo { width: 50mm; display: block; }
        .pl-badge { display: inline-block; margin-top: 5mm; padding: 1.3mm 3.4mm; border-radius: 10mm; background: #F97316; color: #FFFFFF; font: 700 7.5pt Poppins, sans-serif; letter-spacing: 1.6pt; text-transform: uppercase; }
        .pl-hero h1 { font: 800 25pt/1.08 Poppins, sans-serif; color: #FFFFFF; margin-top: 3mm; letter-spacing: -.4pt; }
        .pl-hero h1 span { color: #38BDF8; }
        .pl-sub { color: #E2E8F0; font-size: 9.5pt; margin-top: 2.5mm; line-height: 1.5; }
        .pl-hero-img { flex: 1; background-size: cover; background-position: center; background-color: #13294A; }
        .pl-main { padding: 6mm 12mm 0; }
        .pl-grid { column-count: 2; column-gap: 4mm; }
        .pl-card { break-inside: avoid; display: inline-block; width: 100%; margin-bottom: 4mm; background: #FFFFFF; border: .35mm solid #E2E8F0; border-radius: 4.5mm; padding: 4mm 5mm 3.4mm; }
        .pl-card h2 { display: flex; align-items: center; gap: 2.4mm; font: 700 11.5pt Poppins, sans-serif; margin-bottom: 2mm; }
        .pl-ic { width: 7.5mm; height: 7.5mm; border-radius: 2.2mm; background: #E0F2FE; color: #0284C7; display: inline-flex; align-items: center; justify-content: center; flex-shrink: 0; }
        .pl-ic svg { width: 4.6mm; height: 4.6mm; }
        .pl-sheet ul { list-style: none; }
        .pl-sheet li { display: flex; align-items: center; gap: 2.8mm; font-size: 9.2pt; padding: 1mm 0; border-bottom: .25mm dashed #E2E8F0; }
        .pl-sheet li:last-child { border-bottom: none; }
        .pl-box { width: 4.2mm; height: 4.2mm; border: .5mm solid #94A3B8; border-radius: 1.1mm; flex-shrink: 0; background: #FFFFFF; }
        .pl-line { height: 6.2mm; border-bottom: .3mm solid #CBD5E1; }
        .pl-before { margin-top: 0; background: #0284C7; color: #FFFFFF; border-radius: 4.5mm; padding: 4mm 5mm; display: grid; grid-template-columns: auto 1fr; gap: 5mm; align-items: center; }
        .pl-before h3 { font: 700 11pt/1.15 Poppins, sans-serif; width: 30mm; }
        .pl-before ul { display: grid; grid-template-columns: 1fr 1fr; gap: 1mm 5mm; }
        .pl-before li { border: none; padding: .8mm 0; font-size: 8.8pt; color: #FFFFFF; }
        .pl-before .pl-box { border-color: #E0F2FE; background: #0284C7; }
        .pl-sheet.is-dense .pl-badge { margin-top: 3.5mm; }
        .pl-sheet.is-dense .pl-main { padding-top: 5mm; }
        .pl-sheet.is-dense .pl-card { margin-bottom: 3mm; padding: 3.4mm 5mm 2.8mm; }
        .pl-sheet.is-dense .pl-card h2 { margin-bottom: 1.4mm; }
        .pl-sheet.is-dense li { padding: .75mm 0; font-size: 9pt; }
        .pl-sheet.is-dense .pl-line { height: 5.6mm; }
        .pl-sheet.is-dense .pl-before { padding: 3.2mm 5mm; }
        .pl-foot { position: absolute; left: 0; right: 0; bottom: 0; height: 22mm; background: #0B1B36; color: #FFFFFF; display: flex; align-items: center; gap: 5mm; padding: 0 14mm; border-top: 1.2mm solid #0EA5E9; }
        .pl-t1 { font: 700 11pt Poppins, sans-serif; }
        .pl-t2 { font-size: 7.8pt; line-height: 1.45; color: #BAE6FD; margin-top: .8mm; }
        .pl-t2 b { color: #FFFFFF; }
        .pl-logo2 { margin-left: auto; width: 36mm; }
        @page { size: A4; margin: 0; }
        @media print {
          html, body { margin: 0 !important; padding: 0 !important; background: #FFFFFF !important; }
          body * { visibility: hidden; }
          .pl-sheet, .pl-sheet * { visibility: visible; }
          .pl-page { padding: 0; background: none; min-height: 0; }
          .pl-wrap { width: 210mm; height: 297mm; }
          .pl-sheet { position: fixed; left: 0; top: 0; margin: 0; box-shadow: none; transform: none; }
          .pl-toolbar { display: none !important; }
        }
      `}</style>
    </div>
  );
}
