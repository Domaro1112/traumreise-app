import Image from 'next/image';
import { createServerClient } from '@/lib/supabase/server';
import { LEGAL } from '@/lib/legal-config';

// Wartungsseite: wird angezeigt, solange im Admin der Wartungsmodus an ist
// (proxy.ts leitet Besucher hierher). Kann jederzeit direkt aufgerufen werden.
export const dynamic = 'force-dynamic';

export const metadata = {
  title: 'Wir sind gleich zurück | ApeAround',
  robots: { index: false, follow: false },
};

const DEFAULT_MESSAGE = 'Wir arbeiten gerade an ApeAround und sind in Kürze wieder für dich da. Danke für deine Geduld!';

async function loadMessage() {
  try {
    const supabase = createServerClient();
    const { data } = await supabase.from('site_settings').select('maintenance_message').eq('id', 'default').maybeSingle();
    return data?.maintenance_message?.trim() || DEFAULT_MESSAGE;
  } catch {
    return DEFAULT_MESSAGE;
  }
}

export default async function WartungPage() {
  const message = await loadMessage();
  return (
    <main style={{
      minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center',
      padding: '32px 18px',
      background: "linear-gradient(90deg, rgba(6,16,38,0.88) 0%, rgba(6,16,38,0.66) 45%, rgba(6,16,38,0.35) 100%), url('/images/camping/camping-hero.jpg') 70% center / cover no-repeat, #0B1B36",
    }}>
      <div style={{
        width: '100%', maxWidth: '560px', textAlign: 'center',
        background: 'rgba(255,255,255,0.08)', border: '1px solid rgba(255,255,255,0.18)', borderRadius: '24px',
        padding: 'clamp(28px, 5vw, 48px)', backdropFilter: 'blur(10px)', WebkitBackdropFilter: 'blur(10px)',
      }}>
        <Image src="/images/logo/apearound-logo-hell.png" alt="ApeAround" width={1600} height={536} priority
          style={{ width: 'min(260px, 70%)', height: 'auto', margin: '0 auto 26px', display: 'block' }} />
        <span style={{ display: 'inline-block', padding: '6px 16px', borderRadius: '30px', background: '#F97316', color: '#FFFFFF', fontSize: '12px', fontWeight: 700, letterSpacing: '2px', textTransform: 'uppercase' }}>
          Kurze Pause
        </span>
        <h1 style={{ fontFamily: 'var(--font-heading)', fontSize: 'clamp(28px, 5vw, 40px)', fontWeight: 800, color: '#FFFFFF', margin: '18px 0 14px', lineHeight: 1.15, letterSpacing: '-0.02em' }}>
          Wir sind gleich <span style={{ color: '#38BDF8' }}>zurück</span>
        </h1>
        <p style={{ fontSize: 'clamp(15px, 2vw, 17px)', color: 'rgba(255,255,255,0.9)', lineHeight: 1.7, margin: '0 0 26px', whiteSpace: 'pre-line' }}>
          {message}
        </p>
        <p style={{ fontSize: '13px', color: 'rgba(255,255,255,0.7)', margin: 0, lineHeight: 1.6 }}>
          Fragen? Schreib uns an <a href={`mailto:${LEGAL.email}`} style={{ color: '#BAE6FD' }}>{LEGAL.email}</a>
        </p>
        <p style={{ fontSize: '12px', color: 'rgba(255,255,255,0.55)', margin: '18px 0 0' }}>
          <a href="/impressum" style={{ color: 'rgba(255,255,255,0.7)' }}>Impressum</a>
          {' · '}
          <a href="/datenschutz" style={{ color: 'rgba(255,255,255,0.7)' }}>Datenschutz</a>
        </p>
      </div>
    </main>
  );
}
