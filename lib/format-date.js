// Datum im deutschen Format (13.12.2026). Unbekannte Werte werden unverändert zurückgegeben.
export function formatGermanDate(value) {
  if (!value) return '';
  const d = new Date(value);
  if (Number.isNaN(d.getTime())) return value;
  return d.toLocaleDateString('de-DE', { day: '2-digit', month: '2-digit', year: 'numeric', timeZone: 'Europe/Berlin' });
}

// Lesezeit ohne doppeltes „Lesezeit“ (manche Importe liefern „8 Min. Lesezeit“).
export function readingTimeLabel(value) {
  const v = String(value || '').replace(/\s*Lesezeit\s*$/i, '').trim();
  return v ? `${v} Lesezeit` : '';
}

// Kurzform für Karten mit Uhr-Symbol: „8 Min.“
export function readingTimeShort(value) {
  return String(value || '').replace(/\s*Lesezeit\s*$/i, '').trim();
}
