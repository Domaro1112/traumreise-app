'use client';

import { useState, useEffect, useCallback } from 'react';
import {
  Settings, BarChart2, Save, CheckCircle, AlertCircle,
  RefreshCw, Hotel, Compass, ShoppingCart, Sun, ShoppingBag,
  Plane, TrendingUp, MapPin, ToggleLeft, ToggleRight, Trees,
  Zap, ExternalLink, XCircle, Clock,
} from 'lucide-react';

const PROVIDERS = [
  {
    // CJ (nicht Awin): als ID die CJ-Website-ID (PID) eintragen. Links werden als
    // CJ-Deeplink (Evergreen-Link 15734849) gebaut – siehe lib/partner/booking.js.
    // Creator nicht beteiligen (keine Sub-Affiliates laut Programmbedingungen).
    id:          'booking',
    name:        'Booking.com',
    icon:        Hotel,
    param:       'PID',
    placeholder: 'CJ-Website-ID (PID)',
    color:       '#003580',
    bg:          '#EEF3FB',
    href:        'https://members.cj.com/',
    category:    'Hotels',
    network:     'cj',
    merchantId:  '4297289',
  },
  {
    // CJ (nicht Awin): als ID die CJ-Website-ID (PID) eintragen. Links werden als
    // CJ-Deeplink (Link-ID 15084036) gebaut – siehe lib/partner/getyourguide.js.
    // Creator nicht beteiligen, bis GetYourGuide die Websites einzeln freigegeben hat.
    id:          'getyourguide',
    name:        'GetYourGuide',
    icon:        Compass,
    param:       'PID',
    placeholder: 'CJ-Website-ID (PID)',
    color:       '#FF5533',
    bg:          '#FFF3F0',
    href:        'https://members.cj.com/',
    category:    'Aktivitäten',
    network:     'cj',
    merchantId:  '5566445',
  },
  {
    id:          'check24',
    name:        'CHECK24',
    icon:        ShoppingCart,
    param:       'awinaffid',
    placeholder: 'AWIN-Publisher-ID, z.B. 3096363',
    color:       '#E2001A',
    bg:          '#FEF2F2',
    href:        'https://ui.awin.com',
    network:     'awin',
    merchantId:  '9364',
  },
  {
    id:          'holidaycheck',
    name:        'HolidayCheck',
    icon:        Sun,
    param:       'awinaffid',
    placeholder: 'AWIN-Publisher-ID, z.B. 3096363',
    color:       '#F97316',
    bg:          '#FFF7ED',
    href:        'https://ui.awin.com/merchant-profile/13877',
    network:     'awin',
    merchantId:  '13877',
  },
  {
    id:          'amazon',
    name:        'Amazon',
    icon:        ShoppingBag,
    param:       'tag',
    placeholder: 'z.B. apearound-21',
    color:       '#FF9900',
    bg:          '#FFFBEB',
    href:        'https://partnernet.amazon.de',
  },
  {
    id:          'expedia',
    name:        'Expedia',
    icon:        Plane,
    param:       'affcid',
    placeholder: 'z.B. EXPDE123',
    color:       '#00355F',
    bg:          '#EFF6FF',
    href:        'https://affiliates.expediagroup.com',
  },
  {
    id:          'trivago',
    name:        'trivago',
    icon:        Hotel,
    param:       'ptId',
    placeholder: 'z.B. 123456',
    color:       '#007DB8',
    bg:          '#EEF7FB',
    href:        'https://www.trivago.de/affiliate',
  },
  {
    id:          'skyscanner',
    name:        'Skyscanner',
    icon:        Plane,
    param:       'associateid',
    placeholder: 'z.B. skyscannerXXX',
    color:       '#0770E3',
    bg:          '#EEF4FF',
    href:        'https://www.partners.skyscanner.net',
  },
  // ── AWIN: Ferienparks & Familienurlaub ───────────────────────────────────────
  {
    id:          'centerparcs',
    name:        'Center Parcs',
    icon:        Trees,
    param:       'awinaffid',
    placeholder: 'z.B. 123456',
    color:       '#005EB8',
    bg:          '#EBF4FF',
    href:        'https://www.awin.com/us/advertiser/centerparcs',
    category:    'Ferienparks & Familienurlaub',
    network:     'awin',
    merchantId:  '13639',
  },
  {
    id:          'landal',
    name:        'Landal GreenParks',
    icon:        Trees,
    param:       'awinaffid',
    placeholder: 'z.B. 123456',
    color:       '#00843D',
    bg:          '#ECFDF5',
    href:        'https://www.awin.com/us/advertiser/landal',
    category:    'Ferienparks & Familienurlaub',
    network:     'awin',
    merchantId:  '9118',
  },
  {
    id:          'roompot',
    name:        'Roompot',
    icon:        Trees,
    param:       'awinaffid',
    placeholder: 'z.B. 123456',
    color:       '#E87722',
    bg:          '#FFF7ED',
    href:        'https://www.awin.com/us/advertiser/roompot',
    category:    'Ferienparks & Familienurlaub',
    network:     'awin',
    merchantId:  '84299',
  },
  {
    id:          'topparken',
    name:        'TopParken',
    icon:        Trees,
    param:       'awinaffid',
    placeholder: 'z.B. 123456',
    color:       '#1D6FA4',
    bg:          '#EFF6FF',
    href:        'https://www.awin.com/us/advertiser/topparken',
    category:    'Ferienparks & Familienurlaub',
    network:     'awin',
    merchantId:  '117131',
  },
  {
    id:          'sunparks',
    name:        'Sunparks',
    icon:        Sun,
    param:       'awinaffid',
    placeholder: 'z.B. 123456',
    color:       '#F5A623',
    bg:          '#FFFBEB',
    href:        'https://www.awin.com/us/advertiser/sunparks',
    category:    'Ferienparks & Familienurlaub',
    network:     'awin',
    merchantId:  '14749',
  },
  {
    id:          'eurocamp',
    name:        'Eurocamp',
    icon:        Trees,
    param:       'awinaffid',
    placeholder: 'z.B. 123456',
    color:       '#2E7D32',
    bg:          '#F0FDF4',
    href:        'https://www.awin.com/us/advertiser/eurocamp',
    category:    'Camping & Mobilheime',
    network:     'awin',
    merchantId:  '14888',
  },
  {
    id:          'roadsurfer',
    name:        'roadsurfer',
    icon:        Trees,
    param:       'awinaffid',
    placeholder: 'z.B. 123456',
    color:       '#0F766E',
    bg:          '#F0FDFA',
    href:        'https://ui.awin.com/merchant-profile/76432',
    category:    'Camping & Mobilheime',
    network:     'awin',
    merchantId:  '76432',
  },
  {
    id:          'tuicamper',
    name:        'TUI CAMPER',
    icon:        Trees,
    param:       'awinaffid',
    placeholder: 'z.B. 123456',
    color:       '#092A5E',
    bg:          '#EFF6FF',
    href:        'https://ui.awin.com/merchant-profile/11934',
    category:    'Camping & Mobilheime',
    network:     'awin',
    merchantId:  '11934',
  },
  {
    id:          'campinginfo',
    name:        'camping.info',
    icon:        Trees,
    param:       'awinaffid',
    placeholder: 'z.B. 123456',
    color:       '#4D9E2F',
    bg:          '#F0FDF4',
    href:        'https://ui.awin.com/merchant-profile/44063',
    category:    'Camping & Mobilheime',
    network:     'awin',
    merchantId:  '44063',
  },
  {
    id:          'novasol',
    name:        'NOVASOL',
    icon:        Trees,
    param:       'awinaffid',
    placeholder: 'z.B. 123456',
    color:       '#C0392B',
    bg:          '#FEF2F2',
    href:        'https://www.awin.com/us/advertiser/novasol',
    category:    'Ferienhäuser',
    network:     'awin',
    merchantId:  '118655',
  },
  {
    // CJ (nicht Awin): als ID die CJ-Website-ID (PID) eintragen. Links kommen
    // unverändert aus dem CJ-Export (lib/traumreise/fewo-direkt.js).
    id:          'fewodirekt',
    name:        'FeWo-direkt',
    icon:        Hotel,
    param:       'PID',
    placeholder: 'CJ-Website-ID (PID)',
    color:       '#C2410C',
    bg:          '#FFF7ED',
    href:        'https://members.cj.com/',
    category:    'Ferienhäuser',
    network:     'cj',
    merchantId:  '2691623',
  },
];

const PROVIDER_LABELS = Object.fromEntries(PROVIDERS.map(p => [p.id, p.name]));

// ── Test cases ────────────────────────────────────────────────────────────────
const TEST_CASES = [
  { provider: 'booking',      label: 'Booking.com – Hotel Paris',           url: 'https://www.booking.com/searchresults.de.html?ss=Paris%2C%20Frankreich&lang=de&selected_currency=EUR' },
  { provider: 'trivago',      label: 'trivago – Hotel Berlin',              url: 'https://www.trivago.de/?query=Berlin' },
  { provider: 'skyscanner',   label: 'Skyscanner – Flug Düsseldorf–Mallorca', url: 'https://www.skyscanner.de/fluge-nach/pmi/?adults=2&children=0&cabinclass=economy' },
  { provider: 'getyourguide', label: 'GetYourGuide – Aktivitäten Mallorca', url: 'https://www.getyourguide.de/s/?q=Mallorca' },
  { provider: 'check24',      label: 'CHECK24 – Mietwagen Mallorca',        url: 'https://mietwagen.check24.de/?where=Mallorca' },
  { provider: 'expedia',      label: 'Expedia – Hotel Paris',               url: 'https://www.expedia.de/Hotel-Search?destination=Paris%2C%20Frankreich' },
  { provider: 'holidaycheck', label: 'HolidayCheck – Mallorca Hotel',       url: 'https://www.holidaycheck.de/hotel-search?terms=Mallorca' },
  { provider: 'centerparcs',  label: 'Center Parcs – Ferienparks (AWIN)',   url: 'https://www.centerparcs.de/ferienparks/' },
  { provider: 'landal',       label: 'Landal GreenParks (AWIN)',             url: 'https://www.landal.de/ferienparks/' },
  { provider: 'roompot',      label: 'Roompot – Ferienwohnungen (AWIN)',    url: 'https://www.roompot.de/ferienwohnungen/' },
  { provider: 'topparken',    label: 'TopParken (AWIN)',                     url: 'https://www.topparken.de/' },
  { provider: 'sunparks',     label: 'Sunparks (AWIN)',                      url: 'https://www.sunparks.de/ferienparks/' },
  { provider: 'eurocamp',     label: 'Eurocamp – Camping (AWIN)',            url: 'https://www.eurocamp.de/campingplatze/' },
  { provider: 'campinginfo',  label: 'camping.info – Campingplätze Kroatien (AWIN)', url: 'https://www.camping.info/de/land/kroatien' },
  { provider: 'roadsurfer',   label: 'roadsurfer – Camper mieten (AWIN)',    url: 'https://roadsurfer.com/de/' },
  { provider: 'tuicamper',    label: 'TUI CAMPER – Wohnmobil mieten (AWIN)', url: 'https://www.tuicamper.com/' },
  { provider: 'novasol',      label: 'NOVASOL – Ferienhaus (AWIN)',          url: 'https://www.novasol.de/ferienhaeuser' },
];

// ── Helpers ───────────────────────────────────────────────────────────────────

function StatCard({ label, value, sub }) {
  return (
    <div style={{
      background: '#F8FAFF',
      border: '1.5px solid #E2E8F0',
      borderRadius: '16px',
      padding: '20px 24px',
      flex: '1 1 140px',
    }}>
      <p style={{ fontSize: '12px', fontWeight: 700, color: '#94A3B8', textTransform: 'uppercase', letterSpacing: '0.08em', margin: '0 0 6px' }}>
        {label}
      </p>
      <p style={{ fontSize: '32px', fontWeight: 800, color: '#0F172A', margin: '0 0 2px', letterSpacing: '-0.04em' }}>
        {value}
      </p>
      {sub && <p style={{ fontSize: '12px', color: '#94A3B8', margin: 0 }}>{sub}</p>}
    </div>
  );
}

function TopTable({ title, icon: Icon, rows, keyField, labelField }) {
  if (!rows?.length) return null;
  const max = rows[0]?.[keyField] ?? 1;
  return (
    <div style={{ background: '#FFFFFF', border: '1.5px solid #E2E8F0', borderRadius: '16px', padding: '20px 24px', flex: '1 1 260px' }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '16px' }}>
        <Icon size={15} strokeWidth={2} color="#0EA5E9" />
        <h3 style={{ fontSize: '14px', fontWeight: 700, color: '#0F172A', margin: 0 }}>{title}</h3>
      </div>
      <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
        {rows.map((row, i) => {
          const label = PROVIDER_LABELS[row[labelField]] ?? row[labelField];
          const pct = Math.round((row[keyField] / max) * 100);
          return (
            <div key={i}>
              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '4px' }}>
                <span style={{ fontSize: '13px', fontWeight: 500, color: '#334155' }}>{label}</span>
                <span style={{ fontSize: '13px', fontWeight: 700, color: '#0F172A' }}>{row[keyField]}</span>
              </div>
              <div style={{ height: '4px', background: '#F1F5F9', borderRadius: '4px', overflow: 'hidden' }}>
                <div style={{ height: '100%', width: `${pct}%`, background: 'linear-gradient(90deg, #0EA5E9, #06B6D4)', borderRadius: '4px' }} />
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

// ── Main Component ────────────────────────────────────────────────────────────

export default function AffiliateAdminClient() {
  const [activeTab, setActiveTab] = useState('settings');

  // Settings state
  const [settings, setSettings] = useState(() =>
    PROVIDERS.map(p => ({ provider: p.id, affiliate_id: '', enabled: true }))
  );
  const [settingsLoading, setSettingsLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [saveStatus, setSaveStatus] = useState(null); // 'success' | 'error' | null

  // Stats state
  const [stats, setStats] = useState(null);
  const [statsLoading, setStatsLoading] = useState(false);
  const [statsError, setStatsError] = useState(null);

  // Test state
  const [testResults, setTestResults] = useState({});
  const [testRunning, setTestRunning] = useState(false);

  // Load settings on mount
  useEffect(() => {
    async function load() {
      try {
        const res = await fetch('/api/admin/affiliate/settings');
        if (!res.ok) throw new Error('Fehler beim Laden.');
        const { settings: rows } = await res.json();
        // Merge DB rows into PROVIDERS order (DB might have fewer rows)
        setSettings(PROVIDERS.map(p => {
          const row = rows.find(r => r.provider === p.id);
          return { provider: p.id, affiliate_id: row?.affiliate_id ?? '', enabled: row?.enabled ?? true };
        }));
      } catch {
        // Keep defaults on error
      } finally {
        setSettingsLoading(false);
      }
    }
    load();
  }, []);

  // Load stats when tab opens
  const loadStats = useCallback(async () => {
    if (stats) return;
    setStatsLoading(true);
    setStatsError(null);
    try {
      const res = await fetch('/api/admin/affiliate/stats');
      if (!res.ok) throw new Error('Fehler beim Laden der Statistiken.');
      setStats(await res.json());
    } catch (err) {
      setStatsError(err.message ?? 'Unbekannter Fehler.');
    } finally {
      setStatsLoading(false);
    }
  }, [stats]);

  useEffect(() => {
    if (activeTab === 'stats') loadStats();
  }, [activeTab, loadStats]);

  const runAllTests = async () => {
    setTestRunning(true);
    setTestResults({});
    for (const tc of TEST_CASES) {
      setTestResults(prev => ({ ...prev, [tc.provider]: { status: 'running' } }));
      try {
        const res = await fetch(
          `/api/admin/affiliate/test?provider=${encodeURIComponent(tc.provider)}&url=${encodeURIComponent(tc.url)}`
        );
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        const data = await res.json();
        setTestResults(prev => ({ ...prev, [tc.provider]: { status: 'done', data } }));
      } catch (err) {
        setTestResults(prev => ({ ...prev, [tc.provider]: { status: 'error', error: err.message ?? 'Fehler' } }));
      }
    }
    setTestRunning(false);
  };

  const handleSave = async () => {
    setSaving(true);
    setSaveStatus(null);
    try {
      const res = await fetch('/api/admin/affiliate/settings', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ settings }),
      });
      if (!res.ok) {
        const err = await res.json();
        throw new Error(err.error ?? 'Fehler beim Speichern.');
      }
      setSaveStatus('success');
    } catch {
      setSaveStatus('error');
    } finally {
      setSaving(false);
      setTimeout(() => setSaveStatus(null), 3500);
    }
  };

  const updateField = (provider, field, value) => {
    setSettings(prev => prev.map(s => s.provider === provider ? { ...s, [field]: value } : s));
  };

  const tabStyle = (id) => ({
    padding: '8px 18px',
    borderRadius: '10px',
    fontSize: '14px',
    fontWeight: activeTab === id ? 700 : 500,
    color: activeTab === id ? '#0EA5E9' : '#64748B',
    background: activeTab === id ? '#EFF6FF' : 'transparent',
    border: 'none',
    cursor: 'pointer',
    fontFamily: 'inherit',
    display: 'flex',
    alignItems: 'center',
    gap: '7px',
    transition: 'all 0.12s',
  });

  return (
    <div>
      {/* Tabs */}
      <div style={{ display: 'flex', gap: '4px', marginBottom: '28px', borderBottom: '1.5px solid #E2E8F0', paddingBottom: '1px' }}>
        <button style={tabStyle('settings')} onClick={() => setActiveTab('settings')}>
          <Settings size={14} strokeWidth={2} />
          Affiliate-IDs
        </button>
        <button style={tabStyle('stats')} onClick={() => setActiveTab('stats')}>
          <BarChart2 size={14} strokeWidth={2} />
          Statistiken
        </button>
        <button style={tabStyle('test')} onClick={() => setActiveTab('test')}>
          <Zap size={14} strokeWidth={2} />
          Link-Test
        </button>
      </div>

      {/* ── SETTINGS TAB ─────────────────────────────────────────────────────── */}
      {activeTab === 'settings' && (
        <div>
          <p style={{ fontSize: '14px', color: '#64748B', marginBottom: '24px', lineHeight: 1.6 }}>
            Affiliate-IDs werden automatisch in alle Links injiziert. Leere Felder werden übersprungen.
          </p>

          {settingsLoading ? (
            <div style={{ textAlign: 'center', padding: '48px', color: '#94A3B8' }}>
              <RefreshCw size={20} strokeWidth={1.5} style={{ animation: 'spin 1s linear infinite', display: 'inline-block' }} />
            </div>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '12px', marginBottom: '28px' }}>
              {PROVIDERS.map(p => {
                const row = settings.find(s => s.provider === p.id) ?? { affiliate_id: '', enabled: true };
                const Icon = p.icon;
                return (
                  <div
                    key={p.id}
                    style={{
                      background: '#FFFFFF',
                      border: `1.5px solid ${row.enabled ? '#E2E8F0' : '#F1F5F9'}`,
                      borderRadius: '16px',
                      padding: '18px 20px',
                      display: 'flex',
                      alignItems: 'center',
                      gap: '16px',
                      flexWrap: 'wrap',
                      opacity: row.enabled ? 1 : 0.55,
                      transition: 'opacity 0.15s, border-color 0.15s',
                    }}
                  >
                    {/* Provider icon + name */}
                    <div style={{ display: 'flex', alignItems: 'center', gap: '10px', minWidth: '160px', flex: '0 0 auto' }}>
                      <div style={{ width: '36px', height: '36px', borderRadius: '10px', background: p.bg, display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                        <Icon size={16} strokeWidth={2} color={p.color} />
                      </div>
                      <div>
                        <p style={{ fontSize: '14px', fontWeight: 700, color: '#0F172A', margin: 0 }}>{p.name}</p>
                        <p style={{ fontSize: '11px', color: '#94A3B8', margin: 0, fontFamily: 'monospace' }}>
                          ?{p.param}=…
                          {p.network && <span style={{ fontFamily: 'inherit', marginLeft: '6px', color: '#0EA5E9', fontWeight: 600 }}>{p.network === 'cj' ? 'CJ' : 'AWIN'} #{p.merchantId}</span>}
                        </p>
                        {p.category && <p style={{ fontSize: '10px', color: '#64748B', margin: '2px 0 0', letterSpacing: '0.04em' }}>{p.category}</p>}
                      </div>
                    </div>

                    {/* ID input */}
                    <div style={{ flex: '1 1 200px' }}>
                      <label style={{ display: 'block', fontSize: '11px', fontWeight: 600, color: '#64748B', marginBottom: '5px', textTransform: 'uppercase', letterSpacing: '0.06em' }}>
                        Affiliate-ID
                      </label>
                      <input
                        type="text"
                        value={row.affiliate_id}
                        onChange={e => updateField(p.id, 'affiliate_id', e.target.value)}
                        placeholder={p.placeholder}
                        style={{
                          width: '100%',
                          padding: '8px 12px',
                          borderRadius: '10px',
                          border: '1.5px solid #E2E8F0',
                          fontSize: '14px',
                          fontFamily: 'monospace',
                          color: '#0F172A',
                          background: '#F8FAFF',
                          outline: 'none',
                          boxSizing: 'border-box',
                        }}
                      />
                    </div>

                    {/* Enabled toggle */}
                    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '4px', flex: '0 0 auto' }}>
                      <span style={{ fontSize: '11px', fontWeight: 600, color: '#64748B', textTransform: 'uppercase', letterSpacing: '0.06em' }}>
                        Aktiv
                      </span>
                      <button
                        onClick={() => updateField(p.id, 'enabled', !row.enabled)}
                        style={{ background: 'none', border: 'none', cursor: 'pointer', padding: '2px', color: row.enabled ? '#0EA5E9' : '#CBD5E1' }}
                        aria-label={row.enabled ? `${p.name} deaktivieren` : `${p.name} aktivieren`}
                      >
                        {row.enabled
                          ? <ToggleRight size={28} strokeWidth={2} />
                          : <ToggleLeft  size={28} strokeWidth={2} />
                        }
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          )}

          {/* Save button + feedback */}
          <div style={{ display: 'flex', alignItems: 'center', gap: '14px', flexWrap: 'wrap' }}>
            <button
              onClick={handleSave}
              disabled={saving || settingsLoading}
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: '8px',
                padding: '11px 24px',
                borderRadius: '12px',
                background: saving ? '#94A3B8' : 'linear-gradient(135deg, #0EA5E9 0%, #06B6D4 100%)',
                color: '#FFFFFF',
                fontSize: '14px',
                fontWeight: 700,
                border: 'none',
                cursor: saving ? 'wait' : 'pointer',
                fontFamily: 'inherit',
                transition: 'opacity 0.15s',
              }}
            >
              {saving
                ? <RefreshCw size={14} strokeWidth={2} style={{ animation: 'spin 1s linear infinite' }} />
                : <Save size={14} strokeWidth={2} />
              }
              {saving ? 'Speichern…' : 'Einstellungen speichern'}
            </button>

            {saveStatus === 'success' && (
              <span style={{ display: 'flex', alignItems: 'center', gap: '6px', fontSize: '14px', color: '#059669', fontWeight: 600 }}>
                <CheckCircle size={15} strokeWidth={2} />
                Gespeichert
              </span>
            )}
            {saveStatus === 'error' && (
              <span style={{ display: 'flex', alignItems: 'center', gap: '6px', fontSize: '14px', color: '#DC2626', fontWeight: 600 }}>
                <AlertCircle size={15} strokeWidth={2} />
                Fehler beim Speichern
              </span>
            )}
          </div>

          {/* Example URL card */}
          <div style={{ background: '#F0F9FF', border: '1.5px solid #BAE6FD', borderRadius: '14px', padding: '16px 20px', marginTop: '28px' }}>
            <p style={{ fontSize: '12px', fontWeight: 700, color: '#0284C7', textTransform: 'uppercase', letterSpacing: '0.08em', margin: '0 0 8px' }}>
              Redirect-Beispiel
            </p>
            <p style={{ fontSize: '13px', color: '#0F172A', margin: '0 0 4px', fontFamily: 'monospace' }}>
              /go/booking?url=https://www.booking.com/hotel/de/...
            </p>
            <p style={{ fontSize: '13px', color: '#0F172A', margin: 0, fontFamily: 'monospace' }}>
              → https://www.anrdoezrs.net/click-<em style={{ color: '#0284C7' }}>IHRE_PID</em>-15734849?url=https://www.booking.com/hotel/de/... (CJ)
            </p>
          </div>
        </div>
      )}

      {/* ── STATS TAB ────────────────────────────────────────────────────────── */}
      {activeTab === 'stats' && (
        <div>
          {statsLoading && (
            <div style={{ textAlign: 'center', padding: '48px', color: '#94A3B8' }}>
              <RefreshCw size={20} strokeWidth={1.5} style={{ animation: 'spin 1s linear infinite', display: 'inline-block' }} />
              <p style={{ fontSize: '14px', marginTop: '12px' }}>Lade Statistiken…</p>
            </div>
          )}

          {statsError && (
            <div style={{ background: '#FEF2F2', border: '1.5px solid #FECACA', borderRadius: '14px', padding: '16px 20px', display: 'flex', gap: '10px', alignItems: 'flex-start' }}>
              <AlertCircle size={16} strokeWidth={2} color="#DC2626" style={{ flexShrink: 0, marginTop: '1px' }} />
              <p style={{ fontSize: '14px', color: '#DC2626', margin: 0 }}>{statsError}</p>
            </div>
          )}

          {stats && (
            <>
              {/* Click counts */}
              <div style={{ display: 'flex', gap: '12px', flexWrap: 'wrap', marginBottom: '24px' }}>
                <StatCard label="Heute"   value={stats.today} sub="Affiliate-Klicks" />
                <StatCard label="7 Tage"  value={stats.week}  sub="Affiliate-Klicks" />
                <StatCard label="30 Tage" value={stats.month} sub="Affiliate-Klicks" />
              </div>

              {/* Top tables */}
              <div style={{ display: 'flex', gap: '16px', flexWrap: 'wrap' }}>
                <TopTable
                  title="Top Anbieter (30 Tage)"
                  icon={TrendingUp}
                  rows={stats.topProviders}
                  keyField="clicks"
                  labelField="provider"
                />
                <TopTable
                  title="Top Reiseziele (30 Tage)"
                  icon={MapPin}
                  rows={stats.topDestinations}
                  keyField="clicks"
                  labelField="destination"
                />
              </div>

              {stats.month === 0 && (
                <div style={{ textAlign: 'center', padding: '40px', color: '#94A3B8' }}>
                  <BarChart2 size={32} strokeWidth={1} style={{ marginBottom: '12px', display: 'block', margin: '0 auto 12px' }} />
                  <p style={{ fontSize: '14px', margin: 0 }}>Noch keine Klicks in den letzten 30 Tagen.</p>
                </div>
              )}

              <div style={{ marginTop: '16px', textAlign: 'right' }}>
                <button
                  onClick={() => { setStats(null); loadStats(); }}
                  style={{ fontSize: '13px', color: '#0EA5E9', background: 'none', border: 'none', cursor: 'pointer', display: 'inline-flex', alignItems: 'center', gap: '5px', fontFamily: 'inherit' }}
                >
                  <RefreshCw size={12} strokeWidth={2} />
                  Aktualisieren
                </button>
              </div>
            </>
          )}
        </div>
      )}

      {/* ── TEST TAB ─────────────────────────────────────────────────────────── */}
      {activeTab === 'test' && (
        <div>
          <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', gap: '16px', marginBottom: '24px', flexWrap: 'wrap' }}>
            <p style={{ fontSize: '14px', color: '#64748B', margin: 0, lineHeight: 1.6, flex: '1 1 200px' }}>
              Testet für jeden Provider, ob die Affiliate-ID korrekt injiziert wird und wie der finale Link aussieht.
              Voraussetzung: IDs müssen im Tab „Affiliate-IDs" gespeichert sein.
            </p>
            <button
              onClick={runAllTests}
              disabled={testRunning}
              style={{
                display: 'inline-flex', alignItems: 'center', gap: '7px',
                padding: '10px 20px', borderRadius: '12px', border: 'none',
                background: testRunning ? '#94A3B8' : 'linear-gradient(135deg, #0EA5E9 0%, #06B6D4 100%)',
                color: '#FFFFFF', fontSize: '14px', fontWeight: 700,
                cursor: testRunning ? 'wait' : 'pointer', fontFamily: 'inherit',
                flexShrink: 0,
              }}
            >
              {testRunning
                ? <RefreshCw size={14} strokeWidth={2} style={{ animation: 'spin 1s linear infinite' }} />
                : <Zap size={14} strokeWidth={2} />
              }
              {testRunning ? 'Teste…' : 'Alle Provider testen'}
            </button>
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
            {TEST_CASES.map(tc => {
              const p    = PROVIDERS.find(pr => pr.id === tc.provider);
              const Icon = p?.icon ?? Hotel;
              const res  = testResults[tc.provider];

              let badge, badgeColor, badgeBg, diagText;
              if (!res) {
                badge = '○ Nicht getestet'; badgeColor = '#94A3B8'; badgeBg = '#F8FAFC'; diagText = null;
              } else if (res.status === 'running') {
                badge = '⟳ Teste…';       badgeColor = '#0EA5E9'; badgeBg = '#EFF6FF'; diagText = null;
              } else if (res.status === 'error') {
                badge = '✕ Verbindungsfehler'; badgeColor = '#EF4444'; badgeBg = '#FEF2F2'; diagText = res.error;
              } else if (res.data?.summary?.ok) {
                badge = '✓ OK';            badgeColor = '#059669'; badgeBg = '#ECFDF5'; diagText = res.data.diagnosis;
              } else {
                badge = '⚠ Keine ID / Problem'; badgeColor = '#D97706'; badgeBg = '#FFFBEB'; diagText = res.data?.diagnosis;
              }

              const outputUrl = res?.data?.summary?.output;
              const inputUrl  = tc.url;

              return (
                <div key={tc.provider} style={{
                  background: '#FFFFFF', border: '1.5px solid #E2E8F0',
                  borderRadius: '14px', padding: '14px 18px',
                }}>
                  <div style={{ display: 'flex', alignItems: 'flex-start', gap: '12px' }}>
                    {/* Icon */}
                    <div style={{
                      width: '34px', height: '34px', borderRadius: '9px',
                      background: p?.bg ?? '#F1F5F9',
                      display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0,
                    }}>
                      <Icon size={15} strokeWidth={2} color={p?.color ?? '#64748B'} />
                    </div>

                    {/* Content */}
                    <div style={{ flex: 1, minWidth: 0 }}>
                      {/* Row 1: Name + badge */}
                      <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '6px', flexWrap: 'wrap' }}>
                        <span style={{ fontWeight: 700, fontSize: '13px', color: '#0F172A' }}>{tc.label}</span>
                        <span style={{
                          fontSize: '11px', fontWeight: 700, color: badgeColor,
                          background: badgeBg, padding: '2px 8px', borderRadius: '20px',
                          border: `1px solid ${badgeColor}22`,
                        }}>
                          {badge}
                        </span>
                      </div>

                      {/* Row 2: Input URL */}
                      <div style={{ fontSize: '11px', color: '#94A3B8', fontFamily: 'monospace', marginBottom: '3px', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                        In: {inputUrl}
                      </div>

                      {/* Row 3: Output URL (only when done) */}
                      {res?.status === 'done' && outputUrl && (
                        <div style={{ display: 'flex', alignItems: 'flex-start', gap: '5px', marginBottom: '4px' }}>
                          <span style={{ fontSize: '11px', fontFamily: 'monospace', color: res.data?.summary?.ok ? '#059669' : '#94A3B8', wordBreak: 'break-all', flex: 1 }}>
                            → {outputUrl.length > 120 ? outputUrl.slice(0, 120) + '…' : outputUrl}
                          </span>
                          {res.data?.summary?.ok && (
                            <a
                              href={outputUrl}
                              target="_blank"
                              rel="noopener noreferrer"
                              style={{ color: '#0EA5E9', flexShrink: 0, lineHeight: 1 }}
                              title="Link öffnen"
                            >
                              <ExternalLink size={11} strokeWidth={2} />
                            </a>
                          )}
                        </div>
                      )}

                      {/* Row 4: Diagnosis */}
                      {diagText && (
                        <div style={{ fontSize: '11px', color: badgeColor, lineHeight: 1.5 }}>
                          {diagText}
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>

          {/* Legend */}
          <div style={{ marginTop: '20px', padding: '14px 18px', background: '#F8FAFC', borderRadius: '12px', border: '1px solid #E2E8F0' }}>
            <p style={{ fontSize: '12px', fontWeight: 700, color: '#64748B', margin: '0 0 8px', textTransform: 'uppercase', letterSpacing: '0.05em' }}>Hinweise</p>
            <ul style={{ fontSize: '12px', color: '#64748B', margin: 0, paddingLeft: '16px', lineHeight: 1.8 }}>
              <li><strong>AWIN-Provider</strong> (Center Parcs, Landal, …): Der finale Link geht über awin1.com mit deiner AWIN Publisher-ID.</li>
              <li><strong>Keine ID / Problem</strong>: Trage die Affiliate-ID unter „Affiliate-IDs" ein und speichere.</li>
              <li><strong>Link öffnen</strong> (↗): Öffnet den fertigen Affiliate-Link um den Redirect live zu prüfen.</li>
            </ul>
          </div>
        </div>
      )}

      <style>{`@keyframes spin { from { transform: rotate(0deg); } to { transform: rotate(360deg); } }`}</style>
    </div>
  );
}
