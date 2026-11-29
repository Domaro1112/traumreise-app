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
