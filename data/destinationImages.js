// ─────────────────────────────────────────────────────────────────────────────
// Destination hero images — 5-step cascade:
//   1. Exact destination key
//   2. Country key
//   3. Country → Region mapping
//   4. Interest / Vibe → safe region override (prevents wrong mood fallback)
//   5. Passed fallbackUrl (mood / vibe image)
//
// All keys are compact-lowercase (normalizeDestinationKey output with spaces/hyphens removed).
// ─────────────────────────────────────────────────────────────────────────────

// Eigene Regionsbilder (public/images/regionen/) – mehrere Varianten je Region,
// damit sich bei mehreren Vorschlägen aus derselben Region nichts doppelt.
const R = (name, n) => Array.from({ length: n }, (_, i) => `/images/regionen/${name}-${i + 1}.jpg`);

const REGION_SETS = {
  alps:          R('alpen', 5),
  mediterranean: R('mittelmeer', 6),
  atlantic:      R('atlantik', 4),
  nordics:       R('skandinavien', 3),
  tropical:      R('tropen', 2),
  beach:         R('strand', 2),
  cityeurope:    R('stadt-europa', 2),
  cityusa:       R('stadt-usa', 2),
  cityasia:      R('stadt-asien', 2),
  island:        R('inseln', 2),
  desert:        R('wueste', 2),
  nature:        R('natur', 6),
  mountains:     R('berge', 3),
};

// Jahreszeit-Varianten: Winter (Dez–März) und Herbst (Sep–Nov) für Bergregionen
const SEASON_SETS = {
  winter: {
    alps:      R('alpen-winter', 2),
    nordics:   R('skandinavien-winter', 2),
    mountains: R('berge-winter', 2),
  },
  autumn: {
    alps:      R('berge-herbst', 3),
    mountains: R('berge-herbst', 3),
  },
};

// Feste Zuordnung der Reiseziele aus dem Reisefinder-Katalog (lib/traumreise/catalog.js).
// Genauer als die Länderzuordnung (z. B. Nordsee = Strand, nicht Stadt).
const CATALOG_REGION = {
  nordsee: 'beach', ostsee: 'beach', allgaeu: 'alps', schwarzwald: 'nature',
  berlin: 'cityeurope', hamburg: 'cityeurope', suedtirol: 'alps', tirol: 'alps',
  gardasee: 'alps', zeeland: 'beach', daenemark: 'beach', amsterdam: 'cityeurope',
  paris: 'cityeurope', prag: 'cityeurope', wien: 'cityeurope', kopenhagen: 'cityeurope',
  slowenien: 'alps', mallorca: 'mediterranean', teneriffa: 'island', fuerteventura: 'beach',
  'gran-canaria': 'beach', algarve: 'atlantic', lissabon: 'cityeurope', madeira: 'island',
  azoren: 'island', barcelona: 'cityeurope', andalusien: 'cityeurope', kreta: 'mediterranean',
  rhodos: 'mediterranean', santorini: 'island', zypern: 'mediterranean', malta: 'mediterranean',
  kroatien: 'mediterranean', albanien: 'mediterranean', montenegro: 'mediterranean',
  sizilien: 'mediterranean', sardinien: 'mediterranean', rom: 'cityeurope', toskana: 'nature',
  antalya: 'beach', island: 'nordics', norwegen: 'nordics', lappland: 'nordics',
  schottland: 'nature', budapest: 'cityeurope', hurghada: 'beach', marrakesch: 'desert',
  dubai: 'desert', kapverden: 'beach', thailand: 'tropical', bali: 'tropical',
  malediven: 'tropical', mauritius: 'tropical', japan: 'cityasia', vietnam: 'cityasia',
  'sri-lanka': 'tropical', yucatan: 'tropical', 'costa-rica': 'tropical', 'new-york': 'cityusa',
  kanada: 'mountains', kapstadt: 'atlantic', kenia: 'tropical',
};

// Stichwörter im Namen (z. B. Lieblingsziele von Creatorn: „Ostfriesland“, „Belgische Ardennen“)
const KEYWORD_REGIONS = [
  [/nordsee|ostsee|ostfriesland|friesland|k(ü|ue)ste|sylt|amrum|f(ö|oe)hr|norderney|borkum|juist|langeoog|spiekeroog|wangerooge|r(ü|ue)gen|usedom|fehmarn|darß|darss|strand|bucht|beach|zeeland/, 'beach'],
  [/insel|inseln|eiland/, 'island'],
  [/alpen|tirol|allg(ä|ae)u|berchtesgaden|zugspitze|dolomiten|s(ü|ue)dtirol/, 'alps'],
  [/harz|gebirge|rh(ö|oe)n|erzgebirge|fichtelgebirge|riesengebirge|tatra|pyren(ä|ae)en/, 'mountains'],
  [/ardennen|eifel|mosel|sauerland|siegerland|schwarzwald|odenwald|spessart|westerwald|hunsr(ü|ue)ck|pf(ä|ae)lzer|vogesen|wald|see\b|seen|luxemburg|luxembourg|m(ü|ue)llerthal|nationalpark|naturpark/, 'nature'],
  [/fjord|lappland|schweden|norwegen|finnland/, 'nordics'],
];
function keywordRegion(raw) {
  const t = String(raw ?? '').toLowerCase();
  if (!t) return null;
  for (const [re, region] of KEYWORD_REGIONS) if (re.test(t)) return region;
  return null;
}

// ── Step 3b: Country → Region (used when country is not in DESTINATION_IMAGES) ─
const COUNTRY_TO_REGION = {
  // DACH
  schweiz: 'alps',      switzerland: 'alps',
  oesterreich: 'alps',  austria: 'alps',
  deutschland: 'nature', germany: 'nature',
  liechtenstein: 'alps',

  // South/Mediterranean Europe
  italien: 'mediterranean', italy: 'mediterranean',
  spanien: 'mediterranean', spain: 'mediterranean',
  griechenland: 'mediterranean', greece: 'mediterranean',
  kroatien: 'mediterranean', croatia: 'mediterranean',
  slowenien: 'alps',     slovenia: 'alps',
  montenegroregion: 'mediterranean',
  albanien: 'mediterranean', albania: 'mediterranean',
  zypern: 'mediterranean', cyprus: 'mediterranean',
  malta: 'mediterranean',

  // France
  frankreich: 'mediterranean', france: 'mediterranean',

  // Iberia & Atlantic Islands
  portugal: 'atlantic',
  kapverde: 'beach', capeverde: 'beach',

  // North/West Europe
  grossbritannien: 'cityeurope', unitedkingdom: 'cityeurope',
  england: 'cityeurope', vereinigteskoenigreich: 'cityeurope',
  schottland: 'nature', scotland: 'nature',
  irland: 'nature', ireland: 'nature',
  niederlande: 'cityeurope', netherlands: 'cityeurope', holland: 'cityeurope',
  belgien: 'cityeurope', belgium: 'cityeurope',

  // Scandinavia
  norwegen: 'nordics', norway: 'nordics',
  schweden: 'nordics', sweden: 'nordics',
  finnland: 'nordics', finland: 'nordics',
  daenemark: 'nordics', denmark: 'nordics',
  island: 'nordics', iceland: 'nordics',

  // CEE
  tschechien: 'cityeurope', czechrepublic: 'cityeurope',
  ungarn: 'cityeurope', hungary: 'cityeurope',
  slowakei: 'cityeurope', slovakia: 'cityeurope',
  polen: 'cityeurope', poland: 'cityeurope',
  rumaenien: 'nature', romania: 'nature',
  bulgarien: 'mediterranean', bulgaria: 'mediterranean',

  // Turkey / Middle East
  tuerkei: 'mediterranean', turkey: 'mediterranean',
  uae: 'desert', arabischeemir: 'desert', vereinigtearabischeemirate: 'desert',
  oman: 'desert',
  jordanien: 'desert', jordan: 'desert',
  aegypten: 'desert', egypt: 'desert',
  israel: 'desert',

  // Africa
  marokko: 'desert', morocco: 'desert',
  tunesien: 'mediterranean', tunisia: 'mediterranean',
  suedafrika: 'nature', southafrica: 'nature',
  tansania: 'nature', tanzania: 'nature',
  kenia: 'nature', kenya: 'nature',
  ruanda: 'nature', rwanda: 'nature',

  // Americas
  usa: 'cityusa', unitedstates: 'cityusa',
  kanada: 'mountains', canada: 'mountains',
  mexiko: 'tropical', mexico: 'tropical',
  costarica: 'tropical',
  brasilien: 'tropical', brazil: 'tropical',
  kolumbien: 'tropical', colombia: 'tropical',
  peru: 'mountains',
  argentinien: 'nature', argentina: 'nature',
  chile: 'nature',

  // Asia
  japan: 'cityasia',
  china: 'cityasia',
  suedkorea: 'cityasia', southkorea: 'cityasia', korea: 'cityasia',
  thailand: 'tropical',
  vietnam: 'tropical',
  indonesien: 'tropical', indonesia: 'tropical',
  philippinen: 'tropical', philippines: 'tropical',
  singapur: 'cityasia', singapore: 'cityasia',
  malaysia: 'tropical',
  indien: 'cityasia', india: 'cityasia',
  srilanka: 'tropical',
  nepal: 'mountains',
  cambodia: 'tropical', kambodscha: 'tropical',
  myanmar: 'tropical',

  // Oceania
  australien: 'nature', australia: 'nature',
  neuseeland: 'nature', newzealand: 'nature',

  // Indian Ocean islands
  malediven: 'island', maldives: 'island',
  seychellen: 'island', seychelles: 'island',
  mauritius: 'island',
  reunion: 'island',
};

// ── Step 4: Interest/Vibe → safe region (last resort before mood fallback) ────
// Prevents wrong mood images: e.g. 'city' interest → Amsterdam, NOT US skyline
const INTEREST_TO_REGION = {
  city:      'cityeurope',  // European city is the safe default, not US skyline
  food:      'cityeurope',
  culture:   'cityeurope',
  beach:     'beach',
  mountains: 'mountains',
  adventure: 'nature',
  wellness:  'nature',
  nature:    'nature',
  relax:     'beach',
  party:     'cityeurope',
};

// ── Destination lookup table ──────────────────────────────────────────────────
// Früher Unsplash-Fotos je Reiseziel. Die Ergebnisseite nutzt jetzt das Titelbild
// des Reiseziels aus dem Admin (falls vorhanden), sonst die Bilder je Region oben.
export const DESTINATION_IMAGES = {};

// ── Normalizer ────────────────────────────────────────────────────────────────

export function normalizeDestinationKey(value) {
  if (!value || typeof value !== 'string') return '';

  let s = value.toLowerCase().trim();

  // German umlauts BEFORE NFD normalization (they're precomposed in imported data)
  s = s
    .replace(/ä/g, 'ae')
    .replace(/ö/g, 'oe')
    .replace(/ü/g, 'ue')
    .replace(/ß/g, 'ss');

  // Strip all remaining diacritical combining marks (é→e, ñ→n, ø→o, etc.)
  s = s.normalize('NFD').replace(/[̀-ͯ]/g, '');

  // Keep only a-z, 0-9, spaces, hyphens
  s = s.replace(/[^a-z0-9\s-]/g, '').trim();

  return s;
}

// ── Mediterranean guard terms ─────────────────────────────────────────────────
// Any compound country string containing one of these must never fall through
// to cityeurope (Amsterdam) — always use Mediterranean or island fallback.
const MEDITERRANEAN_GUARD_TERMS = new Set([
  'kreta', 'crete', 'griechenland', 'greece', 'greek',
  'santorini', 'mykonos', 'rhodos', 'rhodes', 'korfu', 'corfu',
  'athen', 'athens', 'heraklion', 'iraklio', 'iraklion',
  'chania', 'rethymno', 'zakynthos', 'zante', 'paros', 'naxos',
  'kefalonia', 'zypern', 'cyprus', 'malta',
  'sizilien', 'sicily', 'sardinien', 'sardinia',
  'mallorca', 'ibiza', 'menorca',
  'malediven', 'maldives', 'seychellen', 'seychelles',
  'bali', 'phuket', 'mediterranean',
]);

function hasMediterraneanTerm(raw) {
  if (!raw) return false;
  const n = normalizeDestinationKey(raw).replace(/[\s-]+/g, '');
  for (const term of MEDITERRANEAN_GUARD_TERMS) {
    if (n.includes(term)) return true;
  }
  return false;
}

// ── Variante wählen ───────────────────────────────────────────────────────────
// Stabil je Reiseziel (gleiches Ziel = gleiches Bild auf Ergebnisseite, Packliste
// und Vorschaubild) und ohne Doppelungen innerhalb einer Ergebnisliste (avoid).

const SEASON_ALIASES = { winter: 'winter', autumn: 'autumn', herbst: 'autumn', fall: 'autumn' };

function hashString(value) {
  let h = 0;
  for (const ch of String(value ?? '')) h = (h * 31 + ch.charCodeAt(0)) >>> 0;
  return h;
}

function pickRegionImage(region, { season, seed, avoid } = {}) {
  const seasonKey = SEASON_ALIASES[String(season ?? '').toLowerCase()];
  const seasonal = (seasonKey && SEASON_SETS[seasonKey]?.[region]) || null;
  const sets = [seasonal, REGION_SETS[region]].filter(set => set?.length);
  if (!sets.length) return null;
  const h = hashString(seed || region);
  // Erst die Jahreszeit-Bilder, sind alle schon vergeben: die normalen Regionsbilder
  for (const set of sets) {
    for (let i = 0; i < set.length; i++) {
      const img = set[(h + i) % set.length];
      if (!avoid || !avoid.has(img)) return img;
    }
  }
  return sets[0][h % sets[0].length];
}

// ── Main lookup ───────────────────────────────────────────────────────────────

export function getDestinationImage(destination, fallbackUrl, country = null, options = {}) {
  let selectedKey = null;
  let selectedSource = null;
  const pick = region => pickRegionImage(region, {
    season: options.season,
    seed: options.catalogId || destination || country,
    avoid: options.avoid,
  });

  function lookup(raw) {
    if (!raw) return null;
    const base = normalizeDestinationKey(raw);
    const compact = base.replace(/[\s-]+/g, '');
    const hyphenated = base.replace(/\s+/g, '-');
    for (const key of [compact, base, hyphenated]) {
      if (key && DESTINATION_IMAGES[key]) return { img: DESTINATION_IMAGES[key], key };
    }
    return null;
  }

  // Splits on em dash, en dash, hyphen, comma, slash and tries each part
  // in reverse order (most-specific last segment first, e.g. "Kreta" from "Griechenland – Kreta")
  function lookupWithSplit(raw) {
    const direct = lookup(raw);
    if (direct) return direct;
    if (!raw) return null;
    const parts = raw.split(/\s*[–—\-,\/]\s*/).map(p => p.trim()).filter(Boolean);
    if (parts.length <= 1) return null;
    for (let i = parts.length - 1; i >= 0; i--) {
      const result = lookup(parts[i]);
      if (result) return result;
    }
    return null;
  }

  function getRegionKey(raw) {
    if (!raw) return null;
    // Try each split part (most specific last)
    const parts = raw.split(/\s*[–—\-,\/]\s*/).map(p => p.trim()).filter(Boolean);
    for (let i = parts.length - 1; i >= 0; i--) {
      const compact = normalizeDestinationKey(parts[i]).replace(/[\s-]+/g, '');
      const region = COUNTRY_TO_REGION[compact];
      if (region) return region;
    }
    return null;
  }

  // 0. Feste Zuordnung für Ziele aus dem Reisefinder-Katalog
  const catalogRegion = options.catalogId ? CATALOG_REGION[String(options.catalogId)] : null;
  if (catalogRegion) return pick(catalogRegion);

  // 1. Exact destination lookup (with compound splitting)
  const destResult = lookupWithSplit(destination);
  if (destResult) {
    selectedKey = destResult.key;
    selectedSource = 'destination';
    if (process.env.NODE_ENV !== 'production') {
      console.info('[image-lookup]', { destination, country, selectedKey, selectedSource });
    }
    return destResult.img;
  }

  // 2. Country lookup (with compound splitting)
  const countryResult = country ? lookupWithSplit(country) : null;
  if (countryResult) {
    selectedKey = countryResult.key;
    selectedSource = 'country';
    if (process.env.NODE_ENV !== 'production') {
      console.info('[image-lookup]', { destination, country, selectedKey, selectedSource });
    }
    return countryResult.img;
  }

  // 2b. Stichwort im Namen (Nordsee → Strand, Ardennen → Natur …), genauer als das Land
  const kwRegion = keywordRegion(destination);
  if (kwRegion && REGION_SETS[kwRegion]) return pick(kwRegion);

  // 3. Country → Region cascade
  const region = getRegionKey(country) || getRegionKey(destination);
  if (region && REGION_SETS[region]) {
    selectedKey = region;
    selectedSource = 'region';
    if (process.env.NODE_ENV !== 'production') {
      console.info('[image-lookup]', { destination, country, selectedKey, selectedSource });
    }
    return pick(region);
  }

  // 4. Interest / Vibe override — but Mediterranean guard prevents cityeurope for Greek/island destinations
  const interestKey = options.interest || options.vibe;
  const isMediterranean = hasMediterraneanTerm(destination) || hasMediterraneanTerm(country);
  if (interestKey) {
    let interestRegion = INTEREST_TO_REGION[interestKey];
    if (isMediterranean && interestRegion === 'cityeurope') {
      interestRegion = 'mediterranean';
    }
    if (interestRegion && REGION_SETS[interestRegion]) {
      selectedKey = interestRegion;
      selectedSource = `interest(${interestKey})${isMediterranean ? '+med-guard' : ''}`;
      if (process.env.NODE_ENV !== 'production') {
        console.info('[image-lookup]', { destination, country, selectedKey, selectedSource });
      }
      return pick(interestRegion);
    }
  }

  // 5. Mediterranean guard on final fallback
  if (isMediterranean) {
    selectedKey = 'mediterranean';
    selectedSource = 'med-guard-final';
    if (process.env.NODE_ENV !== 'production') {
      console.warn('[image-lookup] Mediterranean guard triggered for unmatched destination', {
        destination, country, selectedKey, selectedSource,
      });
    }
    return pick('mediterranean');
  }

  // 6. Dev warning, then passed fallback
  if (process.env.NODE_ENV !== 'production') {
    console.warn('[image-lookup] No image found — using mood fallback', {
      destination,
      country,
      normalizedDestination: normalizeDestinationKey(destination || ''),
      normalizedCountry: normalizeDestinationKey(country || ''),
      selectedKey,
      selectedSource,
    });
  }

  return fallbackUrl || pick('nature');
}
