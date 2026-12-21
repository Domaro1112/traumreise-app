// ─────────────────────────────────────────────────────────────────────────────
// CHECK24-Reiseziel-Nummern für die Ziele des Reisefinders (lib/traumreise/catalog.js)
//
// Mit der Nummer öffnet „Flug + Hotel – CHECK24“ direkt die Hotels für das Ziel.
// Vorrang hat immer der CHECK24-Link einer Reiseziel-Seite im Admin; diese Liste
// greift für Ziele ohne eigene Seite (z. B. Überraschungsziele).
//
// Nummer finden: auf check24.net/pauschalreisen-vergleich das Ziel suchen und aus
// der Adresse den Wert von „c24pp_region_id“ (bzw. „areaId“) kopieren. Mehrere
// Regionen mit Komma trennen, z. B. '883,884'.
// ─────────────────────────────────────────────────────────────────────────────

export const CATALOG_CHECK24_REGION = {
  mallorca: '546',
  nordsee:  '867,889',  // Nordseeküste und Inseln, Nordfriesland & Inseln
  ostsee:   '883,884',  // Usedom, Rügen
  albanien: '927',     // Albanische Riviera (Region 927, ohne Ortsauswahl)
  slowenien: '918',   // Bled & Julische Alpen
  azoren:    '561',
  montenegro: '923',  // Bucht von Kotor
  kapverden: '1145',
  vietnam:   '742',
  kenia:     '678',
  // ── Erweiterung Dezember 2026: Nummern aus den Suchlinks der jeweiligen CHECK24-Regionsseite (20.12.2026) ──
  bodensee:  '904',          // Bodensee (Deutschland)
  mosel:     '1179',
  'saechsische-schweiz': '897',
  harz:      '887',
  'lueneburger-heide': '881',
  'salzburger-land': '857',  // Salzburg - Salzburger Land
  'berner-oberland': '841',  // Bern & Berner Oberland
  provence:  '779',
  bretagne:  '1244',
  'cote-azur': '780',
  korsika:   '774',
  london:    '836',
  ibiza:     '543',
  lanzarote: '549',
  'costa-brava': '571',
  valencia:  '566',          // Costa del Azahar (Valencia)
  korfu:     '608',
  kos:       '605',
  chalkidiki: '629',
  'tuerkische-aegaeis': '581', // Bodrum
  apulien:   '653',
  amalfikueste: '654',       // Neapel & Umgebung (Amalfiküste)
  porto:     '555',
  smaland:   '785',          // Schweden (gesamt)
  masuren:   '941',          // Danzig / Polnische Ostseeküste
  irland:    '847',
  georgien:  '1253',
  'dom-rep': '697',          // Punta Cana
  florida:   '719,720,729,718', // Orlando, Miami/Fort Lauderdale, Westküste, Key West
  'usa-westkueste': '721',   // Kalifornien
  neuseeland: '1304',        // Nordinsel
  'australien-ostkueste': '1199,1296', // Queensland, New South Wales
  namibia:   '684',
  seychellen: '1078',
  // faeroer: bei CHECK24 keine Pauschalreisen gefunden → allgemeiner Link
};

/**
 * CHECK24-Nummer zu einem freien Zielnamen (z. B. „Nordsee“ aus einem Creator-Beitrag):
 * erst genauer Treffer auf Katalog-ID oder -Namen, dann ein Katalog-Ziel als ganzes Wort
 * im Namen („Sylt, Nordsee“). Ohne Treffer: null.
 * catalog: die Liste aus lib/traumreise/catalog.js
 */
export function catalogCheck24RegionFor(name, catalog = []) {
  const norm = v => String(v ?? '').trim().toLowerCase();
  const t = norm(name);
  if (!t) return null;
  const withId = catalog.filter(c => CATALOG_CHECK24_REGION[c.id]);
  const exact = withId.find(c => c.id === t || norm(c.destination) === t);
  if (exact) return CATALOG_CHECK24_REGION[exact.id];
  const words = t.split(/[^\p{L}]+/u).filter(Boolean);
  const inside = withId.find(c => words.includes(norm(c.destination)) || words.includes(c.id));
  return inside ? CATALOG_CHECK24_REGION[inside.id] : null;
}
