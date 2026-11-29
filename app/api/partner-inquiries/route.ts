import { NextRequest, NextResponse, after } from 'next/server';
import { createServerClient } from '@/lib/supabase/server';
import { isAdminRequest } from '@/lib/admin-auth';
import { sendInquiryReceived, sendInquiryAdminNotice } from '@/lib/email';

const ALLOWED_PARTNER_TYPES = [
  'Hotel', 'Ferienwohnung / Ferienpark', 'Campingplatz', 'Reiseanbieter', 'Tourenanbieter',
  'Erlebnisanbieter', 'Tourismusregion', 'Mietwagenanbieter', 'Affiliate-Netzwerk', 'Sonstiges',
];
const ALLOWED_COOPERATION_TYPES = [
  'Affiliate', 'Inspiration-Platzierung', 'Sponsored Card',
  'Content-Kooperation', 'Sonstiges',
];

export async function POST(request: NextRequest) {
  try {
    const body = await request.json().catch(() => ({}));

    // Spam-Schutz: verstecktes Feld, das nur Bots ausfüllen – still „erfolgreich“ antworten
    if (body.ape_hp?.trim()) return NextResponse.json({ success: true }, { status: 201 });

    if (!body.name?.trim()) {
      return NextResponse.json({ error: 'Name ist ein Pflichtfeld.' }, { status: 400 });
    }
    if (!body.email?.trim() || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(body.email)) {
      return NextResponse.json({ error: 'Bitte eine gültige E-Mail-Adresse angeben.' }, { status: 400 });
    }
    if (!body.message?.trim()) {
      return NextResponse.json({ error: 'Nachricht ist ein Pflichtfeld.' }, { status: 400 });
    }

    const inquiry = {
      name: body.name.trim().slice(0, 120),
      company: body.company?.trim().slice(0, 120) || null,
      email: body.email.trim().toLowerCase().slice(0, 200),
      website: body.website?.trim().slice(0, 300) || null,
      partner_type: ALLOWED_PARTNER_TYPES.includes(body.partner_type) ? body.partner_type : null,
      cooperation_type: ALLOWED_COOPERATION_TYPES.includes(body.cooperation_type) ? body.cooperation_type : null,
      message: body.message.trim().slice(0, 3000),
    };

    const supabase = createServerClient();
    const { error } = await supabase.from('partner_inquiries').insert(inquiry);
    if (error) throw error;

    // Eingangsbestätigung an den Partner und Hinweis an dich – nach der Antwort
    after(async () => {
      const [mail, notice] = await Promise.all([
        sendInquiryReceived('partner', inquiry.email, inquiry.name, inquiry.company ?? '', inquiry.message),
        sendInquiryAdminNotice('partner', inquiry.email, [
          ['Name', inquiry.name], ['Unternehmen', inquiry.company], ['E-Mail', inquiry.email],
          ['Website', inquiry.website], ['Partnertyp', inquiry.partner_type], ['Kooperation', inquiry.cooperation_type],
        ], inquiry.message),
      ]);
      if (!mail.sent) console.error('[partner-inquiries] Bestätigung nicht versendet:', mail.error);
      if (!notice.sent) console.error('[partner-inquiries] Admin-Hinweis nicht versendet:', notice.error);
    });

    return NextResponse.json({ success: true }, { status: 201 });
  } catch (err) {
    console.error('[partner-inquiries POST]', err);
    return NextResponse.json({ error: 'Ein Fehler ist aufgetreten. Bitte versuche es erneut.' }, { status: 500 });
  }
}

export async function GET(request: NextRequest) {
  if (!await isAdminRequest(request)) {
    return NextResponse.json({ error: 'Nicht autorisiert.' }, { status: 401 });
  }
  try {
    const supabase = createServerClient();
    const { data, error } = await supabase
      .from('partner_inquiries')
      .select('*')
      .order('created_at', { ascending: false });
    if (error) throw error;
    return NextResponse.json({ inquiries: data });
  } catch (err) {
    return NextResponse.json({ error: (err as Error).message }, { status: 500 });
  }
}
