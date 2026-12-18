import { NextResponse } from 'next/server';
import { createServerClient } from '@/lib/supabase/server';
import { profileByHubToken } from '@/lib/creator-program';
import { validateBilling, isMissingBillingTables } from '@/lib/creator-billing';

export const dynamic = 'force-dynamic';

type Params = { params: Promise<{ token: string }> };

// GET – eigene Auszahlungsdaten und Gutschriften
export async function GET(_req: Request, { params }: Params) {
  const { token } = await params;
  const profile = await profileByHubToken(token).catch(() => null);
  if (!profile) return NextResponse.json({ error: 'Link ungültig oder abgelaufen.' }, { status: 403 });
  const supabase = createServerClient();
  const [b, n] = await Promise.all([
    supabase.from('creator_billing').select('full_name, street, zip, city, country, vat_status, tax_number, vat_id, account_holder, iban, updated_at').eq('creator_id', profile.id).maybeSingle(),
    supabase.from('creator_credit_notes').select('id, number, issued_at, gross, payout_id').eq('creator_id', profile.id).order('issued_at', { ascending: false }),
  ]);
  if (b.error && isMissingBillingTables(b.error)) return NextResponse.json({ billing: null, creditNotes: [], missing: true });
  return NextResponse.json({ billing: b.data ?? null, creditNotes: n.data ?? [] });
}

// PUT – Auszahlungsdaten speichern
export async function PUT(request: Request, { params }: Params) {
  const { token } = await params;
  const profile = await profileByHubToken(token).catch(() => null);
  if (!profile) return NextResponse.json({ error: 'Link ungültig oder abgelaufen.' }, { status: 403 });
  const body = await request.json().catch(() => ({}));
  const v = validateBilling(body);
  if ('error' in v) return NextResponse.json({ error: v.error }, { status: 400 });
  const supabase = createServerClient();
  const { data, error } = await supabase.from('creator_billing')
    .upsert({ creator_id: profile.id, ...v.row, updated_at: new Date().toISOString() }, { onConflict: 'creator_id' })
    .select('full_name, street, zip, city, country, vat_status, tax_number, vat_id, account_holder, iban, updated_at').single();
  if (error) {
    if (isMissingBillingTables(error)) return NextResponse.json({ error: 'Auszahlungsdaten können gerade noch nicht gespeichert werden.' }, { status: 503 });
    return NextResponse.json({ error: 'Fehler beim Speichern.' }, { status: 500 });
  }
  return NextResponse.json({ billing: data });
}
