'use client';

import { createContext, useContext } from 'react';

// Welche Partner bringen gerade Provision? (im Admin aktiviert + Partner-ID eingetragen)
// Wird auf der Ergebnisseite vom Server mitgegeben. Solange nur CHECK24 freigegeben ist,
// stehen CHECK24-Angebote zuerst. Kommen weitere Freigaben dazu, rücken sie automatisch nach oben.
export const EarningContext = createContext([]);

export const useEarning = () => useContext(EarningContext);

/** check24_hotel, check24_mietwagen … zählen als „check24“ */
export const earnKey = (provider) => (String(provider || '').startsWith('check24') ? 'check24' : provider);

export const earns = (earning, provider) => Array.isArray(earning) && earning.includes(earnKey(provider));

/** Stabile Sortierung: Partner mit Provision zuerst, sonst bleibt die Reihenfolge. */
export function sortByEarning(list, getKey, earning) {
  if (!Array.isArray(earning) || !earning.length) return list;
  return list
    .map((item, i) => ({ item, i, e: earns(earning, getKey(item)) ? 0 : 1 }))
    .sort((a, b) => a.e - b.e || a.i - b.i)
    .map(x => x.item);
}
