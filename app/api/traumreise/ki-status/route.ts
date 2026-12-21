import { NextRequest, NextResponse } from 'next/server';
import { kiActiveFor } from '@/lib/traumreise/ki-finder';
import { isAdminRequest } from '@/lib/admin-auth';

export const dynamic = 'force-dynamic';

// GET /api/traumreise/ki-status → { ki: boolean }
// Damit der Reisefinder beim Freitext darauf hinweisen kann, dass eine KI die
// Vorschläge erstellt (Datenschutz-Hinweis direkt am Eingabefeld).
export async function GET(request: NextRequest) {
  let ki = false;
  try {
    const isAdmin = await isAdminRequest(request).catch(() => false);
    ki = (await kiActiveFor({ isAdmin })).active;
  } catch { ki = false; }
  return NextResponse.json({ ki }, { headers: { 'Cache-Control': 'no-store' } });
}
