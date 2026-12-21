export const features = [
  {
    id: 'match',
    icon: 'Compass',
    title: 'Persönliche Empfehlung',
    description: 'Wir gleichen DEINE Wünsche mit unseren Reisezielen ab und zeigen dir, was wirklich passt.',
  },
  {
    id: 'allinone',
    icon: 'Globe',
    title: 'Alles an einem Ort',
    description: 'Reiseziele, Inspiration & Insider-Tipps – und für die Buchung direkt die passenden Partner.',
  },
  {
    id: 'prices',
    icon: 'Wallet',
    title: 'Einfach vergleichen',
    description: 'Für die Buchung leiten wir dich zu Vergleichsportalen wie CHECK24 – dort vergleichst du die Angebote selbst.',
  },
  {
    id: 'personal',
    icon: 'UserCheck',
    title: 'Für dich gemacht',
    description: 'Keine Standardvorschläge – nur Reisen, die wirklich zu DIR passen.',
  },
];

export const howItWorksSteps = [
  {
    step: 1,
    icon: 'PenLine',
    title: 'Erzähl uns von dir',
    description:
      'Beantworte ein paar Fragen zu deinen Wünschen, Interessen und deinem Reisestil.',
  },
  {
    step: 2,
    icon: 'Compass',
    title: 'Wir finden dein perfektes Ziel',
    description:
      'Wir gleichen deine Angaben mit unseren Reisezielen ab und zeigen dir, was wirklich zu dir passt.',
  },
  {
    step: 3,
    icon: 'Map',
    title: 'Erhalte deine persönliche Reise',
    description:
      'Du bekommst passende Reiseziele mit Insider-Tipps und Links zu Partnern, bei denen du Angebote vergleichen kannst.',
  },
];

// Anzeigenamen der Partner (nur Text, keine Logos). Angezeigt werden auf der Startseite
// nur die Partner, die im Admin unter „Affiliate & Anbieter“ aktiv sind und eine ID haben.
// Reihenfolge = Reihenfolge der Anzeige.
export const partners = [
  { id: 'check24', label: 'CHECK24' },
  { id: 'fewodirekt', label: 'FeWo-direkt' },
  { id: 'tuicamper', label: 'TUI CAMPER' },
  { id: 'eurocamp', label: 'Eurocamp' },
  { id: 'campinginfo', label: 'camping.info' },
  { id: 'roadsurfer', label: 'roadsurfer' },
  { id: 'getyourguide', label: 'GetYourGuide' },
  { id: 'booking', label: 'Booking.com' },
  { id: 'holidaycheck', label: 'HolidayCheck' },
  { id: 'centerparcs', label: 'Center Parcs' },
  { id: 'landal', label: 'Landal GreenParks' },
  { id: 'roompot', label: 'Roompot' },
  { id: 'novasol', label: 'NOVASOL' },
  { id: 'amazon', label: 'Amazon' },
];

export const trustBadges = [
  { icon: 'Gift', label: '100% kostenlos' },
  { icon: 'Compass', label: 'Persönlich abgestimmt' },
  { icon: 'ShieldCheck', label: 'Ohne Werbe-Cookies' },
];
