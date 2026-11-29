// Inhalte der Seite „Koffer & Gepäck“, die sich selten ändern.
// Die Produkte selbst pflegst du im Admin unter „Koffer & Gepäck“.

export const LUGGAGE_SECTIONS = [
  { id: 'handgepaeck', label: 'Handgepäck',         title: 'Handgepäck: leicht und ohne Aufpreis',   text: 'Koffer und Taschen in den gängigen Kabinenmaßen – damit nichts am Gate nachbezahlt werden muss.' },
  { id: 'familie',     label: 'Familie',            title: 'Für Familien: viel Platz, wenig Gewicht', text: 'Große und mittlere Koffer, mit denen die ganze Familie unter der Freigepäckgrenze bleibt.' },
  { id: 'kinder',      label: 'Kinder',             title: 'Für Kinder: selbst ziehen, draufsitzen, Spaß haben', text: 'Kinderkoffer und Rucksäcke, mit denen die Kleinen ihr eigenes Gepäck tragen.' },
  { id: 'camping',     label: 'Camping & Roadtrip', title: 'Camping & Roadtrip: flexibel packen',     text: 'Weiche Taschen und Packsäcke, die in jeden Kofferraum und jedes Wohnmobil passen.' },
  { id: 'zubehoer',    label: 'Zubehör',            title: 'Kleine Helfer mit großer Wirkung',        text: 'Zubehör, das Platz spart, Gebühren vermeidet und den Koffer wiederfinden lässt.' },
];

export const sectionLabel = id => LUGGAGE_SECTIONS.find(s => s.id === id)?.label ?? id;

export const LUGGAGE_TRIPS = [
  { tag: 'Wochenende',   title: 'Kurztrip & Städtereise', text: 'Nur mit Handgepäck fliegen und Gebühren sparen.',                     size: 'Handgepäck · ca. 35–40 l', section: 'handgepaeck' },
  { tag: '1 Woche',      title: 'Strand oder Rundreise',  text: 'Ein mittlerer Koffer pro Person, dazu eine kleine Tasche.',          size: 'Mittel · ca. 60–75 l',     section: 'familie' },
  { tag: '2 Wochen',     title: 'Familienurlaub',         text: 'Großer Koffer plus Kinderkoffer, damit jeder sein Teil trägt.',      size: 'Groß · ab ca. 90 l',       section: 'kinder' },
  { tag: 'Mit dem Auto', title: 'Camping & Roadtrip',     text: 'Weiche Taschen passen besser in Kofferraum und Wohnmobil.',          size: 'Reisetasche · flexibel',   section: 'camping' },
];

// Handgepäck-Maße (Länge × Breite × Höhe) – vor Änderungen bei den Fluglinien prüfen
export const AIRLINES_CHECKED = 'November 2026';
export const AIRLINES = [
  { name: 'Ryanair',   small: '40 × 30 × 20 cm', cabin: '55 × 40 × 20 cm', weight: '10 kg', note: 'Kabinenkoffer nur mit Priority' },
  { name: 'Eurowings', small: '40 × 30 × 25 cm', cabin: '55 × 40 × 23 cm', weight: '8 kg',  note: 'Kabinenkoffer ab Tarif Smart' },
  { name: 'Lufthansa', small: '40 × 30 × 15 cm', cabin: '55 × 40 × 23 cm', weight: '8 kg',  note: 'In Economy Basic nur die kleine Tasche' },
  { name: 'Condor',    small: '40 × 30 × 15 cm', cabin: '55 × 40 × 23 cm', weight: '8 kg',  note: 'Kabinenkoffer ab Economy Classic' },
  { name: 'easyJet',   small: '45 × 36 × 20 cm', cabin: '56 × 45 × 25 cm', weight: '15 kg', note: 'Großes Stück zubuchbar' },
];

export const LUGGAGE_FAQ = [
  { q: 'Wie groß darf Handgepäck sein?', a: 'Das hängt von Fluglinie und Tarif ab. Für den Kabinenkoffer sind 55 × 40 × 23 cm weit verbreitet, Ryanair erlaubt nur 20 cm Tiefe. Kostenlos ist bei vielen Billigfliegern nur eine kleine Tasche unter dem Vordersitz. Prüfe die Regeln deiner Fluglinie immer vor der Reise.' },
  { q: 'Zählen Rollen und Griff zu den Maßen?', a: 'Ja. Die Maße gelten für den ganzen Koffer inklusive Rollen, Griffen und Außentaschen. Achte beim Kauf auf die Außenmaße, nicht nur auf das Innenvolumen.' },
  { q: 'Wie viel Liter brauche ich pro Woche?', a: 'Als grober Richtwert reichen 60 bis 75 Liter für eine Person und eine Woche. Für zwei Wochen oder mit viel Strandkram sind 90 Liter und mehr bequem.' },
  { q: 'Hartschale oder Weichgepäck?', a: 'Hartschalen schützen den Inhalt besser und sind ideal für Flugreisen. Weichgepäck hat Außentaschen, ist oft erweiterbar und passt sich im Kofferraum besser an – gut für Roadtrips und Camping.' },
  { q: 'Verdient ApeAround an den Links?', a: 'Ja. Die Links zu Amazon sind Partnerlinks. Kaufst du darüber ein, erhalten wir eine kleine Provision. Für dich ändert sich der Preis nicht. Die Auswahl ist eine Kaufberatung, kein Produkttest.' },
];

// Kurzlinks aus SiteStripe & App (amzn.to, amzn.eu, link.amazon, a.co)
const SHORT_HOSTS = /^(amzn\.to|amzn\.eu|link\.amazon|a\.co)$/i;

export function isAmazonShortLink(raw) {
  try { return SHORT_HOSTS.test(new URL(String(raw ?? '').trim()).hostname.replace(/^www\./i, '')); }
  catch { return false; }
}

/** Ist das ein Link auf eine Amazon-Seite (kein Bild)? Für die Prüfung des Bildfelds. */
export function isAmazonPageUrl(raw) {
  try {
    const host = new URL(String(raw ?? '').trim()).hostname.replace(/^www\./i, '');
    return /(^|\.)amazon\.(de|com|co\.uk|fr|it|es|nl|at)$/i.test(host) || SHORT_HOSTS.test(host);
  } catch { return false; }
}

/** Amazon-Link aufräumen: aus Produktlinks wird die kurze Form …/dp/ASIN. Kurzlinks löst der Server vorher auf. */
export function normalizeAmazonUrl(raw) {
  const s = String(raw ?? '').trim();
  if (!s) return { error: 'Bitte einen Amazon-Link eintragen.' };
  let url;
  try { url = new URL(s); } catch { return { error: 'Das ist kein gültiger Link. Er muss mit https:// beginnen.' }; }
  if (isAmazonShortLink(s)) return { error: 'Der Kurzlink konnte nicht aufgelöst werden. Bitte in SiteStripe „Langer Link“ wählen oder den Link aus der Adresszeile einfügen.' };
  if (!/(^|\.)amazon\.de$/i.test(url.hostname)) return { error: 'Bitte einen Link von amazon.de einfügen.' };
  const asin = /\/(?:dp|gp\/product|gp\/aw\/d)\/([A-Z0-9]{10})(?:[/?]|$)/i.exec(url.pathname + '/')?.[1];
  if (!asin) return { error: 'In dem Link steht keine Produktnummer (ASIN). Bitte den Link direkt von der Produktseite nehmen.' };
  return { url: `https://www.amazon.de/dp/${asin.toUpperCase()}` };
}
