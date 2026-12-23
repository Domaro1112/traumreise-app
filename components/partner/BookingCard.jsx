import { Hotel, ArrowUpRight } from 'lucide-react';

// ── Booking.com (CJ) – Hotel-Hinweis ────────────────────────────────────────
// Eigener Text und eigenes Bild, kein Booking-Logo, keine Preise/Rabatte, als Anzeige
// gekennzeichnet. Der Link läuft über /go/booking (zählt den Klick, baut den CJ-Deeplink).
// Regeln siehe lib/partner/booking.js.

export default function BookingCard({ href, place, title, text, compact = false }) {
  if (!href) return null;
  const heading = title ?? (place ? `Hotels in ${place}` : 'Das passende Hotel finden');
  const body = text ?? (place
    ? `Vom kleinen Stadthotel bis zum Resort am Meer: Unterkünfte für ${place} vergleichst du bei Booking.com.`
    : 'Vom kleinen Stadthotel bis zum Resort am Meer: Unterkünfte für deine Reise vergleichst du bei Booking.com.');
  return (
    <a href={href} target="_blank" rel="sponsored nofollow noopener noreferrer"
      className={`bk-card${compact ? ' bk-card-compact' : ''}`}
      aria-label={`${heading} – bei Booking.com ansehen (Anzeige, öffnet in neuem Tab)`}>
      <style>{CSS}</style>
      <span className="bk-card-top">
        <img src="/images/partner/hotel.webp" alt="Beispielbild Hotelzimmer" loading="lazy" width={1200} height={675} />
        <span className="bk-card-ad">Anzeige</span>
      </span>
      <span className="bk-card-body">
        <span className="bk-card-kicker"><Hotel size={13} strokeWidth={2.4} aria-hidden="true" />Hotel-Tipp</span>
        <span className="bk-card-title">{heading}</span>
        <span className="bk-card-text">{body}</span>
        <span className="bk-card-btn">Hotels bei Booking.com ansehen<ArrowUpRight size={15} strokeWidth={2.4} aria-hidden="true" /></span>
      </span>
    </a>
  );
}

const CSS = `
.bk-card{display:flex;flex-direction:column;background:#fff;border:1px solid #BFDBFE;border-radius:18px;overflow:hidden;text-decoration:none;color:#0F172A;margin-bottom:16px;transition:border-color .15s,box-shadow .15s}
.bk-card:hover{border-color:#93C5FD;box-shadow:0 10px 24px rgba(0,53,128,.08)}
.bk-card-top{position:relative;display:block;aspect-ratio:16/9;background:#DBEAFE}
.bk-card-top img{position:absolute;inset:0;width:100%;height:100%;object-fit:cover}
.bk-card-ad{position:absolute;top:10px;right:10px;background:rgba(255,255,255,.94);color:#475569;font-size:11px;font-weight:600;border-radius:6px;padding:2px 7px}
.bk-card-body{display:flex;flex-direction:column;gap:7px;padding:16px 18px 18px}
.bk-card-kicker{display:inline-flex;align-items:center;gap:5px;color:#1D4ED8;font-size:11.5px;font-weight:800;letter-spacing:.06em;text-transform:uppercase}
.bk-card-title{font-family:var(--font-heading,Poppins),sans-serif;font-size:16px;font-weight:700}
.bk-card-text{font-size:13.5px;line-height:1.55;color:#475569}
.bk-card-btn{margin-top:6px;min-height:44px;display:flex;align-items:center;justify-content:center;gap:6px;border-radius:12px;background:#1E40AF;color:#fff;font-size:14px;font-weight:700;padding:0 14px;text-align:center}
.bk-card:hover .bk-card-btn{background:#1E3A8A}
@media (max-width:959px){
  .bk-card-compact{flex-direction:row;align-items:stretch}
  .bk-card-compact .bk-card-top{aspect-ratio:auto;width:34%;min-width:110px;flex-shrink:0}
  .bk-card-compact .bk-card-body{padding:14px 16px 16px}
}
@media (max-width:420px){
  .bk-card-compact{flex-direction:column}
  .bk-card-compact .bk-card-top{width:100%;aspect-ratio:16/9}
}
`;
