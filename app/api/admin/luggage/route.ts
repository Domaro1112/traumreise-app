import { NextRequest, NextResponse } from 'next/server';
import { revalidatePath } from 'next/cache';
import { isAdminRequest } from '@/lib/admin-auth';
import { listAllLuggageProducts, createLuggageProduct, sanitizeLuggageProduct } from '@/repositories/luggage-products';

export async function GET(request: NextRequest) {
  if (!await isAdminRequest(request)) return NextResponse.json({ error: 'Nicht autorisiert.' }, { status: 401 });
  try {
    return NextResponse.json({ products: await listAllLuggageProducts() });
  } catch (err) {
    return NextResponse.json({ error: (err as Error).message }, { status: 500 });
  }
}

export async function POST(request: NextRequest) {
  if (!await isAdminRequest(request)) return NextResponse.json({ error: 'Nicht autorisiert.' }, { status: 401 });
  try {
    const body = await request.json().catch(() => ({}));
    const result = await sanitizeLuggageProduct(body);
    if ('error' in result) return NextResponse.json({ error: result.error }, { status: 400 });
    const product = await createLuggageProduct(result.row);
    revalidatePath('/koffer-gepaeck');
    return NextResponse.json({ product }, { status: 201 });
  } catch (err) {
    const msg = (err as Error).message;
    if (/luggage_products/.test(msg) && /does not exist|schema cache/.test(msg)) {
      return NextResponse.json({ error: 'Die Tabelle fehlt noch. Bitte einmal supabase/koffer-gepaeck.sql in Supabase ausführen.' }, { status: 500 });
    }
    return NextResponse.json({ error: msg }, { status: 500 });
  }
}
