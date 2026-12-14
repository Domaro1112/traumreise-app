'use client';

// Fortschrittsbalken für Bild-Uploads. percent: 0–100; bei 100 verarbeitet der Server noch.
export default function UploadProgress({ percent = 0, label, compact = false }) {
  const p = Math.max(0, Math.min(100, Math.round(percent)));
  const processing = p >= 100;
  const text = label ?? (processing ? 'Wird verarbeitet…' : 'Wird hochgeladen…');
  return (
    <div role="status" aria-live="polite" style={{ width: '100%', textAlign: 'left' }}>
      <style>{`@keyframes up-stripes{from{background-position:0 0}to{background-position:28px 0}}`}</style>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', gap: 8, marginBottom: compact ? 4 : 8 }}>
        <span style={{ fontSize: compact ? 12 : 13, fontWeight: 700, color: '#0369A1' }}>{text}</span>
        {!processing && <span style={{ fontSize: 12, fontWeight: 600, color: '#64748B' }}>{p} %</span>}
      </div>
      <div
        role="progressbar"
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={p}
        aria-label="Upload-Fortschritt"
        style={{ height: compact ? 6 : 8, borderRadius: 999, background: '#E0F2FE', overflow: 'hidden' }}
      >
        <div
          style={{
            width: `${Math.max(p, 4)}%`,
            height: '100%',
            borderRadius: 999,
            background: processing
              ? 'repeating-linear-gradient(45deg,#0EA5E9 0 10px,#38BDF8 10px 14px)'
              : 'linear-gradient(90deg,#0EA5E9,#06B6D4)',
            backgroundSize: processing ? '28px 28px' : undefined,
            animation: processing ? 'up-stripes .8s linear infinite' : undefined,
            transition: 'width .2s ease',
          }}
        />
      </div>
    </div>
  );
}
