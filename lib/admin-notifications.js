// ─────────────────────────────────────────────────────────────────────────────
// Benachrichtigungen im Admin: Was ist neu?
//
// Zwei Arten:
//  • „Zu erledigen“ – zählt offene Einträge (z. B. Anfragen mit Status „neu“).
//    Verschwindet, sobald der Eintrag bearbeitet ist.
//  • „Seit deinem letzten Besuch“ – zählt neue Einträge seit dem letzten Öffnen
//    der jeweiligen Admin-Seite (der Zeitpunkt wird im Browser gemerkt).
// ─────────────────────────────────────────────────────────────────────────────

export const NOTIFY_SOURCES = [
  { key: 'contact',      kind: 'todo',  href: '/admin/contact-inquiries',    label: 'Kontakt-Anfragen',      one: 'neue Kontakt-Anfrage',      many: 'neue Kontakt-Anfragen' },
  { key: 'partner',      kind: 'todo',  href: '/admin/partner-inquiries',    label: 'Partner-Anfragen',      one: 'neue Partner-Anfrage',      many: 'neue Partner-Anfragen' },
  { key: 'application',  kind: 'todo',  href: '/admin/creator-applications', label: 'Creator-Bewerbungen',   one: 'neue Creator-Bewerbung',    many: 'neue Creator-Bewerbungen' },
  { key: 'profile',      kind: 'todo',  href: '/admin/creator-profiles',     label: 'Creator-Profile',       one: 'Creator-Profil zur Prüfung', many: 'Creator-Profile zur Prüfung' },
  { key: 'submission',   kind: 'todo',  href: '/admin/creator-submissions',  label: 'Creator-Inhalte',       one: 'Creator-Inhalt zur Prüfung', many: 'Creator-Inhalte zur Prüfung' },
  { key: 'feedback',     kind: 'todo',  href: '/admin/creator-feedback',     label: 'Creator-Feedback',      one: 'neues Creator-Feedback',    many: 'neue Creator-Feedbacks' },
  { key: 'ideas',        kind: 'todo',  href: '/admin/ki-reisefinder',      label: 'Neue Reiseziel-Ideen',  one: 'neue Reiseziel-Idee der KI', many: 'neue Reiseziel-Ideen der KI' },
  { key: 'awin',         kind: 'todo',  href: '/admin/creator-programm',     label: 'Awin-IDs prüfen',       one: 'Awin-ID zu prüfen',         many: 'Awin-IDs zu prüfen' },
  { key: 'newsletter',   kind: 'since', href: '/admin/newsletter',           label: 'Newsletter',            one: 'neuer Abonnent',            many: 'neue Abonnenten' },
  { key: 'leads',        kind: 'since', href: '/admin/leads',                label: 'Leads',                 one: 'neuer Lead',                many: 'neue Leads' },
  { key: 'funnel',       kind: 'since', href: '/admin/funnel-nutzungen',     label: 'Funnel-Nutzungen',      one: 'neue Reisefinder-Nutzung',  many: 'neue Reisefinder-Nutzungen' },
];

export const SINCE_KEYS = NOTIFY_SOURCES.filter(s => s.kind === 'since').map(s => s.key);
export const SEEN_STORAGE_KEY = 'apearound-admin-seen';
