// ─────────────────────────────────────────────────────────────────────────────
// Themenseite /wohnmobil-mieten (Hauptpartner: TUI CAMPER über Awin)
//
// Regeln aus den Programm-AGB, bitte beim Ändern beachten:
// • Nur eigene Texte, keine Logos, Bilder, Preise, Fahrzeug- oder Stationsdaten
//   von TUI CAMPER. Marke nicht in Adresse oder Seitentitel.
// • Links immer über /go/tuicamper (Awin), rel="sponsored", als Anzeige gekennzeichnet.
// • Nur Länder, die TUI CAMPER als Mietland anbietet (geprüft am 21.12.2026 im
//   Buchungsformular von tuicamper.com). Länderseiten aus /reiseziele/ geprüft.
// ─────────────────────────────────────────────────────────────────────────────

import { goLink } from '@/lib/camping-config';

const TC = 'https://www.tuicamper.com/reiseziele';
export const tuiLink = path => goLink('tuicamper', `${TC}${path}`);
export const TUI_HOME = goLink('tuicamper', 'https://www.tuicamper.com/');

const LAND_IMG = '/images/wohnmobil/laender';

export const WOHNMOBIL_TIPS_IMAGE = '/images/wohnmobil/tipps.jpg';

export const WOHNMOBIL_HERO = {
  image: '/images/wohnmobil/wohnmobil-hero.jpg',
  fallback: '/images/camping/art-wohnmobil.jpg',
};

export const WOHNMOBIL_BENEFITS = [
  { title: 'Unterwegs zu Hause', text: 'Bett, Küche und meist auch Bad fahren mit. Du packst einmal aus und hast trotzdem jeden Tag eine neue Aussicht.' },
  { title: 'Frei planen', text: 'Bleib, wo es dir gefällt, und fahr weiter, wenn du Lust hast. Ideal für Länder, in denen die schönsten Orte weit auseinanderliegen.' },
  { title: 'Natur statt Hotelflur', text: 'Nationalparks, Fjorde, Küstenstraßen: Mit dem Camper übernachtest du dort, wo andere nur einen Tagesausflug machen.' },
  { title: 'Gut für Familien und Gruppen', text: 'Kinder haben ihr eigenes Bett dabei, Pausen gehen jederzeit, und gekocht wird, wann alle Hunger haben.' },
];

// Beliebte Camper-Länder mit eigenem Text. slug = möglicher Reiseziel-Slug bei uns.
// image = eigenes Wohnmobil-Bild (quadratisch); ohne: Bild der Reiseziel-Seite, sonst schlichter Kopf.
export const WOHNMOBIL_COUNTRIES = [
  { id: 'kanada', image: `${LAND_IMG}/kanada.jpg`, name: 'Kanada', slug: 'kanada', path: '/nordamerika/kanada/', season: 'Juni bis September',
    text: 'Rocky Mountains, türkisfarbene Seen und endlose Wälder: Der Westen Kanadas ist wie gemacht für eine Rundreise mit dem Wohnmobil.' },
  { id: 'usa', image: `${LAND_IMG}/usa.jpg`, name: 'USA', slug: 'usa', path: '/nordamerika/usa/', season: 'Frühling bis Herbst',
    text: 'Nationalparks, Wüstenstraßen und die Pazifikküste: Im Westen der USA reiht sich ein Highlight an das nächste.' },
  { id: 'neuseeland', image: `${LAND_IMG}/neuseeland.jpg`, name: 'Neuseeland', slug: 'neuseeland', path: '/ozeanien/neuseeland/', season: 'November bis April', left: true,
    text: 'Gletscher, Fjorde und Strände auf engem Raum. Nord- und Südinsel sind ein Klassiker für die erste große Camper-Reise.' },
  { id: 'australien', image: `${LAND_IMG}/australien.jpg`, name: 'Australien', slug: 'australien', path: '/ozeanien/australien/', season: 'je nach Region', left: true,
    text: 'Von der Ostküste bis zur Great Ocean Road: Große Distanzen, viel Weite und Campingkultur, die zum Land gehört.' },
  { id: 'island', image: `${LAND_IMG}/island.jpg`, name: 'Island', slug: 'island', path: '/europa/island/', season: 'Juni bis August',
    text: 'Wasserfälle, Vulkane und heiße Quellen entlang der Ringstraße. Im Sommer wird es kaum dunkel, du fährst so lange du willst.' },
  { id: 'norwegen', image: `${LAND_IMG}/norwegen.jpg`, name: 'Norwegen', slug: 'norwegen', path: '/europa/norwegen/', season: 'Juni bis August',
    text: 'Fjorde, Fährfahrten und Bergstraßen mit Aussicht. Norwegen gehört zu den schönsten Camper-Ländern Europas.' },
  { id: 'schottland', image: `${LAND_IMG}/schottland.jpg`, name: 'Schottland', slug: 'schottland', path: '/europa/schottland/', season: 'Mai bis September', left: true,
    text: 'Highlands, einsame Buchten und kleine Whisky-Orte. Die Straßen sind oft schmal, die Ausblicke dafür umso größer.' },
  { id: 'schweden', image: `${LAND_IMG}/schweden.jpg`, name: 'Schweden', slug: 'schweden', path: '/europa/schweden/', season: 'Juni bis August',
    text: 'Seen, Wälder und rote Holzhäuser: Schweden ist entspannt, nah und perfekt für eine ruhige Reise mit Kindern.' },
  { id: 'namibia', image: `${LAND_IMG}/namibia.jpg`, name: 'Namibia', slug: 'namibia', path: '/afrika/namibia/', season: 'Mai bis Oktober', left: true,
    text: 'Rote Dünen, weite Pisten und Tierbeobachtung: ein Abenteuer für alle, die schon etwas Erfahrung auf Reisen haben.' },
  { id: 'suedafrika', image: `${LAND_IMG}/suedafrika.jpg`, name: 'Südafrika', slug: 'suedafrika', path: '/afrika/suedafrika/', season: 'Oktober bis April', left: true,
    text: 'Garden Route, Weinregionen und Küste: Südafrika verbindet Natur, Tiere und gutes Essen auf einer Route.' },
];

// Weitere Mietländer (nur Link auf die Länderseite)
export const WOHNMOBIL_MORE = [
  { name: 'Deutschland', path: '/europa/deutschland/' },
  { name: 'Österreich', path: '/europa/oesterreich/' },
  { name: 'Schweiz', path: '/europa/schweiz/' },
  { name: 'Frankreich', path: '/europa/frankreich/' },
  { name: 'Italien', path: '/europa/italien/' },
  { name: 'Spanien', path: '/europa/spanien/' },
  { name: 'Portugal', path: '/europa/portugal/' },
  { name: 'Kroatien', path: '/europa/kroatien/' },
  { name: 'Irland', path: '/europa/irland/' },
  { name: 'England', path: '/europa/england/' },
  { name: 'Finnland', path: '/europa/finnland/' },
  { name: 'Estland', path: '/europa/estland/' },
  { name: 'Polen', path: '/europa/polen/' },
];

export const WOHNMOBIL_TIPS = [
  { title: 'Führerschein prüfen', text: 'Mit dem Führerschein Klasse B darfst du Fahrzeuge bis 3,5 Tonnen fahren. Größere Wohnmobile brauchen eine andere Klasse. Ob im Ausland ein internationaler Führerschein nötig ist, steht in den Mietbedingungen.' },
  { title: 'Linksverkehr einplanen', text: 'In Neuseeland, Australien, Schottland, England, Irland, Südafrika und Namibia fährst du links. Plane für den ersten Tag kurze Etappen ein.' },
  { title: 'Früh buchen', text: 'In der Hauptsaison sind beliebte Fahrzeuge schnell weg, vor allem in Kanada, Neuseeland und Skandinavien. Wer früh bucht, hat mehr Auswahl.' },
  { title: 'Etappen realistisch planen', text: 'Mit dem Wohnmobil kommst du langsamer voran als mit dem Auto. Lieber weniger Stationen und mehr Zeit vor Ort.' },
  { title: 'Übernachten nach Regeln', text: 'Freies Stehen ist in vielen Ländern verboten oder nur eingeschränkt erlaubt. Campingplätze und offizielle Stellplätze sind auf der sicheren Seite.' },
  { title: 'Bedingungen lesen', text: 'Versicherung, Kilometer, Einwegmiete und Abholzeiten unterscheiden sich je nach Land und Vermieter. Lies vor der Buchung alles in Ruhe durch.' },
];

// Kurze Checkliste bei der Abholung (Kasten unter dem Bild im Tipp-Bereich)
export const WOHNMOBIL_PICKUP = [
  'Führerschein und Ausweis griffbereit',
  'Kreditkarte für die Kaution, falls der Vermieter eine verlangt',
  'Fahrzeug rundum ansehen und vorhandene Schäden fotografieren',
  'Einweisung zu Gas, Wasser, Strom und Toilette mitmachen',
  'Fragen, wie voll Tank und Wassertank bei der Rückgabe sein müssen',
];

export const WOHNMOBIL_FAQ = [
  { question: 'Welchen Führerschein brauche ich für ein Wohnmobil?',
    answer: 'Mit der Klasse B darfst du Wohnmobile bis 3,5 Tonnen zulässiger Gesamtmasse fahren. Für schwerere Fahrzeuge brauchst du eine höhere Klasse. Im Ausland können zusätzliche Regeln gelten, zum Beispiel ein internationaler Führerschein. Die Mietbedingungen nennen alle Voraussetzungen.' },
  { question: 'Wann sollte ich ein Wohnmobil buchen?',
    answer: 'Für die Sommermonate und beliebte Länder wie Kanada, Neuseeland, Island oder Norwegen lohnt es sich, mehrere Monate im Voraus zu buchen. In der Nebensaison ist die Auswahl größer und es geht oft auch kurzfristig.' },
  { question: 'Wo darf ich mit dem Wohnmobil übernachten?',
    answer: 'Am einfachsten auf Campingplätzen und offiziellen Stellplätzen. Freies Stehen ist in vielen Ländern verboten oder nur eingeschränkt erlaubt. Informiere dich vor der Reise über die Regeln in deinem Reiseland.' },
  { question: 'Ist ein Wohnmobil-Urlaub für Familien geeignet?',
    answer: 'Ja, sehr. Kinder haben ihr eigenes Bett dabei, Pausen sind jederzeit möglich und gekocht wird, wann alle Hunger haben. Plane kürzere Fahrtage und Stopps mit Spielplatz, Strand oder See ein.' },
  { question: 'Kann ich das Wohnmobil an einem anderen Ort zurückgeben?',
    answer: 'In vielen Ländern sind Einwegmieten zwischen zwei Stationen möglich, oft gegen eine zusätzliche Gebühr. Ob und zu welchen Bedingungen, siehst du bei der Buchung.' },
  { question: 'Wohnmobil oder Campingplatz-Urlaub mit Mobilheim?',
    answer: 'Wer viel sehen möchte und gern unterwegs ist, ist mit dem Wohnmobil richtig. Wer lieber an einem Ort bleibt und es bequem mag, findet auf Campingplätzen Mobilheime und Glamping-Zelte. Mehr dazu auf unserer Seite zum Campingurlaub.' },
];
