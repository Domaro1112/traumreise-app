import Link from 'next/link';
import Container from '@/components/layout/Container';
import { listPublishedBlogArticles } from '@/repositories/blog-cms';
import { Clock, CalendarDays, ArrowRight, BookOpen, Sparkles } from 'lucide-react';
import { focusVars } from '@/lib/image-focus';
import { formatGermanDate, readingTimeShort } from '@/lib/format-date';

// Startseite: neueste Blogartikel im Magazin-Stil
// (großer Aufmacher links, drei weitere Artikel als Liste rechts)

function Meta({ a, light = false }) {
  return (
    <span className={`lb-meta${light ? ' is-light' : ''}`}>
      {a.date && <span><CalendarDays size={12} strokeWidth={2.2} aria-hidden="true" />{formatGermanDate(a.date)}</span>}
      {a.readingTime && <span><Clock size={12} strokeWidth={2.2} aria-hidden="true" />{readingTimeShort(a.readingTime)}</span>}
    </span>
  );
}

function Img({ a, className }) {
  return a.imageUrl
    ? <img src={a.imageUrl} alt={a.title || 'Reiseblog-Artikel'} loading="lazy" decoding="async" className={`${className} hero-focus-img`} style={focusVars(a.imageUrl)} />
    : <span className={`${className} lb-noimg`} aria-hidden="true" />;
}

export default async function LatestBlogArticles() {
  const articles = await listPublishedBlogArticles({ limit: 4 });
  if (!articles.length) return null;
  const [lead, ...rest] = articles;

  return (
    <section className="lb" aria-labelledby="lb-title">
      <style>{CSS}</style>
      <Container>
        <div className="lb-head">
          <div>
            <span className="lb-kicker"><BookOpen size={13} strokeWidth={2.4} aria-hidden="true" />Reiseblog</span>
            <h2 id="lb-title" className="lb-h2">Neue Reiseguides <span>im Blog</span></h2>
            <p className="lb-sub">Ehrliche Guides, Spartipps und Inspiration für deine nächste Reise.</p>
          </div>
          <Link href="/reiseblog" className="lb-all lb-all-top">Alle Guides<ArrowRight size={16} strokeWidth={2.5} aria-hidden="true" /></Link>
        </div>

        <div className={`lb-grid${rest.length ? '' : ' is-single'}`}>
          <Link href={`/reiseblog/${lead.slug}`} className="lb-lead">
            <Img a={lead} className="lb-lead-img" />
            <span className="lb-lead-shade" aria-hidden="true" />
            <span className="lb-lead-body">
              <span className="lb-tags">
                <span className="lb-new"><Sparkles size={12} strokeWidth={2.6} aria-hidden="true" />Neu</span>
                {lead.category && <span className="lb-cat-glass">{lead.category}</span>}
              </span>
              <span className="lb-lead-title">{lead.title}</span>
              {lead.excerpt && <span className="lb-lead-ex">{lead.excerpt}</span>}
              <span className="lb-lead-foot">
                <span className="lb-lead-cta">Artikel lesen<ArrowRight size={16} strokeWidth={2.6} aria-hidden="true" /></span>
                <Meta a={lead} light />
              </span>
            </span>
          </Link>

          {rest.length > 0 && (
            <div className="lb-list">
              {rest.map(a => (
                <Link key={a.id ?? a.slug} href={`/reiseblog/${a.slug}`} className="lb-item">
                  <span className="lb-item-media"><Img a={a} className="lb-item-img" /></span>
                  <span className="lb-item-body">
                    {a.category && <span className="lb-item-cat">{a.category}</span>}
                    <span className="lb-item-title">{a.title}</span>
                    <Meta a={a} />
                  </span>
                  <ArrowRight size={18} strokeWidth={2.4} className="lb-item-arrow" aria-hidden="true" />
                </Link>
              ))}
            </div>
          )}
        </div>

        <div className="lb-bottom">
          <Link href="/reiseblog" className="lb-all">Alle Guides entdecken<ArrowRight size={16} strokeWidth={2.5} aria-hidden="true" /></Link>
        </div>
      </Container>
    </section>
  );
}

const CSS = `
.lb{position:relative;padding:clamp(64px,8vw,104px) 0;background:linear-gradient(180deg,#F8FAFF 0%,#FFFFFF 100%);overflow:hidden}
.lb::before{content:"";position:absolute;top:-180px;right:-160px;width:520px;height:520px;border-radius:50%;background:radial-gradient(circle,rgba(14,165,233,.12),transparent 65%);pointer-events:none}
.lb-head{position:relative;display:flex;align-items:flex-end;justify-content:space-between;gap:24px;margin-bottom:clamp(28px,4vw,40px)}
.lb-kicker{display:inline-flex;align-items:center;gap:7px;padding:6px 14px;border-radius:999px;background:rgba(14,165,233,.1);border:1px solid rgba(14,165,233,.28);color:#0284C7;font:700 11.5px/1.2 var(--font-heading,Poppins),sans-serif;letter-spacing:.14em;text-transform:uppercase;margin-bottom:14px}
.lb-h2{margin:0;font-family:var(--font-heading,Poppins),sans-serif;font-weight:800;font-size:clamp(28px,3.8vw,44px);line-height:1.1;letter-spacing:-.025em;color:#0F172A}
.lb-h2 span{background:linear-gradient(135deg,#0EA5E9,#06B6D4);-webkit-background-clip:text;background-clip:text;-webkit-text-fill-color:transparent}
.lb-sub{margin:12px 0 0;color:#64748B;font-size:clamp(15px,1.6vw,17px);line-height:1.65;max-width:520px}
.lb-all{display:inline-flex;align-items:center;justify-content:center;gap:8px;min-height:48px;padding:0 22px;border-radius:14px;background:#0F172A;color:#fff;font:700 14.5px/1 var(--font-heading,Poppins),sans-serif;text-decoration:none;white-space:nowrap;transition:background .2s,transform .2s}
.lb-all:hover{background:#0284C7;transform:translateY(-2px)}
.lb-bottom{display:none}

.lb-grid{position:relative;display:grid;grid-template-columns:minmax(0,1.45fr) minmax(0,1fr);gap:22px}
.lb-grid.is-single{grid-template-columns:1fr}
.lb-noimg{display:block;background:linear-gradient(135deg,#0EA5E9,#06B6D4)}

.lb-lead{position:relative;isolation:isolate;display:block;min-height:clamp(380px,38vw,480px);border-radius:26px;overflow:hidden;color:#fff;text-decoration:none;box-shadow:0 24px 56px rgba(15,23,42,.18)}
.lb-lead-img{position:absolute;inset:0;width:100%;height:100%;object-fit:cover;z-index:-2;transition:transform 1.1s cubic-bezier(.2,.8,.2,1)}
.lb-lead:hover .lb-lead-img{transform:scale(1.05)}
.lb-lead-shade{position:absolute;inset:0;z-index:-1;background:linear-gradient(180deg,rgba(2,6,23,.1) 0%,rgba(2,6,23,0) 30%,rgba(2,6,23,.6) 62%,rgba(2,6,23,.93) 100%)}
.lb-lead-body{position:absolute;left:0;right:0;bottom:0;display:flex;flex-direction:column;gap:10px;padding:clamp(22px,3vw,34px)}
.lb-tags{display:flex;gap:8px;flex-wrap:wrap}
.lb-new{display:inline-flex;align-items:center;gap:5px;padding:6px 11px;border-radius:999px;background:#F59E0B;color:#1F1300;font:800 11.5px/1 var(--font-heading,Poppins),sans-serif;letter-spacing:.06em;text-transform:uppercase}
.lb-cat-glass{padding:6px 11px;border-radius:999px;background:rgba(255,255,255,.16);border:1px solid rgba(255,255,255,.25);backdrop-filter:blur(8px);-webkit-backdrop-filter:blur(8px);font:600 12px/1 var(--font-heading,Poppins),sans-serif}
.lb-lead-title{font:800 clamp(24px,2.8vw,34px)/1.12 var(--font-heading,Poppins),sans-serif;letter-spacing:-.02em;text-shadow:0 2px 16px rgba(0,0,0,.35)}
.lb-lead-ex{color:rgba(241,245,249,.88);font-size:15px;line-height:1.55;max-width:58ch;display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden}
.lb-lead-foot{display:flex;align-items:center;gap:16px;flex-wrap:wrap;margin-top:4px}
.lb-lead-cta{display:inline-flex;align-items:center;gap:8px;padding:12px 19px;border-radius:13px;background:#fff;color:#0F172A;font:700 14.5px/1 var(--font-heading,Poppins),sans-serif;transition:background .25s,color .25s}
.lb-lead:hover .lb-lead-cta{background:linear-gradient(135deg,#0EA5E9,#06B6D4);color:#fff}

.lb-meta{display:flex;gap:12px;flex-wrap:wrap;color:#64748B;font-size:12.5px}
.lb-meta span{display:inline-flex;align-items:center;gap:4px}
.lb-meta.is-light{color:rgba(226,232,240,.88)}

.lb-list{display:flex;flex-direction:column;gap:14px}
.lb-item{position:relative;flex:1;display:grid;grid-template-columns:132px minmax(0,1fr);gap:16px;align-items:center;padding:12px 44px 12px 12px;border-radius:20px;background:#fff;border:1px solid #E2E8F0;text-decoration:none;color:inherit;box-shadow:0 2px 12px rgba(15,23,42,.05);transition:border-color .25s,box-shadow .25s,transform .25s}
.lb-item:hover{border-color:#BAE6FD;box-shadow:0 14px 34px rgba(14,165,233,.14);transform:translateY(-2px)}
.lb-item-media{position:relative;align-self:stretch;min-height:104px;border-radius:14px;overflow:hidden;background:#E2E8F0}
.lb-item-img{position:absolute;inset:0;width:100%;height:100%;object-fit:cover;transition:transform .6s ease}
.lb-item:hover .lb-item-img{transform:scale(1.06)}
.lb-item-body{display:flex;flex-direction:column;gap:6px;min-width:0}
.lb-item-cat{color:#0284C7;font:700 11px/1.2 var(--font-heading,Poppins),sans-serif;letter-spacing:.08em;text-transform:uppercase}
.lb-item-title{font:700 16px/1.32 var(--font-heading,Poppins),sans-serif;color:#0F172A;display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden}
.lb-item-arrow{position:absolute;right:16px;top:50%;transform:translateY(-50%);color:#0EA5E9;transition:transform .25s}
.lb-item:hover .lb-item-arrow{transform:translate(3px,-50%)}

@media (max-width:960px){
  .lb-grid{grid-template-columns:1fr}
}
@media (max-width:640px){
  .lb-head{display:block}
  .lb-all-top{display:none}
  .lb-bottom{display:block;margin-top:22px}
  .lb-bottom .lb-all{width:100%}
  .lb-lead{min-height:0;aspect-ratio:4/5;border-radius:22px}
  .lb-lead-title{font-size:24px}
  .lb-lead-ex{font-size:14.5px}
  .lb-grid{gap:14px}
  .lb-list{gap:12px}
  .lb-item{grid-template-columns:96px minmax(0,1fr);gap:12px;padding:10px 36px 10px 10px;border-radius:18px}
  .lb-item-media{min-height:88px;border-radius:12px}
  .lb-item-title{font-size:15px;-webkit-line-clamp:3}
  .lb-item-arrow{right:12px}
}
@media (hover:none){.lb-item:hover,.lb-all:hover{transform:none}.lb-lead:hover .lb-lead-img,.lb-item:hover .lb-item-img{transform:none}}
@media (prefers-reduced-motion:reduce){.lb-lead-img,.lb-item-img,.lb-item,.lb-all{transition:none}}
`;
