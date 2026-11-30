'use client';

import { useState } from 'react';
import { PRICE_CHECK } from '@/lib/ferienparks-config';

// Interaktive Checkliste „Vor dem Buchen prüfen“ – nur im Browser, nichts wird gespeichert
export default function PriceCheck() {
  const [done, setDone] = useState([]);
  const toggle = id => setDone(d => (d.includes(id) ? d.filter(x => x !== id) : [...d, id]));
  const pct = Math.round((done.length / PRICE_CHECK.length) * 100);
  return (
    <div className="fp-pc">
      <div className="fp-pc-bar" aria-hidden="true"><span style={{ width: `${pct}%` }} /></div>
      <p className="fp-pc-count">{done.length === PRICE_CHECK.length ? 'Alles geprüft – jetzt entspannt buchen.' : `${done.length} von ${PRICE_CHECK.length} geprüft`}</p>
      <ul className="fp-pc-list">
        {PRICE_CHECK.map(item => {
          const on = done.includes(item.id);
          return (
            <li key={item.id}>
              <button type="button" className={`fp-pc-item${on ? ' is-on' : ''}`} aria-pressed={on} onClick={() => toggle(item.id)}>
                <span className="fp-pc-box" aria-hidden="true">{on ? '✓' : ''}</span>
                <span><strong>{item.label}</strong><small>{item.text}</small></span>
              </button>
            </li>
          );
        })}
      </ul>
    </div>
  );
}
