import { SITE_URL } from '@/lib/site-config';
import { listPublishedDestinations } from '@/repositories/destinations-cms';
import { listPublishedBlogArticles } from '@/repositories/blog-cms';

// llms.txt – kurze Übersicht für KI-Suchen (ChatGPT, Claude, Perplexity …), siehe llmstxt.org.
// Bewusst ohne Partnermarken (z. B. Expedia-Regel 5.1.7: keine Marken in Meta-Angaben).
export const revalidate = 3600;

const SECTIONS: [string, string, string][] = [
  ['/#reiseplaner', 'Reisefinder', 'Ein paar Fragen zu Stimmung, Reisezeit, Dauer und Budget – danach drei passende Reiseziele mit Reiseprofil, Kostenüberblick, Reiseplan und Packliste.'],
  ['/reiseziele', 'Reiseziele', 'Reiseführer zu Zielen in Europa und weltweit: beste Reisezeit, Highlights, Insider-Tipps, Anreise und Kosten.'],
  ['/reiseblog', 'Reiseblog', 'Ratgeber und Reiseberichte, u. a. zu Familienurlaub, Städtetrips, Strand- und Naturreisen.'],
  ['/urlaub-fuer-alleinerziehende', 'Urlaub für Alleinerziehende', 'Reiseideen für Eltern, die allein mit Kind verreisen – mit eigenem Reiseplaner (/urlaub-fuer-alleinerziehende/planen) und Ferienpark-Ratgebern.'],
  ['/ferienparks', 'Ferienparks', 'Park-Finder mit Karte für Ferienparks in Deutschland, den Niederlanden und Belgien, mit Vergleich und Fahrzeiten.'],
  ['/campingurlaub', 'Campingurlaub', 'Camping-Arten, Packliste und Tipps für Campingurlaub mit Zelt, Mobilheim oder Stellplatz.'],
  ['/wohnmobil-mieten', 'Wohnmobil mieten', 'Ratgeber zum Wohnmobil mieten: schönste Mietländer, Checkliste für die Abholung und Tipps vor der Buchung.'],
  ['/mietwagen', 'Mietwagen', 'Tipps und Vergleich für Mietwagen im Urlaub.'],
  ['/koffer-gepaeck', 'Koffer & Gepäck', 'Handgepäck-Maße, Koffer-Tipps und Packliste.'],
  ['/motorradurlaub', 'Motorradurlaub', 'Ideen und Planer für Motorradreisen.'],
  ['/inspiration', 'Reise-Inspiration', 'Reiseideen nach Jahreszeit, Reiseart und Region.'],
];

export async function GET() {
  const [destinations, articles] = await Promise.all([
    listPublishedDestinations({ cdn: false }).catch(() => []),
    listPublishedBlogArticles({ limit: 40 }).catch(() => []),
  ]);

  const lines: string[] = [
    '# ApeAround',
    '',
    '> ApeAround (apearound.de) ist eine kostenlose deutschsprachige Reiseplattform. Ein Reisefinder schlägt nach wenigen Fragen passende Reiseziele vor; dazu gibt es Reiseführer, einen Reiseblog und Ratgeber zu Ferienhäusern und Ferienwohnungen, Ferienparks, Camping, Wohnmobil mieten und Urlaub für Alleinerziehende.',
    '',
    'ApeAround ist kein Reisebüro und verkauft keine Reisen. Gebucht wird direkt bei Buchungsportalen und Reiseanbietern. ApeAround finanziert sich über Partnerlinks (Affiliate-Links, auf der Website als „Anzeige“ gekennzeichnet); für Reisende ändert sich am Preis nichts. Die Auswahl der Reiseziele im Reisefinder richtet sich nach den Angaben der Nutzer, nicht nach Provisionen. Kosten und Reisedaten sind unverbindliche Richtwerte.',
    '',
    '## Bereiche',
    '',
    ...SECTIONS.map(([path, title, text]) => `- [${title}](${SITE_URL}${path}): ${text}`),
  ];

  if (destinations.length) {
    lines.push('', '## Reiseziele', '');
    for (const d of destinations as { slug?: string; name?: string; country?: string }[]) {
      if (!d?.slug || !d?.name) continue;
      lines.push(`- [${d.name}](${SITE_URL}/reiseziele/${d.slug})${d.country && d.country !== d.name ? `: ${d.country}` : ''}`);
    }
  }

  if (articles.length) {
    lines.push('', '## Reiseblog', '');
    for (const a of articles as { slug?: string; title?: string }[]) {
      if (!a?.slug || !a?.title) continue;
      lines.push(`- [${a.title}](${SITE_URL}/reiseblog/${a.slug})`);
    }
  }

  lines.push(
    '',
    '## Über ApeAround',
    '',
    `- [Über uns](${SITE_URL}/ueber-uns)`,
    `- [Affiliate-Hinweis](${SITE_URL}/affiliate-hinweis): wie sich ApeAround finanziert`,
    `- [Impressum](${SITE_URL}/impressum)`,
    `- [Datenschutz](${SITE_URL}/datenschutz)`,
    `- [Instagram](https://www.instagram.com/apearound.de/)`,
    '',
  );

  return new Response(lines.join('\n'), {
    headers: {
      'Content-Type': 'text/plain; charset=utf-8',
      'Cache-Control': 'public, max-age=3600, s-maxage=3600',
    },
  });
}
