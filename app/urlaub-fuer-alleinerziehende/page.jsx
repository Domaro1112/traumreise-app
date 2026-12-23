import Link from 'next/link';
import Image from 'next/image';
import { getHeroFocus } from '@/repositories/hero-images';
import { focusStyle } from '@/lib/hero-config';
import Header from '@/components/layout/Header';
import Footer from '@/components/layout/Footer';
import Container from '@/components/layout/Container';
import { withOg } from '@/lib/seo/og';
import FewoDirektCard, { FewoDirektChips } from '@/components/partner/FewoDirektCard';
import { getActiveProviderId } from '@/repositories/affiliate-settings';
import { fewoDirektUrl, fewoDirektSearchUrl } from '@/lib/traumreise/fewo-direkt';
import { listPublishedBlogArticles } from '@/repositories/blog-cms';
import {
  Wallet, ClipboardList, ShieldCheck, BedDouble, Route, Puzzle, Coffee,
  Check, Clock, ArrowRight, Sparkles, ChevronDown, HeartHandshake, MessageCircleQuestion, ListChecks,
} from 'lucide-react';

export const revalidate = 60;

export const metadata = withOg({
  title: 'Urlaub für Alleinerziehende mit Kind | ApeAround',
  description:
    'Plane stressarme Reiseideen für Alleinerziehende mit Kind: familienfreundliche Unterkünfte, kurze Wege, faire Budgets und passende Urlaubsziele mit ApeAround.',
  openGraph: {
    title: 'Urlaub für Alleinerziehende mit Kind | ApeAround',
    description:
      'Plane stressarme Reiseideen für Alleinerziehende mit Kind: familienfreundliche Unterkünfte, kurze Wege, faire Budgets und passende Urlaubsziele mit ApeAround.',
    url: 'https://apearound.de/urlaub-fuer-alleinerziehende',
    siteName: 'ApeAround',
    type: 'website',
  },
}, 'alleinerziehende');

const jsonLd = {
  '@context': 'https://schema.org',
  '@graph': [
    {
      '@type': 'WebPage',
      '@id': 'https://apearound.de/urlaub-fuer-alleinerziehende',
      url: 'https://apearound.de/urlaub-fuer-alleinerziehende',
      name: 'Urlaub für Alleinerziehende mit Kind | ApeAround',
      description:
        'Stressarme Reiseideen für Alleinerziehende mit Kind. Familienfreundliche Unterkünfte, kurze Wege, faire Budgets und passende Urlaubsziele.',
      isPartOf: { '@id': 'https://apearound.de/#organization' },
    },
    {
      '@type': 'FAQPage',
      mainEntity: [
        {
          '@type': 'Question',
          name: 'Welcher Urlaub eignet sich für Alleinerziehende mit Kind?',
          acceptedAnswer: {
            '@type': 'Answer',
            text: 'Besonders geeignet sind Ferienparks mit Kinderangeboten, Bauernhofurlaub, Urlaub an Nord- oder Ostsee sowie All-Inclusive-Resorts mit Kinderbetreuung. Diese Reisearten punkten mit kurzen Wegen, planbarer Struktur und einer sicheren Umgebung – entscheidende Faktoren, wenn man als einzige erwachsene Person die Verantwortung trägt.',
          },
        },
        {
          '@type': 'Question',
          name: 'Ist All-Inclusive für Alleinerziehende sinnvoll?',
          acceptedAnswer: {
            '@type': 'Answer',
            text: 'All-Inclusive kann für Alleinerziehende sehr praktisch sein: Verpflegung, Unterkunft und Kinderanimation sind gebündelt, das Budget ist kalkulierbar und es gibt keine tägliche Entscheidung über Restaurants oder Ausflüge. Wichtig ist, ein Resort zu wählen, das echte Kinderbetreuung anbietet – dann hat auch der Elternteil gelegentlich Erholung.',
          },
        },
        {
          '@type': 'Question',
          name: 'Welche Reiseziele sind für Alleinerziehende besonders stressarm?',
          acceptedAnswer: {
            '@type': 'Answer',
            text: 'Stressarm bedeutet: kurze oder einfache Anreise, bekannte Sprache oder touristisch gut erschlossene Ziele, sichere Umgebung und keine komplizierten Transfers. Beliebte stressarme Reiseziele sind die deutsche Nord- und Ostseeküste, Österreich, Südtirol, die Niederlande und Mallorca. Städtetrips mit direkter Bahnanbindung eignen sich gut für Familien mit Kindern ab ca. 5 Jahren.',
          },
        },
        {
          '@type': 'Question',
          name: 'Wie kann man als Alleinerziehende/r günstig Urlaub machen?',
          acceptedAnswer: {
            '@type': 'Answer',
            text: 'Günstige Optionen sind Camping mit festem Stellplatz, Ferienwohnungen außerhalb der Hauptsaison, Bauernhofurlaub und Ferienparks mit Frühbucherrabatten. Viele Anbieter bieten Einzelkind-Zuschläge, die oft verhandelbar sind. Außerdem lohnt sich die Prüfung, ob staatliche Unterstützungsleistungen für Alleinerziehende genutzt werden können, etwa über Ferienwerk oder ähnliche Organisationen.',
          },
        },
        {
          '@type': 'Question',
          name: 'Sind Ferienparks für Alleinerziehende geeignet?',
          acceptedAnswer: {
            '@type': 'Answer',
            text: 'Ferienparks sind für Alleinerziehende oft sehr gut geeignet: alles liegt nah beieinander, es gibt gesicherte Spielbereiche, Kinderanimation, Restaurants und Pools auf dem Gelände. Man kann abends die Kinder schlafen legen und ist trotzdem in einer sicheren Umgebung. Besonders Centerparcs, KNAUS-Campingparks und vergleichbare Anlagen sind auf Familien ausgerichtet.',
          },
        },
        {
          '@type': 'Question',
          name: 'Worauf sollte man bei der Unterkunft achten?',
          acceptedAnswer: {
            '@type': 'Answer',
            text: 'Als Alleinerziehende/r sollte die Unterkunft vor allem praktisch sein: kein Durchgangszimmer für das Kind, eine Küche oder Küchenzeile für spontane Mahlzeiten, Lage in Gehdistanz zu Aktivitäten, und nach Möglichkeit kein aufwändiger Check-in-Prozess. Ferienwohnungen bieten meist mehr Flexibilität als Hotelzimmer. Bewertungen anderer Familien geben oft wertvolle Hinweise.',
          },
        },
      ],
    },
  ],
};

const PROBLEM_POINTS = [
  { Icon: Wallet, label: 'Knappes Budget', text: 'Ein Einkommen muss Unterkunft, Anreise und Aktivitäten für zwei oder mehr Personen abdecken.' },
  { Icon: ClipboardList, label: 'Hoher Organisationsaufwand', text: 'Packen, buchen, planen – alles liegt an einer einzigen Person.' },
  { Icon: ShieldCheck, label: 'Sicherheitsbedürfnis', text: 'Fremde Orte mit Kind allein zu erkunden, erfordert mehr Vertrauen ins Ziel und die Umgebung.' },
  { Icon: BedDouble, label: 'Passende Unterkunft', text: 'Nicht jedes Hotel oder Apartment ist auf eine erwachsene Person mit Kind ausgelegt.' },
  { Icon: Route, label: 'Kurze Wege', text: 'Lange Transfers und komplizierte Verbindungen kosten Energie, die fehlt.' },
  { Icon: Puzzle, label: 'Beschäftigung für Kinder', text: 'Das Kind soll Spaß haben – das schränkt die Zielauswahl ein und erhöht den Planungsdruck.' },
  { Icon: Coffee, label: 'Kaum Erholung', text: 'Wenn keine zweite erwachsene Person da ist, die mal übernimmt, fehlt echte Auszeit.' },
];

const BENEFIT_POINTS = [
  { label: 'Einfache Anreise', text: 'Kurze Flug- oder Bahnverbindungen, kein Umsteigestress, direkte Transfers.' },
  { label: 'Familienfreundliche Unterkünfte', text: 'Apartments oder Resorts mit Küche, Schlafbereich für das Kind und kindsicherer Ausstattung.' },
  { label: 'Kindgerechte Aktivitäten', text: 'Ausflüge und Aktivitäten, die für das Alter des Kindes passen.' },
  { label: 'Sichere Umgebung', text: 'Gut erschlossene, touristisch vertraute Ziele mit überschaubarer Infrastruktur.' },
  { label: 'Faire Budgeteinschätzung', text: 'Realistische Kosten statt versteckter Zusatzpreise – damit das Budget verlässlich bleibt.' },
  { label: 'Kurze Wege vor Ort', text: 'Alles Wesentliche in Gehdistanz: Strand, Supermarkt, Spielplatz, Restaurant.' },
  { label: 'Stressarme Planung', text: 'Übersichtliche Reiseideen ohne zu viele Einzelentscheidungen.' },
];

const TRAVEL_TYPES = [
  {
    title: 'Ferienpark mit Kind',
    image: '/images/alleinerziehende/ferienpark.jpg',
    icon: (
      <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <path d="M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/><polyline points="9 22 9 12 15 12 15 22"/>
      </svg>
    ),
    text: 'Alles auf einem Gelände: Pool, Kinderanimation, Restaurant und gesicherte Spielflächen. Ferienparks nehmen Alleinerziehenden viel Planungsarbeit ab, weil Unterhaltung und Verpflegung direkt vor der Tür liegen.',
  },
  {
    title: 'Urlaub an der Nordsee oder Ostsee',
    image: '/images/alleinerziehende/nordsee.jpg',
    // FeWo-direkt: Auswahl Nordsee / Ostsee (nur mit aktiver PID im Admin)
    fewo: [{ label: 'Nordsee', term: 'Nordsee, Deutschland' }, { label: 'Ostsee', term: 'Ostsee, Deutschland' }],
    icon: (
      <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <path d="M2 6c.6.5 1.2 1 2.5 1C7 7 7 5 9.5 5c2.6 0 2.4 2 5 2 2.5 0 2.5-2 5-2 1.3 0 1.9.5 2.5 1"/>
        <path d="M2 12c.6.5 1.2 1 2.5 1C7 13 7 11 9.5 11c2.6 0 2.4 2 5 2 2.5 0 2.5-2 5-2 1.3 0 1.9.5 2.5 1"/>
        <path d="M2 18c.6.5 1.2 1 2.5 1C7 19 7 17 9.5 17c2.6 0 2.4 2 5 2 2.5 0 2.5-2 5-2 1.3 0 1.9.5 2.5 1"/>
      </svg>
    ),
    text: 'Kein langer Flug, keine Sprachbarriere, vertraute Lebensmittel. Der Strand bietet stundenlange natürliche Beschäftigung für Kinder. Die Nord- und Ostseeküste sind für Alleinerziehende besonders stressarme Destinationen.',
  },
  {
    title: 'Bauernhofurlaub',
    image: '/images/alleinerziehende/bauernhof.jpg',
    icon: (
      <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <path d="M12 2a10 10 0 0 1 10 10H2A10 10 0 0 1 12 2z"/><path d="M12 12v10"/><path d="M12 12l-4-4"/><path d="M12 12l4-4"/>
      </svg>
    ),
    text: 'Tiere füttern, draußen spielen, Natur entdecken – Bauernhofurlaub ist für Kinder erlebnisreich und für Elternteile oft entspannter als Stadttrips. Viele Höfe bieten Ferienwohnungen an, die für eine Person mit Kind ideal zugeschnitten sind.',
  },
  {
    title: 'All-Inclusive mit Kinderbetreuung',
    image: '/images/alleinerziehende/all-inclusive.jpg',
    icon: (
      <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <path d="M18 8h1a4 4 0 0 1 0 8h-1"/><path d="M2 8h16v9a4 4 0 0 1-4 4H6a4 4 0 0 1-4-4V8z"/><line x1="6" y1="1" x2="6" y2="4"/><line x1="10" y1="1" x2="10" y2="4"/><line x1="14" y1="1" x2="14" y2="4"/>
      </svg>
    ),
    text: 'Kein tägliches Budget-Kopfzerbrechen, kein Restaurant-Suchen, kalkulierbare Gesamtkosten. Resorts mit Kinderclub geben dem Elternteil tatsächlich etwas Erholung – eine Seltenheit im Urlaub allein mit Kind.',
  },
  {
    title: 'Campingurlaub mit Kind',
    image: '/images/alleinerziehende/camping.jpg',
    href: '/campingurlaub',
    linkLabel: 'Mehr zum Campingurlaub',
    icon: (
      <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <path d="M3 17l7.5-13L18 17"/><path d="M1 17h22"/>
      </svg>
    ),
    text: 'Camping ist eine der günstigsten Reiseformen und bietet Kindern viel Freiheit. Feste Stellplätze auf Campingplätzen mit Sanitäranlagen und Spielbereichen sind besonders für Alleinerziehende empfehlenswert – flexibler als ein Hotel, sicherer als Wildcampen.',
  },
  {
    title: 'Städtetrip mit kurzer Anreise',
    image: '/images/alleinerziehende/staedtetrip.jpg',
    fewo: [
      { label: 'Hamburg', term: 'Hamburg, Deutschland' },
      { label: 'Berlin', term: 'Berlin, Deutschland' },
      { label: 'Dresden', term: 'Dresden, Deutschland' },
      { label: 'Wien', term: 'Wien, Österreich' },
      { label: 'Prag', term: 'Prag, Tschechien' },
    ],
    fewoHeading: 'Stadtwohnung bei FeWo-direkt',
    icon: (
      <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <rect x="1" y="3" width="15" height="13" rx="1"/><path d="M16 8h4l3 3v5h-7V8z"/><circle cx="5.5" cy="18.5" r="2.5"/><circle cx="18.5" cy="18.5" r="2.5"/>
      </svg>
    ),
    text: 'Für Kinder ab ca. 5 Jahren eignen sich kurze Städtetrips mit direkter Bahn- oder Busverbindung. Hamburg, Berlin, Dresden, Wien, Prag – viele Städte haben kinderfreundliche Museen, Parks und kurze Wege. Gut planbar, kein langer Anreisetag.',
  },
];

const FAQ_ITEMS = [
  {
    q: 'Welcher Urlaub eignet sich für Alleinerziehende mit Kind?',
    a: 'Besonders geeignet sind Ferienparks mit Kinderangeboten, Bauernhofurlaub, Urlaub an Nord- oder Ostsee sowie All-Inclusive-Resorts mit Kinderbetreuung. Diese Reisearten punkten mit kurzen Wegen, planbarer Struktur und einer sicheren Umgebung – entscheidende Faktoren, wenn man als einzige erwachsene Person die Verantwortung trägt.',
  },
  {
    q: 'Ist All-Inclusive für Alleinerziehende sinnvoll?',
    a: 'All-Inclusive kann für Alleinerziehende sehr praktisch sein: Verpflegung, Unterkunft und Kinderanimation sind gebündelt, das Budget ist kalkulierbar und es gibt keine tägliche Entscheidung über Restaurants oder Ausflüge. Wichtig ist, ein Resort zu wählen, das echte Kinderbetreuung anbietet – dann hat auch der Elternteil gelegentlich Erholung.',
  },
  {
    q: 'Welche Reiseziele sind für Alleinerziehende besonders stressarm?',
    a: 'Stressarm bedeutet: kurze oder einfache Anreise, bekannte Sprache oder touristisch gut erschlossene Ziele, sichere Umgebung und keine komplizierten Transfers. Beliebte stressarme Reiseziele sind die deutsche Nord- und Ostseeküste, Österreich, Südtirol, die Niederlande und Mallorca. Städtetrips mit direkter Bahnanbindung eignen sich gut für Familien mit Kindern ab ca. 5 Jahren.',
  },
  {
    q: 'Wie kann man als Alleinerziehende/r günstig Urlaub machen?',
    a: 'Günstige Optionen sind Camping mit festem Stellplatz, Ferienwohnungen außerhalb der Hauptsaison, Bauernhofurlaub und Ferienparks mit Frühbucherrabatten. Viele Anbieter bieten Einzelkind-Zuschläge, die oft verhandelbar sind. Außerdem lohnt sich die Prüfung, ob staatliche Unterstützungsleistungen für Alleinerziehende genutzt werden können, etwa über Ferienwerk oder ähnliche Organisationen.',
  },
  {
    q: 'Sind Ferienparks für Alleinerziehende geeignet?',
    a: 'Ferienparks sind für Alleinerziehende oft sehr gut geeignet: alles liegt nah beieinander, es gibt gesicherte Spielbereiche, Kinderanimation, Restaurants und Pools auf dem Gelände. Man kann abends die Kinder schlafen legen und ist trotzdem in einer sicheren Umgebung. Besonders Centerparcs, KNAUS-Campingparks und vergleichbare Anlagen sind auf Familien ausgerichtet.',
  },
  {
    q: 'Worauf sollte man bei der Unterkunft achten?',
    a: 'Als Alleinerziehende/r sollte die Unterkunft vor allem praktisch sein: kein Durchgangszimmer für das Kind, eine Küche oder Küchenzeile für spontane Mahlzeiten, Lage in Gehdistanz zu Aktivitäten und nach Möglichkeit kein aufwändiger Check-in-Prozess. Ferienwohnungen bieten meist mehr Flexibilität als Hotelzimmer. Bewertungen anderer Familien geben oft wertvolle Hinweise.',
  },
];

// Ratgeber aus dem Reiseblog: passende Artikel aus dem Admin (Alleinerziehende zuerst),
// sonst diese festen Einträge. Bilder nur aus dem eigenen Speicher.
const BLOG_FALLBACK = [
  {
    slug: 'urlaub-fuer-alleinerziehende-tipps',
    title: 'Urlaub für Alleinerziehende: Tipps für entspannte Reisen mit Kind',
    excerpt: 'Praktische Tipps zu Planung, Budget, Unterkunft, Anreise und stressarmen Reisezielen für Alleinerziehende mit Kind.',
    category: 'Familienurlaub',
    image: '/images/alleinerziehende/nordsee.jpg',
  },
  {
    slug: 'malediven-familienurlaub',
    title: 'Malediven mit Kindern – So klappt der Traumurlaub wirklich',
    excerpt: 'Kinderfreundliche Resorts, sichere Aktivitäten und Tipps zu günstigen Guesthouses – Familienurlaub auf den Malediven ist machbarer als gedacht.',
    category: 'Familienurlaub',
    image: '/images/alleinerziehende/all-inclusive.jpg',
  },
];

async function familyArticles() {
  try {
    const all = await listPublishedBlogArticles();
    const text = a => [a.title, a.category, ...(a.tags ?? [])].join(' ');
    const single = all.filter(a => /alleinerzieh|single[- ]?(mama|papa|eltern)|allein mit kind/i.test(text(a)));
    const family = all.filter(a => !single.includes(a) && /kind|famili/i.test(text(a)));
    const list = [...single, ...family].slice(0, 4).map(a => ({
      slug: a.slug,
      title: a.title,
      excerpt: a.excerpt,
      category: a.category,
      readingTime: a.readingTime,
      image: a.coverImageUrl || a.heroImageUrl || null,
    }));
    return list.length ? list : BLOG_FALLBACK;
  } catch {
    return BLOG_FALLBACK;
  }
}

const PARK_GUIDES = [
  { slug: 'center-parcs', name: 'Center Parcs', color: '#005EB8', tagline: 'Kurzurlaub mit Aqua Mundo' },
  { slug: 'landal',       name: 'Landal GreenParks', color: '#00843D', tagline: 'Natur & Hundeurlaub' },
  { slug: 'roompot',      name: 'Roompot',      color: '#E87722', tagline: 'Küste & Niederlande' },
  { slug: 'topparken',    name: 'TopParken',    color: '#1D6FA4', tagline: 'Kleine ruhige Parks in NL' },
  { slug: 'sunparks',     name: 'Sunparks',     color: '#D97706', tagline: 'Wasserpark in Belgien' },
  { slug: 'eurocamp',     name: 'Eurocamp',     color: '#2E7D32', tagline: 'Mobilheim in ganz Europa' },
  { slug: 'novasol',      name: 'NOVASOL',      color: '#C0392B', tagline: 'Ferienhäuser europaweit' },
];

const PLAN_STEPS = [
  { Icon: MessageCircleQuestion, title: 'Ein paar Fragen', text: 'Alter deines Kindes, Anreise, Budget und was euch wichtig ist.' },
  { Icon: ListChecks, title: 'Passende Reiseideen', text: 'Vorschläge, die zu euch zwei passen – nicht zu einer Durchschnittsfamilie.' },
  { Icon: HeartHandshake, title: 'Entspannt entscheiden', text: 'Kosten, Reisezeit und Tipps auf einen Blick, gebucht wird beim Anbieter.' },
];

const HERO_CHIPS = ['Kurze Anreise', 'Kinderfreundlich', 'Budget im Blick'];

export default async function AlleinerziehendePage() {
  const heroFocus = await getHeroFocus('alleinerziehende');
  // FeWo-direkt (CJ): nur mit aktiver PID im Admin
  const fewoPid = await getActiveProviderId('fewodirekt');
  const fewoUrl = fewoPid ? fewoDirektUrl(fewoPid) : null;
  const articles = await familyArticles();
  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
      <style>{CSS}</style>
      <Header />
      <main className="ae">

        {/* ── 1. HERO ──────────────────────────────────────────────────────────── */}
        <section className="hero-full hero-fade" style={{
          ...focusStyle(heroFocus),
          '--hero-fade-rgb': '248 250 255',
          '--hero-fade-h': 'clamp(140px, 16vw, 240px)',
          position: 'relative',
          paddingTop: 'clamp(100px, 12vw, 160px)',
          paddingBottom: 'clamp(70px, 9vw, 110px)',
          overflow: 'hidden',
          minHeight: 'clamp(540px, 72vh, 780px)',
          display: 'flex',
          alignItems: 'center',
        }}>
          <Image
            src="/images/urlaub-fuer-alleinerziehende-hero.jpg"
            alt="Urlaub für Alleinerziehende mit Kind"
            fill
            priority
            sizes="100vw"
            className="hero-focus-img"
            style={{ objectFit: 'cover' }}
          />
          <div aria-hidden="true" className="ae-hero-shade" style={{
            position: 'absolute', inset: 0,
            background: 'linear-gradient(90deg, rgba(8,25,45,0.62) 0%, rgba(8,25,45,0.40) 38%, rgba(8,25,45,0.04) 100%)',
            zIndex: 1,
          }} />
          <Container style={{ position: 'relative', zIndex: 2, width: '100%' }}>
            <div style={{ maxWidth: '640px' }}>
              <div className="ae-hero-badge">
                <Sparkles size={13} strokeWidth={2.4} aria-hidden="true" />
                <span>Reisen mit Kind</span>
              </div>
              <h1 className="ae-hero-title">
                Urlaub für <span>Alleinerziehende</span> mit Kind
              </h1>
              <p className="ae-hero-text">
                Finde Reiseideen, die zu deinem Alltag passen: bezahlbar, kinderfreundlich, sicher und ohne unnötigen Planungsstress.
              </p>
              <div className="ae-hero-actions">
                <a href="/urlaub-fuer-alleinerziehende/planen" className="ae-btn ae-btn-primary">
                  Urlaub mit Kind planen <ArrowRight size={16} strokeWidth={2.5} aria-hidden="true" />
                </a>
                <a href="#reiseideen" className="ae-btn ae-btn-ghost">Reiseideen ansehen</a>
              </div>
              <ul className="ae-hero-chips">
                {HERO_CHIPS.map(c => (
                  <li key={c}><Check size={13} strokeWidth={3} aria-hidden="true" />{c}</li>
                ))}
              </ul>
            </div>
          </Container>
        </section>

        {/* ── 2. SO HILFT DIR APEAROUND ───────────────────────────────────────── */}
        <section className="ae-steps-wrap">
          <Container>
            <div className="ae-steps">
              <div className="ae-steps-head">
                <p className="ae-eyebrow">In wenigen Minuten zum Plan</p>
                <h2 className="ae-h2 ae-h2-sm">So findest du euren Urlaub</h2>
              </div>
              <ol className="ae-steps-list">
                {PLAN_STEPS.map(({ Icon, title, text }, i) => (
                  <li key={title} className="ae-step">
                    <span className="ae-step-icon"><Icon size={20} strokeWidth={2} aria-hidden="true" /><b>{i + 1}</b></span>
                    <span>
                      <strong>{title}</strong>
                      <span>{text}</span>
                    </span>
                  </li>
                ))}
              </ol>
              <a href="/urlaub-fuer-alleinerziehende/planen" className="ae-btn ae-btn-primary ae-steps-cta">
                Jetzt starten <ArrowRight size={16} strokeWidth={2.5} aria-hidden="true" />
              </a>
            </div>
          </Container>
        </section>

        {/* ── 3. REISEARTEN ────────────────────────────────────────────────────── */}
        <section id="reiseideen" className="ae-sec ae-bg-soft">
          <Container>
            <div className="ae-head ae-center">
              <p className="ae-eyebrow">Urlaubsarten</p>
              <h2 className="ae-h2">Passende Reisearten für Alleinerziehende mit Kind</h2>
              <p className="ae-lead">Nicht jede Reiseart ist gleich gut geeignet. Diese sechs Varianten funktionieren erfahrungsgemäß gut, wenn man allein mit Kind unterwegs ist.</p>
            </div>
            <div className="ae-types">
              {TRAVEL_TYPES.map(t => (
                <article key={t.title} className="ae-type">
                  <div className="ae-type-img">
                    <Image src={t.image} alt={t.title} fill sizes="(max-width: 700px) 100vw, (max-width: 1100px) 50vw, 380px" style={{ objectFit: 'cover' }} />
                    <span className="ae-type-icon" aria-hidden="true">{t.icon}</span>
                  </div>
                  <div className="ae-type-body">
                    <h3>{t.title}</h3>
                    <p>{t.text}</p>
                    {t.href && (
                      <Link href={t.href} className="ae-link">{t.linkLabel} <ArrowRight size={14} strokeWidth={2.5} aria-hidden="true" /></Link>
                    )}
                    {fewoPid && t.fewo && (
                      <FewoDirektChips
                        heading={t.fewoHeading}
                        links={t.fewo.map(f => ({ label: f.label, url: fewoDirektSearchUrl(fewoPid, f.term) }))}
                      />
                    )}
                  </div>
                </article>
              ))}
            </div>
          </Container>
        </section>

        {/* ── 4. RATGEBER AUS DEM REISEBLOG (untereinander) ───────────────────── */}
        <section className="ae-sec">
          <Container>
            <div className="ae-narrow">
              <div className="ae-head">
                <p className="ae-eyebrow">Reiseblog</p>
                <h2 className="ae-h2">Ratgeber für deine Planung</h2>
                <p className="ae-lead">Diese Artikel helfen dir, den Urlaub mit Kind entspannter, günstiger und besser vorbereitet zu planen.</p>
              </div>
              <div className="ae-posts">
                {articles.map((a, i) => (
                  <Link key={a.slug} href={`/reiseblog/${a.slug}`} className="ae-post">
                    <span className="ae-post-img">
                      {a.image
                        ? <img src={a.image} alt={a.title || ''} loading="lazy" />
                        : <img src={TRAVEL_TYPES[i % TRAVEL_TYPES.length].image} alt={a.title || ''} loading="lazy" />}
                    </span>
                    <span className="ae-post-body">
                      <span className="ae-post-meta">
                        {a.category && <span className="ae-chip">{a.category}</span>}
                        {a.readingTime && <span className="ae-post-time"><Clock size={12} strokeWidth={2.2} aria-hidden="true" />{a.readingTime}</span>}
                      </span>
                      <span className="ae-post-title">{a.title}</span>
                      {a.excerpt && <span className="ae-post-text">{a.excerpt}</span>}
                      <span className="ae-link">Ratgeber lesen <ArrowRight size={14} strokeWidth={2.5} aria-hidden="true" /></span>
                    </span>
                  </Link>
                ))}
              </div>
              <div className="ae-center" style={{ marginTop: '28px' }}>
                <Link href="/reiseblog" className="ae-btn ae-btn-soft">
                  Alle Ratgeber im Reiseblog <ArrowRight size={15} strokeWidth={2.5} aria-hidden="true" />
                </Link>
              </div>
              {fewoUrl && (
                <div style={{ marginTop: '40px' }}>
                  <FewoDirektCard
                    variant="banner"
                    url={fewoUrl}
                    title="Ferienwohnung statt Hotelzimmer?"
                    text="Eigene Küche, ein eigener Schlafbereich für dein Kind und kein Frühstücksbuffet-Stress: Gerade allein mit Kind ist eine Ferienwohnung oft entspannter. Passende Unterkünfte findest du bei FeWo-direkt."
                  />
                </div>
              )}
            </div>
          </Container>
        </section>

        {/* ── 5. REALITÄT & ANSATZ ─────────────────────────────────────────────── */}
        <section className="ae-sec ae-bg-soft">
          <Container>
            <div className="ae-head ae-center">
              <p className="ae-eyebrow">Die Realität</p>
              <h2 className="ae-h2">Warum Urlaub für Alleinerziehende oft anspruchsvoller ist</h2>
              <p className="ae-lead">Wer als alleinerziehende Person mit Kind verreist, trägt die komplette Organisation allein. Keine zweite Person, die mal kurz übernimmt, beim Koffer tragen hilft oder das Kind beschäftigt, während man sich kurz hinsetzt. Das ist kein Mitleid – das ist schlicht die Ausgangslage, die gute Reiseplanung berücksichtigen muss.</p>
            </div>
            <div className="ae-compare">
              <div className="ae-col ae-col-plain">
                <h3>Das ist allein schwieriger</h3>
                <ul>
                  {PROBLEM_POINTS.map(({ Icon, label, text }) => (
                    <li key={label}>
                      <span className="ae-col-icon"><Icon size={17} strokeWidth={2} aria-hidden="true" /></span>
                      <span><strong>{label}</strong>{text}</span>
                    </li>
                  ))}
                </ul>
              </div>
              <div className="ae-col ae-col-good">
                <p className="ae-eyebrow">Unser Ansatz</p>
                <h3>Darauf achtet ApeAround bei Reiseideen für Alleinerziehende</h3>
                <ul>
                  {BENEFIT_POINTS.map(p => (
                    <li key={p.label}>
                      <span className="ae-col-icon"><Check size={16} strokeWidth={3} aria-hidden="true" /></span>
                      <span><strong>{p.label}</strong>{p.text}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </Container>
        </section>

        {/* ── 6. FERIENPARKS ───────────────────────────────────────────────────── */}
        <section className="ae-sec">
          <Container>
            <div className="ae-parks">
              <div className="ae-parks-intro">
                <p className="ae-eyebrow">Ferienparks &amp; Familienunterkünfte</p>
                <h2 className="ae-h2">Ferienparks für Alleinerziehende: Ratgeber &amp; Vergleich</h2>
                <p className="ae-lead">Center Parcs, Landal, Roompot &amp; Co. – ehrliche Einschätzungen, welcher Anbieter sich wirklich für Alleinerziehende eignet. Keine Werbetexte, sondern Ratgeber mit Vorteilen, Nachteilen und Tipps.</p>
                <Link href="/urlaub-fuer-alleinerziehende/ferienparks-vergleich" className="ae-btn ae-btn-dark">
                  Alle Ferienparks vergleichen <ArrowRight size={15} strokeWidth={2.5} aria-hidden="true" />
                </Link>
              </div>
              <div className="ae-park-grid">
                {PARK_GUIDES.map(({ slug, name, color, tagline }) => (
                  <Link key={slug} href={`/urlaub-fuer-alleinerziehende/${slug}`} className="ae-park" style={{ '--c': color }}>
                    <span className="ae-park-name">{name}</span>
                    <span className="ae-park-tag">{tagline}</span>
                    <span className="ae-park-link">Ratgeber lesen <ArrowRight size={12} strokeWidth={2.5} aria-hidden="true" /></span>
                  </Link>
                ))}
              </div>
            </div>
          </Container>
        </section>

        {/* ── 7. EHRLICHE EINSCHÄTZUNG + CTA ───────────────────────────────────── */}
        <section id="alleinerziehend" className="ae-cta">
          <Container>
            <div className="ae-cta-grid">
              <div>
                <p className="ae-eyebrow ae-eyebrow-light">Ehrliche Einschätzung</p>
                <h2 className="ae-h2 ae-h2-light">Nicht jedes Reiseziel passt zu jeder Familie</h2>
                <p>Was für eine Familie mit zwei Erwachsenen entspannend ist, kann für eine alleinerziehende Person mit Kleinkind anstrengend sein – und umgekehrt. Alter des Kindes, eigenes Budget, verfügbare Urlaubszeit, Anreiseweg und gewünschter Komfortgrad spielen alle eine entscheidende Rolle.</p>
                <p>Genau deshalb fragt unser Reiseplaner gezielt nach eurer Situation: Statt allgemeiner Listen bekommst du Vorschläge, die zu deiner konkreten Situation passen – nicht zu einer Durchschnittsfamilie.</p>
              </div>
              <div className="ae-cta-card">
                <span className="ae-cta-icon"><Sparkles size={24} strokeWidth={1.9} aria-hidden="true" /></span>
                <h3>Lass ApeAround passende Reiseideen für dich finden</h3>
                <p>Beantworte wenige Fragen und erhalte Reisevorschläge, die besser zu dir, deinem Kind und eurem Budget passen.</p>
                <a href="/urlaub-fuer-alleinerziehende/planen" className="ae-btn ae-btn-primary">
                  Urlaub mit Kind planen <ArrowRight size={16} strokeWidth={2.5} aria-hidden="true" />
                </a>
                <span className="ae-cta-note">Kostenlos und unverbindlich</span>
              </div>
            </div>
          </Container>
        </section>

        {/* ── 8. FAQ ───────────────────────────────────────────────────────────── */}
        <section className="ae-sec ae-bg-soft">
          <Container>
            <div className="ae-narrow">
              <div className="ae-head ae-center">
                <p className="ae-eyebrow">Häufige Fragen</p>
                <h2 className="ae-h2">Fragen zu Urlaub für Alleinerziehende</h2>
              </div>
              <div className="ae-faq">
                {FAQ_ITEMS.map((item, i) => (
                  <details key={item.q} open={i === 0}>
                    <summary>
                      <h3>{item.q}</h3>
                      <ChevronDown size={18} strokeWidth={2.4} aria-hidden="true" />
                    </summary>
                    <p>{item.a}</p>
                  </details>
                ))}
              </div>
            </div>
          </Container>
        </section>

      </main>
      <Footer />
    </>
  );
}

const HEAD = 'var(--font-heading, "Poppins", system-ui, sans-serif)';
const CSS = `
.ae{background:#F8FAFF}
.ae-eyebrow{margin:0 0 10px;font-family:${HEAD};font-size:12px;font-weight:700;letter-spacing:.12em;text-transform:uppercase;color:#0EA5E9}
.ae-eyebrow-light{color:#7DD3FC}
.ae-h2{margin:0 0 14px;font-family:${HEAD};font-size:clamp(24px,3.4vw,38px);font-weight:800;line-height:1.18;letter-spacing:-.02em;color:#0F172A}
.ae-h2-sm{font-size:clamp(20px,2.4vw,26px);margin:0}
.ae-h2-light{color:#fff}
.ae-lead{margin:0;font-size:clamp(15px,1.6vw,17px);line-height:1.7;color:#475569}
.ae-head{margin-bottom:clamp(28px,4vw,44px)}
.ae-center{text-align:center}
.ae-center .ae-lead{max-width:720px;margin:0 auto}
.ae-narrow{max-width:920px;margin:0 auto}
.ae-sec{padding:clamp(56px,8vw,96px) 0;background:#fff}
.ae-bg-soft{background:#F8FAFF}
.ae-link{display:inline-flex;align-items:center;gap:6px;font-family:${HEAD};font-size:13.5px;font-weight:700;color:#0284C7;text-decoration:none}

.ae-btn{display:inline-flex;align-items:center;justify-content:center;gap:8px;min-height:48px;padding:12px 24px;border-radius:14px;font-family:${HEAD};font-size:15px;font-weight:700;text-decoration:none;white-space:nowrap;transition:transform .15s,box-shadow .15s,background .15s}
.ae-btn:hover{transform:translateY(-1px)}
.ae-btn-primary{background:linear-gradient(135deg,#0EA5E9 0%,#06B6D4 100%);color:#fff;box-shadow:0 8px 26px rgba(14,165,233,.38)}
.ae-btn-ghost{background:rgba(255,255,255,.10);border:1.5px solid rgba(255,255,255,.28);color:#F1F5F9;backdrop-filter:blur(6px)}
.ae-btn-soft{background:#F0F9FF;border:1.5px solid #BAE6FD;color:#0369A1;font-size:14px}
.ae-btn-dark{background:#0F172A;color:#fff;font-size:14px;margin-top:22px}
@media (max-width:480px){.ae-btn{width:100%}}

.ae-hero-badge{display:inline-flex;align-items:center;gap:8px;padding:6px 16px;border-radius:40px;margin-bottom:22px;background:rgba(12,26,58,.55);border:1px solid rgba(56,189,248,.55);backdrop-filter:blur(6px);color:#BAE6FD;font-family:${HEAD};font-size:12px;font-weight:700;letter-spacing:.1em;text-transform:uppercase}
.ae-hero-badge svg{color:#38BDF8}
.ae-hero-title{margin:0 0 18px;font-family:${HEAD};font-size:clamp(32px,5.4vw,60px);font-weight:900;line-height:1.08;letter-spacing:-.03em;color:#fff;text-shadow:0 2px 20px rgba(0,0,0,.45)}
.ae-hero-title span{background:linear-gradient(135deg,#38BDF8 0%,#22D3EE 100%);-webkit-background-clip:text;background-clip:text;color:transparent}
.ae-hero-text{margin:0 0 30px;max-width:520px;font-size:clamp(15px,1.8vw,18px);line-height:1.7;color:#E2E8F0;text-shadow:0 1px 12px rgba(0,0,0,.35)}
.ae-hero-actions{display:flex;flex-wrap:wrap;gap:12px}
.ae-hero-chips{display:flex;flex-wrap:wrap;gap:8px;margin:22px 0 0;padding:0;list-style:none}
.ae-hero-chips li{display:inline-flex;align-items:center;gap:6px;padding:6px 12px;border-radius:999px;background:rgba(15,23,42,.55);border:1px solid rgba(255,255,255,.22);backdrop-filter:blur(6px);color:#fff;font-size:13px;font-weight:600}
.ae-hero-chips svg{color:#4ADE80}
@media (max-width:700px){.ae-hero-shade{background:linear-gradient(180deg,rgba(8,25,45,.45) 0%,rgba(8,25,45,.62) 55%,rgba(8,25,45,.70) 100%)!important}}

.ae-steps-wrap{background:transparent;padding:1px 0 clamp(8px,2vw,16px);position:relative;z-index:3}
.ae-steps{margin-top:-56px;display:grid;grid-template-columns:1fr;gap:18px;padding:clamp(20px,3vw,28px);border-radius:24px;background:#fff;border:1px solid #E2E8F0;box-shadow:0 18px 50px rgba(15,23,42,.10)}
.ae-steps-list{display:grid;grid-template-columns:1fr;gap:14px;margin:0;padding:0;list-style:none}
.ae-step{display:flex;gap:12px;align-items:flex-start}
.ae-step>span:last-child{display:flex;flex-direction:column;gap:2px;font-size:13.5px;line-height:1.55;color:#64748B}
.ae-step strong{font-family:${HEAD};font-size:15px;color:#0F172A}
.ae-step-icon{position:relative;width:44px;height:44px;flex-shrink:0;border-radius:14px;background:#E0F2FE;color:#0284C7;display:flex;align-items:center;justify-content:center}
.ae-step-icon b{position:absolute;top:-6px;right:-6px;width:20px;height:20px;border-radius:50%;background:#0EA5E9;color:#fff;font-size:11px;display:flex;align-items:center;justify-content:center;border:2px solid #fff}
.ae-steps-cta{justify-self:start}
@media (min-width:980px){
  .ae-steps{grid-template-columns:1fr auto;align-items:center;gap:20px 28px;padding:28px 32px}
  .ae-steps-list{grid-column:1 / -1;grid-row:2;grid-template-columns:repeat(3,1fr);gap:28px;padding-top:20px;border-top:1px solid #F1F5F9}
  .ae-steps-cta{grid-column:2;grid-row:1}
}
@media (min-width:640px) and (max-width:979px){.ae-steps-list{grid-template-columns:repeat(3,1fr)}}

.ae-types{display:grid;grid-template-columns:1fr;gap:20px}
@media (min-width:700px){.ae-types{grid-template-columns:repeat(2,1fr)}}
@media (min-width:1100px){.ae-types{grid-template-columns:repeat(3,1fr);gap:24px}}
.ae-type{display:flex;flex-direction:column;border-radius:22px;overflow:hidden;background:#fff;border:1px solid #E2E8F0;box-shadow:0 4px 18px rgba(15,23,42,.06);transition:box-shadow .2s,transform .2s}
.ae-type:hover{box-shadow:0 16px 40px rgba(15,23,42,.10);transform:translateY(-2px)}
.ae-type-img{position:relative;aspect-ratio:16/10;background:#E2E8F0}
.ae-type-icon{position:absolute;left:16px;bottom:-20px;width:44px;height:44px;border-radius:14px;background:#fff;color:#0284C7;display:flex;align-items:center;justify-content:center;box-shadow:0 8px 20px rgba(15,23,42,.14);z-index:1}
.ae-type-icon svg{width:21px;height:21px}
.ae-type-body{display:flex;flex-direction:column;gap:8px;padding:30px 22px 22px;flex:1}
.ae-type-body h3{margin:0;font-family:${HEAD};font-size:18px;font-weight:800;line-height:1.3;color:#0F172A}
.ae-type-body p{margin:0;font-size:14.5px;line-height:1.7;color:#64748B;flex:1}
.ae-type-body .ae-link{margin-top:6px}

.ae-posts{display:flex;flex-direction:column;gap:16px}
.ae-post{display:grid;grid-template-columns:1fr;border-radius:20px;overflow:hidden;background:#fff;border:1px solid #E2E8F0;box-shadow:0 4px 18px rgba(15,23,42,.05);text-decoration:none;color:inherit;transition:box-shadow .2s,border-color .2s}
.ae-post:hover{box-shadow:0 14px 36px rgba(15,23,42,.10);border-color:#BAE6FD}
.ae-post-img{position:relative;display:block;aspect-ratio:16/9;background:#E2E8F0}
.ae-post-img img{position:absolute;inset:0;width:100%;height:100%;object-fit:cover}
.ae-post-body{display:flex;flex-direction:column;gap:8px;padding:18px 20px 20px}
.ae-post-meta{display:flex;flex-wrap:wrap;align-items:center;gap:10px}
.ae-chip{display:inline-block;padding:3px 10px;border-radius:999px;background:#FFF1F2;border:1px solid #FECDD3;color:#BE123C;font-family:${HEAD};font-size:10.5px;font-weight:700;letter-spacing:.05em;text-transform:uppercase}
.ae-post-time{display:inline-flex;align-items:center;gap:4px;font-size:12px;color:#94A3B8}
.ae-post-title{font-family:${HEAD};font-size:clamp(16px,1.9vw,19px);font-weight:800;line-height:1.35;color:#0F172A}
.ae-post-text{font-size:14.5px;line-height:1.65;color:#64748B;display:-webkit-box;-webkit-line-clamp:3;-webkit-box-orient:vertical;overflow:hidden}
.ae-post .ae-link{margin-top:4px}
@media (max-width:699px){
  .ae-post{grid-template-columns:104px 1fr}
  .ae-post-img{aspect-ratio:auto;min-height:100%}
  .ae-post-body{padding:14px 14px 14px 16px;gap:6px}
  .ae-post-text{-webkit-line-clamp:2;font-size:13.5px}
  .ae-post .ae-link{display:none}
}
@media (min-width:700px){
  .ae-post{grid-template-columns:260px 1fr}
  .ae-post-img{aspect-ratio:auto;min-height:170px}
  .ae-post-body{padding:22px 26px;justify-content:center}
}

.ae-compare{display:grid;grid-template-columns:1fr;gap:20px}
@media (min-width:900px){.ae-compare{grid-template-columns:1fr 1fr;gap:24px}}
.ae-col{border-radius:24px;padding:clamp(22px,3vw,32px)}
.ae-col h3{margin:0 0 18px;font-family:${HEAD};font-size:clamp(18px,2vw,21px);font-weight:800;line-height:1.3;color:#0F172A}
.ae-col ul{display:flex;flex-direction:column;gap:14px;margin:0;padding:0;list-style:none}
.ae-col li{display:flex;gap:12px;align-items:flex-start;font-size:14px;line-height:1.6;color:#64748B}
.ae-col li strong{display:block;font-family:${HEAD};font-size:14.5px;color:#0F172A;margin-bottom:1px}
.ae-col-icon{width:36px;height:36px;flex-shrink:0;border-radius:11px;display:flex;align-items:center;justify-content:center}
.ae-col-plain{background:#fff;border:1px solid #E2E8F0}
.ae-col-plain .ae-col-icon{background:#F1F5F9;color:#64748B}
.ae-col-good{background:linear-gradient(160deg,#ECFEFF 0%,#F0F9FF 60%,#fff 100%);border:1.5px solid #A5F3FC;box-shadow:0 12px 32px rgba(14,165,233,.10)}
.ae-col-good .ae-col-icon{background:#0EA5E9;color:#fff}

.ae-parks{display:grid;grid-template-columns:1fr;gap:28px;align-items:start}
@media (min-width:980px){.ae-parks{grid-template-columns:minmax(0,5fr) minmax(0,7fr);gap:48px}}
.ae-park-grid{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:12px}
@media (max-width:420px){.ae-park-grid{grid-template-columns:1fr}}
.ae-park{position:relative;display:flex;flex-direction:column;gap:4px;padding:16px 16px 16px 20px;border-radius:16px;background:#fff;border:1px solid #E2E8F0;text-decoration:none;overflow:hidden;transition:box-shadow .2s,border-color .2s}
.ae-park::before{content:'';position:absolute;left:0;top:0;bottom:0;width:5px;background:var(--c)}
.ae-park:hover{box-shadow:0 10px 26px rgba(15,23,42,.08);border-color:color-mix(in srgb,var(--c) 40%,#E2E8F0)}
.ae-park-name{font-family:${HEAD};font-size:15px;font-weight:800;color:#0F172A}
.ae-park-tag{font-size:13px;color:#64748B;line-height:1.45}
.ae-park-link{display:inline-flex;align-items:center;gap:4px;margin-top:6px;font-size:12px;font-weight:700;color:var(--c)}

.ae-cta{position:relative;overflow:hidden;padding:clamp(56px,8vw,96px) 0;background:radial-gradient(circle at 85% 15%,rgba(14,165,233,.35) 0%,transparent 45%),radial-gradient(circle at 10% 90%,rgba(139,92,246,.22) 0%,transparent 45%),linear-gradient(135deg,#0F172A 0%,#12324A 100%)}
.ae-cta-grid{display:grid;grid-template-columns:1fr;gap:28px;align-items:center}
@media (min-width:980px){.ae-cta-grid{grid-template-columns:minmax(0,7fr) minmax(0,5fr);gap:56px}}
.ae-cta-grid>div>p{margin:0 0 14px;font-size:15.5px;line-height:1.75;color:#CBD5E1}
.ae-cta-card{display:flex;flex-direction:column;align-items:flex-start;gap:12px;padding:clamp(22px,3vw,30px);border-radius:24px;background:rgba(255,255,255,.07);border:1px solid rgba(255,255,255,.14);backdrop-filter:blur(8px)}
.ae-cta-card h3{margin:0;font-family:${HEAD};font-size:clamp(19px,2.2vw,23px);font-weight:800;line-height:1.3;color:#fff}
.ae-cta-card p{margin:0;font-size:14.5px;line-height:1.65;color:#CBD5E1}
.ae-cta-card .ae-btn{margin-top:6px}
.ae-cta-icon{width:48px;height:48px;border-radius:15px;background:rgba(14,165,233,.22);border:1px solid rgba(56,189,248,.45);color:#7DD3FC;display:flex;align-items:center;justify-content:center}
.ae-cta-note{font-size:12px;color:#94A3B8}

.ae-faq{display:flex;flex-direction:column;gap:12px}
.ae-faq details{border-radius:16px;background:#fff;border:1px solid #E2E8F0;transition:box-shadow .2s,border-color .2s}
.ae-faq details[open]{border-color:#BAE6FD;box-shadow:0 10px 28px rgba(15,23,42,.06)}
.ae-faq summary{display:flex;align-items:center;justify-content:space-between;gap:14px;padding:18px 22px;cursor:pointer;list-style:none;min-height:48px}
.ae-faq summary::-webkit-details-marker{display:none}
.ae-faq summary h3{margin:0;font-family:${HEAD};font-size:15.5px;font-weight:700;line-height:1.4;color:#0F172A}
.ae-faq summary svg{flex-shrink:0;color:#0EA5E9;transition:transform .2s}
.ae-faq details[open] summary svg{transform:rotate(180deg)}
.ae-faq details p{margin:0;padding:0 22px 20px;font-size:14.5px;line-height:1.75;color:#475569}
`;
