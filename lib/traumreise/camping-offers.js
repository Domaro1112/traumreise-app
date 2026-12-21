// ─────────────────────────────────────────────────────────────────────────────
// Reisefinder: Block „Lieber mit Camper oder Zelt?“ auf der Ergebnisseite.
//
// Erscheint nur, wenn der Besucher Camping, Camper oder Roadtrip wünscht
// (Freitext oder Urlaubsart „Camping“), und nur mit Partnern, die im Admin
// unter „Affiliate“ aktiv sind (earns() auf der Ergebnisseite).
//
// Regeln aus den Programm-AGB (Stand 12/2026), bitte beim Ändern beachten:
// • Nur eigene Texte, keine Logos/Bilder/Texte der Partner (camping.info,
//   TUI CAMPER: Werbemittel nicht verändern).
// • Links immer über /go/… und Awin, nie direkt (TUI CAMPER, Eurocamp,
//   camping.info: keine direkte Weiterleitung ohne sichtbare Seite davor).
// • Keine Preise, Gutscheine oder „exklusiv“-Versprechen (Eurocamp, camping.info).
// • Keine Daten von TUI CAMPER übernehmen (Fahrzeuge, Stationen) – nur Länderseiten.
// • Keine Pop-ups oder Layer (camping.info).
//
// Zielseiten: aus der Navigation von eurocamp.de bzw. tuicamper.com/reiseziele
// übernommen und geprüft (20.12.2026). Neue Einträge nur nach Prüfung ergänzen.
// ─────────────────────────────────────────────────────────────────────────────

import { goLink, campingInfoFor } from '@/lib/camping-config';

const EC = 'https://www.eurocamp.de/camping';

// Katalog-ID → Eurocamp-Seite (nur Regionen, in denen Eurocamp Parks anbietet)
const EUROCAMP_PAGES = {
  gardasee: `${EC}/italien/gardasee`,
  toskana: `${EC}/italien/toskana-elba`,
  sardinien: `${EC}/italien/sardinien`,
  rom: `${EC}/italien/rom`,
  amalfikueste: `${EC}/italien/kampanien`,
  apulien: `${EC}/italien/apulien`,
  suedtirol: `${EC}/italien/trentino`,
  kroatien: `${EC}/kroatien`,
  slowenien: `${EC}/slowenien`,
  provence: `${EC}/frankreich/provence`,
  bretagne: `${EC}/frankreich/bretagne`,
  'cote-azur': `${EC}/frankreich/cote-d-azur`,
  korsika: `${EC}/frankreich/korsika`,
  'costa-brava': `${EC}/spanien/costa-brava`,
  valencia: `${EC}/spanien/costa-del-azahar`,
  algarve: `${EC}/portugal/algarve`,
  lissabon: `${EC}/portugal/lissabon`,
  porto: `${EC}/portugal`,
  bodensee: `${EC}/deutschland/bodensee`,
  schwarzwald: `${EC}/deutschland/schwarzwald`,
  mosel: `${EC}/deutschland/rheinland-pfalz`,
  'lueneburger-heide': `${EC}/deutschland/lueneburger-heide`,
  'berner-oberland': `${EC}/schweiz/berner-oberland`,
  'salzburger-land': `${EC}/oesterreich/salzburgerland`,
  zeeland: `${EC}/holland/zeeland`,
};

const TC = 'https://www.tuicamper.com/reiseziele';

// Land → TUI-CAMPER-Länderseite. Nur Länder, die im Buchungsformular von
// tuicamper.com als Mietland stehen (geprüft 21.12.2026: ohne Griechenland, Niederlande).
const TUI_CAMPER_COUNTRIES = {
  Deutschland: `${TC}/europa/deutschland/`,
  'Österreich': `${TC}/europa/oesterreich/`,
  Schweiz: `${TC}/europa/schweiz/`,
  Frankreich: `${TC}/europa/frankreich/`,
  Italien: `${TC}/europa/italien/`,
  Spanien: `${TC}/europa/spanien/`,
  Portugal: `${TC}/europa/portugal/`,
  Norwegen: `${TC}/europa/norwegen/`,
  Schweden: `${TC}/europa/schweden/`,
  Finnland: `${TC}/europa/finnland/`,
  Island: `${TC}/europa/island/`,
  Irland: `${TC}/europa/irland/`,
  Polen: `${TC}/europa/polen/`,
  Kroatien: `${TC}/europa/kroatien/`,
  USA: `${TC}/nordamerika/usa/`,
  Kanada: `${TC}/nordamerika/kanada/`,
  Australien: `${TC}/ozeanien/australien/`,
  Neuseeland: `${TC}/ozeanien/neuseeland/`,
  Namibia: `${TC}/afrika/namibia/`,
  'Südafrika': `${TC}/afrika/suedafrika/`,
};

// Katalog-IDs mit eigener TUI-CAMPER-Seite (Land im Katalog ist zu allgemein)
const TUI_CAMPER_BY_ID = {
  schottland: `${TC}/europa/schottland/`,
  london: null, // Städtereise: kein Camper-Hinweis
};

// Inseln und reine Städtereisen: Camper-Miete dort nicht sinnvoll
const NO_CAMPER = new Set([
  'mallorca', 'ibiza', 'teneriffa', 'fuerteventura', 'gran-canaria', 'lanzarote', 'madeira', 'azoren',
  'kreta', 'rhodos', 'santorini', 'korfu', 'kos', 'zypern', 'malta', 'sizilien', 'sardinien', 'korsika',
  'berlin', 'hamburg', 'paris', 'rom', 'wien', 'prag', 'budapest', 'kopenhagen', 'amsterdam', 'barcelona',
  'lissabon', 'london', 'new-york', 'valencia', 'amalfikueste', 'faeroer',
]);

// Ziele, an denen der camping.info-Link wenig hilft (Städte, kaum Plätze)
const NO_CAMPINGINFO = new Set(['berlin', 'hamburg', 'paris', 'rom', 'wien', 'prag', 'budapest', 'kopenhagen',
  'amsterdam', 'barcelona', 'lissabon', 'london', 'amalfikueste', 'kreta', 'rhodos', 'santorini', 'korfu', 'kos', 'zypern']);

const CAMPING_WISH = /camping|campen|zelt|wohnmobil|wohnwagen|camper|bulli|van ?life|vanlife|roadtrip|road trip|mobilheim|glamping|stellplatz/i;

/** Wünscht der Besucher Camping, Camper oder Roadtrip? */
export function wantsCamping({ freeText = '', holidayType = '' } = {}) {
  return holidayType === 'camping' || CAMPING_WISH.test(String(freeText).slice(0, 600));
}

/**
 * Partner-Links für ein Ergebnis-Ziel (ohne Prüfung, ob der Partner im Admin aktiv ist –
 * das passiert auf der Ergebnisseite mit earns()).
 * @returns {{ key: string, title: string, text: string, url: string }[]}
 */
export function campingOffersFor(dest) {
  if (!dest) return [];
  const id = String(dest.catalogId ?? '');
  const offers = [];

  const tui = id in TUI_CAMPER_BY_ID ? TUI_CAMPER_BY_ID[id] : TUI_CAMPER_COUNTRIES[dest.country];
  if (tui && !NO_CAMPER.has(id)) {
    offers.push({
      key: 'tuicamper',
      title: 'Wohnmobil mieten',
      text: `Camper und Wohnmobile für ${id === 'schottland' ? 'Schottland' : dest.country === 'USA' ? 'die USA' : dest.country} bei TUI CAMPER vergleichen.`,
      url: goLink('tuicamper', tui),
    });
  }

  const ec = EUROCAMP_PAGES[id];
  if (ec) {
    offers.push({
      key: 'eurocamp',
      title: 'Mobilheim oder Zelt',
      text: 'Fertig eingerichtete Mobilheime und Zelte auf Ferienplätzen von Eurocamp.',
      url: goLink('eurocamp', ec),
    });
  }

  if (!NO_CAMPINGINFO.has(id)) {
    const ci = campingInfoFor({ slug: id, name: dest.destination, country: dest.country });
    if (ci) {
      offers.push({
        key: 'campinginfo',
        title: 'Campingplatz finden',
        text: `Passende Campingplätze (${ci.label}) mit Bewertungen bei camping.info.`,
        url: goLink('campinginfo', ci.url),
      });
    }
  }
  return offers;
}
