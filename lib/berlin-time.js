// Deutsche Zeit (Europe/Berlin) für den Admin – der Server bei Vercel läuft in UTC.

const ZONE = 'Europe/Berlin';

/** Abstand von Berlin zu UTC in Millisekunden zum Zeitpunkt d (Winter +1 h, Sommer +2 h). */
function berlinOffsetMs(d) {
  const parts = Object.fromEntries(
    new Intl.DateTimeFormat('en-US', { timeZone: ZONE, hourCycle: 'h23', year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit', second: '2-digit' })
      .formatToParts(d).map(p => [p.type, p.value])
  );
  const asUtc = Date.UTC(+parts.year, +parts.month - 1, +parts.day, +parts.hour, +parts.minute, +parts.second);
  return asUtc - Math.floor(d.getTime() / 1000) * 1000;
}

/** Beginn des heutigen Tages (00:00 Uhr deutscher Zeit) als Date. */
export function berlinStartOfDay(d = new Date()) {
  const p = Object.fromEntries(
    new Intl.DateTimeFormat('en-CA', { timeZone: ZONE, year: 'numeric', month: '2-digit', day: '2-digit' })
      .formatToParts(d).map(x => [x.type, x.value])
  );
  const utcMidnight = Date.UTC(+p.year, +p.month - 1, +p.day);
  return new Date(utcMidnight - berlinOffsetMs(new Date(utcMidnight)));
}

/** „2026-12-24T08:00“ (deutsche Uhrzeit, z. B. aus <input type="datetime-local">) → Date in UTC. */
export function berlinLocalToDate(local) {
  const m = /^(\d{4})-(\d{2})-(\d{2})T(\d{2}):(\d{2})$/.exec(String(local ?? '').trim());
  if (!m) return null;
  const guess = Date.UTC(+m[1], +m[2] - 1, +m[3], +m[4], +m[5]);
  // Zweimal rechnen, damit es auch an den Tagen der Zeitumstellung stimmt
  let t = guess - berlinOffsetMs(new Date(guess));
  t = guess - berlinOffsetMs(new Date(t));
  return new Date(t);
}

/** Date → „2026-12-24T08:00“ in deutscher Zeit (für <input type="datetime-local">). */
export function dateToBerlinLocal(d) {
  const date = d instanceof Date ? d : new Date(d);
  if (Number.isNaN(date.getTime())) return '';
  const p = Object.fromEntries(
    new Intl.DateTimeFormat('en-CA', { timeZone: ZONE, hourCycle: 'h23', year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit' })
      .formatToParts(date).map(x => [x.type, x.value])
  );
  return `${p.year}-${p.month}-${p.day}T${p.hour}:${p.minute}`;
}
