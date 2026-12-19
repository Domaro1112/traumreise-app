import 'server-only';
import { createServerClient } from '@/lib/supabase/server';
import { deleteCreatorFolder } from '@/lib/supabase/storage-creator';
import { MIN_PAYOUT } from '@/lib/creator-program';

// ─────────────────────────────────────────────────────────────────────────────
// Löschung von Creator-Profilen
//  • Creator stellt im Creator-Bereich einen Antrag → Profil geht sofort offline.
//  • Admin führt die Löschung aus (creator_delete_profile in der Datenbank).
//    Abrechnungsdaten (Provisionen, Auszahlungen, Gutschriften) bleiben wegen der
//    Aufbewahrungspflicht erhalten, alles andere wird gelöscht.
//  • Guthaben ab der Auszahlungsgrenze muss vorher ausgezahlt werden.
// ─────────────────────────────────────────────────────────────────────────────

const round2 = n => Math.round(Number(n || 0) * 100) / 100;

/** Guthaben-Stand für den Löschantrag. */
export async function deletionBalance(profileId) {
  const supabase = createServerClient();
  const [comm, pay] = await Promise.all([
    supabase.from('creator_commissions').select('status, creator_amount, payout_id').eq('creator_id', profileId),
    supabase.from('creator_payouts').select('status, amount').eq('creator_id', profileId),
  ]);
  const all = comm.error ? [] : comm.data ?? [];
  const payouts = pay.error ? [] : pay.data ?? [];
  const available = round2(all.filter(c => c.status === 'approved' && !c.payout_id).reduce((s, c) => s + Number(c.creator_amount), 0));
  const pending = round2(all.filter(c => c.status === 'pending').reduce((s, c) => s + Number(c.creator_amount), 0));
  const requested = round2(payouts.filter(p => p.status === 'requested').reduce((s, p) => s + Number(p.amount), 0));
  return {
    available, pending, requested,
    minPayout: MIN_PAYOUT,
    mustPayoutFirst: available >= MIN_PAYOUT,      // erst Auszahlung anfordern
    lapses: round2((available < MIN_PAYOUT ? available : 0) + pending), // verfällt bei Löschung
  };
}

/**
 * Löschung ausführen (Admin). Gibt { ok, mode } oder { ok:false, error } zurück.
 * mode: 'deleted' (komplett) | 'anonymized' (Abrechnungsdaten bleiben)
 */
export async function executeCreatorDeletion(profileId) {
  const supabase = createServerClient();
  const { data, error } = await supabase.rpc('creator_delete_profile', { p_id: profileId });
  if (error) {
    if (/open_payout/.test(error.message)) return { ok: false, error: 'Es gibt noch eine angeforderte Auszahlung. Bitte erst überweisen (oder ablehnen), dann löschen.' };
    if (/not_found/.test(error.message)) return { ok: false, error: 'Profil nicht gefunden.' };
    if (/creator_delete_profile|function/i.test(error.message)) return { ok: false, error: 'Bitte zuerst die Datei supabase/creator-loeschung-feedback.sql in Supabase ausführen.' };
    return { ok: false, error: error.message };
  }
  // Bilder im Speicher löschen (Profil, Beiträge, Feedback-Screenshots)
  const subIds = Array.isArray(data?.submission_ids) ? data.submission_ids : [];
  await Promise.all([
    deleteCreatorFolder(`creator-profiles/${profileId}`),
    deleteCreatorFolder(`creator-feedback/${profileId}`),
    ...subIds.map(id => deleteCreatorFolder(`creator-submissions/${id}`)),
  ]);
  return { ok: true, mode: data?.mode ?? 'deleted' };
}
