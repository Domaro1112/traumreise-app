// ─────────────────────────────────────────────────────────────────────────────
// Sitemap für Suchmaschinen (/sitemap.xml)
// Feste Seiten plus alles, was im Admin veröffentlicht ist: Blogartikel,
// Reiseziele, Creator-Profile und -Inhalte. Ferienpark-Seiten aus der Konfiguration.
// Seiten mit noindex (Reisefinder, Planer, Ergebnisse) stehen bewusst nicht drin.
// ─────────────────────────────────────────────────────────────────────────────

import { SITE_URL } from '@/lib/site-config';
import { createServerClient } from '@/lib/supabase/server';
import { getAllParkSlugs } from '@/lib/single-parent-park-pages';

export const revalidate = 3600; // stündlich neu aufbauen

const STATIC_ROUTES = [
  { path: '',                                              priority: 1.0, changeFrequency: 'weekly' },
  { path: '/reiseziele',                                   priority: 0.9, changeFrequency: 'weekly' },
  { path: '/reiseblog',                                    priority: 0.9, changeFrequency: 'weekly' },
  { path: '/inspiration',                                  priority: 0.8, changeFrequency: 'weekly' },
  { path: '/mietwagen',                                    priority: 0.8, changeFrequency: 'monthly' },
  { path: '/campingurlaub',                                priority: 0.8, changeFrequency: 'monthly' },
  { path: '/koffer-gepaeck',                               priority: 0.7, changeFrequency: 'monthly' },
  { path: '/ferienparks',                                  priority: 0.8, changeFrequency: 'weekly' },
  { path: '/motorradurlaub',                               priority: 0.8, changeFrequency: 'monthly' },
  { path: '/urlaub-fuer-alleinerziehende',                 priority: 0.8, changeFrequency: 'monthly' },
  { path: '/urlaub-fuer-alleinerziehende/ferienparks-vergleich', priority: 0.7, changeFrequency: 'monthly' },
  { path: '/so-funktionierts',                             priority: 0.6, changeFrequency: 'monthly' },
  { path: '/ueber-uns',                                    priority: 0.5, changeFrequency: 'monthly' },
  { path: '/partner-werden',                               priority: 0.5, changeFrequency: 'monthly' },
  { path: '/creator-werden',                               priority: 0.5, changeFrequency: 'monthly' },
  { path: '/kontakt',                                      priority: 0.4, changeFrequency: 'yearly' },
  { path: '/impressum',                                    priority: 0.2, changeFrequency: 'yearly' },
  { path: '/datenschutz',                                  priority: 0.2, changeFrequency: 'yearly' },
  { path: '/agb',                                          priority: 0.2, changeFrequency: 'yearly' },
  { path: '/affiliate-hinweis',                            priority: 0.2, changeFrequency: 'yearly' },
];

const CONTENT_PATH = { guide: 'reiseguides', tip: 'reisetipps', route: 'reiserouten' };

const date = (...values) => {
  const v = values.find(Boolean);
  const d = v ? new Date(v) : null;
  return d && !Number.isNaN(d.getTime()) ? d : new Date();
};

async function rows(table, columns, filter) {
  try {
    const supabase = createServerClient();
    let q = supabase.from(table).select(columns).eq('status', 'published');
    if (filter) q = filter(q);
    const { data, error } = await q;
    return error || !data ? [] : data;
  } catch {
    return [];
  }
}

export default async function sitemap() {
  const now = new Date();

  const [articles, destinations, creators, contents] = await Promise.all([
    rows('blog_articles', 'slug, updated_at, published_at'),
    rows('destinations', 'slug, updated_at, published_at'),
    rows('creator_profiles', 'slug, updated_at'),
    rows('creator_submissions', 'slug, type, updated_at'),
  ]);

  return [
    ...STATIC_ROUTES.map(r => ({ url: `${SITE_URL}${r.path}`, lastModified: now, changeFrequency: r.changeFrequency, priority: r.priority })),

    ...articles.filter(a => a.slug).map(a => ({
      url: `${SITE_URL}/reiseblog/${a.slug}`, lastModified: date(a.updated_at, a.published_at), changeFrequency: 'monthly', priority: 0.8,
    })),

    ...destinations.filter(d => d.slug).map(d => ({
      url: `${SITE_URL}/reiseziele/${d.slug}`, lastModified: date(d.updated_at, d.published_at), changeFrequency: 'monthly', priority: 0.8,
    })),

    ...getAllParkSlugs().map(slug => ({
      url: `${SITE_URL}/urlaub-fuer-alleinerziehende/${slug}`, lastModified: now, changeFrequency: 'monthly', priority: 0.6,
    })),

    ...creators.filter(c => c.slug).map(c => ({
      url: `${SITE_URL}/creator/${c.slug}`, lastModified: date(c.updated_at), changeFrequency: 'monthly', priority: 0.5,
    })),

    ...contents.filter(c => c.slug && CONTENT_PATH[c.type]).map(c => ({
      url: `${SITE_URL}/${CONTENT_PATH[c.type]}/${c.slug}`, lastModified: date(c.updated_at), changeFrequency: 'monthly', priority: 0.6,
    })),
  ];
}
