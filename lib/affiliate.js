/**
 * Affiliate-URL-Generator für ApeAround.
 * Server-side only — nie im Client-Bundle importieren.
 *
 * Liest Affiliate-IDs aus der Supabase-Tabelle `affiliate_settings` (gecacht).
 * Injiziert die ID als Query-Parameter in die Ziel-URL.
 */
import { bookingCjDeeplink } from '@/lib/partner/booking';
import { gygCjDeeplink } from '@/lib/partner/getyourguide';
import { getCachedAffiliateSettings } from '@/repositories/affiliate-settings';
import { AWIN_MERCHANT_IDS, buildAwinDeeplink } from '@/lib/affiliate-config';
import { check24RegionIdFrom, check24PackageUrl } from '@/lib/check24-region';

// URL-Parameter pro Anbieter (nach offiziellem Partnerprogramm)
// check24_hotel / check24_urlaub / check24_mietwagen / check24_car_rental are aliases for check24 (same pid param, same settings entry)
// AWIN-Anbieter alle via awinaffid — URL wird als AWIN-Deeplink gebaut
export const AFFILIATE_PARAMS = {
  booking:            'aid',
  getyourguide:       'PID', // über CJ (CJ-Website-ID)
  // CHECK24 läuft über AWIN → Publisher-ID als awinaffid
  check24:            'awinaffid',
  check24_hotel:      'awinaffid',
  check24_urlaub:     'awinaffid',
  check24_mietwagen:  'awinaffid',
  check24_car_rental: 'awinaffid',
  holidaycheck:       'awinaffid', // über AWIN
  amazon:            'tag',
  expedia:           'affcid',
  trivago:           'ptId',
  skyscanner:        'associateid',
  // ── AWIN Ferienparks & Familienurlaub ──────────────────────────────────────
  centerparcs: 'awinaffid',
  landal:      'awinaffid',
  roompot:     'awinaffid',
  topparken:   'awinaffid',
  sunparks:    'awinaffid',
  eurocamp:    'awinaffid',
  novasol:     'awinaffid',
  campinginfo: 'awinaffid',
  roadsurfer:  'awinaffid',
  tuicamper:   'awinaffid',
};

// Erlaubte Domains für den /go/[provider] Redirect (Open-Redirect-Schutz)
export const ALLOWED_BASE_DOMAINS = [
  'booking.com',
  'getyourguide.com', 'getyourguide.de',
  'check24.de', 'check24.net', // check24.net = CHECK24-Partnerseiten (z. B. Pauschalreisen-Vergleich)
  'holidaycheck.de',
  'amazon.de', 'amazon.com',
  'expedia.de', 'expedia.com',
  'trivago.de', 'trivago.com',
  'skyscanner.de', 'skyscanner.com',
  // AWIN tracking domain (alle AWIN-Deeplinks laufen über awin1.com)
  'awin1.com',
  // Provider-Domains als Direktlinks-Fallback
  'centerparcs.de', 'centerparcs.com', 'centerparcs.nl', 'centerparcs.be',
  'landal.de', 'landalcamping.de', 'landal.com', 'landal.nl',
  'roompot.de', 'roompot.com', 'roompot.nl',
  'topparken.de', 'topparken.com',
  'sunparks.de', 'sunparks.com',
  'eurocamp.de',
  'novasol.de',
  // Camping
  'pincamp.de',
  'roadsurfer.com',
  'tuicamper.com',
  'camping.info',
];

/**
 * Prüft, ob eine URL zu einem erlaubten Affiliate-Domain gehört.
 * @param {string} rawUrl
 * @returns {boolean}
 */
export function isAllowedAffiliateUrl(rawUrl) {
  try {
    const { hostname } = new URL(rawUrl);
    return ALLOWED_BASE_DOMAINS.some(
      d => hostname === d || hostname.endsWith('.' + d)
    );
  } catch {
    return false;
  }
}

/**
 * Entfernt persönliche Klick-Kennungen (tid1, tid2, tid5 …) aus kopierten CHECK24-Links.
 * Kopiert man einen Link aus dem Browser, steckt dort die Kennung des eigenen Klicks drin.
 * Die würde sonst bei jedem Besucher mitgeschickt; die richtige Zuordnung macht der Awin-Link.
 * Suchangaben (Reiseziel, Datum, Flughafen …) bleiben unverändert – auch im Teil nach „#“.
 */
export function cleanCheck24Url(rawUrl) {
  try {
    const url = new URL(rawUrl);
    if (!/(^|\.)check24\.(de|net)$/.test(url.hostname)) return rawUrl;
    // tid1/tid2/… (CHECK24) und alte Awin-Klickkennungen aus kopierten Links (awc, zanpid, cks, sv1, sv_campaign_id)
    const isTracking = k => /^tid\d*$/i.test(k) || /^(awc|zanpid|cks|sv1|sv_campaign_id)$/i.test(k);
    for (const k of [...url.searchParams.keys()]) if (isTracking(k)) url.searchParams.delete(k);
    // Hash wie „#/suche/hotel?tid1=…&areaId=755“
    const h = url.hash;
    const q = h.indexOf('?');
    if (q >= 0) {
      const params = new URLSearchParams(h.slice(q + 1));
      for (const k of [...params.keys()]) if (isTracking(k)) params.delete(k);
      const rest = params.toString();
      url.hash = h.slice(1, q) + (rest ? `?${rest}` : '');
    }
    return url.toString();
  } catch {
    return rawUrl;
  }
}

/**
 * CHECK24 bei Awin (Programm 9364) leitet nur auf Seiten von check24.net weiter
 * (die Partner-Plattform von CHECK24). Links auf check24.de ignoriert Awin und
 * schickt Besucher auf die allgemeine Startseite. Deshalb: check24.de-Ziele auf
 * die passende Vergleichsseite von check24.net umlenken. check24.net-Adressen
 * (auch die Rechner unter *.urlaub.check24.net) bleiben unverändert.
 * Am 13.12.2026 mit echten Awin-Links geprüft.
 */
export function check24NetTarget(rawUrl) {
  try {
    const url = new URL(rawUrl);
    if (/(^|\.)check24\.net$/.test(url.hostname)) {
      // Pauschalreise-Suche (auch Partner-Seiten wie p…s0m.urlaub.check24.net):
      // nur das Reiseziel übernehmen – alte Reisedaten und fremde Partner-Kennungen fallen weg
      if (/^\/pauschalreisen-vergleich/.test(url.pathname) || /(^|\.)urlaub\.check24\.net$/.test(url.hostname)) {
        const id = check24RegionIdFrom(rawUrl);
        if (id) return check24PackageUrl(id);
      }
      return rawUrl;
    }
    if (!/(^|\.)check24\.de$/.test(url.hostname)) return rawUrl;
    if (/^mietwagen\./.test(url.hostname)) return 'https://www.check24.net/mietwagen-preisvergleich/';
    // Pauschalreise-Suche auf urlaub.check24.de: gleiche Reiseziel-Nummer wie auf check24.net
    if (/^urlaub\./.test(url.hostname)) {
      const id = check24RegionIdFrom(rawUrl);
      if (id) return check24PackageUrl(id);
    }
    return 'https://www.check24.net/pauschalreisen-vergleich/';
  } catch {
    return rawUrl;
  }
}

/**
 * Injiziert den Affiliate-Parameter in eine bestehende URL.
 * Intern – für Tests und Einzel-Operationen.
 *
 * @param {string} targetUrl
 * @param {string} paramName
 * @param {string} affiliateId
 * @returns {string}
 */
export function injectAffiliateParam(targetUrl, paramName, affiliateId) {
  try {
    const url = new URL(targetUrl);
    url.searchParams.set(paramName, affiliateId);
    return url.toString();
  } catch {
    const sep = targetUrl.includes('?') ? '&' : '?';
    return `${targetUrl}${sep}${encodeURIComponent(paramName)}=${encodeURIComponent(affiliateId)}`;
  }
}

/**
 * Generiert einen Affiliate-Link für den angegebenen Anbieter.
 *
 * Liest die Affiliate-ID aus `affiliate_settings` (DB-Cache 5 Min.).
 * Gibt die Original-URL zurück, wenn keine ID konfiguriert oder Anbieter unbekannt.
 *
 * @param {string} provider  - Anbieter-Key ('booking', 'amazon', …)
 * @param {string} targetUrl - Basis-URL, in die die ID injiziert wird
 * @returns {Promise<string>}
 *
 * @example
 * const url = await generateAffiliateUrl('booking', 'https://www.booking.com/hotel/de/...');
 * // → CJ-Deeplink https://www.anrdoezrs.net/click-<PID>-15734849?url=…
 *
 * @example
 * const url = await generateAffiliateUrl('amazon', 'https://www.amazon.de/dp/B0...');
 * // → 'https://www.amazon.de/dp/B0...?tag=apearound-21'
 */
export async function generateAffiliateUrl(provider, targetUrl) {
  if (!targetUrl) return targetUrl ?? '';
  try {
    const param = AFFILIATE_PARAMS[provider];
    if (!param) {
      console.warn(`[affiliate] Unbekannter Provider: "${provider}"`);
      return targetUrl;
    }

    // check24_hotel / check24_urlaub / check24_mietwagen use the same affiliate_settings entry as check24
    const settingsKey = provider.startsWith('check24_') ? 'check24' : provider;

    const settings = await getCachedAffiliateSettings();
    const setting = settings[settingsKey];

    if (!setting) {
      console.warn(`[affiliate] Kein Eintrag in affiliate_settings für Provider "${settingsKey}" (angefragt: "${provider}"). Migration ausgeführt?`);
      return targetUrl;
    }
    if (!setting.enabled) {
      return targetUrl; // deaktiviert — kein Log-Spam
    }
    if (!setting.affiliate_id) {
      console.warn(`[affiliate] affiliate_id leer für Provider "${provider}". Im Admin-Panel eintragen.`);
      return targetUrl;
    }

    // Booking.com läuft über CJ: Zielseite als CJ-Deeplink (Evergreen-Link) verpacken
    if (settingsKey === 'booking') {
      return bookingCjDeeplink(setting.affiliate_id, targetUrl) ?? targetUrl;
    }

    // GetYourGuide läuft über CJ: Zielseite als CJ-Deeplink verpacken (lib/partner/getyourguide.js)
    if (settingsKey === 'getyourguide') {
      return gygCjDeeplink(setting.affiliate_id, targetUrl) ?? targetUrl;
    }

    // Über AWIN abgerechnete Programme (z. B. CHECK24): Zielseite als AWIN-Deeplink verpacken
    const awinMid = AWIN_MERCHANT_IDS[settingsKey];
    if (awinMid) {
      const target = settingsKey === 'check24' ? check24NetTarget(targetUrl) : targetUrl;
      return buildAwinDeeplink(awinMid, setting.affiliate_id, target);
    }

    return injectAffiliateParam(targetUrl, param, setting.affiliate_id);
  } catch (err) {
    // Log sichtbar — hilft bei Diagnose wenn affiliate_settings-Tabelle fehlt
    console.error(`[affiliate] generateAffiliateUrl Fehler für "${provider}":`, err);
    return targetUrl;
  }
}
