'use client';

import { splitBioLead } from '@/lib/creator-bio';

// Kleine Vorschau unter dem Bio-Feld: zeigt, dass der erste Satz groß erscheint.
export default function CreatorBioPreview({ bio, admin = false }) {
  const { lead, rest } = splitBioLead(bio);
  return (
    <div style={{ marginTop: '8px' }}>
      <p style={{ margin: '0 0 6px', fontSize: '12px', color: '#64748B', lineHeight: 1.5 }}>
        {admin
          ? <>Der <strong>erste Satz</strong> erscheint auf dem Profil groß als Überschrift, der Rest darunter als normaler Text.</>
          : <>Tipp: Dein <strong>erster Satz</strong> erscheint auf deinem Profil groß als Überschrift. Halte ihn kurz und persönlich – der Rest steht darunter als normaler Text.</>}
      </p>
      {lead && (
        <div style={{ border: '1.5px dashed #CBD5E1', borderRadius: '12px', padding: '14px 16px', background: '#F8FAFF', minWidth: 0 }}>
          <div style={{ fontSize: '10px', fontWeight: 700, letterSpacing: '.12em', textTransform: 'uppercase', color: '#94A3B8', marginBottom: '8px' }}>{admin ? 'So erscheint es auf dem Profil' : 'So erscheint es auf deinem Profil'}</div>
          <p style={{ margin: 0, fontFamily: 'var(--font-heading, Poppins), sans-serif', fontSize: '18px', fontWeight: 500, lineHeight: 1.35, color: '#0F172A', overflowWrap: 'anywhere' }}>{lead}</p>
          {rest && (
            <p style={{ margin: '8px 0 0', fontSize: '13px', lineHeight: 1.7, color: '#475569', whiteSpace: 'pre-wrap', overflowWrap: 'anywhere', display: '-webkit-box', WebkitLineClamp: 4, WebkitBoxOrient: 'vertical', overflow: 'hidden' }}>{rest}</p>
          )}
        </div>
      )}
    </div>
  );
}
