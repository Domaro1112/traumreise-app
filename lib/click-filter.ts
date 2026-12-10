import 'server-only';
import { createHash } from 'node:crypto';

// ── Klick-Filter für Affiliate-Klicks ────────────────────────────────────────
// Erkennt Bots, Doppelklicks, Klick-Serien und eigene Admin-Klicks.
// Es wird keine IP-Adresse gespeichert, nur ein anonymer Kurzwert, der täglich wechselt.

const BOT_UA = new RegExp([
  'bot', 'crawl', 'spider', 'slurp', 'scrap', 'fetch', 'preview', 'monitor', 'check', 'scan', 'probe',
  'headless', 'phantom', 'puppeteer', 'playwright', 'selenium', 'lighthouse', 'pagespeed', 'gtmetrix',
  'curl', 'wget', 'python', 'httpx', 'aiohttp', 'axios', 'node-fetch', 'undici', 'go-http', 'java\\/', 'okhttp',
  'libwww', 'perl', 'ruby', 'php\\/', 'guzzle', 'postman', 'insomnia',
  'facebookexternalhit', 'whatsapp', 'telegram', 'discord', 'slack', 'skype', 'embedly', 'quora link',
  'bingpreview', 'google-inspectiontool', 'googleother', 'apis-google', 'mediapartners', 'feedfetcher',
  'ahrefs', 'semrush', 'mj12', 'dotbot', 'petal', 'yandex', 'baidu', 'sogou', 'bytespider', 'gptbot',
  'chatgpt', 'claude', 'anthropic', 'perplexity', 'ccbot', 'amazonbot', 'applebot', 'duckduck',
  'uptime', 'pingdom', 'statuscake', 'site24x7', 'validator', 'linkcheck', 'link-check',
].join('|'), 'i');

export type ClickDevice = 'mobil' | 'tablet' | 'computer' | 'bot';

export function classifyUserAgent(ua: string | null | undefined): { device: ClickDevice; bot: boolean } {
  const s = String(ua ?? '').trim();
  if (!s || s.length < 20 || BOT_UA.test(s) || !/mozilla|opera/i.test(s)) return { device: 'bot', bot: true };
  if (/ipad|tablet|kindle|silk|(android(?!.*mobile))/i.test(s)) return { device: 'tablet', bot: false };
  if (/mobi|iphone|ipod|android|windows phone/i.test(s)) return { device: 'mobil', bot: false };
  return { device: 'computer', bot: false };
}

/** Anonymer Kurzwert pro Gerät und Tag (IP + Browser + Datum, gesalzen). Nicht rückrechenbar. */
export function visitorHash(ip: string, ua: string): string {
  const day  = new Date().toISOString().slice(0, 10);
  const salt = process.env.CLICK_HASH_SALT || process.env.SUPABASE_SERVICE_ROLE_KEY || 'apearound';
  return createHash('sha256').update(`${salt}|${day}|${ip}|${ua}`).digest('hex').slice(0, 16);
}

export function clientIp(headers: Headers): string {
  return (headers.get('x-forwarded-for')?.split(',')[0] ?? headers.get('x-real-ip') ?? '').trim();
}

/** Grenzwerte für die Serien-Erkennung */
export const DUPLICATE_WINDOW_MS = 60_000;      // gleicher Anbieter, gleiches Gerät, 1 Minute
export const BURST_WINDOW_MS     = 2 * 60_000;  // viele Klicks in 2 Minuten …
export const BURST_MIN_CLICKS    = 8;           // … ab dem 8. Klick ist es eine Serie

export const SUSPICIOUS_LABELS: Record<string, string> = {
  bot:        'Bot',
  doppelklick:'Doppelklick',
  serie:      'Klick-Serie',
  admin:      'Eigener Klick',
};
