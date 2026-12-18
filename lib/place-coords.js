// ─────────────────────────────────────────────────────────────────────────────
// Ungefähre Koordinaten [Breite, Länge] für Reiseziele – für Kartenpunkte
// (Creator-Reisekarte). Schlüssel: Kleinbuchstaben, ä→ae usw., Leerzeichen → „-“.
// Erst Ort/Reiseziel, dann Land als Ersatz. Genauigkeit reicht für eine Übersichtskarte.
// ─────────────────────────────────────────────────────────────────────────────

const PLACES = {
  // Deutschland
  'koeln': [50.94, 6.96], 'mosel': [49.92, 7.07], 'trier': [49.75, 6.64], 'bernkastel-kues': [49.92, 7.07], 'koblenz': [50.36, 7.59],
  'sauerland': [51.25, 8.4], 'schwarzwald': [48.3, 8.15], 'usedom': [53.95, 14.0], 'thueringen': [50.9, 11.0], 'wuppertal': [51.26, 7.15],
  'aachen': [50.78, 6.08], 'sylt': [54.9, 8.3], 'harz': [51.75, 10.6], 'amrum': [54.64, 8.35], 'bayerischer-wald': [48.95, 13.4],
  'fehmarn': [54.47, 11.15], 'foehr': [54.71, 8.5], 'norderney': [53.71, 7.15], 'juist': [53.68, 6.98], 'langeoog': [53.75, 7.48],
  'duesseldorf': [51.23, 6.78], 'hamburg': [53.55, 10.0], 'spiekeroog': [53.77, 7.7], 'wangerooge': [53.79, 7.9], 'muenchen': [48.14, 11.58],
  'monschau': [50.55, 6.24], 'ruegen': [54.43, 13.43], 'berlin': [52.52, 13.4], 'nordsee': [53.7, 8.0], 'ostsee': [54.2, 12.5],
  'allgaeu': [47.6, 10.3], 'bonn': [50.73, 7.1], 'norden': [53.6, 7.2], 'norddeich': [53.62, 7.15], 'prora': [54.44, 13.57],
  'freudenberg': [50.9, 7.87], 'siegerland': [50.88, 8.02], 'siegen': [50.88, 8.02], 'binz': [54.4, 13.6], 'eifel': [50.3, 6.8],
  // Europa
  'mallorca': [39.6, 2.95], 'cala-ratjada': [39.71, 3.46], 'teneriffa': [28.29, -16.63], 'fuerteventura': [28.36, -14.05], 'lanzarote': [29.04, -13.63],
  'gran-canaria': [27.92, -15.6], 'madrid': [40.42, -3.7], 'barcelona': [41.39, 2.17], 'sevilla': [37.39, -5.98], 'andalusien': [37.4, -4.5],
  'lissabon': [38.72, -9.14], 'porto': [41.15, -8.61], 'madeira': [32.75, -16.95], 'algarve': [37.1, -8.2], 'azoren': [37.75, -25.6],
  'paris': [48.86, 2.35], 'obernai': [48.46, 7.48], 'elsass': [48.3, 7.4], 'rom': [41.9, 12.5], 'florenz': [43.77, 11.25],
  'toskana': [43.35, 11.1], 'sardinien': [40.1, 9.0], 'sizilien': [37.6, 14.1], 'gardasee': [45.65, 10.65], 'suedtirol': [46.65, 11.35],
  'amsterdam': [52.37, 4.9], 'scheveningen': [52.11, 4.28], 'zeeland': [51.5, 3.8], 'london': [51.51, -0.13], 'schottland': [57.0, -4.5],
  'kreta': [35.24, 24.9], 'rhodos': [36.2, 28.0], 'santorini': [36.4, 25.43], 'santorin': [36.4, 25.43], 'mykonos': [37.45, 25.35],
  'zypern': [34.9, 33.1], 'malta': [35.9, 14.45], 'side': [36.77, 31.39], 'antalya': [36.9, 30.7], 'kroatien': [43.5, 16.4],
  'albanien': [40.2, 19.8], 'montenegro': [42.42, 18.77], 'slowenien': [46.37, 14.1], 'prag': [50.08, 14.43], 'wien': [48.21, 16.37],
  'tirol': [47.25, 11.4], 'zell-am-see': [47.32, 12.8], 'kopenhagen': [55.68, 12.57], 'budapest': [47.5, 19.04], 'island': [64.9, -18.6],
  'norwegen': [61.0, 7.0], 'lappland': [67.5, 26.0], 'groenland': [64.2, -51.7],
  // Welt
  'tunesien': [36.0, 10.2], 'marokko': [31.6, -8.0], 'marrakesch': [31.63, -8.0], 'aegypten': [27.2, 33.8], 'hurghada': [27.26, 33.81],
  'jordanien': [30.3, 35.5], 'dubai': [25.2, 55.27], 'kapverden': [16.7, -22.9], 'sansibar': [-6.15, 39.25], 'kenia': [-1.3, 36.8],
  'kapstadt': [-33.92, 18.42], 'mauritius': [-20.25, 57.55], 'malediven': [3.2, 73.2], 'sri-lanka': [7.5, 80.7], 'thailand': [13.75, 100.5],
  'vietnam': [16.0, 107.8], 'kambodscha': [12.6, 104.9], 'laos': [19.9, 102.1], 'bali': [-8.4, 115.2], 'indonesien': [-8.4, 115.2],
  'malaysia': [3.14, 101.69], 'singapur': [1.35, 103.82], 'philippinen': [10.5, 123.0], 'japan': [35.68, 139.7], 'suedkorea': [37.57, 126.98],
  'china': [39.9, 116.4], 'bangladesch': [23.8, 90.4], 'australien': [-33.87, 151.2], 'neuseeland': [-41.3, 174.8],
  'new-york': [40.71, -74.0], 'los-angeles': [34.05, -118.24], 'florida': [27.8, -81.7], 'hawaii': [20.8, -156.3], 'yellowstone': [44.6, -110.5],
  'grand-teton': [43.79, -110.68], 'grand-canyon': [36.1, -112.1], 'antelope-canyon': [36.86, -111.37], 'monument-valley': [36.98, -110.1],
  'bryce-canyon': [37.6, -112.17], 'zion': [37.3, -113.03], 'yosemite': [37.87, -119.54], 'sequoia': [36.49, -118.57], 'kings-canyon': [36.8, -118.55],
  'kanada': [51.18, -115.57], 'mexiko': [20.6, -87.1], 'yucatan': [20.6, -88.5], 'kuba': [23.1, -82.4], 'jamaika': [18.1, -77.3],
  'dominikanische-republik': [18.6, -68.4], 'costa-rica': [9.9, -84.1], 'panama': [8.98, -79.52], 'curacao': [12.17, -68.98], 'bonaire': [12.2, -68.26],
  'karibik': [15.0, -70.0],
};

// Länder als Ersatz (Hauptstadt bzw. Mitte des Landes)
const COUNTRIES = {
  'deutschland': [51.2, 10.4], 'oesterreich': [47.5, 13.3], 'schweiz': [46.8, 8.2], 'italien': [42.8, 12.5], 'spanien': [40.2, -3.7],
  'portugal': [39.6, -8.2], 'frankreich': [46.6, 2.4], 'niederlande': [52.2, 5.3], 'holland': [52.2, 5.3], 'belgien': [50.6, 4.6],
  'griechenland': [39.0, 22.0], 'kroatien': [45.1, 15.2], 'tuerkei': [39.0, 35.0], 'daenemark': [56.0, 9.5], 'schweden': [62.0, 15.0],
  'norwegen': [61.0, 9.0], 'finnland': [64.0, 26.0], 'irland': [53.2, -8.0], 'england': [52.5, -1.5], 'grossbritannien': [53.0, -2.0],
  'vereinigtes-koenigreich': [53.0, -2.0], 'polen': [52.0, 19.4], 'tschechien': [49.8, 15.5], 'ungarn': [47.2, 19.5], 'slowenien': [46.1, 14.8],
  'russland': [55.75, 37.62], 'island': [64.9, -18.6], 'usa': [39.8, -98.6], 'amerika': [39.8, -98.6], 'vereinigte-staaten': [39.8, -98.6],
  'kanada': [56.0, -106.0], 'mexiko': [23.6, -102.5], 'aegypten': [26.8, 30.8], 'marokko': [31.8, -7.1], 'tunesien': [34.0, 9.5],
  'thailand': [15.0, 101.0], 'indonesien': [-2.5, 118.0], 'japan': [36.2, 138.3], 'china': [35.9, 104.2], 'australien': [-25.3, 133.8],
  'neuseeland': [-41.0, 174.0], 'vietnam': [16.0, 107.8], 'suedafrika': [-30.6, 22.9], 'kenia': [0.0, 37.9], 'tansania': [-6.4, 34.9],
  'malta': [35.9, 14.45], 'zypern': [34.9, 33.1], 'albanien': [41.15, 20.17], 'montenegro': [42.7, 19.37], 'kap-verde': [16.0, -24.0],
  'vereinigte-arabische-emirate': [24.0, 54.0], 'jordanien': [31.0, 36.0], 'malediven': [3.2, 73.2], 'mauritius': [-20.3, 57.6],
  'sri-lanka': [7.9, 80.8], 'costa-rica': [9.75, -83.75], 'kuba': [21.5, -79.5], 'dominikanische-republik': [18.7, -70.2],
};

export const placeKey = v => String(v ?? '').toLowerCase()
  .replace(/ä/g, 'ae').replace(/ö/g, 'oe').replace(/ü/g, 'ue').replace(/ß/g, 'ss')
  .normalize('NFD').replace(/[\u0300-\u036f]/g, '')
  .replace(/\(.*?\)/g, ' ').replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '');

/**
 * Koordinaten zu einem Reiseziel. Probiert den ganzen Namen, dann einzelne Teile
 * („Sylt, Nordsee“ → sylt), dann das Land. Ergebnis [lat, lng] oder null.
 */
export function coordsFor(name, country) {
  const k = placeKey(name);
  if (k && PLACES[k]) return PLACES[k];
  if (k && COUNTRIES[k]) return COUNTRIES[k];
  for (const part of String(name ?? '').split(/[,/&·–-]+| und | an der | am | im /i)) {
    const pk = placeKey(part);
    if (pk && PLACES[pk]) return PLACES[pk];
  }
  // Mehrwortnamen: einzelne Wörter („Norden an der Nordsee“ → norden)
  for (const word of k.split('-')) if (word.length > 3 && PLACES[word]) return PLACES[word];
  const ck = placeKey(country);
  return (ck && (COUNTRIES[ck] ?? PLACES[ck])) || null;
}
