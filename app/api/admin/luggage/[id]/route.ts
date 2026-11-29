import { NextRequest, NextResponse } from 'next/server';
import { revalidatePath } from 'next/cache';
import { isAdminRequest } from '@/lib/admin-auth';
import { updateLuggageProduct, deleteLuggageProduct, sanitizeLuggageProduct } from '@/repositories/luggage-products';

type Params = { params: Promise<{ id: string }> };

export async function PATCH(request: NextRequest, { params }: Params) {
  if (!await isAdminRequest(request)) return NextResponse.json({ error: 'Nicht autorisiert.' }, { status: 401 });
  const { id } = await params;
  try {
    const body = await request.json().catch(() => ({}));
    const result = await sanitizeLuggageProduct(body, { partial: true });
    if ('error' in result) return NextResponse.json({ error: result.error }, { status: 400 });
    const product = await updateLuggageProduct(id, result.row);
    revalidatePath('/koffer-gepaeck');
    return NextResponse.json({ product });
  } catch (err) {
    return NextResponse.json({ error: (err as Error).message }, { status: 500 });
  }
}

export async function DELETE(request: NextRequest, { params }: Params) {
  if (!await isAdminRequest(request)) return NextResponse.json({ error: 'Nicht autorisiert.' }, { status: 401 });
  const { id } = await params;
  try {
    await deleteLuggageProduct(id);
    revalidatePath('/koffer-gepaeck');
    return NextResponse.json({ success: true });
  } catch (err) {
    return NextResponse.json({ error: (err as Error).message }, { status: 500 });
  }
}
