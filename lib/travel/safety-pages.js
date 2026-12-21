// ─────────────────────────────────────────────────────────────────────────────
// Reisehinweise des Auswärtigen Amts auf Reiseziel- und Blogseiten
//
// Geprüft am 21.12.2026 auf auswaertiges-amt.de. Bitte bei Änderungen der Lage
// anpassen oder löschen. level: 'warnung' = Reisewarnung (rot), sonst gelb.
// Die Texte geben nur die Kernaussage wieder und verweisen immer aufs Amt.
// ─────────────────────────────────────────────────────────────────────────────

const AS_OF = 'Dezember 2026';

const COUNTRY_NOTES = {
  russland: {
    level: 'warnung',
    text: 'Das Auswärtige Amt warnt vor Reisen in die Russische Föderation.',
    url: 'https://www.auswaertiges-amt.de/de/service/laender/russischefoederation-node/russischefoederationsicherheit-201536',
  },
  aegypten: {
    text: 'Für einige Regionen Ägyptens gilt eine Teilreisewarnung des Auswärtigen Amts.',
    url: 'https://www.auswaertiges-amt.de/aegyptensicher',
  },
  tuerkei: {
    text: 'Das Auswärtige Amt rät von Reisen in bestimmte Grenzgebiete der Türkei ab.',
    url: 'https://www.auswaertiges-amt.de/tuerkeisicher',
  },
  jordanien: {
    text: 'Das Auswärtige Amt rät derzeit von nicht notwendigen Reisen nach Jordanien ab.',
    url: 'https://www.auswaertiges-amt.de/jordaniensicher',
  },
  tansania: {
    text: 'Das Auswärtige Amt weist für Tansania und Sansibar auf erhöhte Sicherheits- und Gesundheitsrisiken hin.',
    url: 'https://www.auswaertiges-amt.de/tansaniasicher',
  },
  thailand: {
    text: 'Vor Reisen in das Grenzgebiet zu Kambodscha (20 km) wird gewarnt, von Reisen in die südlichen Provinzen Narathiwat, Yala und Pattani sowie Teile von Songkhla wird dringend abgeraten.',
    url: 'https://www.auswaertiges-amt.de/de/reiseundsicherheit/thailandsicherheit-201558',
  },
  kambodscha: {
    text: 'Vor Reisen in das Grenzgebiet zu Thailand (20 km) wird gewarnt.',
    url: 'https://www.auswaertiges-amt.de/de/reiseundsicherheit/kambodschasicherheit-220008',
  },
  mexiko: {
    text: 'Für mehrere Bundesstaaten Mexikos warnt das Auswärtige Amt vor Reisen oder rät davon ab, unter anderem Colima, Guerrero, Michoacán und Sinaloa.',
    url: 'https://www.auswaertiges-amt.de/de/service/laender/mexiko-node/mexikosicherheit-213648',
  },
  philippinen: {
    text: 'Für die Autonome Region Bangsamoro (BARMM) auf Mindanao gilt eine Teilreisewarnung.',
    url: 'https://www.auswaertiges-amt.de/de/service/laender/philippinen-node/philippinensicherheit-212492',
  },
  malaysia: {
    text: 'Das Auswärtige Amt rät von nicht notwendigen Reisen an die Ostküste von Sabah und zu den vorgelagerten Inseln ab.',
    url: 'https://www.auswaertiges-amt.de/de/service/laender/malaysia-node/malaysiasicherheit-223616',
  },
};

// Slug der Reiseziel-Seite (/reiseziele/<slug>) → Land
const DESTINATION_PAGES = {
  russland: 'russland', aegypten: 'aegypten', tuerkei: 'tuerkei', thailand: 'thailand',
  kambodscha: 'kambodscha', mexiko: 'mexiko', philippinen: 'philippinen', malaysia: 'malaysia',
  jordanien: 'jordanien', sansibar: 'tansania', tansania: 'tansania', hurghada: 'aegypten', side: 'tuerkei',
};

// Slug des Blogartikels (/reiseblog/<slug>) → Land
const BLOG_PAGES = {
  'jordanien-reisefuehrer': 'jordanien',
  'sansibar-reisefuehrer': 'tansania',
  'side-tuerkei-reisefuehrer': 'tuerkei',
};

function note(countryKey) {
  const n = COUNTRY_NOTES[countryKey];
  return n ? { level: 'hinweis', ...n, asOf: AS_OF } : null;
}

export function safetyNoteForDestinationPage(slug) {
  return note(DESTINATION_PAGES[String(slug ?? '')]);
}

export function safetyNoteForBlogPage(slug) {
  return note(BLOG_PAGES[String(slug ?? '')]);
}
