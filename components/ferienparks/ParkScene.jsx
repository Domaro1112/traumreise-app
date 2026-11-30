// Illustration für Parks ohne eigenes Bild – passend zur Lage (Meer, See, Berge oder Wald).
// Tageszeit und Details variieren je Park, damit nicht alle Karten gleich aussehen.

const PALETTES = [
  { sky1: '#7DD3FC', sky2: '#E0F2FE', sun: '#FDE68A' },   // Tag
  { sky1: '#FDBA74', sky2: '#FEF3C7', sun: '#FFF7ED' },   // Abendsonne
  { sky1: '#A5B4FC', sky2: '#FCE7F3', sun: '#FDE68A' },   // Dämmerung
];

function hash(s) { let h = 0; for (const c of String(s)) h = (h * 31 + c.charCodeAt(0)) >>> 0; return h; }

export function sceneType(features = []) {
  const f = new Set(features);
  if (f.has('meer')) return 'meer';
  if (f.has('see')) return 'see';
  if (f.has('berge') || f.has('winter')) return 'berge';
  return 'natur';
}

function Pine({ x, y, s = 1, c = '#166534' }) {
  return <g transform={`translate(${x} ${y}) scale(${s})`}><rect x="-2" y="0" width="4" height="10" fill="#78350F" /><path d="M0-34 14-6H-14Z" fill={c} /><path d="M0-24 11 2H-11Z" fill={c} opacity="0.92" /></g>;
}
function Cabin({ x, y, s = 1 }) {
  return <g transform={`translate(${x} ${y}) scale(${s})`}><rect x="-14" y="-12" width="28" height="18" rx="2" fill="#FFFFFF" /><path d="M-18-12 0-26 18-12Z" fill="#F97316" /><rect x="-4" y="-4" width="8" height="10" fill="#0EA5E9" /></g>;
}

export default function ParkScene({ features, seed, className }) {
  const type = sceneType(features);
  const h = hash(seed);
  const p = PALETTES[h % PALETTES.length];
  const sunX = 60 + (h % 260);
  const id = `ps${h % 100000}`;
  const winter = (features ?? []).includes('winter');

  return (
    <svg viewBox="0 0 400 250" preserveAspectRatio="xMidYMid slice" className={className} role="img" aria-label="Illustration der Landschaft am Park">
      <defs>
        <linearGradient id={`${id}s`} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor={p.sky1} /><stop offset="1" stopColor={p.sky2} /></linearGradient>
        <linearGradient id={`${id}w`} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#22D3EE" /><stop offset="1" stopColor="#0284C7" /></linearGradient>
      </defs>
      <rect width="400" height="250" fill={`url(#${id}s)`} />
      <circle cx={sunX} cy="62" r="26" fill={p.sun} opacity="0.95" />
      <g fill="#FFFFFF" opacity="0.85">
        <ellipse cx={(sunX + 150) % 380} cy="44" rx="34" ry="9" /><ellipse cx={(sunX + 170) % 380} cy="36" rx="20" ry="8" />
      </g>

      {type === 'meer' && <>
        <path d="M0 150 Q100 140 200 148 T400 146 V250 H0Z" fill={`url(#${id}w)`} />
        <path d="M0 160 Q50 154 100 160 T200 160 T300 160 T400 160" stroke="#FFFFFF" strokeWidth="2" fill="none" opacity="0.6" />
        <path d="M0 176 Q60 170 120 176 T240 176 T360 176 T480 176" stroke="#FFFFFF" strokeWidth="2" fill="none" opacity="0.45" />
        <path d="M0 200 Q120 186 230 198 T400 192 V250 H0Z" fill="#FDE68A" />
        <g transform={`translate(${250 + (h % 90)} 196)`}><rect x="-1.5" y="-38" width="3" height="40" fill="#475569" /><path d="M-30-36 Q0-56 30-36Z" fill="#F97316" /><path d="M-30-36 Q-15-44 0-36 Q15-44 30-36" fill="#FB923C" /></g>
        <g transform="translate(70 214)"><rect x="-18" y="-6" width="36" height="8" rx="3" fill="#0EA5E9" /><circle cx="26" cy="-8" r="7" fill="#F43F5E" /></g>
      </>}

      {type === 'see' && <>
        <path d="M0 150 Q80 110 170 140 T400 128 V250 H0Z" fill="#86EFAC" />
        <path d="M0 162 Q90 132 200 154 T400 146 V250 H0Z" fill="#4ADE80" />
        {h % 2 === 0 && <path d={`M${120 + (h % 60)} 150 L${190 + (h % 60)} 104 L${250 + (h % 60)} 150Z`} fill="#94A3B8" opacity="0.7" />}
        <ellipse cx={190 + (h % 40)} cy="200" rx="170" ry="34" fill={`url(#${id}w)`} />
        <path d="M80 200 Q140 194 200 200 T330 200" stroke="#FFFFFF" strokeWidth="2" fill="none" opacity="0.55" />
        <Pine x={40} y={176} s={1.1} /><Pine x={70} y={170} s={0.9} c="#15803D" /><Pine x={350} y={176} s={1.2} /><Pine x={378} y={170} s={0.9} c="#15803D" />
        <Cabin x={260 + (h % 70)} y={168} s={0.9} />
        {h % 3 !== 0 && <Cabin x={110 + (h % 50)} y={164} s={0.7} />}
        <path d={`M${150 + (h % 120)} 205 l10-8 h20 l-6 8Z`} fill="#F97316" />
        {h % 3 === 0 && <path d={`M${120 + (h % 90)} 196 v-18 l12 16Z`} fill="#FFFFFF" />}
      </>}

      {type === 'berge' && <>
        <path d="M0 170 L70 92 L120 140 L190 70 L260 150 L320 100 L400 160 V250 H0Z" fill="#94A3B8" />
        <path d="M190 70 L172 92 L184 90 L194 98 L206 86Z" fill="#FFFFFF" /><path d="M70 92 L58 106 L70 104 L80 108Z" fill="#FFFFFF" />
        <path d="M0 190 Q100 150 200 182 T400 172 V250 H0Z" fill={winter ? '#F1F5F9' : '#86EFAC'} />
        <path d="M0 214 Q120 194 240 210 T400 204 V250 H0Z" fill={winter ? '#E2E8F0' : '#4ADE80'} />
        <Pine x={50} y={214} s={1.1} /><Pine x={86} y={206} s={0.85} c="#15803D" /><Pine x={330} y={212} s={1.15} /><Pine x={364} y={204} s={0.8} c="#15803D" />
        <Cabin x={210} y={206} s={1} />
      </>}

      {type === 'natur' && <>
        <path d="M0 160 Q100 126 200 150 T400 140 V250 H0Z" fill="#86EFAC" />
        {[20, 60, 100, 300, 340, 380].map((x, i) => <Pine key={x} x={x} y={162 + (i % 2) * 6} s={0.9 + (i % 3) * 0.12} c={i % 2 ? '#15803D' : '#166534'} />)}
        <path d="M0 196 Q120 176 230 192 T400 186 V250 H0Z" fill="#4ADE80" />
        <path d="M150 250 Q190 214 200 196 Q210 214 250 250Z" fill="#FDE68A" opacity="0.85" />
        <Cabin x={140} y={190} s={1} /><Cabin x={262} y={186} s={0.8} />
        {[60, 340].map(x => <Pine key={`f${x}`} x={x} y={232} s={1.2} />)}
      </>}
    </svg>
  );
}
