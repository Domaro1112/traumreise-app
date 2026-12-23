import { Fragment } from 'react';
import HotelHoverLink from '@/components/blog/HotelHoverLink';
import {
  HOTEL_LINK_PROVIDERS, ARTICLE_IMAGE, hotelImageSrc, splitHotelLinks, hotelGoHref, hotelUrlProblem,
} from '@/lib/hotel-links';

/**
 * Text mit Hotel-Links ausgeben. Normale Textstücke laufen weiter durch renderPlain
 * (z. B. parseInlineLinks für interne Links).
 *
 * @param {string} text
 * @param {{ providers?: string[], articleImage?: string|null }} ctx
 *   providers: Anbieter, die gerade aktiv sind (sonst bleibt nur der Hotelname als Text)
 * @param {(s: string) => any} renderPlain
 */
export function renderWithHotels(text, ctx = {}, renderPlain = s => s) {
  const parts = splitHotelLinks(text);
  if (parts.length === 1 && typeof parts[0] === 'string') return renderPlain(parts[0]);

  const active = ctx.providers ?? [];
  return parts.map((p, i) => {
    if (typeof p === 'string') return <Fragment key={i}>{renderPlain(p)}</Fragment>;
    const h = p.hotel;
    const cfg = HOTEL_LINK_PROVIDERS[h.provider];
    // Anbieter aus, nicht freigegeben oder Adresse ungültig → nur der Hotelname
    if (!cfg || !active.includes(h.provider) || hotelUrlProblem(h.provider, h.url)) {
      return <Fragment key={i}>{h.text}</Fragment>;
    }
    const useArticle = h.image === ARTICLE_IMAGE && ctx.articleImage;
    return (
      <HotelHoverLink
        key={i}
        text={h.text}
        place={h.place}
        image={useArticle ? ctx.articleImage : hotelImageSrc(h.image)}
        isExample={!useArticle}
        href={hotelGoHref(h.provider, h.url)}
        cta={cfg.cta}
      />
    );
  });
}
