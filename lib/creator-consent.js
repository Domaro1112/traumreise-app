// ─────────────────────────────────────────────────────────────────────────────
// Bestätigung der Bildrechte durch Creator – Wortlaut und Version.
// Jede Bestätigung wird mit Zeitpunkt, Version, Wortlaut, IP-Adresse und Gerät
// in creator_consents gespeichert (Nachweis für ApeAround).
// Bei geänderter Formulierung die Version erhöhen: alle Creator bestätigen dann neu.
// ─────────────────────────────────────────────────────────────────────────────

export const IMAGE_RIGHTS_VERSION = '2026-12-18';

export const IMAGE_RIGHTS_TEXT =
  'Ich bestätige, dass ich an allen Bildern, die ich bei ApeAround hochlade, die nötigen Rechte besitze '
  + '(selbst fotografiert oder mit schriftlicher Erlaubnis des Urhebers), dass abgebildete erkennbare Personen '
  + 'mit der Veröffentlichung einverstanden sind und dass ApeAround die Bilder zeitlich unbegrenzt für mein '
  + 'Creator-Profil, meine Beiträge und deren Bewerbung auf apearound.de und in sozialen Medien nutzen darf. '
  + 'Werden Rechte Dritter verletzt, stelle ich ApeAround von daraus entstehenden Ansprüchen frei.';

// ── Eigene Partnerlinks der Creator ─────────────────────────────────────────
export const PARTNER_LINKS_VERSION = '2026-12-26';

export const PARTNER_LINKS_TEXT =
  'Ich bestätige, dass ich die Partnerlinks, die ich bei ApeAround eintrage, über mein eigenes Partnerkonto erstellt habe '
  + 'und dass die Bedingungen des jeweiligen Partnerprogramms (z. B. GetYourGuide, Booking.com, CJ, Awin oder Amazon) '
  + 'die Veröffentlichung dieser Links auf apearound.de erlauben. Ich halte die Vorgaben der Partner ein, insbesondere zu '
  + 'Werbeaussagen, Preisen, Rabatten und Gutscheinen. Provisionen aus meinen Partnerlinks erhalte ich direkt vom jeweiligen '
  + 'Partner; ApeAround ist daran nicht beteiligt und übernimmt keine Haftung für die Zulässigkeit meiner Partnerlinks, für '
  + 'Provisionen oder für die Angebote der Partner. Verstoße ich gegen die Bedingungen eines Partnerprogramms, stelle ich '
  + 'ApeAround von daraus entstehenden Ansprüchen frei. ApeAround darf Partnerlinks jederzeit entfernen.';

/** Alle Bestätigungsarten: Wortlaut, Version und Anzeigename (Admin). */
export const CONSENTS = {
  image_rights:  { version: IMAGE_RIGHTS_VERSION,  text: IMAGE_RIGHTS_TEXT,  label: 'Bildrechte' },
  partner_links: { version: PARTNER_LINKS_VERSION, text: PARTNER_LINKS_TEXT, label: 'Partnerlinks' },
};
