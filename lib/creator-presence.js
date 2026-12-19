// ─────────────────────────────────────────────────────────────────────────────
// „Online / zuletzt aktiv“ für Creator im Admin.
// Der Creator-Bereich meldet sich alle 2 Minuten, solange er sichtbar geöffnet ist.
// ─────────────────────────────────────────────────────────────────────────────

export const ONLINE_WINDOW_MS = 5 * 60_000;   // als „online“ gilt: in den letzten 5 Minuten aktiv
export const TOUCH_EVERY_MS = 60_000;         // Datenbank höchstens einmal pro Minute schreiben

/** Zeitstempel setzen (gedrosselt). Fehlt die Spalte noch, passiert einfach nichts. */
export async function touchCreatorSeen(supabase, profileId) {
  if (!profileId) return;
  const now = new Date();
  const cutoff = new Date(now.getTime() - TOUCH_EVERY_MS).toISOString();
  try {
    await supabase.from('creator_profiles')
      .update({ hub_last_seen_at: now.toISOString() })
      .eq('id', profileId)
      .or(`hub_last_seen_at.is.null,hub_last_seen_at.lt.${cutoff}`);
  } catch { /* nicht kritisch */ }
}

/** Anzeige für den Admin: { online, label, title } */
export function presenceInfo(ts, now = Date.now()) {
  if (!ts) return { online: false, label: 'Noch nie im Creator-Bereich', title: '' };
  const t = new Date(ts).getTime();
  if (!Number.isFinite(t)) return { online: false, label: 'Unbekannt', title: '' };
  const diff = Math.max(0, now - t);
  const title = new Date(t).toLocaleString('de-DE', { timeZone: 'Europe/Berlin', day: '2-digit', month: '2-digit', year: 'numeric', hour: '2-digit', minute: '2-digit' }) + ' Uhr';
  if (diff < ONLINE_WINDOW_MS) return { online: true, label: 'Gerade online', title };
  const min = Math.round(diff / 60_000);
  if (min < 60) return { online: false, label: `Zuletzt vor ${min} Min.`, title };
  const h = Math.round(diff / 3_600_000);
  if (h < 24) return { online: false, label: `Zuletzt vor ${h} Std.`, title };
  const d = Math.round(diff / 86_400_000);
  if (d === 1) return { online: false, label: 'Zuletzt gestern', title };
  if (d < 30) return { online: false, label: `Zuletzt vor ${d} Tagen`, title };
  return { online: false, label: `Zuletzt am ${new Date(t).toLocaleDateString('de-DE', { timeZone: 'Europe/Berlin' })}`, title };
}
