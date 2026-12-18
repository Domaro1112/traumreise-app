// ─────────────────────────────────────────────────────────────────────────────
// Auszahlungs- und Steuerangaben der Creator (für Gutschriften nach § 14 UStG).
// Gemeinsame Regeln für Creator-Bereich, API und Admin.
// ─────────────────────────────────────────────────────────────────────────────

export const VAT_RATE = 19;

export const VAT_STATUS = {
  kleinunternehmer: { label: 'Kleinunternehmer (§ 19 UStG)', short: 'Kleinunternehmer', hint: 'Du weist keine Umsatzsteuer aus. Der Betrag wird ohne Steuer abgerechnet.' },
  regelbesteuert:   { label: 'Umsatzsteuerpflichtig (19 %)', short: 'Umsatzsteuerpflichtig', hint: 'In der Gutschrift werden 19 % Umsatzsteuer aus dem Betrag herausgerechnet und ausgewiesen.' },
};

const clean = (v, max) => String(v ?? '').replace(/\s+/g, ' ').trim().slice(0, max);

/** IBAN-Prüfziffer (Modulo 97) */
export function isValidIban(raw) {
  const iban = String(raw ?? '').replace(/\s+/g, '').toUpperCase();
  if (!/^[A-Z]{2}\d{2}[A-Z0-9]{11,30}$/.test(iban)) return false;
  if (iban.startsWith('DE') && iban.length !== 22) return false;
  const moved = iban.slice(4) + iban.slice(0, 4);
  let rest = 0;
  for (const ch of moved) {
    const v = /\d/.test(ch) ? ch : String(ch.charCodeAt(0) - 55);
    for (const d of v) rest = (rest * 10 + Number(d)) % 97;
  }
  return rest === 1;
}

export const formatIban = raw => String(raw ?? '').replace(/\s+/g, '').toUpperCase().replace(/(.{4})/g, '$1 ').trim();
export const maskIban = raw => {
  const i = String(raw ?? '').replace(/\s+/g, '').toUpperCase();
  return i.length > 8 ? `${i.slice(0, 4)} •••• •••• ${i.slice(-4)}` : i;
};

/** Prüft die Angaben. Gibt { error } oder { row } zurück. */
export function validateBilling(body = {}) {
  const row = {
    full_name:      clean(body.full_name, 120),
    street:         clean(body.street, 120),
    zip:            clean(body.zip, 10),
    city:           clean(body.city, 80),
    country:        'Deutschland',
    vat_status:     body.vat_status,
    tax_number:     clean(body.tax_number, 30) || null,
    vat_id:         clean(body.vat_id, 20).toUpperCase().replace(/\s/g, '') || null,
    account_holder: clean(body.account_holder, 120),
    iban:           String(body.iban ?? '').replace(/\s+/g, '').toUpperCase(),
  };
  if (row.full_name.length < 3) return { error: 'Bitte deinen vollständigen Namen (oder Firmennamen) eintragen.' };
  if (row.street.length < 4 || !/\d/.test(row.street)) return { error: 'Bitte Straße und Hausnummer eintragen.' };
  if (!/^\d{5}$/.test(row.zip)) return { error: 'Bitte eine gültige Postleitzahl (5 Ziffern) eintragen.' };
  if (row.city.length < 2) return { error: 'Bitte den Ort eintragen.' };
  if (!VAT_STATUS[row.vat_status]) return { error: 'Bitte angeben, ob du Kleinunternehmer bist oder Umsatzsteuer ausweist.' };
  if (row.tax_number && !/^[\d/ ]{10,20}$/.test(row.tax_number)) return { error: 'Die Steuernummer sieht ungültig aus (nur Ziffern und Schrägstriche, z. B. 123/456/78901).' };
  if (row.vat_id && !/^DE\d{9}$/.test(row.vat_id)) return { error: 'Die USt-IdNr. muss mit DE beginnen und 9 Ziffern haben.' };
  if (!row.tax_number && !row.vat_id) return { error: 'Für eine Gutschrift brauchen wir deine Steuernummer oder deine USt-IdNr.' };
  if (row.account_holder.length < 3) return { error: 'Bitte den Kontoinhaber eintragen.' };
  if (!isValidIban(row.iban)) return { error: 'Die IBAN ist ungültig. Bitte noch einmal prüfen.' };
  return { row };
}

export const billingComplete = b => Boolean(b && b.full_name && b.street && b.zip && b.city && b.vat_status && (b.tax_number || b.vat_id) && b.iban);

/** Brutto → Netto/Steuer (Beträge in den Bedingungen sind Bruttobeträge) */
export function splitVat(gross, vatStatus) {
  const g = Math.round(Number(gross) * 100) / 100;
  if (vatStatus !== 'regelbesteuert') return { gross: g, net: g, vat: 0, rate: 0 };
  const net = Math.round((g / (1 + VAT_RATE / 100)) * 100) / 100;
  return { gross: g, net, vat: Math.round((g - net) * 100) / 100, rate: VAT_RATE };
}

export const isMissingBillingTables = err => !!err && /creator_billing|creator_credit_notes|next_credit_note_number/.test(String(err.message ?? err));
