// Ilustraciones del ambiente: personajes, tanteador de fósforos, mate, fileteado.
// Todo SVG inline; los colores principales son el celeste y blanco, el dorado
// del fileteado porteño y el rojo de los carteles de bodegón.

const OUT = '#2a1a10';
const GOLD = '#e8b32f';
const GOLD_DARK = '#9a620c';
const RED = '#c9382c';

// ---------------------------------------------------------------------------
// Fileteado: guarda ornamental simétrica
// ---------------------------------------------------------------------------

function fileteadoHalf(): string {
  const stem =
    'M10,0 C22,0 24,-9 36,-9 C48,-9 48,0 60,0 C72,0 74,-7 84,-7 C94,-7 94,0 104,0 C114,0 118,-3 126,-3 L152,-3';
  return `
    <path d="${stem}" fill="none" stroke="${GOLD}" stroke-width="1.7" stroke-linecap="round"/>
    <path d="M36,-9 C36,-15 44,-15 44,-9.5 C44,-6 40,-6 40,-8.6" fill="none" stroke="${GOLD}" stroke-width="1.3" stroke-linecap="round"/>
    <path d="M84,-7 C84,-12 91,-12 91,-7.6 C91,-4.6 87.6,-4.6 87.6,-6.6" fill="none" stroke="${GOLD}" stroke-width="1.2" stroke-linecap="round"/>
    <path d="M22,-4 C17,-12 26,-15 29,-12 C29,-8 26,-5 22,-4Z" fill="${RED}" stroke="${GOLD_DARK}" stroke-width="0.6"/>
    <path d="M70,-4 C66,-10 73,-13 76,-10.5 C76,-7 73,-4.5 70,-4Z" fill="${RED}" stroke="${GOLD_DARK}" stroke-width="0.6"/>
    <path d="M112,-2 C110,-8 116,-10 119,-8 C119,-5 116,-3 112,-2Z" fill="${RED}" stroke="${GOLD_DARK}" stroke-width="0.6"/>
    <circle cx="60" cy="0" r="1.8" fill="${RED}"/>
    <circle cx="104" cy="0" r="1.8" fill="${RED}"/>
    <circle cx="152" cy="-3" r="2.2" fill="${GOLD}" stroke="${GOLD_DARK}" stroke-width="0.6"/>`;
}

export function fileteado(className = 'fileteado'): string {
  const half = fileteadoHalf();
  return `<svg class="${className}" viewBox="0 0 320 30" preserveAspectRatio="xMidYMid meet" aria-hidden="true">
    <g transform="translate(160 15)">
      <g>${half}</g>
      <g transform="scale(-1 1)">${half}</g>
      <g transform="scale(1 -1)" opacity=".55"><g>${half}</g><g transform="scale(-1 1)">${half}</g></g>
      <path d="M0,-8 L8,0 L0,8 L-8,0Z" fill="${RED}" stroke="${GOLD}" stroke-width="1.5"/>
      <path d="M0,-3.4 L3.4,0 L0,3.4 L-3.4,0Z" fill="${GOLD}"/>
      <circle cx="-15" cy="0" r="1.6" fill="${GOLD}"/>
      <circle cx="15" cy="0" r="1.6" fill="${GOLD}"/>
    </g>
  </svg>`;
}

// ---------------------------------------------------------------------------
// Tanteador de fósforos (cuadrados de 5: 4 lados + la diagonal)
// ---------------------------------------------------------------------------

function stick(x1: number, y1: number, x2: number, y2: number, lit: boolean): string {
  if (!lit) {
    return `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="rgba(255,255,255,.13)" stroke-width="3" stroke-linecap="round"/>`;
  }
  // el fósforo termina en la cabeza roja, en (x2, y2)
  return `
    <line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="#ecc97a" stroke-width="3.2" stroke-linecap="round"/>
    <line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="#a87a2b" stroke-width="0.8" stroke-linecap="round" opacity=".6"/>
    <circle cx="${x2}" cy="${y2}" r="2.5" fill="#c0392b" stroke="#6d160e" stroke-width="0.6"/>`;
}

export function matchScoreSvg(points: number): string {
  const s = 22;
  const gap = 12;
  const colW = s + gap;
  const rowH = s + 16;
  const w = 3 * colW + 6;
  const h = 2 * rowH + 8;
  let out = '';
  for (let g = 0; g < 6; g++) {
    const row = g < 3 ? 0 : 1;
    const col = g % 3;
    const x = col * colW + 6;
    const y = row * rowH + 14;
    const lit = Math.min(5, Math.max(0, points - g * 5));
    out += stick(x, y, x + s, y, lit >= 1); // arriba
    out += stick(x + s, y, x + s, y + s, lit >= 2); // derecha
    out += stick(x + s, y + s, x, y + s, lit >= 3); // abajo
    out += stick(x, y + s, x, y, lit >= 4); // izquierda
    out += stick(x + 1, y + s - 1, x + s - 1, y + 1, lit >= 5); // diagonal
  }
  const label = (txt: string, y: number) =>
    `<text x="6" y="${y}" font-family="Caveat, 'Segoe Print', cursive" font-size="11" font-weight="700" fill="rgba(255,244,214,.62)" letter-spacing="1">${txt}</text>`;
  return `<svg class="matches" viewBox="0 0 ${w} ${h}" aria-label="${points} puntos">
    ${label('MALAS', 9)}
    ${label('BUENAS', rowH + 9)}
    ${out}
  </svg>`;
}

// ---------------------------------------------------------------------------
// Personajes
// ---------------------------------------------------------------------------

/** El León: el rival. Melena dorada, cara de león y gesto canchero. */
export function rivalAvatar(speaking: boolean): string {
  const cx = 50;
  const cy = 45;
  const spikes: string[] = [];
  const N = 16;
  for (let i = 0; i < N; i++) {
    const a = (i / N) * Math.PI * 2;
    const spread = (Math.PI / N) * 0.92;
    const rIn = 25;
    const rOut = i % 2 === 0 ? 35 : 31.5;
    const p = (r: number, ang: number) =>
      `${(cx + Math.cos(ang) * r).toFixed(1)},${(cy + Math.sin(ang) * r).toFixed(1)}`;
    spikes.push(
      `<path d="M${p(rIn, a - spread)} L${p(rOut, a)} L${p(rIn, a + spread)} Z" fill="${
        i % 2 === 0 ? '#c9801f' : '#b56d16'
      }" stroke="${OUT}" stroke-width="1.4" stroke-linejoin="round"/>`,
    );
  }

  const mouth = speaking
    ? `<path d="M42,62.4 Q50,60.2 58,62.4 Q57,69.8 50,70.8 Q43,69.8 42,62.4Z" fill="#5c1414" stroke="${OUT}" stroke-width="1.3" stroke-linejoin="round"/>
       <path d="M44,63.8 Q50,62.8 56,63.8 Q55,65.4 50,65.7 Q45,65.4 44,63.8Z" fill="#fff6e6"/>
       <path d="M46.5,68.4 Q50,71 53.5,68.4 Q50,69.4 46.5,68.4Z" fill="#e06a63"/>`
    : `<path d="M44.5,64.6 Q50.5,68 55.5,64.2" fill="none" stroke="${OUT}" stroke-width="1.5" stroke-linecap="round"/>`;

  return `<svg class="avatar-svg" viewBox="0 0 100 100" aria-hidden="true">
    <defs>
      <radialGradient id="leon-bg" cx="50%" cy="38%" r="78%">
        <stop offset="0%" stop-color="#ffe1a0"/>
        <stop offset="60%" stop-color="#f4bd5e"/>
        <stop offset="100%" stop-color="#e08f2a"/>
      </radialGradient>
    </defs>
    <rect width="100" height="100" fill="url(#leon-bg)"/>
    <g opacity=".28" fill="#fff8e2">
      <path d="M50,45 L46,2 L54,2 Z"/>
      <path d="M50,45 L90,18 L94,26 Z"/>
      <path d="M50,45 L94,52 L93,62 Z"/>
      <path d="M50,45 L80,94 L70,97 Z"/>
      <path d="M50,45 L20,97 L11,93 Z"/>
      <path d="M50,45 L4,56 L6,46 Z"/>
      <path d="M50,45 L10,22 L18,16 Z"/>
    </g>
    <path d="M2,104 C5,82 24,74 50,74 C76,74 95,82 98,104 Z" fill="#3a2418" stroke="${OUT}" stroke-width="2" stroke-linejoin="round"/>
    <path d="M40,79 Q50,92 61,79 L57,75 Q50,85 44,75 Z" fill="${RED}" stroke="${OUT}" stroke-width="1.5" stroke-linejoin="round"/>
    <circle cx="50" cy="45" r="28" fill="#a85a14" stroke="${OUT}" stroke-width="2"/>
    ${spikes.join('')}
    <circle cx="50" cy="45" r="23.5" fill="#d98f2f" stroke="${OUT}" stroke-width="1.2"/>
    <circle cx="34" cy="27" r="6.6" fill="#e0a86a" stroke="${OUT}" stroke-width="1.8"/>
    <circle cx="66" cy="27" r="6.6" fill="#e0a86a" stroke="${OUT}" stroke-width="1.8"/>
    <circle cx="34" cy="27" r="3.1" fill="#d98a7a"/>
    <circle cx="66" cy="27" r="3.1" fill="#d98a7a"/>
    <ellipse cx="50" cy="46" rx="20.5" ry="23" fill="#f2c48f" stroke="${OUT}" stroke-width="2"/>
    <path d="M31.5,37.2 Q41,33.2 47.5,36.4" fill="none" stroke="#7a4413" stroke-width="3" stroke-linecap="round"/>
    <path d="M69,40 Q59,36.6 52.5,39.4" fill="none" stroke="#7a4413" stroke-width="3" stroke-linecap="round"/>
    <ellipse cx="40.5" cy="44.6" rx="4" ry="3.2" fill="#fffdf7" stroke="${OUT}" stroke-width="1.2"/>
    <ellipse cx="59.5" cy="44.6" rx="4" ry="3.2" fill="#fffdf7" stroke="${OUT}" stroke-width="1.2"/>
    <circle cx="41.2" cy="45.1" r="1.7" fill="#241209"/>
    <circle cx="58.8" cy="45.1" r="1.7" fill="#241209"/>
    <circle cx="40.6" cy="44.3" r="0.55" fill="#fff"/>
    <circle cx="58.2" cy="44.3" r="0.55" fill="#fff"/>
    <ellipse cx="50" cy="61" rx="13" ry="8.8" fill="#f8e6c8" stroke="${OUT}" stroke-width="1.4"/>
    <path d="M45.4,57 Q50,54.2 54.6,57 Q55,60.4 50,61.2 Q45,60.4 45.4,57Z" fill="#3a2318" stroke="${OUT}" stroke-width="1"/>
    <path d="M50,61.2 L50,63.4" fill="none" stroke="${OUT}" stroke-width="1.1" stroke-linecap="round"/>
    ${mouth}
    <g fill="${OUT}" opacity=".55">
      <circle cx="42" cy="59.5" r="0.6"/><circle cx="44.5" cy="61.5" r="0.6"/>
      <circle cx="56" cy="59.5" r="0.6"/><circle cx="58" cy="61.6" r="0.6"/>
    </g>
    <g stroke="${OUT}" stroke-width="0.9" stroke-linecap="round" opacity=".65">
      <path d="M37,60.5 L29.5,59.2"/><path d="M37,63 L30,63.6"/>
      <path d="M63,60.5 L70.5,59.2"/><path d="M63,63 L70,63.6"/>
    </g>
  </svg>`;
}

/** El jugador: pelo enrulado y camiseta celeste y blanca. */
export function playerAvatar(speaking: boolean): string {
  const mouth = speaking
    ? `<path d="M42,64 Q50,75 58,64 Z" fill="#7a1f1f" stroke="${OUT}" stroke-width="1.4" stroke-linejoin="round"/><path d="M44,64.6 H56" stroke="#fff" stroke-width="2"/>`
    : `<path d="M43,65 Q50,70.4 57,65" fill="none" stroke="${OUT}" stroke-width="1.7" stroke-linecap="round"/>`;
  let stripes = '';
  for (let x = -4; x < 104; x += 20) stripes += `<rect x="${x}" y="70" width="10" height="40" fill="#74acdf"/>`;
  return `<svg class="avatar-svg" viewBox="0 0 100 100" aria-hidden="true">
    <defs><clipPath id="av-me-clip"><path d="M6,104 C8,80 28,74 50,74 C72,74 92,80 94,104 Z"/></clipPath></defs>
    <rect width="100" height="100" fill="#a5cdee"/>
    <path d="M0,0 H100 V30 H0Z" fill="#fff" opacity=".28"/>
    <g clip-path="url(#av-me-clip)"><rect x="0" y="70" width="100" height="40" fill="#fffdf6"/>${stripes}</g>
    <path d="M6,104 C8,80 28,74 50,74 C72,74 92,80 94,104" fill="none" stroke="${OUT}" stroke-width="2" stroke-linejoin="round"/>
    <path d="M40,75 Q50,88 60,75 L57,72 Q50,80 43,72 Z" fill="#12324f" stroke="${OUT}" stroke-width="1.3" stroke-linejoin="round"/>
    <path d="M43,58 L43,72 Q50,78 57,72 L57,58Z" fill="#c98f63" stroke="${OUT}" stroke-width="1.6" stroke-linejoin="round"/>
    <ellipse cx="29.5" cy="50" rx="3.6" ry="5.4" fill="#d9a073" stroke="${OUT}" stroke-width="1.6"/>
    <ellipse cx="70.5" cy="50" rx="3.6" ry="5.4" fill="#d9a073" stroke="${OUT}" stroke-width="1.6"/>
    <ellipse cx="50" cy="49" rx="20.5" ry="23.5" fill="#e3b088" stroke="${OUT}" stroke-width="2"/>
    <path d="M28.6,50 C26,34 34,22 50,22 C66,22 74,34 71.4,50 C69,42 64,36 50,36 C36,36 31,42 28.6,50Z" fill="#2a1a14" stroke="${OUT}" stroke-width="1.6" stroke-linejoin="round"/>
    <g fill="#2a1a14" stroke="${OUT}" stroke-width="1.6">
      <circle cx="34" cy="26" r="6.4"/><circle cx="43.5" cy="20.4" r="6.8"/><circle cx="56.5" cy="20.4" r="6.8"/><circle cx="66" cy="26" r="6.4"/><circle cx="50" cy="22.6" r="5.6"/>
    </g>
    <path d="M28.6,50 q-1,6 1.6,11" fill="none" stroke="#2a1a14" stroke-width="3" stroke-linecap="round"/>
    <path d="M71.4,50 q1,6 -1.6,11" fill="none" stroke="#2a1a14" stroke-width="3" stroke-linecap="round"/>
    <path d="M35,44.4 Q40.5,41.4 46,43.6" fill="none" stroke="#2a1a14" stroke-width="2.8" stroke-linecap="round"/>
    <path d="M54,43.6 Q59.5,41.4 65,44.4" fill="none" stroke="#2a1a14" stroke-width="2.8" stroke-linecap="round"/>
    <ellipse cx="41" cy="49.4" rx="3.5" ry="2.8" fill="#fff" stroke="${OUT}" stroke-width="1.2"/>
    <ellipse cx="59" cy="49.4" rx="3.5" ry="2.8" fill="#fff" stroke="${OUT}" stroke-width="1.2"/>
    <circle cx="41.4" cy="49.6" r="1.6" fill="${OUT}"/>
    <circle cx="59.4" cy="49.6" r="1.6" fill="${OUT}"/>
    <path d="M50,50 L47.6,58 Q50,60 52.8,58" fill="none" stroke="#a8693f" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/>
    <circle cx="35" cy="58.4" r="3.4" fill="#e98c78" opacity=".45"/>
    <circle cx="65" cy="58.4" r="3.4" fill="#e98c78" opacity=".45"/>
    ${mouth}
    <path d="M38,66 Q40,76 50,77 Q60,76 62,66" fill="none" stroke="#2a1a14" stroke-width="0" />
    <g fill="#2a1a14" opacity=".35"><circle cx="40" cy="69" r=".7"/><circle cx="44" cy="72" r=".7"/><circle cx="50" cy="73" r=".7"/><circle cx="56" cy="72" r=".7"/><circle cx="60" cy="69" r=".7"/><circle cx="47" cy="71" r=".7"/><circle cx="53" cy="71" r=".7"/></g>
  </svg>`;
}

// ---------------------------------------------------------------------------
// Utilería de mesa
// ---------------------------------------------------------------------------

export function mateSvg(): string {
  return `<svg class="deco-mate" viewBox="0 0 64 84" aria-hidden="true">
    <ellipse cx="32" cy="79" rx="20" ry="3.4" fill="rgba(0,0,0,.35)"/>
    <path d="M42,3 L27,36" stroke="#d5d8de" stroke-width="2.6" stroke-linecap="round"/>
    <path d="M42,3 L27,36" stroke="#8f949e" stroke-width="0.8" stroke-linecap="round"/>
    <ellipse cx="43" cy="3.4" rx="3.4" ry="2.2" fill="#d5d8de" stroke="#8f949e" stroke-width="0.8"/>
    <path d="M13,36 C8,52 14,74 32,77 C50,74 56,52 51,36 Z" fill="#8a5a2d" stroke="#3b2210" stroke-width="1.6" stroke-linejoin="round"/>
    <path d="M17,44 C16,56 20,68 27,72" fill="none" stroke="#b27e45" stroke-width="2.4" stroke-linecap="round" opacity=".7"/>
    <ellipse cx="32" cy="36" rx="19" ry="6" fill="#5b7a2b" stroke="#2d3f12" stroke-width="1.4"/>
    <ellipse cx="29" cy="35" rx="9" ry="2.4" fill="#7a9a3a" opacity=".8"/>
    <path d="M13,36 Q32,45 51,36 L50.4,40.6 Q32,50 13.6,40.6 Z" fill="#d5d8de" stroke="#6b6f78" stroke-width="1.1" stroke-linejoin="round"/>
    <path d="M22,72 Q32,76 42,72 L41,76.4 Q32,79.4 23,76.4 Z" fill="#d5d8de" stroke="#6b6f78" stroke-width="1"/>
    <path d="M42,3 L27,36" stroke="#d5d8de" stroke-width="2.6" stroke-linecap="round" opacity="0"/>
  </svg>`;
}

export function cafeSvg(): string {
  return `<svg class="deco-cafe" viewBox="0 0 84 72" aria-hidden="true">
    <path d="M30,18 q-5,-7 0,-13 M42,18 q-5,-7 0,-13 M54,18 q-5,-7 0,-13" fill="none" stroke="rgba(255,255,255,.38)" stroke-width="2" stroke-linecap="round"/>
    <ellipse cx="42" cy="64" rx="34" ry="6" fill="rgba(0,0,0,.35)"/>
    <ellipse cx="42" cy="60" rx="33" ry="6.4" fill="#f7f0de" stroke="#b9a273" stroke-width="1.2"/>
    <path d="M62,36 C77,33 77,52 59,50" fill="none" stroke="#b9a273" stroke-width="4.6" stroke-linecap="round"/>
    <path d="M62,36 C77,33 77,52 59,50" fill="none" stroke="#fffaf0" stroke-width="2.2" stroke-linecap="round"/>
    <path d="M20,28 H64 C64,48 56,58 42,58 C28,58 20,48 20,28Z" fill="#fffaf0" stroke="#b9a273" stroke-width="1.4" stroke-linejoin="round"/>
    <ellipse cx="42" cy="28" rx="22" ry="5.6" fill="#5a331a" stroke="#b9a273" stroke-width="1.2"/>
    <ellipse cx="36" cy="27" rx="9" ry="1.8" fill="#8a5a33" opacity=".7"/>
    <path d="M26,38 H58" stroke="${RED}" stroke-width="1.4" opacity=".8"/>
    <path d="M27,43 H57" stroke="${RED}" stroke-width="1.4" opacity=".8"/>
  </svg>`;
}

export function flagStripe(): string {
  return `<div class="flag-stripe" aria-hidden="true"><i></i><i></i><i></i></div>`;
}
