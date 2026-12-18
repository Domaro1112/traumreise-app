// Mercator-Projektion passend zu /images/map/world-land.svg (Breite 1000, 80°N bis 58°S).
export const WORLD_W = 1000;
export const WORLD_H = 586.6;
const S = WORLD_W / (2 * Math.PI);
const yRaw = lat => -S * Math.log(Math.tan(Math.PI / 4 + (Math.max(-85, Math.min(85, lat)) * Math.PI) / 360));
const TOP = yRaw(80);

/** [lat, lng] → [x, y] in Kartenkoordinaten */
export const project = (lat, lng) => [WORLD_W / 2 + S * (lng * Math.PI / 180), yRaw(lat) - TOP];

/**
 * Ausschnitt, der alle Punkte zeigt (mit Rand), im Seitenverhältnis ratio (Breite/Höhe).
 * @returns {{x:number,y:number,w:number,h:number}}
 */
export function viewFor(points, ratio = 1.6, minW = 150) {
  if (!points.length) return { x: 0, y: 0, w: WORLD_W, h: WORLD_H };
  const xs = points.map(p => p[0]), ys = points.map(p => p[1]);
  let minX = Math.min(...xs), maxX = Math.max(...xs), minY = Math.min(...ys), maxY = Math.max(...ys);
  let w = Math.max(maxX - minX, minW), h = Math.max(maxY - minY, minW / ratio);
  w *= 1.35; h *= 1.45;                       // Rand um die Punkte
  if (w / h > ratio) h = w / ratio; else w = h * ratio;
  w = Math.min(w, WORLD_W); h = Math.min(h, WORLD_H);
  if (w / h > ratio) w = h * ratio; else h = w / ratio;
  let x = (minX + maxX) / 2 - w / 2, y = (minY + maxY) / 2 - h / 2;
  x = Math.max(0, Math.min(WORLD_W - w, x));
  y = Math.max(0, Math.min(WORLD_H - h, y));
  return { x, y, w, h };
}
