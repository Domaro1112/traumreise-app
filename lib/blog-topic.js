// Thema eines Blogartikels erkennen (aus Titel, Kategorie und Schlagwörtern).
// Genutzt von der Abschluss-Box und der FAQ-Überschrift unter Artikeln.

// Sammelbegriffe, die kein konkretes Reiseziel sind
const BROAD = /^(europa|asien|afrika|amerika|nordamerika|suedamerika|südamerika|ozeanien|welt|weltweit|international|deutschland und europa)$/i;

/** Konkreter Ort aus dem Feld „Reiseziel“ – oder null bei leer/„Europa“ usw. */
export function specificPlace(name) {
  const n = String(name ?? '').trim();
  return n && !BROAD.test(n) ? n : null;
}

// Reihenfolge = Vorrang (z. B. „Camping-Roadtrip“ zählt als Camping)
const TOPICS = [
  { id: 'camping',         match: /camping|campen|zelt|wohnmobil|wohnwagen|camper|glamping|stellplatz|mobilheim/i, faq: 'Häufige Fragen zum Campingurlaub' },
  { id: 'ferienpark',      match: /ferienpark|center ?parcs|landal|roompot|sunparks|topparken/i,                    faq: 'Häufige Fragen zu Ferienparks' },
  { id: 'motorrad',        match: /motorrad|biker/i,                                                                faq: 'Häufige Fragen zum Motorradurlaub' },
  { id: 'alleinerziehend', match: /alleinerziehend/i,                                                               faq: 'Häufige Fragen zum Urlaub als Alleinerziehende' },
  { id: 'ferienhaus',      match: /ferienwohnung|ferienhaus|ferienhäuser|ferienunterkunft|\bfewo\b|selbstversorger/i,  faq: 'Häufige Fragen zu Ferienwohnungen' },
  { id: 'hotel',           match: /\bhotels?\b|hotel-|resort/i,                                                               faq: 'Häufige Fragen zu Hotels' },
  { id: 'mietwagen',       match: /mietwagen|roadtrip|road ?trip|rundreise mit dem auto/i,                         faq: 'Häufige Fragen zum Roadtrip' },
];

/** @returns {string|null} Themen-ID oder null */
export function blogTopic(text) {
  return TOPICS.find(t => t.match.test(String(text ?? '')))?.id ?? null;
}

/** Überschrift über den FAQ eines Artikels. */
export function faqHeading(text, destination) {
  const t = TOPICS.find(x => x.match.test(String(text ?? '')));
  const place = specificPlace(destination);
  if (t) return t.id === 'camping' && place ? `Häufige Fragen zum Camping in ${place}` : t.faq;
  return place ? `Häufige Fragen zu ${place}` : 'Häufige Fragen';
}
