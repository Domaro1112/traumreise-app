// ─────────────────────────────────────────────────────────────────────────────
// Campingurlaub-Seite (/campingurlaub): Inhalte und Partner-Links.
//
// Partner-Links laufen über /go/<anbieter>?url=… . Solange im Admin unter
// „Affiliate“ keine ID hinterlegt ist, führt der Link ganz normal (ohne
// Provision) zur Zielseite. Nach einer Zusage nur die ID eintragen.
// ─────────────────────────────────────────────────────────────────────────────

const IMG = '/images/camping';

/** Hintergrundbild; das Ersatzbild greift nur, wenn kein eigenes Bild angegeben ist. */
export const bg = (src, fallback) => `url('${src || fallback}')`;

export const CAMPING_PARTNERS = {
  pincamp:  { name: 'PiNCAMP',   base: 'https://www.pincamp.de/' },
  roadsurfer: { name: 'roadsurfer', base: 'https://roadsurfer.com/de/' },
  tuicamper:  { name: 'TUI CAMPER', base: 'https://www.tuicamper.com/' },
  campinginfo: { name: 'camping.info', base: 'https://www.camping.info/de' },
};

/** Startseite von camping.info (Ziel, wenn es für eine Region keine eigene Seite gibt). */
export const CAMPINGINFO_HOME = 'https://www.camping.info/de';

/** Weiterleitung über /go (Klickzählung + Provision, sobald freigeschaltet). */
export const goLink = (provider, url) => `/go/${provider}?url=${encodeURIComponent(url)}`;

/** Camper-Vermieter (Reihenfolge = Vorrang). Angezeigt wird nur, wer im Admin aktiv ist. */
export const CAMPER_PARTNERS = [
  { key: 'roadsurfer', name: 'roadsurfer', url: goLink('roadsurfer', 'https://roadsurfer.com/de/'),
    text: 'Moderne Camper Vans und Wohnmobile – Abholung an vielen Stationen in Deutschland und Europa.' },
  { key: 'tuicamper', name: 'TUI CAMPER', url: goLink('tuicamper', 'https://www.tuicamper.com/'),
    text: 'Wohnmobile weltweit, von Europa bis USA, Kanada, Australien und Neuseeland – mit deutschem Ansprechpartner.' },
];

/** Aktive Camper-Vermieter; ohne Liste (z. B. ohne Datenbank) alle. */
export const activeCamperPartners = (earning) =>
  Array.isArray(earning) ? CAMPER_PARTNERS.filter(p => earning.includes(p.key)) : CAMPER_PARTNERS;

// Länder, in denen eine Wohnmobil-Rundreise typisch ist (Hinweis auf Reiseziel-Seiten)
const CAMPER_COUNTRIES = new Set(['usa', 'vereinigte staaten', 'kanada', 'australien', 'neuseeland', 'island', 'norwegen',
  'schweden', 'finnland', 'schottland', 'irland', 'grossbritannien', 'suedafrika', 'namibia']);

/** Soll eine Reiseziel-Seite den Wohnmobil-Hinweis zeigen? (Campingziele und klassische Camper-Länder) */
export function camperFitsDestination(dest) {
  if (!dest) return false;
  if (campingInfoFor(dest)) return true;
  return [dest.country, dest.name].some(v => CAMPER_COUNTRIES.has(ciKey(v)));
}

export const CAMPING_HERO = {
  image: `${IMG}/camping-hero.jpg`,
  fallback: '/images/alleinerziehende/camping.jpg',
  searchUrl: goLink('campinginfo', 'https://www.camping.info/de'),
  camperUrl: goLink('roadsurfer', 'https://roadsurfer.com/de/'),
  reviewsUrl: goLink('campinginfo', 'https://www.camping.info/de'),
};

export const CAMPING_TYPES = [
  { id: 'zelt',      title: 'Zelt',                       image: `${IMG}/art-zelt.jpg`,      fallback: '/images/alleinerziehende/camping.jpg',
    text: 'Am nächsten an der Natur und am günstigsten. Ideal für Wochenenden, Festivals und alle, die gern unter freiem Himmel aufwachen.' },
  { id: 'wohnmobil', title: 'Wohnwagen & Wohnmobil',       image: `${IMG}/art-wohnmobil.jpg`, fallback: '/images/mietwagen/mietwagen-vorteile.jpg',
    text: 'Bett, Küche und Bad immer dabei. Perfekt für Roadtrips mit mehreren Stationen – auch gemietet für ein, zwei Wochen.' },
  { id: 'glamping',  title: 'Mobilheim & Glamping',        image: `${IMG}/art-glamping.jpg`,  fallback: '/images/reisearten/luxus.jpg',
    text: 'Camping-Gefühl ohne Aufbau: Mobilheime, Safarizelte und Lodges mit richtigem Bett, oft mit Terrasse und eigenem Bad.' },
  { id: 'kinder',    title: 'Camping mit Kindern',         image: `${IMG}/art-kinder.jpg`,    fallback: '/images/reisearten/familie.jpg',
    text: 'Spielplätze, Kinderanimation, Pools und andere Kinder zum Spielen – viele Plätze sind echte Familienparadiese.' },
  { id: 'meer',      title: 'Camping am Meer',             image: `${IMG}/art-meer.jpg`,      fallback: '/images/alleinerziehende/nordsee.jpg',
    text: 'Morgens ins Wasser, abends Sonnenuntergang vor dem Zelt. Plätze in Strandnähe sind beliebt – früh buchen lohnt sich.' },
  { id: 'berge',     title: 'Camping am See & in den Bergen', image: `${IMG}/art-berge.jpg`, fallback: '/images/reisearten/natur.jpg',
    text: 'Klare Seen, Wanderwege direkt am Platz und kühle Nächte. Ideal für Aktive und alle, die es ruhiger mögen.' },
];

// campinginfoUrl: geprüfte Regionsseite bei camping.info (fehlt sie, führt der Button zur Startseite).
// url: Regionsseite bei PiNCAMP (Zweitlink).
// Regionen: eigenes Camping-Bild, sonst Bild aus dem Admin (passendes Reiseziel), sonst Ersatzbild.
export const CAMPING_REGIONS = [
  { id: 'ostsee',     name: 'Ostsee',        country: 'Deutschland', image: `${IMG}/region-ostsee.jpg`, fallback: '/images/reisearten/strand.jpg',
    text: 'Lange Sandstrände, Steilküsten und viele familienfreundliche Plätze direkt hinter der Düne.',
    url: 'https://www.pincamp.de/campingurlaub/ostsee',
    campinginfoUrl: 'https://www.camping.info/de/beliebte-region/ostsee' },
  { id: 'nordsee',    name: 'Nordsee',       country: 'Deutschland', image: `${IMG}/region-nordsee.jpg`, fallback: '/images/alleinerziehende/nordsee.jpg',
    text: 'Weite Strände, Wattwandern und frische Luft – ideal für Familien mit Kindern.',
    url: 'https://www.pincamp.de/campingurlaub/nordsee',
    campinginfoUrl: 'https://www.camping.info/de/beliebte-region/nordsee' },
  { id: 'bodensee',   name: 'Bodensee',      country: 'Deutschland', image: `${IMG}/region-bodensee.jpg`, fallback: '/images/reisearten/natur.jpg',
    text: 'Baden, Radfahren und Alpenblick: Plätze direkt am Ufer mit Steg und Badestelle.',
    url: 'https://www.pincamp.de/campingurlaub/bodensee',
    campinginfoUrl: 'https://www.camping.info/de/beliebte-region/s%C3%BCddeutschland' },
  { id: 'bayern',     name: 'Bayern',        country: 'Deutschland', image: `${IMG}/region-bayern.jpg`, fallback: '/images/jahreszeiten/herbst.jpg',
    text: 'Seen, Berge und Biergärten – vom Chiemsee bis ins Allgäu für Wanderer und Familien.',
    url: 'https://www.pincamp.de/campingurlaub/bayern',
    campinginfoUrl: 'https://www.camping.info/de/beliebte-region/oberbayern' },
  { id: 'gardasee',   name: 'Gardasee',      country: 'Italien',     image: `${IMG}/region-gardasee.jpg`, fallback: '/images/jahreszeiten/sommer.jpg',
    text: 'Einer der Camping-Klassiker: große Plätze mit Pools, Seezugang und mediterranem Flair.',
    url: 'https://www.pincamp.de/campingurlaub/gardasee',
    campinginfoUrl: 'https://www.camping.info/de/beliebte-region/gardasee' },
  { id: 'kroatien',   name: 'Kroatien',      country: 'Kroatien',    image: `${IMG}/region-kroatien.jpg`, fallback: '/images/reisearten/strand.jpg',
    text: 'Glasklares Meer, Pinienwälder und Plätze direkt am Wasser – besonders in Istrien.',
    url: 'https://www.pincamp.de/campingurlaub/kroatien',
    campinginfoUrl: 'https://www.camping.info/de/land/kroatien' },
  { id: 'suedfrankreich', name: 'Südfrankreich', country: 'Frankreich', image: `${IMG}/region-suedfrankreich.jpg`, fallback: '/images/jahreszeiten/sommer.jpg',
    text: 'Provence, Côte d’Azur und Atlantikküste: Lavendel, Sonne und große Ferienplätze.',
    url: 'https://www.pincamp.de/campingurlaub/frankreich',
    campinginfoUrl: 'https://www.camping.info/de/beliebte-region/s%C3%BCdfrankreich' },
  { id: 'niederlande', name: 'Niederlande',  country: 'Niederlande', image: `${IMG}/region-niederlande.jpg`, fallback: '/images/reisearten/familie.jpg',
    text: 'Kurze Anreise, Dünen und Radwege – sehr kinderfreundlich und gut ausgestattet.',
    url: 'https://www.pincamp.de/campingurlaub/niederlande',
    campinginfoUrl: 'https://www.camping.info/de/land/niederlande' },
  { id: 'daenemark',  name: 'Dänemark',      country: 'Dänemark',    image: `${IMG}/region-daenemark.jpg`, fallback: '/images/reisearten/natur.jpg',
    text: 'Ruhige Plätze, saubere Sanitäranlagen und viel Platz – perfekt für entspannte Familienferien.',
    url: 'https://www.pincamp.de/campingurlaub/daenemark',
    campinginfoUrl: 'https://www.camping.info/de/land/d%C3%A4nemark' },
];

export const CAMPING_PROS = [
  'Meist deutlich günstiger als Hotel oder Ferienwohnung',
  'Mitten in der Natur, oft direkt am Wasser',
  'Flexibel: bleiben, weiterziehen oder spontan verlängern',
  'Kinder finden schnell Anschluss und haben viel Freiheit',
  'Viele Plätze mit Pool, Restaurant und Animation',
];

export const CAMPING_CONS = [
  'Wetterabhängig – Regen gehört manchmal dazu',
  'Eigene Ausrüstung kostet anfangs Geld und Platz',
  'Gemeinschaftsduschen und -toiletten sind nicht jedermanns Sache',
  'Beliebte Plätze sind in den Ferien früh ausgebucht',
  'Auf- und Abbau braucht etwas Zeit',
];

export const CAMPING_HINTS = [
  { id: 'fruehbuchen',  title: 'Früh buchen',         image: `${IMG}/hinweis-fruehbuchen.jpg`,  fallback: '/images/mietwagen/mietwagen-frueh.jpg',
    text: 'In den Sommerferien sind gute Plätze am Meer oder See oft schon im Frühjahr ausgebucht. Wer flexibel ist, findet in der Vor- und Nachsaison mehr Auswahl und bessere Preise.' },
  { id: 'parzelle',     title: 'Parzelle oder freie Platzwahl', image: `${IMG}/hinweis-parzelle.jpg`, fallback: '/images/alleinerziehende/camping.jpg',
    text: 'Eine feste Parzelle ist reserviert und meist abgegrenzt. Bei freier Platzwahl suchst du dir vor Ort einen Platz – schön flexibel, in der Hauptsaison aber manchmal knapp.' },
  { id: 'strom',        title: 'Strom & Wasser',      image: `${IMG}/hinweis-strom.jpg`,        fallback: '/images/mietwagen/mietwagen-vorteile.jpg',
    text: 'Strom ist oft nicht im Grundpreis enthalten. Für den Anschluss brauchst du meist ein blaues Campingkabel (CEE-Stecker), in manchen Ländern auch einen Adapter.' },
  { id: 'hund',         title: 'Mit Hund',            image: `${IMG}/hinweis-hund.jpg`,         fallback: '/images/reisearten/natur.jpg',
    text: 'Viele Plätze erlauben Hunde, oft gegen eine kleine Gebühr pro Nacht. Manche haben Hundestrände oder Hundeduschen – andere sind in der Hauptsaison hundefrei.' },
  { id: 'ruhezeiten',   title: 'Ruhezeiten',          image: `${IMG}/hinweis-ruhezeiten.jpg`,   fallback: '/images/jahreszeiten/herbst.jpg',
    text: 'Mittags- und Nachtruhe werden auf den meisten Plätzen ernst genommen. Auch die Schranke ist nachts oft geschlossen – plane die Anreise am besten tagsüber.' },
  { id: 'campingkarte', title: 'Campingkarten & Rabatte', image: `${IMG}/hinweis-campingkarte.jpg`, fallback: '/images/mietwagen/mietwagen-kreditkarte.jpg',
    text: 'Mit Rabattkarten wie der ADAC Campcard oder der ACSI CampingCard sparst du außerhalb der Hauptsaison auf vielen teilnehmenden Plätzen pro Nacht.' },
];

export const CAMPING_PACKLIST = [
  { group: 'Schlafen & Wohnen', items: ['Zelt mit Heringen und Gummihammer', 'Schlafsack', 'Isomatte oder Luftmatratze', 'Kopfkissen', 'Campingstühle und Tisch', 'Stirnlampe oder Laterne'] },
  { group: 'Küche',            items: ['Campingkocher und Gas', 'Topf, Pfanne, Besteck', 'Teller, Becher, Spülschüssel', 'Kühlbox', 'Feuerzeug', 'Müllbeutel'] },
  { group: 'Kleidung & Pflege', items: ['Regenjacke', 'Warme Schicht für den Abend', 'Badesachen und Handtücher', 'Badelatschen für die Dusche', 'Sonnencreme und Mückenschutz', 'Kleine Reiseapotheke'] },
  { group: 'Technik & Sonstiges', items: ['Campingkabel (CEE) und Adapter', 'Powerbank', 'Wäscheleine und Klammern', 'Taschenmesser', 'Spiele für Regentage', 'Ausweis und Campingkarte'] },
];

export const CAMPING_FAQ = [
  { question: 'Was kostet ein Campingplatz pro Nacht?',
    answer: 'Das hängt stark von Land, Saison und Ausstattung ab. Einfache Plätze in der Nebensaison sind oft günstig, beliebte Plätze am Meer in den Sommerferien deutlich teurer. Meist zahlst du einen Preis für den Stellplatz plus Personen, Strom, Hund und Kurtaxe extra. Mit Campingkarten sparst du außerhalb der Hauptsaison.' },
  { question: 'Ist Camping mit Baby oder Kleinkind sinnvoll?',
    answer: 'Ja, viele Familien lieben es. Hilfreich sind Plätze mit Babyraum oder Familienbad, kurzen Wegen zu den Sanitäranlagen und einem Spielplatz. Für den Anfang ist ein Mobilheim eine gute Wahl: Camping-Gefühl, aber mit festem Bett und eigener Küche.' },
  { question: 'Ist Wildcampen in Deutschland erlaubt?',
    answer: 'Grundsätzlich nein. Wildcampen ist in Deutschland meist verboten oder nur mit Erlaubnis des Grundstückseigentümers möglich, die Regeln unterscheiden sich je nach Bundesland. Eine gute Alternative sind offizielle Trekkingplätze, kleine Naturplätze oder private Stellplätze.' },
  { question: 'Brauche ich eine eigene Ausrüstung?',
    answer: 'Nicht unbedingt. Viele Plätze vermieten Mobilheime, Safarizelte oder fertig aufgebaute Zelte. So kannst du Camping erst einmal ausprobieren, bevor du in eigene Ausrüstung investierst. Wohnmobile und Camper lassen sich ebenfalls mieten.' },
  { question: 'Wann sollte ich einen Campingplatz buchen?',
    answer: 'Für die Sommerferien am besten schon im Winter oder Frühjahr, vor allem bei Plätzen am Meer oder See. In der Vor- und Nachsaison klappt es oft auch spontan – und es ist ruhiger und günstiger.' },
  { question: 'Was ist der Unterschied zwischen Campingplatz und Stellplatz?',
    answer: 'Ein Campingplatz bietet Sanitäranlagen, oft Strom, Rezeption und Freizeitangebote. Ein Wohnmobil-Stellplatz ist meist einfacher und für ein bis zwei Nächte gedacht – praktisch für Roadtrips, aber nicht für Zelte geeignet.' },
];

// ── camping.info für Reiseziel-Seiten ───────────────────────────────────────
// Geprüfte Länder- und Regionsseiten bei camping.info (Stand 12/2026).
// Zuordnung: zuerst Reiseziel bzw. Region, sonst Land. Fernziele ohne Eintrag
// bekommen keinen Camping-Hinweis.
const CI = 'https://www.camping.info/de';
const CI_COUNTRIES = {
  deutschland: 'deutschland', oesterreich: '%C3%B6sterreich', schweiz: 'schweiz', italien: 'italien',
  frankreich: 'frankreich', spanien: 'spanien', portugal: 'portugal', kroatien: 'kroatien',
  slowenien: 'slowenien', niederlande: 'niederlande', holland: 'niederlande', belgien: 'belgien',
  luxemburg: 'luxemburg', daenemark: 'd%C3%A4nemark', norwegen: 'norwegen', schweden: 'schweden',
  finnland: 'finnland', island: 'island', irland: 'irland', grossbritannien: 'gro%C3%9Fbritannien',
  england: 'gro%C3%9Fbritannien', schottland: 'gro%C3%9Fbritannien', griechenland: 'griechenland',
  polen: 'polen', tschechien: 'tschechien', ungarn: 'ungarn', montenegro: 'montenegro',
  albanien: 'albanien', malta: 'malta', zypern: 'zypern', tuerkei: 't%C3%BCrkei',
};
const CI_REGIONS = {
  nordsee: 'nordsee', ostsee: 'ostsee', gardasee: 'gardasee', schwarzwald: 'schwarzwald',
  suedfrankreich: 's%C3%BCdfrankreich', provence: 'provence', allgaeu: 'allg%C3%A4u-bayerisch-schwaben',
  oberbayern: 'oberbayern', 'lueneburger heide': 'l%C3%BCneburger-heide',
  'mecklenburgische seenplatte': 'mecklenburgische-seenplatte', ostfriesland: 'ostfriesland',
  'salzburger land': 'salzburgerland', salzburgerland: 'salzburgerland', zeeland: 's%C3%BCd-zeeland',
  vendee: 'vend%C3%A9e', dordogne: 'dordogne', ardeche: 'ard%C3%A8che', zadar: 'zadar', adria: 'adria',
  pyrenaeen: 'pyren%C3%A4en', 'charente maritime': 'charente-maritime',
};
// Umlaute wie im Deutschen ausschreiben (ä → ae), damit „Dänemark“ und „Daenemark“ gleich sind
const ciKey = v => String(v ?? '').toLowerCase().replace(/ä/g, 'ae').replace(/ö/g, 'oe').replace(/ü/g, 'ue').replace(/ß/g, 'ss')
  .normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-z0-9]+/g, ' ').trim();

/**
 * Passende camping.info-Seite für ein Reiseziel.
 * @returns {{ url: string, label: string } | null}
 */
// Ziele, an denen es kaum Campingplätze gibt (z. B. ist freies Campen auf Mallorca
// verboten und es gibt nur sehr wenige Plätze) – dort keinen Camping-Hinweis zeigen.
const CI_EXCLUDE = new Set(['mallorca', 'ibiza', 'formentera', 'menorca', 'madeira', 'azoren', 'kanaren',
  'teneriffa', 'gran canaria', 'fuerteventura', 'lanzarote', 'la palma', 'la gomera', 'santorini', 'mykonos',
  'malta', 'gozo', 'zypern', 'island']);

export function campingInfoFor(dest) {
  if (!dest || CI_EXCLUDE.has(ciKey(dest.slug)) || CI_EXCLUDE.has(ciKey(dest.name))) return null;
  for (const v of [dest.slug, dest.name, dest.region]) {
    const k = ciKey(v);
    if (k && CI_REGIONS[k]) return { url: `${CI}/beliebte-region/${CI_REGIONS[k]}`, label: v === dest.slug ? dest.name : v };
  }
  for (const v of [dest.name, dest.country]) {
    const k = ciKey(v);
    if (k && CI_COUNTRIES[k]) return { url: `${CI}/land/${CI_COUNTRIES[k]}`, label: v === dest.name ? dest.name : dest.country };
  }
  return null;
}

/** Kacheln für die Startseite: Regionen mit eigener camping.info-Seite. */
export const CAMPING_HOME_TILES = ['ostsee', 'niederlande', 'daenemark', 'gardasee', 'kroatien', 'suedfrankreich'];
