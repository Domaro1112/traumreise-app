import 'server-only';
// ─────────────────────────────────────────────────────────────────────────────
// Gutschriften für Creator-Auszahlungen (§ 14 Abs. 2 Satz 2 UStG):
// erstellen (fortlaufende Nummer, unveränderliche Angaben), als PDF ausgeben
// und per E-Mail an den Creator senden.
// ─────────────────────────────────────────────────────────────────────────────
import { createServerClient } from '@/lib/supabase/server';
import { LEGAL } from '@/lib/legal-config';
import { loadPrograms } from '@/lib/creator-program';
import { splitVat, billingComplete, maskIban } from '@/lib/creator-billing';
import { MiniPdf, A4, wrap } from '@/lib/pdf-mini';
import { PDF_LOGO } from '@/lib/pdf-logo';

const eur = v => `${new Intl.NumberFormat('de-DE', { minimumFractionDigits: 2, maximumFractionDigits: 2 }).format(Number(v || 0))} €`;
const day = d => (d ? new Date(d).toLocaleDateString('de-DE', { timeZone: 'Europe/Berlin', day: '2-digit', month: '2-digit', year: 'numeric' }) : '');
const isoDay = d => new Date(new Date(d).toLocaleString('en-US', { timeZone: 'Europe/Berlin' })).toISOString().slice(0, 10);

/**
 * Legt die Gutschrift zu einer überwiesenen Auszahlung an. Gibt es schon eine,
 * wird diese zurückgegeben (nie doppelt). Ergebnis: { note } oder { error }.
 */
export async function createCreditNoteForPayout(payoutId) {
  const supabase = createServerClient();
  const { data: existing } = await supabase.from('creator_credit_notes').select('*').eq('payout_id', payoutId).maybeSingle();
  if (existing) return { note: existing };

  const { data: payout } = await supabase.from('creator_payouts').select('*').eq('id', payoutId).maybeSingle();
  if (!payout) return { error: 'Auszahlung nicht gefunden.' };
  if (payout.status !== 'paid') return { error: 'Die Auszahlung ist noch nicht als überwiesen markiert.' };

  const [{ data: billing, error: bErr }, { data: comms }, programs] = await Promise.all([
    supabase.from('creator_billing').select('*').eq('creator_id', payout.creator_id).maybeSingle(),
    supabase.from('creator_commissions').select('id, program_key, booked_at, creator_amount, partner_commission, share_percent').eq('payout_id', payoutId).order('booked_at'),
    loadPrograms(),
  ]);
  if (bErr) return { error: bErr.message };
  if (!billingComplete(billing)) return { error: 'Der Creator hat seine Auszahlungsdaten noch nicht vollständig eingetragen.' };

  const label = key => programs.find(p => p.key === key)?.label ?? (key ? String(key) : 'Partnerprogramm');
  const items = (comms ?? []).map(c => ({
    date: c.booked_at, text: `Provisionsbeteiligung ${label(c.program_key)}${Number(c.share_percent) ? ` (${Number(c.share_percent)} %)` : ''}`, amount: Number(c.creator_amount),
  }));
  const sum = items.reduce((s, i) => s + i.amount, 0);
  const gross = Math.abs(sum - Number(payout.amount)) < 0.01 ? sum : Number(payout.amount);
  const v = splitVat(gross, billing.vat_status);
  const dates = (comms ?? []).map(c => c.booked_at).filter(Boolean).sort();

  const { data: number, error: nErr } = await supabase.rpc('next_credit_note_number');
  if (nErr || !number) return { error: nErr?.message ?? 'Keine Gutschrift-Nummer erhalten.' };

  const row = {
    number,
    payout_id: payout.id,
    creator_id: payout.creator_id,
    issued_at: new Date().toISOString(),
    service_from: dates[0] ? isoDay(dates[0]) : null,
    service_to: dates.length ? isoDay(dates[dates.length - 1]) : null,
    gross: v.gross, net: v.net, vat: v.vat, vat_rate: v.rate, vat_status: billing.vat_status,
    recipient: {
      full_name: billing.full_name, street: billing.street, zip: billing.zip, city: billing.city, country: billing.country,
      tax_number: billing.tax_number, vat_id: billing.vat_id, iban_masked: maskIban(billing.iban), paid_at: payout.paid_at,
    },
    issuer: { name: LEGAL.ownerName, brand: LEGAL.brand, street: LEGAL.street, zip: LEGAL.zip, city: LEGAL.city, country: LEGAL.country, email: LEGAL.email, url: LEGAL.url },
    items,
  };
  const { data: note, error } = await supabase.from('creator_credit_notes').insert(row).select('*').single();
  if (error?.code === '23505') {
    const { data: again } = await supabase.from('creator_credit_notes').select('*').eq('payout_id', payoutId).maybeSingle();
    if (again) return { note: again };
  }
  if (error || !note) return { error: error?.message ?? 'Gutschrift konnte nicht gespeichert werden.' };
  return { note };
}

/** PDF der Gutschrift (aus den gespeicherten, unveränderlichen Angaben). */
export function creditNotePdf(note) {
  const pdf = new MiniPdf();
  const L = 56, R = A4.w - 56;
  const r = note.recipient ?? {};
  const s = note.issuer ?? {};
  const muted = '#64748B', dark = '#0F172A';

  // Kopf
  pdf.rect(0, 0, A4.w, 6, { fill: '#0EA5E9' });
  // Original-Logo (150 pt breit)
  const logoW = 150, logoH = logoW * PDF_LOGO.height / PDF_LOGO.width;
  pdf.image(L - 4, 30, logoW, logoH, Uint8Array.from(Buffer.from(PDF_LOGO.base64, 'base64')), PDF_LOGO.width, PDF_LOGO.height);
  pdf.text(L, 30 + logoH + 12, 'Creator-Programm', { size: 9, color: muted });
  [s.name, s.street, `${s.zip ?? ''} ${s.city ?? ''}`.trim(), s.email].filter(Boolean)
    .forEach((t, i) => pdf.text(R, 50 + i * 12, t, { size: 9, color: muted, align: 'right' }));

  // Empfänger (Leistender = Creator)
  pdf.text(L, 128, `${s.name} · ${s.street} · ${s.zip} ${s.city}`, { size: 7, color: muted });
  pdf.line(L, 132, L + 250, 132, { width: 0.4 });
  [r.full_name, r.street, `${r.zip} ${r.city}`, r.country && r.country !== 'Deutschland' ? r.country : null].filter(Boolean)
    .forEach((t, i) => pdf.text(L, 150 + i * 14, t, { size: 11 }));

  // Angaben rechts
  const info = [
    ['Gutschrift-Nr.', note.number],
    ['Datum', day(note.issued_at)],
    ['Leistungszeitraum', note.service_from ? (note.service_from === note.service_to ? day(note.service_from) : `${day(note.service_from)} – ${day(note.service_to)}`) : day(note.issued_at)],
    r.tax_number ? ['Ihre Steuernummer', r.tax_number] : null,
    r.vat_id ? ['Ihre USt-IdNr.', r.vat_id] : null,
  ].filter(Boolean);
  info.forEach(([k, v], i) => {
    pdf.text(R - 215, 150 + i * 15, k, { size: 9, color: muted });
    pdf.text(R, 150 + i * 15, v, { size: 9.5, bold: true, align: 'right' });
  });

  // Titel und Einleitung
  let y = 250;
  pdf.text(L, y, 'Gutschrift', { size: 20, bold: true });
  y += 22;
  for (const line of wrap('Im Rahmen des ApeAround Creator-Programms rechnen wir Ihre Leistungen (Empfehlung von Reiseangeboten über Ihre persönlichen Empfehlungslinks) im Gutschriftverfahren nach § 14 Abs. 2 Satz 2 UStG ab. Ihr Anteil an den bestätigten Provisionen:', 10, R - L)) {
    pdf.text(L, y, line, { size: 10, color: '#334155' }); y += 14;
  }

  // Tabelle
  y += 10;
  pdf.rect(L, y - 12, R - L, 20, { fill: '#F1F5F9' });
  pdf.text(L + 8, y + 2, 'Datum', { size: 9, bold: true, color: muted });
  pdf.text(L + 90, y + 2, 'Leistung', { size: 9, bold: true, color: muted });
  pdf.text(R - 8, y + 2, 'Betrag', { size: 9, bold: true, color: muted, align: 'right' });
  y += 24;
  const items = Array.isArray(note.items) && note.items.length ? note.items : [{ date: note.issued_at, text: 'Provisionsbeteiligung Creator-Programm', amount: note.gross }];
  for (const it of items) {
    if (y > A4.h - 170) { pdf.addPage(); y = 70; }
    const lines = wrap(it.text, 9.5, R - L - 190);
    pdf.text(L + 8, y, day(it.date), { size: 9.5 });
    lines.forEach((ln, i) => pdf.text(L + 90, y + i * 12, ln, { size: 9.5 }));
    pdf.text(R - 8, y, eur(it.amount), { size: 9.5, align: 'right' });
    y += 12 * lines.length + 6;
    pdf.line(L, y - 4, R, y - 4, { width: 0.3, color: '#E2E8F0' });
    y += 4;
  }

  // Summen
  if (y > A4.h - 200) { pdf.addPage(); y = 70; }
  y += 10;
  const sumRow = (k, v, bold = false, size = 10) => { pdf.text(R - 200, y, k, { size, bold, color: bold ? dark : '#334155' }); pdf.text(R - 8, y, v, { size, bold, align: 'right' }); y += size + 8; };
  if (note.vat_status === 'regelbesteuert') {
    sumRow('Nettobetrag', eur(note.net));
    sumRow(`zzgl. Umsatzsteuer ${Number(note.vat_rate)} %`, eur(note.vat));
    pdf.line(R - 200, y - 6, R, y - 6, { width: 0.8, color: dark }); y += 4;
    sumRow('Gutschriftbetrag', eur(note.gross), true, 12);
  } else {
    pdf.line(R - 200, y - 6, R, y - 6, { width: 0.8, color: dark }); y += 4;
    sumRow('Gutschriftbetrag', eur(note.gross), true, 12);
  }

  // Hinweise
  y += 14;
  const notes = [
    note.vat_status === 'regelbesteuert' ? null : 'Kein Ausweis der Umsatzsteuer, da der leistende Unternehmer Kleinunternehmer im Sinne von § 19 UStG ist.',
    r.paid_at ? `Der Betrag wurde am ${day(r.paid_at)} auf Ihr Konto ${r.iban_masked ?? ''} überwiesen.` : `Der Betrag wird auf Ihr Konto ${r.iban_masked ?? ''} überwiesen.`,
    'Bitte prüfen Sie die Angaben. Sie können dieser Gutschrift widersprechen; dann verliert sie die Wirkung einer Rechnung und Sie stellen uns stattdessen eine Rechnung aus.',
    'Bitte bewahren Sie diese Gutschrift zehn Jahre auf (§ 14b UStG).',
  ].filter(Boolean);
  for (const t of notes) {
    if (y > A4.h - 80) { pdf.addPage(); y = 70; }
    for (const line of wrap(t, 9, R - L)) { pdf.text(L, y, line, { size: 9, color: '#475569' }); y += 12; }
    y += 4;
  }

  // Fußzeile
  pdf.line(L, A4.h - 52, R, A4.h - 52, { width: 0.4 });
  pdf.text(L, A4.h - 38, `${s.name} · ${s.brand} · ${s.street} · ${s.zip} ${s.city} · ${s.email}`, { size: 7.5, color: muted });

  return pdf.toBytes({ title: `Gutschrift ${note.number}` });
}

export const creditNoteFilename = note => `ApeAround-Gutschrift-${note.number}.pdf`;

/** Gutschrift per E-Mail an den Creator senden und Versand vermerken. */
export async function sendCreditNoteMail(note) {
  const supabase = createServerClient();
  const [{ sendCreatorCreditNote }, { creatorEmail, hubUrl }] = await Promise.all([import('@/lib/email'), import('@/lib/creator-links')]);
  const { data: profile } = await supabase.from('creator_profiles')
    .select('display_name, contact_email, application_id, onboarding_token').eq('id', note.creator_id).maybeSingle();
  if (!profile) return { sent: false, error: 'Creator nicht gefunden.' };
  const email = await creatorEmail(profile);
  if (!email) return { sent: false, error: 'Keine E-Mail-Adresse beim Creator.' };
  const pdf = creditNotePdf(note);
  const mail = await sendCreatorCreditNote(email, profile.display_name, {
    number: note.number, amount: note.gross, paidAt: note.recipient?.paid_at ?? null,
    pdf: Buffer.from(pdf), filename: creditNoteFilename(note),
    hubUrl: profile.onboarding_token ? hubUrl(profile.onboarding_token) : null,
  });
  if (mail.sent) await supabase.from('creator_credit_notes').update({ sent_at: new Date().toISOString(), sent_to: email }).eq('id', note.id);
  return mail;
}
