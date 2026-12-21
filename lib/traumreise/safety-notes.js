// ─────────────────────────────────────────────────────────────────────────────
// Reisehinweise im Reisefinder
//
// Ziele mit einer Warnung oder einem Abraten des Auswärtigen Amts bleiben im
// Reisefinder, die Ergebnisseite zeigt aber diesen Hinweis mit Link zum Amt.
// Der Hinweis wird beim Anzeigen gelesen (nicht im gespeicherten Ergebnis),
// damit auch ältere Ergebnisse immer den aktuellen Stand zeigen.
//
// Pflege: Eintrag ändern oder löschen, sobald sich die Lage ändert.
// Schlüssel = Katalog-ID aus lib/traumreise/catalog.js
// ─────────────────────────────────────────────────────────────────────────────

export const SAFETY_NOTES = {
  dubai: {
    text: 'Das Auswärtige Amt rät derzeit von nicht notwendigen Reisen in die Vereinigten Arabischen Emirate ab.',
    url: 'https://www.auswaertiges-amt.de/de/service/laender/vae-node/vaesicherheit-202332',
    asOf: 'Dezember 2026',
  },
  hurghada: {
    text: 'Für Ägypten gilt eine Teilreisewarnung. Hurghada liegt nicht im Warngebiet, das Auswärtige Amt rät aber zu besonderer Vorsicht.',
    url: 'https://www.auswaertiges-amt.de/aegyptensicher',
    asOf: 'Dezember 2026',
  },
  kenia: {
    text: 'Für einige abgelegene Regionen Kenias gilt eine Teilreisewarnung. Bitte vor der Buchung die aktuellen Hinweise lesen.',
    url: 'https://www.auswaertiges-amt.de/keniasicher',
    asOf: 'Dezember 2026',
  },
};

export function safetyNoteFor(catalogId) {
  return SAFETY_NOTES[String(catalogId ?? '')] ?? null;
}
