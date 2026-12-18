'use client';

import { useEffect, useId, useRef, useState } from 'react';
import { Share2, Link2, Check, Mail, X } from 'lucide-react';

// ─────────────────────────────────────────────────────────────────────────────
// Teilen-Knopf für Creator-Profile, Creator-Beiträge, Reiseziele und Reiseblog.
// Handy (Touch): öffnet das Teilen-Menü von iPhone/Android (navigator.share).
// Computer: kleines Menü mit WhatsApp, Facebook, Pinterest, E-Mail, Link kopieren.
// Bewusst nur einfache Links – keine Skripte von Facebook & Co., keine Cookies.
//
// variant: 'pill'  – Knopf mit Text (hell auf dunklem Bild, z. B. im Hero)
//          'icon'  – runder/eckiger Symbol-Knopf (Größe/Farbe über className)
//          'block' – Karte „… teilen“ mit allen Kanälen nebeneinander
// ─────────────────────────────────────────────────────────────────────────────

const Svg = ({ children, size = 18 }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">{children}</svg>
);
const WhatsAppIcon = ({ size }) => (
  <Svg size={size}><path d="M3.5 20.5 5 16a8.5 8.5 0 1 1 3.2 3.1Z" /><path d="M9 9.2c.2 2.6 3 5.4 5.8 5.8l1.2-1.3-1.8-1-1 .8c-1-.4-2-1.4-2.4-2.4l.8-1-1-1.8Z" /></Svg>
);
const FacebookIcon = ({ size }) => (
  <Svg size={size}><path d="M15 3.5h-2a4 4 0 0 0-4 4V10H7v3.5h2V21h3.5v-7.5H15l.5-3.5h-3V8a1 1 0 0 1 1-1H15Z" /></Svg>
);
const PinterestIcon = ({ size }) => (
  <Svg size={size}><circle cx="12" cy="12" r="9" /><path d="m11 8-3 13M9.5 14.5c3.5 1.5 7-1 7-4.5A4.5 4.5 0 0 0 8 9.5" /></Svg>
);

function absoluteUrl(url) {
  if (typeof window === 'undefined') return url;
  try { return new URL(url || window.location.pathname, window.location.origin).toString(); } catch { return window.location.href; }
}

function channels({ link, title, text, image }) {
  const msg = [title, text].filter(Boolean).join(' – ');
  return [
    { key: 'whatsapp', label: 'WhatsApp', Icon: WhatsAppIcon, href: `https://wa.me/?text=${encodeURIComponent(`${msg}\n${link}`)}`, color: '#16A34A' },
    { key: 'facebook', label: 'Facebook', Icon: FacebookIcon, href: `https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(link)}`, color: '#1D4ED8' },
    { key: 'pinterest', label: 'Pinterest', Icon: PinterestIcon, href: `https://www.pinterest.com/pin/create/button/?url=${encodeURIComponent(link)}&description=${encodeURIComponent(msg)}${image ? `&media=${encodeURIComponent(absoluteUrl(String(image).split('#')[0]))}` : ''}`, color: '#DC2626' },
    { key: 'mail', label: 'E-Mail', Icon: ({ size }) => <Mail size={size} aria-hidden="true" />, href: `mailto:?subject=${encodeURIComponent(title || 'Schau mal')}&body=${encodeURIComponent(`${text ? `${text}\n\n` : ''}${link}`)}`, color: '#0369A1' },
  ];
}

async function copyText(value) {
  try {
    await navigator.clipboard.writeText(value);
    return true;
  } catch {
    try {
      const ta = document.createElement('textarea');
      ta.value = value;
      ta.setAttribute('readonly', '');
      ta.style.position = 'fixed';
      ta.style.opacity = '0';
      document.body.appendChild(ta);
      ta.select();
      const ok = document.execCommand('copy');
      ta.remove();
      return ok;
    } catch {
      return false;
    }
  }
}

function canNativeShare() {
  if (typeof navigator === 'undefined' || typeof navigator.share !== 'function') return false;
  // Am Computer lieber das eigene Menü (Windows-/Mac-Dialoge sind oft unpraktisch)
  return typeof window !== 'undefined' && window.matchMedia?.('(pointer: coarse)').matches;
}

export default function ShareButton({
  url, title = '', text = '', image = '',
  variant = 'pill', label = 'Teilen', heading = 'Teilen', note = '',
  className = '', align = 'left', placement = 'down',
}) {
  const [open, setOpen] = useState(false);
  const [copied, setCopied] = useState(false);
  const [native, setNative] = useState(false);
  const wrapRef = useRef(null);
  const menuId = useId();

  useEffect(() => { setNative(canNativeShare()); }, []);

  useEffect(() => {
    if (!open) return undefined;
    const onDown = (e) => { if (wrapRef.current && !wrapRef.current.contains(e.target)) setOpen(false); };
    const onKey = (e) => { if (e.key === 'Escape') setOpen(false); };
    document.addEventListener('pointerdown', onDown);
    document.addEventListener('keydown', onKey);
    return () => { document.removeEventListener('pointerdown', onDown); document.removeEventListener('keydown', onKey); };
  }, [open]);

  const link = () => absoluteUrl(url);
  const iconOnly = variant === 'icon' || variant === 'bare';

  async function nativeShare() {
    try {
      await navigator.share({ title, text, url: link() });
      return true;
    } catch (e) {
      return e?.name === 'AbortError'; // abgebrochen = erledigt, sonst Menü zeigen
    }
  }

  async function onMain() {
    if (native && await nativeShare()) return;
    setOpen(o => !o);
  }

  async function onCopy() {
    if (await copyText(link())) {
      setCopied(true);
      setTimeout(() => setCopied(false), 2200);
    }
  }

  const list = () => channels({ link: link(), title, text, image });

  if (variant === 'block') {
    return (
      <div className={`shr-block ${className}`}>
        <style>{CSS}</style>
        <div className="shr-block-head">
          <span className="shr-block-ic"><Share2 size={20} aria-hidden="true" /></span>
          <div>
            <p className="shr-block-h">{heading}</p>
            {note && <p className="shr-block-note">{note}</p>}
          </div>
        </div>
        <div className="shr-block-row">
          {native && (
            <button type="button" className="shr-chip is-main" onClick={nativeShare}>
              <Share2 size={17} aria-hidden="true" />Teilen …
            </button>
          )}
          <ClientChannels list={list} />
          <button type="button" className={`shr-chip is-copy${copied ? ' is-done' : ''}`} onClick={onCopy}>
            {copied ? <Check size={17} aria-hidden="true" /> : <Link2 size={17} aria-hidden="true" />}
            {copied ? 'Link kopiert' : 'Link kopieren'}
          </button>
        </div>
      </div>
    );
  }

  return (
    <div ref={wrapRef} className={`shr-wrap${align === 'right' ? ' is-right' : ''}${placement === 'up' ? ' is-up' : ''}`}>
      <style>{CSS}</style>
      <button
        type="button"
        className={`shr-btn shr-${variant} ${className}`}
        onClick={onMain}
        aria-haspopup="menu"
        aria-expanded={open}
        aria-controls={open ? menuId : undefined}
        aria-label={iconOnly ? label : undefined}
        title={iconOnly ? label : undefined}
      >
        <Share2 size={iconOnly ? 19 : 15} aria-hidden="true" />
        {!iconOnly && <span>{label}</span>}
      </button>
      {open && (
        <div id={menuId} role="menu" className="shr-menu">
          <div className="shr-menu-top">
            <span>{heading}</span>
            <button type="button" className="shr-x" onClick={() => setOpen(false)} aria-label="Schließen"><X size={16} aria-hidden="true" /></button>
          </div>
          {list().map(({ key, label: l, Icon, href, color }) => (
            <a key={key} role="menuitem" href={href} target={key === 'mail' ? undefined : '_blank'} rel="noopener noreferrer" className="shr-item" onClick={() => setTimeout(() => setOpen(false), 50)}>
              <span className="shr-item-ic" style={{ color }}><Icon size={18} /></span>{l}
            </a>
          ))}
          <button type="button" role="menuitem" className={`shr-item${copied ? ' is-done' : ''}`} onClick={onCopy}>
            <span className="shr-item-ic">{copied ? <Check size={18} aria-hidden="true" /> : <Link2 size={18} aria-hidden="true" />}</span>
            {copied ? 'Link kopiert' : 'Link kopieren'}
          </button>
        </div>
      )}
    </div>
  );
}

/** Kanäle erst im Browser bauen (absolute Adresse braucht window). */
function ClientChannels({ list }) {
  const [items, setItems] = useState([]);
  useEffect(() => { setItems(list()); }, []); // eslint-disable-line react-hooks/exhaustive-deps
  return items.map(({ key, label, Icon, href, color }) => (
    <a key={key} href={href} target={key === 'mail' ? undefined : '_blank'} rel="noopener noreferrer" className="shr-chip">
      <span style={{ color, display: 'inline-flex' }}><Icon size={17} /></span>{label}
    </a>
  ));
}

const CSS = `
.shr-wrap{position:relative;display:inline-flex}
.shr-wrap:has(.shr-menu){z-index:80}
.shr-btn{display:inline-flex;align-items:center;justify-content:center;gap:7px;font-family:inherit;cursor:pointer;transition:background .2s,border-color .2s,transform .2s,color .2s}
.shr-btn:focus-visible,.shr-chip:focus-visible,.shr-item:focus-visible{outline:3px solid #38BDF8;outline-offset:2px}
.shr-pill{padding:10px 18px;border-radius:12px;background:rgba(255,255,255,.15);border:1.5px solid rgba(255,255,255,.35);backdrop-filter:blur(6px);-webkit-backdrop-filter:blur(6px);color:#fff;font-size:13px;font-weight:700}
.shr-pill:hover{background:rgba(255,255,255,.26)}
.shr-light{padding:10px 18px;border-radius:12px;background:#fff;border:1.5px solid #E2E8F0;color:#0F172A;font-size:14px;font-weight:700}
.shr-light:hover{border-color:#0EA5E9;color:#0369A1}
.shr-icon{width:44px;height:44px;border-radius:12px;background:rgba(255,255,255,.12);border:1px solid rgba(255,255,255,.25);color:#fff}
.shr-menu{position:absolute;top:calc(100% + 8px);left:0;z-index:60;width:min(250px,calc(100vw - 32px));padding:8px;border-radius:16px;background:#fff;border:1px solid #E2E8F0;box-shadow:0 22px 50px rgba(15,23,42,.22);display:flex;flex-direction:column;gap:2px;text-align:left}
.shr-wrap.is-right .shr-menu{left:auto;right:0}
.shr-wrap.is-up .shr-menu{top:auto;bottom:calc(100% + 8px)}
.shr-menu-top{display:flex;align-items:center;justify-content:space-between;padding:4px 6px 8px 10px;color:#64748B;font-size:12px;font-weight:700;letter-spacing:.08em;text-transform:uppercase}
.shr-x{display:grid;place-items:center;width:30px;height:30px;border-radius:8px;border:0;background:transparent;color:#64748B;cursor:pointer}
.shr-x:hover{background:#F1F5F9}
.shr-item{display:flex;align-items:center;gap:12px;width:100%;padding:10px;border-radius:10px;border:0;background:transparent;color:#0F172A;font-size:14.5px;font-weight:600;line-height:1.2;font-family:inherit;text-decoration:none;cursor:pointer;text-align:left}
.shr-item:hover{background:#F1F5F9}
.shr-item-ic{display:grid;place-items:center;width:34px;height:34px;border-radius:10px;background:#F8FAFC;border:1px solid #E2E8F0;color:#0F172A;flex-shrink:0}
.shr-item.is-done{color:#15803D}
.shr-block{margin:36px 0;padding:22px 24px;border-radius:20px;background:linear-gradient(135deg,#F0F9FF 0%,#FFF7ED 100%);border:1px solid #E0F2FE}
.shr-block-head{display:flex;align-items:center;gap:14px;margin-bottom:16px}
.shr-block-ic{display:grid;place-items:center;width:44px;height:44px;border-radius:14px;background:#0369A1;color:#fff;flex-shrink:0}
.shr-block-h{margin:0;font-family:var(--font-heading,Poppins),sans-serif;font-size:18px;font-weight:700;color:#0F172A;line-height:1.3}
.shr-block-note{margin:3px 0 0;font-size:14.5px;color:#475569;line-height:1.5}
.shr-block-row{display:flex;flex-wrap:wrap;gap:8px}
.shr-chip{display:inline-flex;align-items:center;gap:8px;padding:10px 15px;border-radius:12px;background:#fff;border:1.5px solid #E2E8F0;color:#0F172A;font-family:inherit;font-size:14px;font-weight:600;line-height:1.2;text-decoration:none;cursor:pointer;transition:border-color .2s,transform .2s}
.shr-chip:hover{border-color:#0EA5E9;transform:translateY(-1px)}
.shr-chip.is-main{background:#0369A1;border-color:#0369A1;color:#fff}
.shr-chip.is-done{border-color:#86EFAC;color:#15803D}
@media (max-width:640px){
  .shr-block{padding:18px;margin:28px 0}
  .shr-block-row{display:grid;grid-template-columns:1fr 1fr}
  .shr-chip{justify-content:center;padding:11px 10px}
  .shr-chip.is-main,.shr-chip.is-copy{grid-column:1/-1}
}
`;
