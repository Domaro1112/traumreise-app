import { Resend } from 'resend';
import { SITE_URL } from '@/lib/site-config';
import { LEGAL } from '@/lib/legal-config';

const FROM_ADDRESS = process.env.EMAIL_FROM ?? 'ApeAround <newsletter@apearound.de>';
// Absender für Mails zur Reiseauswertung (keine Newsletter-Adresse, damit es nicht nach Werbung aussieht)
const TRAVEL_FROM_ADDRESS = process.env.EMAIL_FROM_TRAVEL ?? 'ApeAround <reise@apearound.de>';

export type MailResult =
  | { sent: true;  id: string }
  | { sent: false; error: string };

export async function sendNewsletterConfirmation(
  email: string,
  token: string,
): Promise<MailResult> {
  const key = process.env.RESEND_API_KEY;

  if (!key) {
    const msg =
      'Mailversand nicht konfiguriert: RESEND_API_KEY fehlt. ' +
      'Bitte RESEND_API_KEY (und optional EMAIL_FROM) in .env.local setzen.';
    console.error('[MAIL_SEND] ❌', msg);
    return { sent: false, error: msg };
  }

  const confirmUrl   = `${SITE_URL}/api/newsletter/confirm?token=${token}`;
  const unsubUrl     = `${SITE_URL}/api/newsletter/unsubscribe?token=`;

  console.log('[MAIL_SEND] Sende DOI-Bestätigungsmail…');
  console.log(`[MAIL_SEND] Confirm-URL: ${confirmUrl}`);
  console.log(`[MAIL_SEND] From: ${FROM_ADDRESS}`);
  console.log(`[MAIL_SEND] SITE_URL: ${SITE_URL}`);

  try {
    const resend = new Resend(key);
    const { data, error } = await resend.emails.send({
      from:    FROM_ADDRESS,
      to:      email,
      subject: 'Bitte bestätige deine Anmeldung zum ApeAround-Newsletter',
      html:    buildHtml(confirmUrl, unsubUrl),
      text:    buildText(confirmUrl),
    });

    if (error) {
      const msg = `Resend API-Fehler: ${(error as Record<string, unknown>)['message'] ?? JSON.stringify(error)}`;
      console.error('[MAIL_SEND] ❌ Resend Error-Response:', JSON.stringify(error));
      return { sent: false, error: msg };
    }

    console.log(`[MAIL_SEND] ✅ Mail erfolgreich gesendet. Resend-ID: ${data?.id}`);
    return { sent: true, id: data?.id ?? 'unknown' };
  } catch (err) {
    const msg = err instanceof Error ? err.message : String(err);
    console.error('[MAIL_SEND] ❌ Exception beim Senden:', msg);
    return { sent: false, error: msg };
  }
}

// ── Admin-Benachrichtigung: Creator-Profil eingereicht ────────────────────────

interface CreatorSubmittedPayload {
  id:           string;
  display_name: string;
  slug:         string;
  creator_type: string | null;
  submitted_at: string;
  /** true: ein veröffentlichtes Profil hat Änderungen eingereicht */
  changes?:     boolean;
}

export async function sendCreatorProfileSubmittedNotification(
  profile: CreatorSubmittedPayload,
): Promise<MailResult> {
  const key        = process.env.RESEND_API_KEY;
  const notifyMail = process.env.CREATOR_REVIEW_NOTIFY_EMAIL;

  if (!notifyMail) {
    console.log('[CREATOR_NOTIFY] Creator profile submitted, but no CREATOR_REVIEW_NOTIFY_EMAIL configured. Skipping mail.');
    return { sent: false, error: 'CREATOR_REVIEW_NOTIFY_EMAIL not configured' };
  }
  if (!key) {
    console.log('[CREATOR_NOTIFY] Creator profile submitted, but RESEND_API_KEY not configured. Skipping mail.');
    return { sent: false, error: 'RESEND_API_KEY not configured' };
  }

  const adminUrl   = `${SITE_URL}/admin/creator-profiles/${profile.id}`;
  const submittedAt = new Date(profile.submitted_at).toLocaleString('de-DE', { timeZone: 'Europe/Berlin',
    day: '2-digit', month: '2-digit', year: 'numeric',
    hour: '2-digit', minute: '2-digit',
  });

  try {
    const resend = new Resend(key);
    const { data, error } = await resend.emails.send({
      from:    FROM_ADDRESS,
      to:      notifyMail,
      subject: profile.changes ? `Profiländerungen von ${profile.display_name} warten auf Prüfung` : 'Neues Creator-Profil wartet auf Prüfung',
      html:    buildCreatorSubmittedHtml({ ...profile, adminUrl, submittedAt }),
    });

    if (error) {
      const msg = `Resend API-Fehler: ${(error as Record<string, unknown>)['message'] ?? JSON.stringify(error)}`;
      console.error('[CREATOR_NOTIFY] ❌', msg);
      return { sent: false, error: msg };
    }

    console.log(`[CREATOR_NOTIFY] ✅ Admin-Mail gesendet. Resend-ID: ${data?.id}`);
    return { sent: true, id: data?.id ?? 'unknown' };
  } catch (err) {
    const msg = err instanceof Error ? err.message : String(err);
    console.error('[CREATOR_NOTIFY] ❌ Exception:', msg);
    return { sent: false, error: msg };
  }
}

function buildCreatorSubmittedHtml(p: {
  display_name: string; slug: string; creator_type: string | null;
  submittedAt: string; adminUrl: string; changes?: boolean;
}): string {
  return `<!DOCTYPE html>
<html lang="de">
<head><meta charset="UTF-8"><meta name="viewport" content="width=device-width,initial-scale=1"></head>
<body style="margin:0;padding:0;background:#F8FAFC;font-family:system-ui,-apple-system,sans-serif;">
  <table width="100%" cellpadding="0" cellspacing="0" style="background:#F8FAFC;padding:40px 16px;">
    <tr><td align="center">
      <table width="560" cellpadding="0" cellspacing="0" style="background:#FFFFFF;border-radius:16px;border:1px solid #E2E8F0;overflow:hidden;max-width:100%;">
        <tr><td style="background:linear-gradient(135deg,#0F172A 0%,#12324a 60%,#0EA5E9 160%);padding:28px 32px;text-align:center;">
          <img src="${MAIL_LOGO_LIGHT}" width="200" alt="ApeAround" style="display:block;margin:0 auto;width:200px;height:auto;border:0;">
          <p style="margin:10px 0 0;color:#38BDF8;font-weight:700;font-size:12px;letter-spacing:0.1em;text-transform:uppercase;">Admin</p>
        </td></tr>
        <tr><td style="padding:32px 32px 24px;">
          <h1 style="margin:0 0 8px;font-size:20px;font-weight:800;color:#0F172A;line-height:1.3;">${p.changes ? 'Profiländerungen zur Prüfung' : 'Neues Creator-Profil zur Prüfung'}</h1>
          <p style="margin:0 0 24px;color:#475569;font-size:15px;line-height:1.6;">${p.changes ? 'Ein Creator hat Änderungen an seinem veröffentlichten Profil eingereicht. Die Live-Seite bleibt unverändert, bis du sie übernimmst.' : 'Ein Creator hat sein Profil vollständig ausgefüllt und zur Prüfung eingereicht.'}</p>
          <table width="100%" cellpadding="0" cellspacing="0" style="background:#F8FAFC;border-radius:12px;border:1px solid #E2E8F0;overflow:hidden;margin:0 0 24px;">
            <tr><td style="padding:14px 18px;border-bottom:1px solid #E2E8F0;">
              <p style="margin:0;font-size:12px;color:#94A3B8;text-transform:uppercase;letter-spacing:0.06em;font-weight:700;">Creator-Name</p>
              <p style="margin:4px 0 0;font-size:15px;color:#0F172A;font-weight:700;">${p.display_name}</p>
            </td></tr>
            <tr><td style="padding:14px 18px;border-bottom:1px solid #E2E8F0;">
              <p style="margin:0;font-size:12px;color:#94A3B8;text-transform:uppercase;letter-spacing:0.06em;font-weight:700;">Profil-Slug</p>
              <p style="margin:4px 0 0;font-size:14px;color:#64748B;font-family:monospace;">/creator/${p.slug}</p>
            </td></tr>
            ${p.creator_type ? `<tr><td style="padding:14px 18px;border-bottom:1px solid #E2E8F0;">
              <p style="margin:0;font-size:12px;color:#94A3B8;text-transform:uppercase;letter-spacing:0.06em;font-weight:700;">Creator-Typ</p>
              <p style="margin:4px 0 0;font-size:14px;color:#0F172A;">${p.creator_type}</p>
            </td></tr>` : ''}
            <tr><td style="padding:14px 18px;">
              <p style="margin:0;font-size:12px;color:#94A3B8;text-transform:uppercase;letter-spacing:0.06em;font-weight:700;">Eingereicht am</p>
              <p style="margin:4px 0 0;font-size:14px;color:#0F172A;">${p.submittedAt} Uhr</p>
            </td></tr>
          </table>
          <div style="text-align:center;">
            <a href="${p.adminUrl}" style="display:inline-block;padding:13px 28px;border-radius:12px;background:linear-gradient(135deg,#0EA5E9,#06B6D4);color:#FFFFFF;font-weight:700;font-size:15px;text-decoration:none;">
              Profil jetzt prüfen →
            </a>
          </div>
        </td></tr>
        <tr><td style="background:#F8FAFC;padding:14px 32px;text-align:center;">
          <p style="margin:0;color:#94A3B8;font-size:11px;">ApeAround Admin · Diese E-Mail wurde automatisch generiert.</p>
        </td></tr>
      </table>
    </td></tr>
  </table>
</body>
</html>`.trim();
}

// ── Admin-Benachrichtigung: Creator-Inhalt eingereicht ───────────────────────

interface ContentSubmittedPayload {
  creator_name:  string;
  content_type:  string;
  title:         string;
  destination:   string | null;
  submission_id: string;
  submitted_at:  string;
  /** Optionaler Admin-Pfad (z. B. für Videos), sonst die Inhalts-Prüfung */
  admin_path?:   string;
}

export async function sendCreatorContentSubmittedNotification(
  payload: ContentSubmittedPayload,
): Promise<MailResult> {
  const key        = process.env.RESEND_API_KEY;
  const notifyMail = process.env.CREATOR_REVIEW_NOTIFY_EMAIL;

  if (!notifyMail) {
    console.log('[CONTENT_NOTIFY] No CREATOR_REVIEW_NOTIFY_EMAIL configured. Skipping.');
    return { sent: false, error: 'CREATOR_REVIEW_NOTIFY_EMAIL not configured' };
  }
  if (!key) {
    console.log('[CONTENT_NOTIFY] No RESEND_API_KEY configured. Skipping.');
    return { sent: false, error: 'RESEND_API_KEY not configured' };
  }

  const adminUrl = payload.admin_path
    ? `${SITE_URL}${payload.admin_path}`
    : `${SITE_URL}/admin/creator-submissions/${payload.submission_id}`;
  const submittedAt = new Date(payload.submitted_at).toLocaleString('de-DE', { timeZone: 'Europe/Berlin',
    day: '2-digit', month: '2-digit', year: 'numeric',
    hour: '2-digit', minute: '2-digit',
  });

  const typeLabel = payload.content_type === 'guide' ? 'Reiseguide'
    : payload.content_type === 'tip' ? 'Reisetipp'
    : payload.content_type === 'video' ? 'Video' : 'Reiseroute';
  const neu = payload.content_type === 'video' ? 'Neues' : 'Neuer';

  try {
    const resend = new Resend(key);
    const { data, error } = await resend.emails.send({
      from:    FROM_ADDRESS,
      to:      notifyMail,
      subject: `${neu} ${typeLabel} wartet auf Prüfung`,
      html:    `<!DOCTYPE html>
<html lang="de"><head><meta charset="UTF-8"><meta name="viewport" content="width=device-width,initial-scale=1"></head>
<body style="margin:0;padding:0;background:#F8FAFC;font-family:system-ui,-apple-system,sans-serif;">
  <table width="100%" cellpadding="0" cellspacing="0" style="background:#F8FAFC;padding:40px 16px;">
    <tr><td align="center">
      <table width="560" cellpadding="0" cellspacing="0" style="background:#FFFFFF;border-radius:16px;border:1px solid #E2E8F0;overflow:hidden;max-width:100%;">
        <tr><td style="background:linear-gradient(135deg,#0F172A 0%,#12324a 60%,#0EA5E9 160%);padding:28px 32px;text-align:center;">
          <img src="${MAIL_LOGO_LIGHT}" width="200" alt="ApeAround" style="display:block;margin:0 auto;width:200px;height:auto;border:0;">
          <p style="margin:10px 0 0;color:#38BDF8;font-weight:700;font-size:12px;letter-spacing:0.1em;text-transform:uppercase;">Admin</p>
        </td></tr>
        <tr><td style="padding:32px 32px 24px;">
          <h1 style="margin:0 0 8px;font-size:20px;font-weight:800;color:#0F172A;">${neu} ${typeLabel} zur Prüfung</h1>
          <p style="margin:0 0 24px;color:#475569;font-size:15px;line-height:1.6;">${esc(payload.creator_name)} hat einen neuen Inhalt eingereicht.</p>
          <table width="100%" cellpadding="0" cellspacing="0" style="background:#F8FAFC;border-radius:12px;border:1px solid #E2E8F0;overflow:hidden;margin:0 0 24px;">
            <tr><td style="padding:14px 18px;border-bottom:1px solid #E2E8F0;">
              <p style="margin:0;font-size:12px;color:#94A3B8;text-transform:uppercase;letter-spacing:0.06em;font-weight:700;">Titel</p>
              <p style="margin:4px 0 0;font-size:15px;color:#0F172A;font-weight:700;">${esc(payload.title)}</p>
            </td></tr>
            <tr><td style="padding:14px 18px;border-bottom:1px solid #E2E8F0;">
              <p style="margin:0;font-size:12px;color:#94A3B8;text-transform:uppercase;letter-spacing:0.06em;font-weight:700;">Creator</p>
              <p style="margin:4px 0 0;font-size:14px;color:#0F172A;">${esc(payload.creator_name)}</p>
            </td></tr>
            ${payload.destination ? `<tr><td style="padding:14px 18px;border-bottom:1px solid #E2E8F0;">
              <p style="margin:0;font-size:12px;color:#94A3B8;text-transform:uppercase;letter-spacing:0.06em;font-weight:700;">Ziel</p>
              <p style="margin:4px 0 0;font-size:14px;color:#0F172A;">${esc(payload.destination)}</p>
            </td></tr>` : ''}
            <tr><td style="padding:14px 18px;">
              <p style="margin:0;font-size:12px;color:#94A3B8;text-transform:uppercase;letter-spacing:0.06em;font-weight:700;">Eingereicht am</p>
              <p style="margin:4px 0 0;font-size:14px;color:#0F172A;">${submittedAt} Uhr</p>
            </td></tr>
          </table>
          <div style="text-align:center;">
            <a href="${adminUrl}" style="display:inline-block;padding:13px 28px;border-radius:12px;background:linear-gradient(135deg,#0EA5E9,#06B6D4);color:#FFFFFF;font-weight:700;font-size:15px;text-decoration:none;">
              Inhalt jetzt prüfen →
            </a>
          </div>
        </td></tr>
        <tr><td style="background:#F8FAFC;padding:14px 32px;text-align:center;">
          <p style="margin:0;color:#94A3B8;font-size:11px;">ApeAround Admin · Diese E-Mail wurde automatisch generiert.</p>
        </td></tr>
      </table>
    </td></tr>
  </table>
</body></html>`,
    });

    if (error) {
      const msg = `Resend API-Fehler: ${(error as Record<string, unknown>)['message'] ?? JSON.stringify(error)}`;
      console.error('[CONTENT_NOTIFY] ❌', msg);
      return { sent: false, error: msg };
    }

    console.log(`[CONTENT_NOTIFY] ✅ Admin-Mail gesendet. Resend-ID: ${data?.id}`);
    return { sent: true, id: data?.id ?? 'unknown' };
  } catch (err) {
    const msg = err instanceof Error ? err.message : String(err);
    console.error('[CONTENT_NOTIFY] ❌ Exception:', msg);
    return { sent: false, error: msg };
  }
}

// ── Newsletter-Bestätigung ─────────────────────────────────────────────────────
// Gleiche Optik wie die Newsletter (lib/newsletter/render.ts): Logo oben,
// Fußzeile mit Impressum, Datenschutz und Anbieterangaben.

// Logo mit eigenem weißem Hintergrund: bleibt auch im Dunkelmodus von Mail-Apps (z. B. WEB.DE, Gmail) lesbar
const MAIL_LOGO       = `${SITE_URL}/images/newsletter/mail-logo-hell-bg.png`;
const MAIL_LOGO_LIGHT = `${SITE_URL}/images/logo/apearound-logo-hell.png`;
const MAIL_FONT = "-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,Helvetica,Arial,sans-serif";

function legalFooterHtml(note: string): string {
  const link = (href: string, label: string) =>
    `<a href="${href}" style="color:#64748B;text-decoration:underline;">${label}</a>`;
  const address = [LEGAL.brand, LEGAL.ownerName, [LEGAL.street, `${LEGAL.zip} ${LEGAL.city}`].filter(Boolean).join(', ')]
    .filter(Boolean).join(' · ');
  return `
      <tr><td style="padding:24px 32px 28px;background:#F8FAFC;border-top:1px solid #E2E8F0;">
        <p style="margin:0 0 10px;font-size:12px;line-height:1.6;color:#64748B;font-family:${MAIL_FONT};text-align:center;">${note}</p>
        <p style="margin:0 0 10px;font-size:12px;line-height:1.6;color:#64748B;font-family:${MAIL_FONT};text-align:center;">
          ${link(`${SITE_URL}/impressum`, 'Impressum')} &nbsp;·&nbsp; ${link(`${SITE_URL}/datenschutz`, 'Datenschutz')} &nbsp;·&nbsp; ${link(`mailto:${LEGAL.email}`, 'Kontakt')}
        </p>
        <p style="margin:0;font-size:11px;line-height:1.6;color:#94A3B8;font-family:${MAIL_FONT};text-align:center;">${address}</p>
      </td></tr>`;
}

function buildText(confirmUrl: string): string {
  return [
    'Fast geschafft!',
    'Du hast dich für den ApeAround-Newsletter angemeldet. Bitte bestätige deine Anmeldung über diesen Link – erst danach erhältst du Reiseideen, Tipps und Neuigkeiten:',
    confirmUrl,
    'Falls du dich nicht angemeldet hast, kannst du diese E-Mail ignorieren – es werden keine weiteren Mails gesendet.',
    '---',
    `${LEGAL.brand} · ${LEGAL.ownerName} · ${LEGAL.street}, ${LEGAL.zip} ${LEGAL.city}`,
    `Impressum: ${SITE_URL}/impressum`,
    `Datenschutz: ${SITE_URL}/datenschutz`,
  ].join('\n\n');
}

// eslint-disable-next-line @typescript-eslint/no-unused-vars
function buildHtml(confirmUrl: string, _unsubUrl: string): string {
  return `<!DOCTYPE html>
<html lang="de">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<meta name="color-scheme" content="light">
<meta name="supported-color-schemes" content="light">
<title>Bitte bestätige deine Anmeldung</title>
<style>@media (max-width:620px){ .nl-wrap{padding:0 !important;} .nl-card{border-radius:0 !important;} }</style>
</head>
<body style="margin:0;padding:0;background:#F1F5F9;">
<div style="display:none;max-height:0;overflow:hidden;opacity:0;color:transparent;font-size:1px;line-height:1px;">Nur noch ein Klick – dann bekommst du Reiseideen und Tipps von ApeAround.${'&#8204;&nbsp;'.repeat(40)}</div>
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="background:#F1F5F9;">
  <tr><td class="nl-wrap" align="center" style="padding:28px 12px;">
    <table role="presentation" class="nl-card" width="600" cellpadding="0" cellspacing="0" border="0" style="width:100%;max-width:600px;background:#FFFFFF;border-radius:18px;overflow:hidden;">
      <tr><td style="height:5px;background:#0EA5E9;line-height:5px;font-size:0;">&nbsp;</td></tr>
      <tr><td align="center" style="padding:28px 32px 8px;">
        <a href="${SITE_URL}/"><img src="${MAIL_LOGO}" width="240" alt="ApeAround – Dein Urlaub beginnt mit einer Idee" style="display:block;width:240px;height:auto;border:0;"></a>
      </td></tr>
      <tr><td style="padding:20px 32px 32px;font-family:${MAIL_FONT};">
        <h1 style="margin:0 0 14px;font-size:24px;font-weight:800;color:#0F172A;line-height:1.3;">Fast geschafft!</h1>
        <p style="margin:0 0 14px;color:#334155;font-size:15px;line-height:1.7;">
          Du hast dich für den <strong>ApeAround-Newsletter</strong> angemeldet.
          Bitte bestätige deine Anmeldung über den Button – erst danach erhältst du Reiseideen, Tipps und Neuigkeiten.
        </p>
        <table role="presentation" cellpadding="0" cellspacing="0" border="0" align="center" style="margin:28px auto;">
          <tr><td style="border-radius:12px;background:#0EA5E9;">
            <a href="${confirmUrl}" style="display:inline-block;padding:15px 30px;border-radius:12px;background:#0EA5E9;color:#FFFFFF;font-weight:700;font-size:15px;text-decoration:none;font-family:${MAIL_FONT};">
              Newsletter-Anmeldung bestätigen
            </a>
          </td></tr>
        </table>
        <p style="margin:0 0 8px;color:#94A3B8;font-size:13px;line-height:1.6;">
          Falls der Button nicht funktioniert, kopiere diesen Link in deinen Browser:
        </p>
        <p style="margin:0 0 24px;word-break:break-all;">
          <a href="${confirmUrl}" style="color:#0284C7;font-size:13px;">${confirmUrl}</a>
        </p>
        <p style="margin:0;color:#94A3B8;font-size:12px;line-height:1.6;">
          Falls du dich nicht angemeldet hast, kannst du diese E-Mail ignorieren – es werden keine weiteren Mails gesendet.
        </p>
      </td></tr>
      ${legalFooterHtml('Du bekommst diese E-Mail, weil auf apearound.de jemand diese Adresse für den ApeAround-Newsletter eingetragen hat.')}
    </table>
  </td></tr>
</table>
</body>
</html>`.trim();
}


// ── Creator-Bewerbung: Eingangsbestätigung an den Bewerber ────────────────────

function esc(v: unknown): string {
  return String(v ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c] as string));
}

function brandedMail(opts: { title: string; preheader: string; bodyHtml: string; footerNote: string }): string {
  return `<!DOCTYPE html>
<html lang="de">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<meta name="color-scheme" content="light">
<meta name="supported-color-schemes" content="light">
<title>${esc(opts.title)}</title>
<style>@media (max-width:620px){ .nl-wrap{padding:0 !important;} .nl-card{border-radius:0 !important;} }</style>
</head>
<body style="margin:0;padding:0;background:#F1F5F9;">
<div style="display:none;max-height:0;overflow:hidden;opacity:0;color:transparent;font-size:1px;line-height:1px;">${esc(opts.preheader)}${'&#8204;&nbsp;'.repeat(40)}</div>
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="background:#F1F5F9;">
  <tr><td class="nl-wrap" align="center" style="padding:28px 12px;">
    <table role="presentation" class="nl-card" width="600" cellpadding="0" cellspacing="0" border="0" style="width:100%;max-width:600px;background:#FFFFFF;border-radius:18px;overflow:hidden;">
      <tr><td style="height:5px;background:#0EA5E9;line-height:5px;font-size:0;">&nbsp;</td></tr>
      <tr><td align="center" style="padding:28px 32px 8px;">
        <a href="${SITE_URL}/"><img src="${MAIL_LOGO}" width="240" alt="ApeAround – Dein Urlaub beginnt mit einer Idee" style="display:block;width:240px;height:auto;border:0;"></a>
      </td></tr>
      <tr><td style="padding:20px 32px 32px;font-family:${MAIL_FONT};">${opts.bodyHtml}</td></tr>
      ${legalFooterHtml(opts.footerNote)}
    </table>
  </td></tr>
</table>
</body>
</html>`.trim();
}

export async function sendCreatorApplicationReceived(email: string, name: string): Promise<MailResult> {
  const key = process.env.RESEND_API_KEY;
  if (!key) return { sent: false, error: 'RESEND_API_KEY not configured' };
  const first = String(name ?? '').trim().split(/\s+/)[0] || '';
  const p = (t: string) => `<p style="margin:0 0 14px;color:#334155;font-size:15px;line-height:1.7;">${t}</p>`;
  const bodyHtml = `
        <h1 style="margin:0 0 14px;font-size:24px;font-weight:800;color:#0F172A;line-height:1.3;">Danke für deine Bewerbung${first ? `, ${esc(first)}` : ''}!</h1>
        ${p('Schön, dass du Teil des <strong>ApeAround Creator Clubs</strong> werden möchtest. Deine Bewerbung ist bei uns angekommen.')}
        <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="margin:8px 0 20px;background:#F0F9FF;border-radius:12px;">
          <tr><td style="padding:18px 20px;font-family:${MAIL_FONT};">
            <p style="margin:0 0 8px;font-size:13px;font-weight:700;color:#0369A1;text-transform:uppercase;letter-spacing:0.06em;">So geht es weiter</p>
            <p style="margin:0 0 6px;color:#334155;font-size:14.5px;line-height:1.65;">1. Wir schauen uns dein Profil und deine Themen in Ruhe an.</p>
            <p style="margin:0 0 6px;color:#334155;font-size:14.5px;line-height:1.65;">2. Passt es zu ApeAround, melden wir uns per E-Mail bei dir.</p>
            <p style="margin:0;color:#334155;font-size:14.5px;line-height:1.65;">3. Danach richten wir gemeinsam dein Creator-Profil ein.</p>
          </td></tr>
        </table>
        ${p('Die Prüfung kann ein paar Tage dauern. Bis dahin findest du auf ApeAround viele Ideen, wie andere Reisende ihre Tipps teilen.')}
        <table role="presentation" cellpadding="0" cellspacing="0" border="0" align="center" style="margin:24px auto 4px;">
          <tr><td style="border-radius:12px;background:#0EA5E9;">
            <a href="${SITE_URL}/reiseblog" style="display:inline-block;padding:14px 28px;border-radius:12px;background:#0EA5E9;color:#FFFFFF;font-weight:700;font-size:15px;text-decoration:none;font-family:${MAIL_FONT};">Zum Reiseblog</a>
          </td></tr>
        </table>`;
  const text = [
    `Danke für deine Bewerbung${first ? `, ${first}` : ''}!`,
    'Schön, dass du Teil des ApeAround Creator Clubs werden möchtest. Deine Bewerbung ist bei uns angekommen.',
    'So geht es weiter:\n1. Wir schauen uns dein Profil und deine Themen in Ruhe an.\n2. Passt es zu ApeAround, melden wir uns per E-Mail bei dir.\n3. Danach richten wir gemeinsam dein Creator-Profil ein.',
    'Die Prüfung kann ein paar Tage dauern.',
    '---',
    `${LEGAL.brand} · ${LEGAL.ownerName} · ${LEGAL.street}, ${LEGAL.zip} ${LEGAL.city}`,
    `Impressum: ${SITE_URL}/impressum`,
  ].join('\n\n');
  try {
    const resend = new Resend(key);
    const { data, error } = await resend.emails.send({
      from: FROM_ADDRESS,
      to: email,
      replyTo: LEGAL.email,
      subject: 'Deine Bewerbung als ApeAround Creator ist angekommen',
      html: brandedMail({ title: 'Bewerbung angekommen', preheader: 'Danke! Wir prüfen deine Bewerbung und melden uns bei dir.', bodyHtml, footerNote: 'Du bekommst diese E-Mail, weil du dich auf apearound.de als Creator beworben hast.' }),
      text,
    });
    if (error) return { sent: false, error: String((error as Record<string, unknown>)['message'] ?? JSON.stringify(error)) };
    return { sent: true, id: data?.id ?? 'unknown' };
  } catch (err) {
    return { sent: false, error: err instanceof Error ? err.message : String(err) };
  }
}

// ── Admin-Benachrichtigung: neue Creator-Bewerbung ───────────────────────────

export async function sendCreatorApplicationAdminNotice(a: { name: string; email: string; creator_type: string | null; profile_url: string | null }): Promise<MailResult> {
  const key = process.env.RESEND_API_KEY;
  const notifyMail = process.env.CREATOR_REVIEW_NOTIFY_EMAIL;
  if (!key || !notifyMail) return { sent: false, error: 'Benachrichtigung nicht konfiguriert' };
  const row = (label: string, value: string) => `<tr><td style="padding:10px 0;border-bottom:1px solid #F1F5F9;font-family:${MAIL_FONT};"><p style="margin:0;font-size:12px;color:#94A3B8;font-weight:700;text-transform:uppercase;letter-spacing:0.06em;">${label}</p><p style="margin:3px 0 0;font-size:14.5px;color:#0F172A;">${value}</p></td></tr>`;
  const bodyHtml = `
        <h1 style="margin:0 0 10px;font-size:21px;font-weight:800;color:#0F172A;">Neue Creator-Bewerbung</h1>
        <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="margin:0 0 22px;">
          ${row('Name', esc(a.name))}${row('E-Mail', esc(a.email))}${a.creator_type ? row('Creator-Typ', esc(a.creator_type)) : ''}${a.profile_url ? row('Profil', `<a href="${esc(a.profile_url)}" style="color:#0284C7;">${esc(a.profile_url)}</a>`) : ''}
        </table>
        <table role="presentation" cellpadding="0" cellspacing="0" border="0" align="center"><tr><td style="border-radius:12px;background:#0EA5E9;">
          <a href="${SITE_URL}/admin/creator-applications" style="display:inline-block;padding:13px 26px;border-radius:12px;background:#0EA5E9;color:#FFFFFF;font-weight:700;font-size:15px;text-decoration:none;font-family:${MAIL_FONT};">Bewerbung im Admin ansehen</a>
        </td></tr></table>`;
  try {
    const resend = new Resend(key);
    const { data, error } = await resend.emails.send({
      from: FROM_ADDRESS, to: notifyMail, replyTo: a.email,
      subject: `Neue Creator-Bewerbung: ${a.name}`,
      html: brandedMail({ title: 'Neue Creator-Bewerbung', preheader: `${a.name} hat sich als Creator beworben.`, bodyHtml, footerNote: 'Automatische Benachrichtigung aus dem ApeAround-Admin.' }),
    });
    if (error) return { sent: false, error: String((error as Record<string, unknown>)['message'] ?? JSON.stringify(error)) };
    return { sent: true, id: data?.id ?? 'unknown' };
  } catch (err) {
    return { sent: false, error: err instanceof Error ? err.message : String(err) };
  }
}

// ── Creator-Mails: Einrichtungslink, Profil live, Entscheidung zu Inhalten ───

const P = (t: string) => `<p style="margin:0 0 14px;color:#334155;font-size:15px;line-height:1.7;">${t}</p>`;
const BTN = (href: string, label: string) => `
        <table role="presentation" cellpadding="0" cellspacing="0" border="0" align="center" style="margin:24px auto 8px;">
          <tr><td style="border-radius:12px;background:#0EA5E9;">
            <a href="${href}" style="display:inline-block;padding:14px 28px;border-radius:12px;background:#0EA5E9;color:#FFFFFF;font-weight:700;font-size:15px;text-decoration:none;font-family:${MAIL_FONT};">${label}</a>
          </td></tr>
        </table>`;
const H1 = (t: string) => `<h1 style="margin:0 0 14px;font-size:24px;font-weight:800;color:#0F172A;line-height:1.3;">${t}</h1>`;
const firstName = (name: string) => String(name ?? '').trim().split(/\s+/)[0] || '';
const legalText = () => [`${LEGAL.brand} · ${LEGAL.ownerName} · ${LEGAL.street}, ${LEGAL.zip} ${LEGAL.city}`, `Impressum: ${SITE_URL}/impressum`].join('\n');

async function sendBranded(to: string, subject: string, opts: { title: string; preheader: string; bodyHtml: string; text: string; footerNote: string; from?: string; attachments?: { filename: string; content: Buffer }[] }): Promise<MailResult> {
  const key = process.env.RESEND_API_KEY;
  if (!key) return { sent: false, error: 'RESEND_API_KEY fehlt.' };
  try {
    const resend = new Resend(key);
    const { data, error } = await resend.emails.send({
      from: opts.from ?? FROM_ADDRESS, to, replyTo: LEGAL.email, subject,
      html: brandedMail({ title: opts.title, preheader: opts.preheader, bodyHtml: opts.bodyHtml, footerNote: opts.footerNote }),
      text: `${opts.text}\n\n---\n\n${legalText()}`,
      ...(opts.attachments?.length ? { attachments: opts.attachments } : {}),
    });
    if (error) return { sent: false, error: String((error as Record<string, unknown>)['message'] ?? JSON.stringify(error)) };
    return { sent: true, id: data?.id ?? 'unknown' };
  } catch (err) {
    return { sent: false, error: err instanceof Error ? err.message : String(err) };
  }
}

/** Einladung: Link zum Einrichten des Creator-Profils. */
export async function sendCreatorOnboardingLink(email: string, name: string, url: string, expiresAt: string | null): Promise<MailResult> {
  const fn = firstName(name);
  const until = expiresAt ? new Date(expiresAt).toLocaleDateString('de-DE', { timeZone: 'Europe/Berlin', day: 'numeric', month: 'long', year: 'numeric' }) : '';
  const bodyHtml = `
        ${H1(`Willkommen im Creator Club${fn ? `, ${esc(fn)}` : ''}!`)}
        ${P('Schön, dass du dabei bist. Über deinen persönlichen Link richtest du jetzt dein Creator-Profil auf ApeAround ein: Foto, Vorstellung, Lieblingsziele und deine Social-Media-Kanäle.')}
        ${P('Wenn du fertig bist, reichst du das Profil zur Prüfung ein. Sobald es freigegeben ist, bekommst du eine E-Mail.')}
        ${BTN(url, 'Profil jetzt einrichten')}
        <p style="margin:16px 0 6px;color:#94A3B8;font-size:13px;line-height:1.6;">Falls der Button nicht funktioniert, kopiere diesen Link in deinen Browser:</p>
        <p style="margin:0 0 14px;word-break:break-all;"><a href="${url}" style="color:#0284C7;font-size:13px;">${url}</a></p>
        ${until ? `<p style="margin:0;color:#94A3B8;font-size:12px;line-height:1.6;">Der Link ist persönlich und gilt bis ${esc(until)}. Bitte gib ihn nicht weiter.</p>` : ''}`;
  return sendBranded(email, 'Richte jetzt dein ApeAround Creator-Profil ein', {
    title: 'Creator-Profil einrichten', preheader: 'Dein persönlicher Link zum Einrichten deines Creator-Profils.',
    bodyHtml, footerNote: 'Du bekommst diese E-Mail, weil deine Bewerbung als ApeAround Creator angenommen wurde.',
    text: `Willkommen im Creator Club${fn ? `, ${fn}` : ''}!\n\nÜber deinen persönlichen Link richtest du dein Creator-Profil ein:\n${url}${until ? `\n\nDer Link gilt bis ${until}.` : ''}`,
  });
}

/** Creator-Login: Zugangslink auf Anfrage (Seite /creator-login). */
export async function sendCreatorLoginLink(email: string, name: string, url: string, kind: 'hub' | 'onboarding'): Promise<MailResult> {
  const fn = firstName(name);
  const target = kind === 'hub' ? 'deinem Creator-Bereich' : 'der Einrichtung deines Creator-Profils';
  const bodyHtml = `
        ${H1(`Hallo${fn ? ` ${esc(fn)}` : ''}, hier ist dein Zugang`)}
        ${P(`Du hast gerade einen Link zu ${target} angefordert. Mit einem Klick bist du wieder drin – ganz ohne Passwort.`)}
        ${BTN(url, kind === 'hub' ? 'Zum Creator-Bereich' : 'Profil weiter einrichten')}
        <p style="margin:16px 0 6px;color:#94A3B8;font-size:13px;line-height:1.6;">Falls der Button nicht funktioniert, kopiere diesen Link in deinen Browser:</p>
        <p style="margin:0 0 14px;word-break:break-all;"><a href="${url}" style="color:#0284C7;font-size:13px;">${url}</a></p>
        <p style="margin:0;color:#94A3B8;font-size:12px;line-height:1.6;">Tipp: Speichere dir den Link als Lesezeichen. Der Link ist persönlich – bitte gib ihn nicht weiter. Du hast nichts angefordert? Dann kannst du diese E-Mail einfach ignorieren.</p>`;
  return sendBranded(email, 'Dein Zugang zum ApeAround Creator-Bereich', {
    title: 'Dein Zugangslink', preheader: 'Mit einem Klick zurück in deinen Creator-Bereich.',
    bodyHtml, footerNote: 'Du bekommst diese E-Mail, weil auf apearound.de/creator-login ein Zugangslink für diese Adresse angefordert wurde.',
    text: `Hallo${fn ? ` ${fn}` : ''},\n\nhier ist dein Link zu ${target}:\n${url}\n\nDu hast nichts angefordert? Dann ignoriere diese E-Mail einfach.`,
  });
}

/** Profil ist veröffentlicht – mit Link zum Profil und zum Creator-Bereich. */
export async function sendCreatorProfileLive(email: string, name: string, profileUrl: string, hubUrl: string): Promise<MailResult> {
  const fn = firstName(name);
  const bodyHtml = `
        ${H1(`Dein Profil ist live${fn ? `, ${esc(fn)}` : ''}! 🎉`)}
        ${P('Wir haben dein Creator-Profil geprüft und freigegeben. Ab sofort können Reisende auf ApeAround sehen, wer du bist und wohin du am liebsten reist.')}
        ${BTN(profileUrl, 'Mein Profil ansehen')}
        <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="margin:22px 0 6px;background:#F0F9FF;border-radius:12px;">
          <tr><td style="padding:18px 20px;font-family:${MAIL_FONT};">
            <p style="margin:0 0 8px;font-size:13px;font-weight:700;color:#0369A1;text-transform:uppercase;letter-spacing:0.06em;">Dein Creator-Bereich</p>
            <p style="margin:0 0 10px;color:#334155;font-size:14.5px;line-height:1.65;">Dort reichst du Reiseguides, Routen und Tipps ein und siehst, was schon veröffentlicht ist. Speichere dir den Link am besten als Lesezeichen.</p>
            <p style="margin:0;"><a href="${hubUrl}" style="color:#0284C7;font-size:14px;font-weight:700;">Zum Creator-Bereich →</a></p>
          </td></tr>
        </table>`;
  return sendBranded(email, 'Dein ApeAround Creator-Profil ist jetzt online', {
    title: 'Dein Profil ist live', preheader: 'Dein Creator-Profil wurde freigegeben – und so reichst du Inhalte ein.',
    bodyHtml, footerNote: 'Du bekommst diese E-Mail, weil du Creator bei ApeAround bist.',
    text: `Dein Profil ist live${fn ? `, ${fn}` : ''}!\n\nDein Profil: ${profileUrl}\n\nDein Creator-Bereich (Inhalte einreichen): ${hubUrl}`,
  });
}

/** Entscheidung zu einem eingereichten Inhalt (veröffentlicht oder abgelehnt). */
export async function sendCreatorSubmissionDecision(email: string, name: string, d: {
  title: string; typeLabel: string; published: boolean; url?: string | null; reason?: string | null; hubUrl: string;
}): Promise<MailResult> {
  const fn = firstName(name);
  const bodyHtml = d.published
    ? `
        ${H1(`Dein ${esc(d.typeLabel)} ist online${fn ? `, ${esc(fn)}` : ''}!`)}
        ${P(`„<strong>${esc(d.title)}</strong>“ ist jetzt auf ApeAround veröffentlicht. Danke für deinen Beitrag!`)}
        ${d.url ? BTN(d.url, 'Beitrag ansehen') : ''}
        ${P(`Teile den Link gern mit deiner Community. Weitere Inhalte reichst du jederzeit in deinem <a href="${d.hubUrl}" style="color:#0284C7;">Creator-Bereich</a> ein.`)}`
    : `
        ${H1(`Feedback zu deinem ${esc(d.typeLabel)}`)}
        ${P(`Danke für „<strong>${esc(d.title)}</strong>“. In dieser Form können wir den Beitrag leider noch nicht veröffentlichen.`)}
        ${d.reason ? `<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="margin:6px 0 18px;background:#FFF7ED;border-radius:12px;"><tr><td style="padding:16px 18px;font-family:${MAIL_FONT};"><p style="margin:0 0 6px;font-size:13px;font-weight:700;color:#C2410C;">Unser Hinweis</p><p style="margin:0;color:#334155;font-size:14.5px;line-height:1.65;white-space:pre-line;">${esc(d.reason)}</p></td></tr></table>` : ''}
        ${P('Du kannst den Beitrag in deinem Creator-Bereich überarbeiten und erneut einreichen.')}
        ${BTN(d.hubUrl, 'Zum Creator-Bereich')}`;
  return sendBranded(email, d.published ? `Veröffentlicht: ${d.title}` : `Feedback zu deinem Beitrag „${d.title}“`, {
    title: d.published ? 'Beitrag veröffentlicht' : 'Feedback zu deinem Beitrag',
    preheader: d.published ? `„${d.title}“ ist jetzt auf ApeAround online.` : `Unser Feedback zu „${d.title}“.`,
    bodyHtml, footerNote: 'Du bekommst diese E-Mail, weil du Creator bei ApeAround bist.',
    text: d.published
      ? `„${d.title}“ ist jetzt auf ApeAround veröffentlicht.${d.url ? `\n\n${d.url}` : ''}\n\nCreator-Bereich: ${d.hubUrl}`
      : `Feedback zu „${d.title}“:${d.reason ? `\n\n${d.reason}` : ''}\n\nÜberarbeiten im Creator-Bereich: ${d.hubUrl}`,
  });
}

// ── Partner- und Kontaktanfragen: Eingangsbestätigung + Hinweis an dich ─────

type InquiryKind = 'partner' | 'contact';
const INQUIRY = {
  partner: { label: 'Partner-Anfrage', admin: '/admin/partner-inquiries', days: '2–3 Werktagen' },
  contact: { label: 'Kontaktanfrage',  admin: '/admin/contact-inquiries', days: '1–3 Werktagen' },
} as const;

/** Wohin Hinweise zu neuen Anfragen gehen: eigene Adresse, sonst die Creator-Adresse, sonst das Impressum-Postfach. */
const adminNotifyAddress = () =>
  process.env.ADMIN_NOTIFY_EMAIL || process.env.CREATOR_REVIEW_NOTIFY_EMAIL || LEGAL.email;

/** Eingangsbestätigung an die Person, die das Formular abgeschickt hat. */
export async function sendInquiryReceived(kind: InquiryKind, email: string, name: string, subjectLine: string, message: string): Promise<MailResult> {
  const fn = firstName(name);
  const k = INQUIRY[kind];
  const short = message.length > 600 ? `${message.slice(0, 600)} …` : message;
  const intro = kind === 'partner'
    ? 'Danke für dein Interesse an einer Zusammenarbeit mit ApeAround. Deine Anfrage ist bei uns angekommen.'
    : 'Danke für deine Nachricht. Sie ist bei uns angekommen.';
  const bodyHtml = `
        ${H1(`Danke${fn ? `, ${esc(fn)}` : ''}!`)}
        ${P(intro)}
        ${P(`Wir melden uns in der Regel innerhalb von ${k.days} bei dir. Wenn du noch etwas ergänzen möchtest, antworte einfach auf diese E-Mail.`)}
        <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="margin:18px 0 6px;background:#F8FAFC;border-radius:12px;">
          <tr><td style="padding:16px 18px;font-family:${MAIL_FONT};">
            <p style="margin:0 0 6px;font-size:12px;font-weight:700;color:#64748B;text-transform:uppercase;letter-spacing:0.06em;">Deine Nachricht${subjectLine ? ` · ${esc(subjectLine)}` : ''}</p>
            <p style="margin:0;color:#334155;font-size:14px;line-height:1.65;white-space:pre-line;">${esc(short)}</p>
          </td></tr>
        </table>`;
  return sendBranded(email, kind === 'partner' ? 'Deine Partner-Anfrage bei ApeAround' : 'Deine Nachricht an ApeAround', {
    title: `${k.label} erhalten`,
    preheader: `Wir haben deine ${k.label} erhalten und melden uns innerhalb von ${k.days}.`,
    bodyHtml,
    footerNote: `Du bekommst diese E-Mail, weil du auf apearound.de eine ${k.label} gesendet hast.`,
    text: `Danke${fn ? `, ${fn}` : ''}!\n\n${intro}\nWir melden uns in der Regel innerhalb von ${k.days} bei dir.\n\nDeine Nachricht:\n${short}`,
  });
}

/** Hinweis an dich – „Antworten“ geht direkt an die anfragende Person. */
export async function sendInquiryAdminNotice(kind: InquiryKind, replyTo: string, fields: [string, string | null | undefined][], message: string): Promise<MailResult> {
  const key = process.env.RESEND_API_KEY;
  const to = adminNotifyAddress();
  if (!key || !to) return { sent: false, error: 'Benachrichtigung nicht konfiguriert' };
  const k = INQUIRY[kind];
  const row = (label: string, value: string) => `<tr><td style="padding:10px 0;border-bottom:1px solid #F1F5F9;font-family:${MAIL_FONT};"><p style="margin:0;font-size:12px;color:#94A3B8;font-weight:700;text-transform:uppercase;letter-spacing:0.06em;">${label}</p><p style="margin:3px 0 0;font-size:14.5px;color:#0F172A;">${value}</p></td></tr>`;
  const rows = fields.filter(([, v]) => v).map(([l, v]) => row(esc(l), /^https?:\/\//.test(String(v)) ? `<a href="${esc(String(v))}" style="color:#0284C7;">${esc(String(v))}</a>` : esc(String(v)))).join('');
  const name = fields.find(([l]) => l === 'Name')?.[1] ?? replyTo;
  const bodyHtml = `
        <h1 style="margin:0 0 10px;font-size:21px;font-weight:800;color:#0F172A;">Neue ${k.label}</h1>
        <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="margin:0 0 16px;">${rows}</table>
        <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="margin:0 0 22px;background:#F8FAFC;border-radius:12px;">
          <tr><td style="padding:16px 18px;font-family:${MAIL_FONT};"><p style="margin:0;color:#334155;font-size:14.5px;line-height:1.65;white-space:pre-line;">${esc(message)}</p></td></tr>
        </table>
        <p style="margin:0 0 6px;color:#64748B;font-size:13px;text-align:center;">Tipp: Mit „Antworten“ schreibst du direkt an ${esc(replyTo)}.</p>
        ${BTN(`${SITE_URL}${k.admin}`, 'Im Admin ansehen')}`;
  try {
    const resend = new Resend(key);
    const { data, error } = await resend.emails.send({
      from: FROM_ADDRESS, to, replyTo,
      subject: `Neue ${k.label}: ${name}`,
      html: brandedMail({ title: `Neue ${k.label}`, preheader: `${name}: ${message.slice(0, 90)}`, bodyHtml, footerNote: 'Automatische Benachrichtigung aus dem ApeAround-Admin.' }),
      text: `Neue ${k.label}\n\n${fields.filter(([, v]) => v).map(([l, v]) => `${l}: ${v}`).join('\n')}\n\n${message}\n\n${SITE_URL}${k.admin}`,
    });
    if (error) return { sent: false, error: String((error as Record<string, unknown>)['message'] ?? JSON.stringify(error)) };
    return { sent: true, id: data?.id ?? 'unknown' };
  } catch (err) {
    return { sent: false, error: err instanceof Error ? err.message : String(err) };
  }
}


// ── Reiseauswertung: Ergebnis-Link per Mail ──────────────────────────────────
// Rein transaktional: nur die angeforderte Auswertung, keine Werbung, keine Partnerlinks.

export interface TravelResultMailDestination {
  destination: string;
  country?:    string | null;
  image?:      string | null;
  matchScore?: number | null;
  tagline?:    string | null;
  weather?:    string | null;
  budgetPerDay?: string | null;
}

export async function sendTravelResult(email: string, r: {
  resultUrl:    string;
  packingUrl:   string;
  destinations: TravelResultMailDestination[];
  surprise?:    { destination: string; tagline?: string | null } | null;
}): Promise<MailResult> {
  const abs = (src?: string | null) => !src ? null : /^https?:\/\//.test(src) ? src : `${SITE_URL}${src.startsWith('/') ? '' : '/'}${src}`;
  const top = r.destinations.slice(0, 3);
  const first = top[0];
  const RANK = ['#10B981', '#0EA5E9', '#8B5CF6'];

  const card = (d: TravelResultMailDestination, i: number) => {
    const img = abs(d.image);
    const meta = [d.country, d.weather].filter(Boolean).map(v => esc(v)).join(' &nbsp;·&nbsp; ');
    return `
        <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="margin:0 0 16px;border:1px solid #E2E8F0;border-radius:14px;overflow:hidden;">
          ${img ? `<tr><td style="padding:0;line-height:0;font-size:0;"><a href="${r.resultUrl}"><img src="${img}" width="536" alt="${esc(d.destination)}" style="display:block;width:100%;max-width:536px;height:auto;border:0;"></a></td></tr>` : ''}
          <tr><td style="padding:16px 18px 18px;font-family:${MAIL_FONT};">
            <table role="presentation" cellpadding="0" cellspacing="0" border="0" style="margin:0 0 8px;"><tr>
              <td style="background:${RANK[i] ?? '#0EA5E9'};border-radius:20px;padding:4px 11px;font-family:${MAIL_FONT};font-size:12px;font-weight:700;color:#FFFFFF;">Platz ${i + 1}${d.matchScore ? ` &nbsp;·&nbsp; ${Math.round(d.matchScore)} % passend` : ''}</td>
            </tr></table>
            <p style="margin:0 0 4px;font-size:20px;font-weight:800;color:#0F172A;line-height:1.3;">${esc(d.destination)}</p>
            ${meta ? `<p style="margin:0 0 8px;font-size:13px;color:#64748B;line-height:1.5;">${meta}</p>` : ''}
            ${d.tagline ? `<p style="margin:0;font-size:14.5px;color:#334155;line-height:1.6;font-style:italic;">„${esc(d.tagline)}“</p>` : ''}
            ${d.budgetPerDay ? `<p style="margin:8px 0 0;font-size:13px;color:#64748B;">Richtwert vor Ort: ${esc(d.budgetPerDay)} pro Tag</p>` : ''}
          </td></tr>
        </table>`;
  };

  const bodyHtml = `
        ${H1('Deine Reiseauswertung ist da')}
        ${P(`Danke, dass du den ApeAround-Reisefinder genutzt hast! Hier sind deine drei Traumziele${first ? ` – ganz vorne: <strong>${esc(first.destination)}</strong>` : ''}. Über den Button kannst du deine komplette Auswertung jederzeit wieder öffnen.`)}
        ${BTN(r.resultUrl, 'Meine Reiseauswertung öffnen')}
        <p style="margin:22px 0 12px;font-size:13px;font-weight:700;color:#0369A1;text-transform:uppercase;letter-spacing:0.06em;font-family:${MAIL_FONT};">Deine Top 3</p>
        ${top.map(card).join('')}
        ${r.surprise?.destination ? `
        <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="margin:4px 0 18px;background:#FFF7ED;border-radius:12px;">
          <tr><td style="padding:16px 18px;font-family:${MAIL_FONT};">
            <p style="margin:0 0 4px;font-size:12px;font-weight:700;color:#C2410C;text-transform:uppercase;letter-spacing:0.06em;">Überraschungsziel</p>
            <p style="margin:0;font-size:15px;color:#0F172A;line-height:1.6;"><strong>${esc(r.surprise.destination)}</strong>${r.surprise.tagline ? ` – ${esc(r.surprise.tagline)}` : ''}</p>
          </td></tr>
        </table>` : ''}
        <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="margin:4px 0 8px;background:#F0F9FF;border-radius:12px;">
          <tr><td style="padding:16px 18px;font-family:${MAIL_FONT};">
            <p style="margin:0 0 4px;font-size:15px;font-weight:700;color:#0F172A;">Deine Packliste zum Ausdrucken</p>
            <p style="margin:0;font-size:14px;color:#334155;line-height:1.6;">Passend zu deinem Reiseziel und zur Jahreszeit: <a href="${r.packingUrl}" style="color:#0284C7;font-weight:700;">Packliste öffnen</a></p>
          </td></tr>
        </table>
        <p style="margin:18px 0 0;color:#94A3B8;font-size:12px;line-height:1.6;font-family:${MAIL_FONT};">
          Preise und Angaben sind grobe Richtwerte. Den Link zu deiner Auswertung kannst du auch weitergeben – wer ihn hat, kann die Auswertung sehen.
        </p>`;

  const text = [
    'Deine Reiseauswertung ist da',
    'Danke, dass du den ApeAround-Reisefinder genutzt hast! Deine komplette Auswertung kannst du jederzeit hier öffnen:',
    r.resultUrl,
    'Deine Top 3:\n' + top.map((d, i) => `${i + 1}. ${d.destination}${d.country ? ` (${d.country})` : ''}${d.matchScore ? ` – ${Math.round(d.matchScore)} % passend` : ''}${d.tagline ? `\n   ${d.tagline}` : ''}`).join('\n'),
    r.surprise?.destination ? `Überraschungsziel: ${r.surprise.destination}` : '',
    `Packliste: ${r.packingUrl}`,
  ].filter(Boolean).join('\n\n');

  return sendBranded(email, first ? `Deine Reiseauswertung: ${first.destination} & mehr` : 'Deine ApeAround-Reiseauswertung', {
    title: 'Deine Reiseauswertung',
    preheader: first ? `Platz 1: ${first.destination} – öffne deine komplette Auswertung mit einem Klick.` : 'Öffne deine komplette Auswertung mit einem Klick.',
    bodyHtml, text,
    footerNote: 'Du bekommst diese E-Mail, weil du auf apearound.de deine Reiseauswertung angefordert hast. Diese Mail ist keine Newsletter-Anmeldung.',
    from: TRAVEL_FROM_ADDRESS,
  });
}

/** Neue Besucherfrage an einen Creator („Frag …“). */
export async function sendCreatorNewQuestion(email: string, name: string, d: { question: string; context: string | null; hubUrl: string }): Promise<MailResult> {
  const fn = firstName(name);
  const bodyHtml = `
        ${H1(`Neue Frage an dich${fn ? `, ${esc(fn)}` : ''} 💬`)}
        ${P(`Jemand hat dir auf ApeAround eine Frage gestellt${d.context ? ` – zu „<strong>${esc(d.context)}</strong>“` : ''}:`)}
        <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="margin:6px 0 18px;background:#F0F9FF;border-radius:12px;"><tr><td style="padding:16px 18px;font-family:${MAIL_FONT};"><p style="margin:0;color:#0F172A;font-size:15px;line-height:1.65;white-space:pre-line;">„${esc(d.question)}“</p></td></tr></table>
        ${P('Antworte direkt in deinem Creator-Bereich. Nach einer kurzen Prüfung erscheinen Frage und Antwort öffentlich auf deinem Profil – das hilft anderen Reisenden und zeigt, dass du ansprechbar bist.')}
        ${BTN(`${d.hubUrl}#fragen`, 'Jetzt antworten')}`;
  return sendBranded(email, 'Neue Frage an dich auf ApeAround', {
    title: 'Neue Frage an dich', preheader: d.question.slice(0, 90),
    bodyHtml, footerNote: 'Du bekommst diese E-Mail, weil du Creator bei ApeAround bist.',
    text: `Neue Frage an dich${d.context ? ` (zu „${d.context}“)` : ''}:\n\n„${d.question}“\n\nAntworten: ${d.hubUrl}#fragen`,
  });
}

/** Gutschrift zu einer Auszahlung (PDF im Anhang). */
export async function sendCreatorCreditNote(email: string, name: string, d: { number: string; amount: number; paidAt: string | null; pdf: Buffer; filename: string; hubUrl: string | null }): Promise<MailResult> {
  const fn = firstName(name);
  const amount = new Intl.NumberFormat('de-DE', { style: 'currency', currency: 'EUR' }).format(Number(d.amount || 0));
  const when = d.paidAt ? new Date(d.paidAt).toLocaleDateString('de-DE', { timeZone: 'Europe/Berlin', day: 'numeric', month: 'long', year: 'numeric' }) : '';
  const bodyHtml = `
        ${H1(`Deine Auszahlung ist unterwegs${fn ? `, ${esc(fn)}` : ''} 💸`)}
        ${P(`Wir haben dir <strong>${esc(amount)}</strong>${when ? ` am ${esc(when)}` : ''} überwiesen. Je nach Bank ist das Geld in 1–2 Werktagen auf deinem Konto.`)}
        ${P(`Im Anhang findest du die Gutschrift <strong>${esc(d.number)}</strong> als PDF. Sie ersetzt deine Rechnung – du musst uns also nichts schicken. Bitte prüf kurz die Angaben und heb die Gutschrift für deine Unterlagen auf.`)}
        ${d.hubUrl ? BTN(`${d.hubUrl}`, 'Zum Creator-Bereich') : ''}
        <p style="margin:16px 0 0;color:#94A3B8;font-size:12px;line-height:1.6;">Stimmt etwas nicht, antworte einfach auf diese E-Mail. Alle Gutschriften findest du auch in deinem Creator-Bereich unter „Auszahlungen“.</p>`;
  return sendBranded(email, `Gutschrift ${d.number} – deine Auszahlung über ${amount}`, {
    title: `Gutschrift ${d.number}`, preheader: `${amount} sind unterwegs – die Gutschrift liegt bei.`,
    bodyHtml, footerNote: 'Du bekommst diese E-Mail, weil du am ApeAround Creator-Programm teilnimmst.',
    text: `Deine Auszahlung über ${amount} ist unterwegs${when ? ` (überwiesen am ${when})` : ''}.\n\nIm Anhang findest du die Gutschrift ${d.number} als PDF. Sie ersetzt deine Rechnung.${d.hubUrl ? `\n\nCreator-Bereich: ${d.hubUrl}` : ''}`,
    attachments: [{ filename: d.filename, content: d.pdf }],
  });
}

// ── Löschung & Feedback (Creator) ───────────────────────────────────────────

const eurMail = (n: number) => new Intl.NumberFormat('de-DE', { style: 'currency', currency: 'EUR' }).format(n);

/** Hinweis an dich (Admin): Löschantrag, neues Feedback … */
export async function sendCreatorAdminNotice(d: { subject: string; title: string; intro: string; rows: [string, string | null | undefined][]; href: string; button: string }): Promise<MailResult> {
  const rowHtml = (label: string, value: string) => `<tr><td style="padding:10px 0;border-bottom:1px solid #F1F5F9;font-family:${MAIL_FONT};"><p style="margin:0;font-size:12px;color:#94A3B8;font-weight:700;text-transform:uppercase;letter-spacing:0.06em;">${esc(label)}</p><p style="margin:3px 0 0;font-size:14.5px;color:#0F172A;white-space:pre-line;">${esc(value)}</p></td></tr>`;
  const bodyHtml = `
        ${H1(esc(d.title))}
        ${P(esc(d.intro))}
        <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="margin:0 0 22px;">
          ${d.rows.filter(([, v]) => v).map(([l, v]) => rowHtml(l, String(v))).join('')}
        </table>
        ${BTN(`${SITE_URL}${d.href}`, d.button)}`;
  return sendBranded(adminNotifyAddress(), d.subject, {
    title: d.title, preheader: d.intro, bodyHtml, footerNote: 'Automatische Benachrichtigung aus dem ApeAround-Admin.',
    text: `${d.title}\n\n${d.intro}\n\n${d.rows.filter(([, v]) => v).map(([l, v]) => `${l}: ${v}`).join('\n')}\n\n${SITE_URL}${d.href}`,
  });
}

/** Bestätigung an den Creator: Löschantrag ist eingegangen, Profil ist offline. */
export async function sendCreatorDeletionRequested(email: string, name: string, d: { lapses: number; payoutOpen: boolean }): Promise<MailResult> {
  const fn = firstName(name);
  const bodyHtml = `
        ${H1(`Dein Löschantrag ist eingegangen`)}
        ${P(`Hallo${fn ? ` ${esc(fn)}` : ''}, wir haben deinen Antrag erhalten. Dein Profil ist ab sofort nicht mehr öffentlich sichtbar, und dein Zugang zum Creator-Bereich ist gesperrt.`)}
        ${P(`Wir löschen dein Profil mit Beiträgen, Videos, Fragen und Bildern innerhalb von 30 Tagen und schicken dir dann eine Bestätigung.${d.payoutOpen ? ' Deine angeforderte Auszahlung überweisen wir vorher noch.' : ''}`)}
        ${d.lapses > 0 ? P(`Hinweis: Ein Guthaben von ${eurMail(d.lapses)} unterhalb der Auszahlungsgrenze bzw. noch nicht bestätigte Provisionen verfallen mit der Löschung.`) : ''}
        ${P('Abrechnungsunterlagen wie Gutschriften müssen wir aus steuerlichen Gründen bis zu 10 Jahre aufbewahren. Sie werden gesperrt und für nichts anderes genutzt.')}
        ${P('Du hast es dir anders überlegt? Antworte einfach auf diese E-Mail, solange die Löschung noch nicht durchgeführt ist.')}`;
  return sendBranded(email, 'Dein Löschantrag bei ApeAround', {
    title: 'Löschantrag eingegangen', preheader: 'Dein Profil ist offline und wird innerhalb von 30 Tagen gelöscht.',
    bodyHtml, footerNote: 'Du bekommst diese E-Mail, weil im ApeAround Creator-Bereich die Löschung deines Profils beantragt wurde.',
    text: `Hallo${fn ? ` ${fn}` : ''},\n\ndein Löschantrag ist eingegangen. Dein Profil ist offline und wird innerhalb von 30 Tagen gelöscht.${d.lapses > 0 ? `\n\nEin Guthaben von ${eurMail(d.lapses)} verfällt mit der Löschung.` : ''}\n\nGutschriften müssen wir bis zu 10 Jahre aufbewahren.\n\nAnders überlegt? Antworte einfach auf diese E-Mail.`,
  });
}

/** Bestätigung an den Creator: Profil ist gelöscht. */
export async function sendCreatorDeleted(email: string, name: string): Promise<MailResult> {
  const fn = firstName(name);
  const bodyHtml = `
        ${H1('Dein Profil wurde gelöscht')}
        ${P(`Hallo${fn ? ` ${esc(fn)}` : ''}, wie gewünscht haben wir dein Creator-Profil mit allen Beiträgen, Videos, Fragen und Bildern gelöscht.`)}
        ${P('Aufbewahrt bleiben nur Abrechnungsunterlagen wie Gutschriften, weil wir sie aus steuerlichen Gründen bis zu 10 Jahre aufheben müssen. Sie sind gesperrt.')}
        ${P('Danke, dass du dabei warst – und alles Gute für deine nächsten Reisen!')}`;
  return sendBranded(email, 'Dein ApeAround-Profil wurde gelöscht', {
    title: 'Profil gelöscht', preheader: 'Dein Creator-Profil wurde wie gewünscht gelöscht.',
    bodyHtml, footerNote: 'Das ist die letzte E-Mail zu deinem Creator-Profil.',
    text: `Hallo${fn ? ` ${fn}` : ''},\n\ndein Creator-Profil wurde mit allen Beiträgen, Videos, Fragen und Bildern gelöscht. Aufbewahrt bleiben nur Abrechnungsunterlagen (bis zu 10 Jahre).\n\nDanke, dass du dabei warst!`,
  });
}

/** Antwort auf eine Idee / ein Feedback eines Creators. */
export async function sendCreatorFeedbackReply(email: string, name: string, d: { kindLabel: string; message: string; reply: string; statusLabel: string; hubUrl: string | null }): Promise<MailResult> {
  const fn = firstName(name);
  const short = d.message.length > 300 ? `${d.message.slice(0, 297)}…` : d.message;
  const bodyHtml = `
        ${H1('Antwort auf dein Feedback')}
        ${P(`Hallo${fn ? ` ${esc(fn)}` : ''}, danke für deine Nachricht! Hier ist unsere Antwort.`)}
        <div style="margin:0 0 16px;padding:14px 16px;border-radius:12px;background:#F8FAFC;border:1px solid #E2E8F0;">
          <p style="margin:0 0 6px;font-size:12px;color:#94A3B8;font-weight:700;text-transform:uppercase;letter-spacing:0.06em;">Deine ${esc(d.kindLabel)}</p>
          <p style="margin:0;font-size:14.5px;color:#475569;line-height:1.6;white-space:pre-line;">${esc(short)}</p>
        </div>
        <div style="margin:0 0 20px;padding:14px 16px;border-radius:12px;background:#F0F9FF;border:1px solid #BAE6FD;">
          <p style="margin:0 0 6px;font-size:12px;color:#0369A1;font-weight:700;text-transform:uppercase;letter-spacing:0.06em;">Unsere Antwort · ${esc(d.statusLabel)}</p>
          <p style="margin:0;font-size:15px;color:#0F172A;line-height:1.65;white-space:pre-line;">${esc(d.reply)}</p>
        </div>
        ${d.hubUrl ? BTN(`${d.hubUrl}#feedback`, 'Zum Creator-Bereich') : ''}`;
  return sendBranded(email, 'Antwort auf dein Feedback an ApeAround', {
    title: 'Antwort auf dein Feedback', preheader: d.reply.slice(0, 90),
    bodyHtml, footerNote: 'Du bekommst diese E-Mail, weil du im ApeAround Creator-Bereich Feedback geschickt hast.',
    text: `Hallo${fn ? ` ${fn}` : ''},\n\ndeine ${d.kindLabel}:\n${short}\n\nUnsere Antwort (${d.statusLabel}):\n${d.reply}${d.hubUrl ? `\n\n${d.hubUrl}#feedback` : ''}`,
  });
}
