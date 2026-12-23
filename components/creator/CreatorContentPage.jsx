import Link from 'next/link';
import {
  ArrowRight, BadgeCheck, BookOpen, CalendarDays, Clock, Compass, Flag, Lightbulb, MapPin, Route, Timer, Car, ExternalLink, Images, MessageCircleQuestion,
} from 'lucide-react';
import Header from '@/components/layout/Header';
import Footer from '@/components/layout/Footer';
import Container from '@/components/layout/Container';
import JsonLd from '@/components/seo/JsonLd';
import PartnerOfferCard from '@/components/partner/PartnerOfferCard';
import CreatorContentPreview, { CreatorAvatar } from '@/components/creator/CreatorContentPreview';
import ErlebtSiegel from '@/components/creator/ErlebtSiegel';
import CreatorQuestions from '@/components/creator/CreatorQuestions';
import ShareButton from '@/components/share/ShareButton';
import CreatorRichText, { parseBlocks } from '@/components/creator/CreatorRichText';
import { CONTENT_META, readingMinutes, contentHref } from '@/lib/creator-content';
import { formatGermanDate } from '@/lib/format-date';
import { normalizePartnerLinks, partnerNameFromUrl } from '@/lib/creator-partner-links';

// ─────────────────────────────────────────────────────────────────────────────
// Beitragsseite eines Creators (Reiseguide, Reisetipp oder Reiseroute).
// Der Creator steht im Mittelpunkt: großer Hinweis im Kopfbereich, Autorenkarte,
// „Mehr von …“. Passende Angebote tragen den Code des Creators – bucht jemand
// darüber, wird der Klick dem Creator zugeordnet.
// ─────────────────────────────────────────────────────────────────────────────

const TYPE_ICON = { guide: BookOpen, tip: Lightbulb, route: Route };

function Fact({ icon: Icon, label, value }) {
  if (!value) return null;
  return (
    <div className="ccx-fact">
      <Icon size={18} strokeWidth={2} aria-hidden="true" />
      <span><small>{label}</small><b>{value}</b></span>
    </div>
  );
}

export default function CreatorContentPage({ item, jsonLd, offers, destHref, moreFromCreator = [], related = [], questions = [] }) {
  const meta = CONTENT_META[item.type] ?? CONTENT_META.guide;
  const TypeIcon = TYPE_ICON[item.type] ?? BookOpen;
  const c = item.creator_profiles ?? {};
  const creator = { name: c.display_name, image: c.profile_image_url, slug: c.slug, type: c.creator_type };
  const images = Array.isArray(item.images) ? item.images.filter(Boolean) : [];
  const tags = Array.isArray(item.tags) ? item.tags.filter(Boolean) : [];
  const route = item.route_data ?? {};
  const stops = Array.isArray(route.stops) ? route.stops.filter(s => s && (s.title || s.place || s.description)) : [];
  const tipText = item.type === 'tip' ? (item.tip_data?.text ?? item.content ?? '') : '';
  const tipUrl = item.type === 'tip' ? item.tip_data?.url : null;
  const body = item.type === 'tip' ? tipText : item.content;
  const blocks = parseBlocks(body);
  const toc = blocks.filter(b => b.t === 'h2');
  const minutes = readingMinutes([body, ...stops.map(s => s.description)].join(' '));
  const refCode = c.partner_enabled && c.ref_code ? c.ref_code : null;
  const credited = Boolean(refCode && offers.some(o => o.credit));
  const place = item.destination || item.country;
  const partnerLinks = normalizePartnerLinks(item.partner_links);

  return (
    <>
      {jsonLd && <JsonLd data={jsonLd} />}
      {jsonLd && questions.some(q => q.answer) && (
        <JsonLd data={{
          '@context': 'https://schema.org', '@type': 'FAQPage', name: `Fragen zu „${item.title}“`,
          mainEntity: questions.filter(q => q.answer).map(q => ({ '@type': 'Question', name: q.question, acceptedAnswer: { '@type': 'Answer', text: q.answer } })),
        }} />
      )}
      <style>{CSS}</style>
      <Header />
      <main className="ccx">

        {/* ── Kopfbereich ─────────────────────────────────────────────── */}
        <section className="ccx-hero">
          {images[0] && <img src={images[0]} alt={item.title || ''} className="ccx-hero-img" decoding="async" fetchPriority="high" />}
          <span className="ccx-hero-shade" aria-hidden="true" />
          <Container>
            <div className="ccx-hero-in">
              <nav className="ccx-crumb" aria-label="Brotkrümelnavigation">
                <Link href="/">ApeAround</Link><span aria-hidden="true">/</span>
                {creator.slug ? <Link href={`/creator/${creator.slug}`}>{creator.name}</Link> : <span>Creator</span>}
                <span aria-hidden="true">/</span><Link href={`/${{ guide: 'reiseguides', tip: 'reisetipps', route: 'reiserouten' }[item.type] ?? 'reiseguides'}`}>{meta.label}</Link>
              </nav>
              <div className="ccx-chips">
                <span className="ccx-chip is-type"><TypeIcon size={13} strokeWidth={2.4} aria-hidden="true" />{meta.label}</span>
                {item.destination && <span className="ccx-chip"><MapPin size={12} strokeWidth={2.4} aria-hidden="true" />{item.destination}</span>}
                {item.country && item.country !== item.destination && <span className="ccx-chip">{item.country}</span>}
              </div>
              <h1 className="ccx-h1">{item.title}</h1>
              {item.excerpt && <p className="ccx-lede">{item.excerpt}</p>}

              <div className="ccx-author-row">
              <div className="ccx-author">
                <CreatorAvatar creator={creator} size={52} />
                <div className="ccx-author-txt">
                  <span className="ccx-author-name">
                    {creator.slug ? <Link href={`/creator/${creator.slug}`}>{creator.name}</Link> : creator.name}
                    <span className="ccx-badge"><BadgeCheck size={13} strokeWidth={2.4} aria-hidden="true" />ApeAround Creator</span>
                  </span>
                  <span className="ccx-author-meta">
                    {item.published_at && <span><CalendarDays size={13} strokeWidth={2.2} aria-hidden="true" />{formatGermanDate(item.published_at)}</span>}
                    <span><Clock size={13} strokeWidth={2.2} aria-hidden="true" />{minutes} Min. Lesezeit</span>
                  </span>
                </div>
              </div>
              <ShareButton
                variant="pill"
                placement="up"
                heading="Beitrag teilen"
                url={contentHref(item.type, item.slug)}
                title={item.title}
                text={`${meta.label} von ${creator.name} auf ApeAround`}
                image={images[0] || ''}
              />
              </div>
            </div>
          </Container>
        </section>

        {/* ── Inhalt + Seitenleiste ──────────────────────────────────── */}
        <section className="ccx-body">
          <Container>
            <div className="ccx-layout">
              <article className="ccx-main">
                <ErlebtSiegel experience={item.experience} creatorName={creator.name} />
                {tags.length > 0 && (
                  <div className="ccx-tags">{tags.map(t => <span key={t}>#{t}</span>)}</div>
                )}

                {toc.length >= 3 && (
                  <nav className="ccx-toc" aria-label="Inhalt">
                    <p>In diesem {meta.label}</p>
                    <ol>{toc.map(h => <li key={h.id}><a href={`#${h.id}`}>{h.text.replace(/\*\*/g, '')}</a></li>)}</ol>
                  </nav>
                )}

                {item.type === 'route' && (route.start || route.end || route.duration || route.travel_type) && (
                  <div className="ccx-facts">
                    <Fact icon={Flag} label="Start" value={route.start} />
                    <Fact icon={MapPin} label="Ziel" value={route.end} />
                    <Fact icon={Timer} label="Dauer" value={route.duration} />
                    <Fact icon={Car} label="Unterwegs mit" value={route.travel_type} />
                  </div>
                )}

                {item.type === 'tip' ? (
                  <div className="ccx-tip">
                    <span className="ccx-tip-ic"><Lightbulb size={22} strokeWidth={2} aria-hidden="true" /></span>
                    <div>
                      <CreatorRichText blocks={blocks} />
                      {tipUrl && (
                        <a href={tipUrl} target="_blank" rel="ugc nofollow noopener noreferrer" className="ccx-tip-link">
                          Mehr dazu <ExternalLink size={14} strokeWidth={2.4} aria-hidden="true" />
                        </a>
                      )}
                    </div>
                  </div>
                ) : (
                  <CreatorRichText blocks={blocks} />
                )}

                {stops.length > 0 && (
                  <div className="ccx-stops">
                    <h2 className="ccx-h2">Die Stationen <span>({stops.length})</span></h2>
                    <ol>
                      {stops.map((s, i) => (
                        <li key={i} className="ccx-stop">
                          <span className="ccx-stop-n" aria-hidden="true">{i + 1}</span>
                          <div className="ccx-stop-card">
                            {s.image && <img src={s.image} alt={s.title || s.place || `Station ${i + 1}`} loading="lazy" className="ccx-stop-img" />}
                            <div className="ccx-stop-body">
                              {s.title && <h3>{s.title}</h3>}
                              {s.place && <p className="ccx-stop-place"><MapPin size={13} strokeWidth={2.4} aria-hidden="true" />{s.place}</p>}
                              {s.description && <p>{s.description}</p>}
                            </div>
                          </div>
                        </li>
                      ))}
                    </ol>
                  </div>
                )}

                {images.length > 1 && (
                  <div className="ccx-gallery">
                    <h2 className="ccx-h2"><Images size={20} strokeWidth={2} aria-hidden="true" />Bilder von {creator.name}</h2>
                    <div className={`ccx-gal n${Math.min(images.length - 1, 4)}`}>
                      {images.slice(1, 9).map((src, i) => (
                        <a key={i} href={src} target="_blank" rel="noopener" className="ccx-gal-item"><img src={src} alt={`${item.title} – Bild ${i + 2}`} loading="lazy" /></a>
                      ))}
                    </div>
                  </div>
                )}

                {/* Eigene Partnerlinks des Creators – als Anzeige gekennzeichnet */}
                {partnerLinks.length > 0 && (
                  <section className="ccx-plinks" aria-label={`Empfehlungen von ${creator.name}`}>
                    <div className="ccx-plinks-head">
                      <p className="ccx-plinks-h">Empfehlungen von {creator.name}</p>
                      <span className="ccx-ad">Anzeige</span>
                    </div>
                    <ul>
                      {partnerLinks.map(l => (
                        <li key={l.url}>
                          <a href={l.url} target="_blank" rel="sponsored nofollow noopener noreferrer" className="ccx-plink">
                            <span className="ccx-plink-txt">
                              <b>{l.label}</b>
                              <small>bei {partnerNameFromUrl(l.url)}</small>
                            </span>
                            <ExternalLink size={16} strokeWidth={2.4} aria-hidden="true" />
                          </a>
                        </li>
                      ))}
                    </ul>
                    <p className="ccx-plinks-note">
                      Partnerlinks von {creator.name}: Buchst du darüber, erhält {creator.name} möglicherweise eine Provision. Für dich entstehen keine Mehrkosten.
                    </p>
                  </section>
                )}

                {/* Teilen */}
                <ShareButton
                  variant="block"
                  heading="Hat dir der Beitrag gefallen?"
                  note="Teile ihn mit deiner Reisebegleitung – oder mit allen, die gerade planen."
                  url={contentHref(item.type, item.slug)}
                  title={item.title}
                  text={`${meta.label} von ${creator.name} auf ApeAround`}
                  image={images[0] || ''}
                />

                {/* Autorenkarte */}
                <div className="ccx-card">
                  <CreatorAvatar creator={creator} size={76} />
                  <div className="ccx-card-txt">
                    <span className="ccx-badge is-dark"><BadgeCheck size={13} strokeWidth={2.4} aria-hidden="true" />ApeAround Creator</span>
                    <p className="ccx-card-name">{creator.name}</p>
                    {creator.type && <p className="ccx-card-type">{creator.type}</p>}
                    {c.short_bio && <p className="ccx-card-bio">{c.short_bio}</p>}
                  </div>
                  {creator.slug && (
                    <Link href={`/creator/${creator.slug}`} className="ccx-card-btn">Profil ansehen<ArrowRight size={16} strokeWidth={2.5} aria-hidden="true" /></Link>
                  )}
                </div>
                <p className="ccx-note">
                  Dieser Beitrag stammt von {creator.name} aus dem ApeAround Creator Club und gibt persönliche Reiseerfahrungen wieder.
                </p>

                {/* Frag … – Fragen zu diesem Beitrag */}
                {creator.slug && (
                  <div className="ccx-qa" id="fragen">
                    <h2 className="ccx-h2"><MessageCircleQuestion size={22} strokeWidth={2} aria-hidden="true" />{questions.length ? <>Fragen an {creator.name} <span>· {questions.length}</span></> : <>Noch Fragen? Frag {String(creator.name ?? '').split(' ')[0]}</>}</h2>
                    <CreatorQuestions
                      creatorSlug={creator.slug} creatorName={creator.name} creatorImage={creator.image}
                      questions={questions} submissionId={item.id} compact
                      examples={[
                        place && `Wann ist die beste Reisezeit für ${place}?`,
                        item.type === 'route' ? 'Wie viele Tage sollte man für die Route einplanen?' : 'Ist das auch mit Kindern gut machbar?',
                      ].filter(Boolean)}
                    />
                  </div>
                )}
              </article>

              {/* ── Seitenleiste ───────────────────────────────────── */}
              <aside className="ccx-aside">
                {offers.length > 0 && (
                  <div className="ccx-offers">
                    <p className="ccx-aside-h">{place ? `${place} buchen` : 'Passende Angebote'}</p>
                    <p className="ccx-aside-sub">
                      {credited
                        ? <>Empfehlungslinks: Buchst du darüber, unterstützt du bei einigen Partnern {creator.name} – für dich ohne Mehrkosten.</>
                        : <>Empfehlungslinks: Buchst du darüber, erhalten wir eine Provision – für dich ohne Mehrkosten.</>}
                    </p>
                    {offers.map(({ provider, credit, ...o }) => <PartnerOfferCard key={o.kind} {...o} refCode={credit ? refCode : undefined} compact />)}
                  </div>
                )}

                {destHref && (
                  <Link href={destHref} className="ccx-dest">
                    <Compass size={22} strokeWidth={2} aria-hidden="true" />
                    <span><b>Reiseführer {item.destination}</b><br />Reisezeit, Highlights und Tipps auf einen Blick</span>
                    <ArrowRight size={18} strokeWidth={2.4} aria-hidden="true" />
                  </Link>
                )}

                {moreFromCreator.length > 0 && (
                  <CreatorContentPreview items={moreFromCreator} title={`Mehr von ${creator.name}`} />
                )}
                {related.length > 0 && (
                  <CreatorContentPreview items={related} title="Weitere Creator-Tipps" />
                )}
              </aside>
            </div>
          </Container>
        </section>

        {/* ── Abschluss ──────────────────────────────────────────────── */}
        <section className="ccx-final">
          <Container>
            <div className="ccx-final-box">
              <p className="ccx-final-h">Lust auf deine eigene Reise?</p>
              <p className="ccx-final-sub">Der Reisefinder schlägt dir in wenigen Minuten Ziele vor, die zu dir passen – kostenlos und ohne Anmeldung.</p>
              <div className="ccx-final-btns">
                <Link href="/#reiseplaner" className="ccx-btn is-light">Reisefinder starten<ArrowRight size={16} strokeWidth={2.5} aria-hidden="true" /></Link>
                <Link href="/creator-werden" className="ccx-btn is-ghost">Selbst Creator werden</Link>
              </div>
            </div>
          </Container>
        </section>
      </main>
      <Footer />
    </>
  );
}

const CSS = `
.ccx{padding-top:80px;background:#fff;min-height:100vh}
.ccx-hero{position:relative;isolation:isolate;overflow:hidden;background:linear-gradient(135deg,#1E1B4B 0%,#312E81 45%,#0C4A6E 100%);padding:clamp(56px,8vw,110px) 0 clamp(36px,5vw,56px)}
.ccx-hero-img{position:absolute;inset:0;width:100%;height:100%;object-fit:cover;z-index:-2}
.ccx-hero-shade{position:absolute;inset:0;z-index:-1;background:linear-gradient(180deg,rgba(2,6,23,.35) 0%,rgba(2,6,23,.55) 45%,rgba(2,6,23,.88) 100%)}
.ccx-hero-in{max-width:820px}
.ccx-crumb{display:flex;flex-wrap:wrap;gap:8px;margin-bottom:16px;color:rgba(226,232,240,.75);font-size:13px}
.ccx-crumb a{color:rgba(226,232,240,.85);text-decoration:none}
.ccx-crumb a:hover{color:#fff;text-decoration:underline}
.ccx-chips{display:flex;flex-wrap:wrap;gap:8px;margin-bottom:16px}
.ccx-chip{display:inline-flex;align-items:center;gap:5px;padding:6px 12px;border-radius:999px;background:rgba(255,255,255,.14);border:1px solid rgba(255,255,255,.22);backdrop-filter:blur(8px);-webkit-backdrop-filter:blur(8px);color:#fff;font:600 12.5px/1 var(--font-heading,Poppins),sans-serif}
.ccx-chip.is-type{background:#7C3AED;border-color:#7C3AED;text-transform:uppercase;letter-spacing:.06em;font-weight:800;font-size:11.5px}
.ccx-h1{margin:0 0 14px;color:#fff;font:800 clamp(30px,4.8vw,52px)/1.08 var(--font-heading,Poppins),sans-serif;letter-spacing:-.025em;text-shadow:0 2px 18px rgba(0,0,0,.35)}
.ccx-lede{margin:0 0 26px;color:rgba(241,245,249,.9);font-size:clamp(16px,1.9vw,19px);line-height:1.6;max-width:680px}
.ccx-plinks{margin:36px 0 28px;padding:20px;border-radius:18px;background:#FFFBEB;border:1px solid #FDE68A}
.ccx-plinks-head{display:flex;align-items:center;justify-content:space-between;gap:12px;margin-bottom:12px}
.ccx-plinks-h{margin:0;font:800 17px/1.3 var(--font-heading,Poppins),sans-serif;color:#0F172A}
.ccx-ad{flex-shrink:0;padding:4px 9px;border-radius:6px;background:#fff;border:1px solid #FCD34D;color:#92400E;font:700 11px/1 var(--font-heading,Poppins),sans-serif;letter-spacing:.06em;text-transform:uppercase}
.ccx-plinks ul{list-style:none;margin:0;padding:0;display:flex;flex-direction:column;gap:8px}
.ccx-plink{display:flex;align-items:center;justify-content:space-between;gap:12px;padding:12px 14px;border-radius:12px;background:#fff;border:1px solid #FDE68A;color:#0F172A;text-decoration:none;transition:border-color .2s,box-shadow .2s}
.ccx-plink:hover{border-color:#F59E0B;box-shadow:0 6px 18px rgba(245,158,11,.15)}
.ccx-plink svg{flex-shrink:0;color:#B45309}
.ccx-plink-txt{display:flex;flex-direction:column;gap:2px;min-width:0}
.ccx-plink-txt b{font:700 15px/1.35 var(--font-heading,Poppins),sans-serif}
.ccx-plink-txt small{color:#92400E;font-size:12.5px}
.ccx-plinks-note{margin:12px 0 0;color:#78350F;font-size:12.5px;line-height:1.55}
.ccx-author{display:inline-flex;align-items:center;gap:14px;padding:10px 18px 10px 10px;border-radius:999px;background:rgba(255,255,255,.12);border:1px solid rgba(255,255,255,.2);backdrop-filter:blur(10px);-webkit-backdrop-filter:blur(10px);max-width:100%}
.ccx-author-txt{display:flex;flex-direction:column;gap:4px;min-width:0}
.ccx-author-row{display:flex;align-items:center;gap:12px;flex-wrap:wrap}
.ccx-author-row .shr-pill{height:52px;padding:0 22px;border-radius:999px;font-size:14px}
.ccx-author-name{display:flex;align-items:center;flex-wrap:wrap;gap:8px;color:#fff;font:800 16px/1.2 var(--font-heading,Poppins),sans-serif}
.ccx-author-name a{color:#fff;text-decoration:none}
.ccx-author-name a:hover{text-decoration:underline}
.ccx-author-meta{display:flex;flex-wrap:wrap;gap:12px;color:rgba(226,232,240,.85);font-size:12.5px}
.ccx-author-meta span{display:inline-flex;align-items:center;gap:5px}
.ccx-badge{display:inline-flex;align-items:center;gap:4px;padding:4px 9px;border-radius:999px;background:linear-gradient(135deg,#A78BFA,#38BDF8);color:#1E1B4B;font:800 10.5px/1 var(--font-heading,Poppins),sans-serif;letter-spacing:.05em;text-transform:uppercase;white-space:nowrap}
.ccx-badge.is-dark{background:linear-gradient(135deg,#7C3AED,#0EA5E9);color:#fff;align-self:flex-start}

.ccx-body{padding:clamp(36px,5vw,60px) 0 clamp(48px,6vw,80px)}
.ccx-layout{display:grid;grid-template-columns:minmax(0,1fr) 340px;gap:52px;align-items:start}
.ccx-main{min-width:0;max-width:760px}
.ccx-tags{display:flex;flex-wrap:wrap;gap:8px;margin-bottom:24px}
.ccx-tags span{padding:6px 12px;border-radius:999px;background:#F5F3FF;color:#6D28D9;font-size:13px;font-weight:600}
.ccx-toc{margin:0 0 30px;padding:18px 22px;border-radius:18px;background:#F8FAFC;border:1px solid #E2E8F0}
.ccx-toc p{margin:0 0 8px;font:800 12px/1 var(--font-heading,Poppins),sans-serif;letter-spacing:.1em;text-transform:uppercase;color:#64748B}
.ccx-toc ol{margin:0;padding-left:20px;list-style:decimal}
.ccx-toc li{margin:6px 0}
.ccx-toc a{color:#0F172A;font-weight:600;text-decoration:none;font-size:15px}
.ccx-toc a:hover{color:#6D28D9;text-decoration:underline}
.ccx-h2{display:flex;align-items:center;gap:10px;margin:44px 0 18px;font:800 clamp(22px,2.6vw,27px)/1.25 var(--font-heading,Poppins),sans-serif;color:#0F172A;letter-spacing:-.02em}
.ccx-h2 span{color:#94A3B8;font-weight:600}
.ccx-h2 svg{color:#7C3AED}

.ccx-facts{display:grid;grid-template-columns:repeat(auto-fit,minmax(150px,1fr));gap:12px;margin:0 0 30px}
.ccx-fact{display:flex;align-items:center;gap:12px;padding:14px 16px;border-radius:16px;background:#F5F3FF;border:1px solid #EDE9FE}
.ccx-fact svg{color:#7C3AED;flex-shrink:0}
.ccx-fact span{display:flex;flex-direction:column;min-width:0}
.ccx-fact small{color:#7C6F9B;font-size:12px;font-weight:600}
.ccx-fact b{color:#0F172A;font:700 15px/1.3 var(--font-heading,Poppins),sans-serif}

.ccx-tip{display:flex;gap:18px;padding:clamp(20px,3vw,30px);border-radius:22px;background:linear-gradient(160deg,#FFFBEB,#FEF3C7);border:1px solid #FDE68A}
.ccx-tip-ic{flex-shrink:0;display:grid;place-items:center;width:46px;height:46px;border-radius:14px;background:#F59E0B;color:#fff}
.ccx-tip .crt p:last-child{margin-bottom:0}
.ccx-tip-link{display:inline-flex;align-items:center;gap:6px;margin-top:14px;color:#92400E;font-weight:700;text-decoration:underline;text-underline-offset:3px}

.ccx-stops ol{list-style:none;margin:0;padding:0;position:relative}
.ccx-stops ol::before{content:"";position:absolute;left:19px;top:20px;bottom:20px;width:2px;background:linear-gradient(#C4B5FD,#7DD3FC)}
.ccx-stop{position:relative;display:grid;grid-template-columns:40px minmax(0,1fr);gap:16px;margin-bottom:18px}
.ccx-stop-n{position:relative;z-index:1;display:grid;place-items:center;width:40px;height:40px;border-radius:50%;background:linear-gradient(135deg,#7C3AED,#0EA5E9);color:#fff;font:800 15px/1 var(--font-heading,Poppins),sans-serif;box-shadow:0 0 0 4px #fff}
.ccx-stop-card{display:flex;flex-direction:column;border-radius:18px;overflow:hidden;background:#fff;border:1px solid #E2E8F0;box-shadow:0 2px 12px rgba(15,23,42,.05)}
.ccx-stop-img{width:100%;aspect-ratio:16/8;object-fit:cover;background:#E2E8F0}
.ccx-stop-body{padding:16px 18px}
.ccx-stop-body h3{margin:0 0 6px;font:700 17px/1.3 var(--font-heading,Poppins),sans-serif;color:#0F172A}
.ccx-stop-body p{margin:0;color:#475569;font-size:15px;line-height:1.7}
.ccx-stop-place{display:flex;align-items:center;gap:5px;margin-bottom:8px !important;color:#6D28D9 !important;font-size:13px !important;font-weight:600}

.ccx-gal{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:10px}
.ccx-gal.n1{grid-template-columns:1fr}
.ccx-gal.n3 .ccx-gal-item:first-child{grid-column:span 2}
.ccx-gal-item{display:block;aspect-ratio:4/3;border-radius:14px;overflow:hidden;background:#E2E8F0}
.ccx-gal.n1 .ccx-gal-item{aspect-ratio:16/9}
.ccx-gal.n3 .ccx-gal-item:first-child{aspect-ratio:16/8}
.ccx-gal-item img{width:100%;height:100%;object-fit:cover;transition:transform .5s}
.ccx-gal-item:hover img{transform:scale(1.04)}

.ccx-card{display:flex;align-items:center;gap:20px;margin-top:44px;padding:clamp(20px,3vw,28px);border-radius:24px;background:linear-gradient(135deg,#1E1B4B 0%,#312E81 55%,#0C4A6E 100%);box-shadow:0 20px 50px rgba(49,46,129,.25)}
.ccx-card .ccp-ava{box-shadow:0 0 0 3px rgba(255,255,255,.35)}
.ccx-card-txt{display:flex;flex-direction:column;gap:5px;min-width:0;flex:1}
.ccx-card-name{margin:4px 0 0;color:#fff;font:800 21px/1.2 var(--font-heading,Poppins),sans-serif}
.ccx-card-type{margin:0;color:#C4B5FD;font-size:14px;font-weight:600}
.ccx-card-bio{margin:4px 0 0;color:rgba(226,232,240,.85);font-size:14.5px;line-height:1.6}
.ccx-card-btn{flex-shrink:0;display:inline-flex;align-items:center;gap:8px;min-height:46px;padding:0 20px;border-radius:13px;background:#fff;color:#1E1B4B;font:700 14.5px/1 var(--font-heading,Poppins),sans-serif;text-decoration:none;transition:transform .2s}
.ccx-card-btn:hover{transform:translateY(-2px)}
.ccx-note{margin:14px 0 0;color:#94A3B8;font-size:13px;line-height:1.6}
.ccx-qa{scroll-margin-top:90px}
.ccx-qa .ccx-h2{flex-wrap:wrap}

.ccx-aside{display:flex;flex-direction:column;gap:20px}
.ccx-offers{padding:20px;border-radius:20px;background:#F8FAFC;border:1px solid #E2E8F0}
.ccx-aside-h{margin:0 0 6px;font:800 17px/1.25 var(--font-heading,Poppins),sans-serif;color:#0F172A}
.ccx-aside-sub{margin:0 0 14px;color:#64748B;font-size:13px;line-height:1.55}
.ccx-offers .partner-card{margin-bottom:12px}
.ccx-offers .partner-card:last-child{margin-bottom:0}
.ccx-dest{display:grid;grid-template-columns:auto minmax(0,1fr) auto;gap:12px;align-items:center;padding:18px;border-radius:20px;background:linear-gradient(135deg,#E0F2FE,#CFFAFE);color:#0C4A6E;text-decoration:none;font-size:13.5px;line-height:1.45}
.ccx-dest b{font-size:15px}

.ccx-final{padding:0 0 clamp(56px,8vw,90px)}
.ccx-final-box{text-align:center;padding:clamp(32px,5vw,56px) clamp(20px,4vw,48px);border-radius:28px;background:linear-gradient(135deg,#0C4A6E 0%,#0284C7 55%,#06B6D4 100%)}
.ccx-final-h{margin:0 0 10px;color:#fff;font:800 clamp(22px,3vw,32px)/1.2 var(--font-heading,Poppins),sans-serif}
.ccx-final-sub{margin:0 auto 22px;max-width:560px;color:rgba(255,255,255,.82);font-size:15.5px;line-height:1.65}
.ccx-final-btns{display:flex;justify-content:center;flex-wrap:wrap;gap:12px}
.ccx-btn{display:inline-flex;align-items:center;justify-content:center;gap:8px;min-height:50px;padding:0 22px;border-radius:14px;font:700 15px/1 var(--font-heading,Poppins),sans-serif;text-decoration:none}
.ccx-btn.is-light{background:#fff;color:#0F172A}
.ccx-btn.is-ghost{color:#fff;border:1.5px solid rgba(255,255,255,.5)}

@media (max-width:1023px){
  .ccx-layout{grid-template-columns:1fr;gap:36px}
  .ccx-main{max-width:none}
}
@media (max-width:640px){
  .ccx-offers .partner-card-compact{flex-direction:row}
  .ccx-offers .partner-card-compact .partner-card-img{width:30%;min-width:92px;aspect-ratio:auto}
  .ccx-offers .partner-card-text{display:none}
  .ccx-offers .partner-card-body{padding:12px 14px 14px;gap:6px}
  .ccx-offers .partner-card-title{font-size:15px}
  .ccx-offers .partner-card-btn{min-height:42px;font-size:13px;padding:0 10px}
}
@media (max-width:640px){
  .ccx-author{border-radius:20px;padding:10px 14px 10px 10px}
  .ccx-card{flex-direction:column;align-items:flex-start;text-align:left}
  .ccx-card-btn{width:100%;justify-content:center}
  .ccx-stop{grid-template-columns:32px minmax(0,1fr);gap:12px}
  .ccx-stop-n{width:32px;height:32px;font-size:13px}
  .ccx-stops ol::before{left:15px}
  .ccx-tip{flex-direction:column;gap:12px}
  .ccx-final-btns .ccx-btn{width:100%}
}
@media (hover:none){.ccx-card-btn:hover{transform:none}.ccx-gal-item:hover img{transform:none}}
`;
