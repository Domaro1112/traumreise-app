import { NextRequest, NextResponse } from 'next/server';
import { revalidatePath } from 'next/cache';
import { isAdminRequest } from '@/lib/admin-auth';
import { listAllHolidayParks, createHolidayPark, sanitizeHolidayPark, isMissingParksTable } from '@/repositories/holiday-parks';

const MISSING = 'Die Tabelle fehlt noch. Bitte einmal supabase/ferienparks.sql in Supabase ausführen.';

export async function GET(request: NextRequest) {
  if (!await isAdminRequest(request)) return NextResponse.json({ error: 'Nicht autorisiert.' }, { status: 401 });
  try {
    return NextResponse.json({ parks: await listAllHolidayParks() });
  } catch (err) {
    return NextResponse.json({ error: isMissingParksTable(err) ? MISSING : (err as Error).message }, { status: 500 });
  }
}

export async function POST(request: NextRequest) {
  if (!await isAdminRequest(request)) return NextResponse.json({ error: 'Nicht autorisiert.' }, { status: 401 });
  try {
    const body = await request.json().catch(() => ({}));
    const result = sanitizeHolidayPark(body);
    if ('error' in result) return NextResponse.json({ error: result.error }, { status: 400 });
    const park = await createHolidayPark(result.row);
    revalidatePath('/ferienparks');
    return NextResponse.json({ park }, { status: 201 });
  } catch (err) {
    return NextResponse.json({ error: isMissingParksTable(err) ? MISSING : (err as Error).message }, { status: 500 });
  }
}
