import Image from 'next/image';
import Link from 'next/link';
import {
  Zap, UserCheck, Heart, Compass, Map, BookOpen, Lightbulb, Tent, Users,
  CheckCircle2, ShieldCheck, Plane, ArrowRight, Search, MousePointerClick, Mail,
} from 'lucide-react';
import Header from '@/components/layout/Header';
import Footer from '@/components/layout/Footer';
import Container from '@/components/layout/Container';
import { withOg } from '@/lib/seo/og';

export const metadata = withOg({
  title: 'Über ApeAround – Wir machen Reiseplanung persönlicher',
  description:
    'Erfahre mehr über ApeAround.de – persönliche Reiseplanung, kostenlos und ohne Anmeldung. Unsere Mission: weniger Suchen, mehr Vorfreude.',
}, 'ueber-uns');

// Neues Teambild: public/images/about/apearound-team.jpg (16:9, ohne Schrift im Bild)
const TEAM_IMAGE = '/images/about/apearound-team.jpg';

const jsonLd = {
  '@context': 'https://schema.org',
  '@graph': [
    {
      '@type': 'Organization',
      '@id': 'https://apearound.de/#organization',
      name: 'ApeAround',
      url: 'https://apearound.de',
      slogan: 'Dein Urlaub beginnt mit einer Idee',
      logo: { '@type': 'ImageObject', url: 'https://apearound.de/images/logo/apearound-logo.png' },
      description: 'Persönliche Reiseplanung – kostenlos, inspirierend und direkt buchbar.',
    },
    {
      '@type': 'AboutPage',
      '@id': 'https://apearound.de/ueber-uns',
      url: 'https://apearound.de/ueber-uns',
      name: 'Über ApeAround',
      isPartOf: { '@id': 'https://apearound.de/#organization' },
      description: 'Wir machen Reiseplanung einfacher, persönlicher und ein bisschen wilder.',
    },
  ],
};

const FACTS = [
  { k: '100 %', v: 'kostenlos' },
  { k: '0', v: 'Anmeldung nötig' },
  { k: '0 €', v: 'Mehrkosten bei Buchung' },
  { k: 'Siegerland', v: 'unser Zuhause' },
];

const STEPS = [
  { Icon: Search, title: 'Finden', text: 'Beantworte im Reisefinder ein paar Fragen zu Stimmung, Budget und Reisezeit – und bekomm Ziele, die wirklich passen.' },
  { Icon: BookOpen, title: 'Informieren', text: 'Reiseziel-Guides, Blogartikel und Checklisten zeigen dir, was dich vor Ort erwartet und worauf du achten solltest.' },
  { Icon: MousePointerClick, title: 'Buchen', text: 'Wenn du dich entschieden hast, buchst du direkt bei bekannten Partnern – zum gleichen Preis wie dort.' },
];

const VALUES = [
  { Icon: Zap, title: 'Einfachheit', text: 'Reiseideen finden, ohne sich durch hunderte Tabs zu klicken. Ein paar Fragen, passende Vorschläge.' },
  { Icon: UserCheck, title: 'Persönlichkeit', text: 'Vorschläge, die zu Stimmung, Budget, Dauer und Reisestil passen – nicht zu irgendjemand.' },
  { Icon: Heart, title: 'Ehrlichkeit', text: 'Wir sagen offen, wie wir uns finanzieren, und empfehlen nur, was wir selbst sinnvoll finden.' },
];

const TEAM = [
  { Icon: Compass, role: 'Der Entdecker', desc: 'Immer auf der Suche nach dem nächsten unvergesslichen Reisemoment. Liebt spontane Routen, neue Kulturen und den ersten Kaffee mit Meeresblick.' },
  { Icon: Map, role: 'Der Planer', desc: 'Findet das passende Hotel, den besten Zeitpunkt und den richtigen Campingplatz – bevor du überhaupt weißt, dass du verreisen willst.' },
];

const LINKS = [
  { Icon: Compass, title: 'Reisefinder', text: 'Dein passendes Reiseziel in wenigen Minuten.', href: '/#reiseplaner' },
  { Icon: Map, title: 'Reiseziele', text: 'Guides mit Reisezeit, Highlights und Tipps.', href: '/reiseziele' },
  { Icon: BookOpen, title: 'Reiseblog', text: 'Geschichten, Spartipps und Checklisten.', href: '/reiseblog' },
  { Icon: Lightbulb, title: 'Inspiration', text: 'Lass dich von Ideen und Angeboten überraschen.', href: '/inspiration' },
  { Icon: Tent, title: 'Campingurlaub', text: 'Campingplätze und Ideen für draußen.', href: '/campingurlaub' },
  { Icon: Users, title: 'Creator-Programm', text: 'Für Reise-Creator: zeig deine Reisen bei uns.', href: '/creator-programm' },
];

const TRUST = [
  'Kostenlose Nutzung – kein Abo, kein Haken.',
  'Keine Anmeldung nötig für Reisevorschläge.',
  'Kein Cookie-Banner nötig: Wir setzen keine Werbe-Cookies.',
  'Buchung direkt bei Partnern wie CHECK24, Eurocamp, camping.info und Amazon.',
  'Klar gekennzeichnete Empfehlungslinks – ohne Mehrkosten für dich.',
];

export default function UeberUns() {
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
      <style>{CSS}</style>
      <Header />
      <main className="ab">

        {/* ── Hero ─────────────────────────────────────────────── */}
        <section className="ab-hero">
          <Container>
            <div className="ab-hero-grid">
              <div className="ab-hero-text">
                <span className="ab-eyebrow">Über ApeAround</span>
                <h1 className="ab-h1">
                  Wir machen Reiseplanung <span className="ab-grad">einfacher, persönlicher</span> und ein bisschen wilder.
                </h1>
                <p className="ab-lede">
                  ApeAround ist entstanden, weil Reiseplanung oft komplizierter ist als die Reise selbst.
                  Hier findest du Inspiration, Orientierung und passende Angebote an einem Ort – schnell,
                  verständlich und mit Spaß.
                </p>
                <div className="ab-ctas">
                  <Link href="/#reiseplaner" className="ab-btn ab-btn-primary"><Plane size={18} strokeWidth={2.2} aria-hidden="true" />Reise finden</Link>
                  <Link href="/reiseblog" className="ab-btn ab-btn-ghost"><BookOpen size={18} strokeWidth={2.2} aria-hidden="true" />Reiseblog entdecken</Link>
                </div>
              </div>
              <div className="ab-hero-media">
                <Image
                  src={TEAM_IMAGE}
                  alt="Die beiden ApeAround-Reiseaffen beim Planen der nächsten Reise"
                  width={1672}
                  height={941}
                  priority
                  sizes="(max-width: 900px) 100vw, 50vw"
                  className="ab-hero-img"
                />
                <span className="ab-slogan">„Dein Urlaub beginnt mit einer Idee“</span>
              </div>
            </div>

            <dl className="ab-facts">
              {FACTS.map(f => (
                <div key={f.v}><dt>{f.k}</dt><dd>{f.v}</dd></div>
              ))}
            </dl>
          </Container>
        </section>

        {/* ── Geschichte ───────────────────────────────────────── */}
        <section className="ab-sec">
          <Container>
            <div className="ab-story">
              <div>
                <span className="ab-kicker">Unsere Geschichte</span>
                <h2 className="ab-h2">Warum wir ApeAround <span className="ab-grad">gestartet haben</span></h2>
              </div>
              <div className="ab-prose">
                <p>
                  Viele Menschen wissen, dass sie reisen möchten – aber nicht wohin. Sie vergleichen stundenlang
                  Hotels, Portale, Bewertungen und Angebote. Am Ende bleibt oft mehr Unsicherheit als Vorfreude.
                </p>
                <p>
                  Genau hier setzt ApeAround an: Wir möchten Reiseplanung wieder leicht machen. Nicht mit endlosen
                  Listen, sondern mit passenden Vorschlägen, ehrlichen Guides und direktem Zugang zu Pauschalreisen,
                  Hotels, Ferienparks und Campingplätzen.
                </p>
                <p className="ab-quote">
                  Die beste Reise ist nicht die teuerste – sondern die, die wirklich zu dir passt.
                </p>
              </div>
            </div>
          </Container>
        </section>

        {/* ── So funktioniert's ───────────────────────────────── */}
        <section className="ab-sec ab-sec-tint">
          <Container>
            <div className="ab-head">
              <span className="ab-kicker">So funktioniert ApeAround</span>
              <h2 className="ab-h2">Von der Idee bis zur Buchung</h2>
            </div>
            <ol className="ab-steps">
              {STEPS.map(({ Icon, title, text }, i) => (
                <li key={title} className="ab-step">
                  <span className="ab-step-n">{i + 1}</span>
                  <span className="ab-ic"><Icon size={22} strokeWidth={2} aria-hidden="true" /></span>
                  <h3 className="ab-h3">{title}</h3>
                  <p>{text}</p>
                </li>
              ))}
            </ol>
            <p className="ab-center"><Link href="/so-funktionierts" className="ab-textlink">Mehr dazu, wie ApeAround funktioniert<ArrowRight size={15} strokeWidth={2.5} aria-hidden="true" /></Link></p>
          </Container>
        </section>

        {/* ── Werte ───────────────────────────────────────────── */}
        <section className="ab-sec">
          <Container>
            <div className="ab-head">
              <span className="ab-kicker">Unsere Werte</span>
              <h2 className="ab-h2">Was uns antreibt</h2>
            </div>
            <div className="ab-values">
              {VALUES.map(({ Icon, title, text }) => (
                <div key={title} className="ab-card">
                  <span className="ab-ic"><Icon size={22} strokeWidth={2} aria-hidden="true" /></span>
                  <h3 className="ab-h3">{title}</h3>
                  <p>{text}</p>
                </div>
              ))}
            </div>
          </Container>
        </section>

        {/* ── Team ────────────────────────────────────────────── */}
        <section className="ab-team">
          <Container>
            <div className="ab-head">
              <span className="ab-kicker is-dark">Das Team</span>
              <h2 className="ab-h2 is-light">Zwei Reiseaffen mit einer Idee</h2>
              <p className="ab-sub is-light">
                Hinter ApeAround steht die Idee, Reiseplanung persönlicher und greifbarer zu machen:
                weniger Suchen, mehr Vorfreude.
              </p>
            </div>
            <div className="ab-team-grid">
              {TEAM.map(({ Icon, role, desc }) => (
                <div key={role} className="ab-team-card">
                  <span className="ab-ic is-dark"><Icon size={22} strokeWidth={2} aria-hidden="true" /></span>
                  <h3 className="ab-h3 is-light">{role}</h3>
                  <p>{desc}</p>
                </div>
              ))}
            </div>
          </Container>
        </section>

        {/* ── Entdecken ───────────────────────────────────────── */}
        <section className="ab-sec">
          <Container>
            <div className="ab-head">
              <h2 className="ab-h2">Starte deine Reise mit <span className="ab-grad">ApeAround</span></h2>
              <p className="ab-sub">Alles an einem Ort – von der Idee bis zur Buchung.</p>
            </div>
            <div className="ab-links">
              {LINKS.map(({ Icon, title, text, href }) => (
                <Link key={title} href={href} className="ab-link">
                  <span className="ab-ic"><Icon size={20} strokeWidth={2} aria-hidden="true" /></span>
                  <span className="ab-link-body">
                    <span className="ab-link-title">{title}</span>
                    <span className="ab-link-text">{text}</span>
                  </span>
                  <ArrowRight size={18} strokeWidth={2.4} className="ab-link-arrow" aria-hidden="true" />
                </Link>
              ))}
            </div>
          </Container>
        </section>

        {/* ── Transparenz ─────────────────────────────────────── */}
        <section className="ab-sec ab-sec-tint">
          <Container>
            <div className="ab-trust">
              <div>
                <span className="ab-kicker">Transparenz</span>
                <h2 className="ab-h2">Was du bei ApeAround erwarten kannst</h2>
                <p className="ab-sub ab-left">
                  ApeAround finanziert sich über Empfehlungslinks. Buchst du über einen solchen Link, erhalten wir
                  eventuell eine kleine Provision. Für dich ändert sich am Preis nichts.
                </p>
                <p className="ab-trust-links">
                  <Link href="/affiliate-hinweis" className="ab-textlink"><ShieldCheck size={16} strokeWidth={2.2} aria-hidden="true" />Affiliate-Hinweis</Link>
                  <Link href="/kontakt" className="ab-textlink"><Mail size={16} strokeWidth={2.2} aria-hidden="true" />Kontakt</Link>
                </p>
              </div>
              <ul className="ab-checks">
                {TRUST.map(item => (
                  <li key={item}><CheckCircle2 size={20} strokeWidth={2.2} aria-hidden="true" />{item}</li>
                ))}
              </ul>
            </div>
          </Container>
        </section>

        {/* ── Abschluss ───────────────────────────────────────── */}
        <section className="ab-final">
          <Container>
            <div className="ab-final-box">
              <h2 className="ab-h2 is-light">Bereit für deine nächste Reise?</h2>
              <p className="ab-sub is-light">Der Reisefinder schlägt dir in wenigen Minuten Ziele vor, die zu dir passen – kostenlos und ohne Anmeldung.</p>
              <Link href="/#reiseplaner" className="ab-btn ab-btn-light"><Plane size={18} strokeWidth={2.2} aria-hidden="true" />Traumurlaub finden</Link>
            </div>
          </Container>
        </section>
      </main>
      <Footer />
    </>
  );
}

const CSS = `
.ab{padding-top:80px;background:#fff;min-height:100vh}
.ab-grad{background:linear-gradient(135deg,#0EA5E9 0%,#06B6D4 100%);-webkit-background-clip:text;background-clip:text;-webkit-text-fill-color:transparent}
.ab-eyebrow,.ab-kicker{display:inline-block;padding:6px 16px;border-radius:999px;background:rgba(14,165,233,.1);border:1px solid rgba(14,165,233,.28);color:#0284C7;font:700 11.5px/1.2 var(--font-heading,Poppins),sans-serif;letter-spacing:.14em;text-transform:uppercase;margin-bottom:18px}
.ab-kicker.is-dark{background:rgba(14,165,233,.2);border-color:rgba(14,165,233,.4);color:#7DD3FC}
.ab-h1{margin:0 0 20px;font-family:var(--font-heading,Poppins),sans-serif;font-weight:800;font-size:clamp(30px,4.6vw,54px);line-height:1.12;letter-spacing:-.025em;color:#0F172A}
.ab-h2{margin:0;font-family:var(--font-heading,Poppins),sans-serif;font-weight:800;font-size:clamp(24px,3.4vw,38px);line-height:1.18;letter-spacing:-.02em;color:#0F172A}
.ab-h3{margin:0 0 8px;font-family:var(--font-heading,Poppins),sans-serif;font-weight:700;font-size:18px;color:#0F172A}
.is-light{color:#fff}
.ab-lede{margin:0 0 32px;color:#475569;font-size:clamp(15.5px,1.7vw,18px);line-height:1.75;max-width:560px}
.ab-sub{margin:14px auto 0;color:#64748B;font-size:16px;line-height:1.7;max-width:620px}
.ab-sub.is-light{color:rgba(255,255,255,.74)}
.ab-left{margin-left:0}
.ab-center{text-align:center;margin:28px 0 0}

.ab-btn{display:inline-flex;align-items:center;justify-content:center;gap:8px;min-height:52px;padding:0 24px;border-radius:14px;font:700 15px/1 var(--font-heading,Poppins),sans-serif;text-decoration:none;transition:transform .2s,box-shadow .2s,background .2s}
.ab-btn-primary{background:linear-gradient(135deg,#0EA5E9,#06B6D4);color:#fff;box-shadow:0 10px 26px rgba(14,165,233,.32)}
.ab-btn-primary:hover{transform:translateY(-2px);box-shadow:0 14px 32px rgba(14,165,233,.4)}
.ab-btn-ghost{background:#fff;color:#0284C7;border:1.5px solid #BFDBFE}
.ab-btn-ghost:hover{border-color:#0EA5E9}
.ab-btn-light{background:#fff;color:#0F172A;margin-top:26px}
.ab-btn-light:hover{transform:translateY(-2px)}
.ab-ctas{display:flex;gap:12px;flex-wrap:wrap}
.ab-textlink{display:inline-flex;align-items:center;gap:6px;color:#0284C7;font-weight:700;font-size:15px;text-decoration:none}
.ab-textlink:hover{text-decoration:underline}

/* Hero */
.ab-hero{background:radial-gradient(1200px 500px at 85% 0%,rgba(6,182,212,.14),transparent 60%),linear-gradient(160deg,#F8FAFF 0%,#EFF6FF 45%,#ECFEFF 100%);padding:clamp(48px,7vw,88px) 0 clamp(40px,5vw,64px);overflow:hidden}
.ab-hero-grid{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1.05fr);gap:clamp(32px,5vw,64px);align-items:center}
.ab-hero-media{position:relative}
.ab-hero-img{display:block;width:100%;height:auto;border-radius:26px;box-shadow:0 24px 64px rgba(14,165,233,.18),0 8px 24px rgba(15,23,42,.1);background:#E0F2FE}
.ab-slogan{position:absolute;left:18px;bottom:-18px;padding:10px 16px;border-radius:14px;background:#fff;color:#0F172A;font:700 14px/1.3 var(--font-heading,Poppins),sans-serif;box-shadow:0 10px 28px rgba(15,23,42,.14);max-width:calc(100% - 36px)}
.ab-facts{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:12px;margin:clamp(48px,6vw,72px) 0 0;padding:0}
.ab-facts div{padding:18px 16px;border-radius:18px;background:rgba(255,255,255,.75);border:1px solid #DBEAFE;text-align:center}
.ab-facts dt{font:800 clamp(20px,2.4vw,26px)/1.1 var(--font-heading,Poppins),sans-serif;color:#0F172A}
.ab-facts dd{margin:4px 0 0;color:#64748B;font-size:13.5px}

/* Sektionen */
.ab-sec{padding:clamp(56px,8vw,96px) 0}
.ab-sec-tint{background:#F8FAFF}
.ab-head{text-align:center;margin-bottom:clamp(32px,4vw,48px)}
.ab-story{display:grid;grid-template-columns:minmax(0,.85fr) minmax(0,1.15fr);gap:clamp(24px,5vw,64px);align-items:start}
.ab-prose p{margin:0 0 18px;color:#475569;font-size:17px;line-height:1.85}
.ab-quote{padding:18px 22px;border-left:4px solid #0EA5E9;border-radius:0 14px 14px 0;background:#F0F9FF;color:#0F172A !important;font-weight:600;font-family:var(--font-heading,Poppins),sans-serif}

.ab-ic{display:inline-grid;place-items:center;width:48px;height:48px;border-radius:14px;background:linear-gradient(135deg,#EFF6FF,#ECFEFF);color:#0EA5E9;margin-bottom:16px;flex-shrink:0}
.ab-ic.is-dark{background:rgba(14,165,233,.2);color:#7DD3FC}

.ab-steps{list-style:none;margin:0;padding:0;display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:20px;counter-reset:s}
.ab-step{position:relative;padding:30px 26px;border-radius:22px;background:#fff;border:1px solid #E2E8F0;box-shadow:0 4px 20px rgba(15,23,42,.05)}
.ab-step p,.ab-card p{margin:0;color:#64748B;font-size:15px;line-height:1.7}
.ab-step-n{position:absolute;top:22px;right:24px;font:800 40px/1 var(--font-heading,Poppins),sans-serif;color:#E0F2FE}

.ab-values{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:20px}
.ab-card{padding:30px 26px;border-radius:22px;background:#fff;border:1.5px solid #E2E8F0;box-shadow:0 4px 20px rgba(15,23,42,.05)}

.ab-team{padding:clamp(56px,8vw,96px) 0;background:linear-gradient(135deg,#0A1628 0%,#0E2246 50%,#0B2D5E 100%)}
.ab-team-grid{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:20px;max-width:900px;margin:0 auto}
.ab-team-card{padding:32px 28px;border-radius:22px;background:rgba(255,255,255,.07);border:1px solid rgba(255,255,255,.12)}
.ab-team-card p{margin:0;color:rgba(255,255,255,.7);font-size:15px;line-height:1.75}

.ab-links{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:16px}
.ab-link{display:flex;align-items:center;gap:14px;padding:18px 20px;border-radius:18px;background:#fff;border:1.5px solid #E2E8F0;text-decoration:none;color:inherit;transition:border-color .2s,box-shadow .2s,transform .2s}
.ab-link .ab-ic{margin:0;width:44px;height:44px}
.ab-link:hover{border-color:#7DD3FC;box-shadow:0 10px 28px rgba(14,165,233,.14);transform:translateY(-2px)}
.ab-link-body{display:flex;flex-direction:column;gap:3px;min-width:0;flex:1}
.ab-link-title{font:700 16px/1.3 var(--font-heading,Poppins),sans-serif;color:#0F172A}
.ab-link-text{color:#64748B;font-size:13.5px;line-height:1.5}
.ab-link-arrow{color:#0EA5E9;flex-shrink:0}

.ab-trust{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1fr);gap:clamp(24px,5vw,56px);align-items:center}
.ab-trust-links{display:flex;gap:20px;flex-wrap:wrap;margin:18px 0 0}
.ab-checks{list-style:none;margin:0;padding:clamp(24px,4vw,36px);border-radius:24px;background:#fff;border:1.5px solid #E2E8F0;box-shadow:0 8px 32px rgba(15,23,42,.06);display:flex;flex-direction:column;gap:16px}
.ab-checks li{display:flex;gap:12px;align-items:flex-start;color:#334155;font-size:15.5px;line-height:1.6;font-weight:500}
.ab-checks svg{color:#0EA5E9;flex-shrink:0;margin-top:2px}

.ab-final{padding:0 0 clamp(56px,8vw,96px);background:#F8FAFF}
.ab-final-box{text-align:center;padding:clamp(36px,6vw,64px) clamp(20px,4vw,48px);border-radius:28px;background:linear-gradient(135deg,#0C4A6E 0%,#0284C7 55%,#06B6D4 100%);box-shadow:0 24px 60px rgba(2,132,199,.28)}

@media (max-width:1000px){
  .ab-links{grid-template-columns:repeat(2,minmax(0,1fr))}
}
@media (max-width:900px){
  .ab-hero-grid,.ab-story,.ab-trust{grid-template-columns:1fr}
  .ab-steps,.ab-values{grid-template-columns:1fr}
  .ab-facts{grid-template-columns:repeat(2,minmax(0,1fr))}
}
@media (max-width:640px){
  .ab-ctas .ab-btn{flex:1 1 100%}
  .ab-slogan{left:12px;bottom:-16px;font-size:13px;padding:9px 13px}
  .ab-team-grid,.ab-links{grid-template-columns:1fr}
  .ab-prose p{font-size:16px}
  .ab-step,.ab-card{padding:24px 20px}
  .ab-step-n{font-size:34px}
  .ab-final-box .ab-btn{width:100%}
}
@media (hover:none){.ab-link:hover,.ab-btn:hover{transform:none}}
`;
