// Baraja española dibujada en SVG (40 cartas + dorso). Todo vectorial, sin imágenes
// externas, así el juego sigue siendo un solo archivo que anda sin conexión.
//
// Cada carta usa un viewBox de 100 x 150.

import type { Card, Rank, Suit } from '../core/cards';

const OUT = '#2b1d12';
const SKIN = '#f2c9a0';
const SKIN_SHADE = '#d9a77c';
const HAIR = '#5a3a1e';
const GOLD = '#e8b32f';
const GOLD_DARK = '#9a620c';
const PAPER = '#f8eed2';
const RED = '#c9382c';

const INDEX_COLOR: Record<Suit, string> = {
  oros: '#b27a10',
  copas: '#b3261e',
  espadas: '#1d4676',
  bastos: '#1d5a2a',
};

interface Palette {
  main: string;
  alt: string;
  dark: string;
  tint: string;
  horse: string;
}

const PAL: Record<Suit, Palette> = {
  oros: { main: '#e9a92e', alt: '#b8321f', dark: '#8a5a0a', tint: '#fbe9b8', horse: '#f1ece0' },
  copas: { main: '#cc3b2f', alt: '#e9b13a', dark: '#6e1d16', tint: '#f6cfc6', horse: '#8b5a33' },
  espadas: { main: '#3f7ac0', alt: '#c9382c', dark: '#1d4676', tint: '#cfe1f3', horse: '#5a5a66' },
  bastos: { main: '#3c9a47', alt: '#c9382c', dark: '#1d5a2a', tint: '#d3ebcb', horse: '#b9773c' },
};

// Alto (o diámetro) del dibujo base de cada palo, para poder escalarlo.
const PIP_DIM: Record<Suit, number> = { oros: 20, copas: 24, espadas: 30, bastos: 30 };
const TALL: Record<Suit, boolean> = { oros: false, copas: false, espadas: true, bastos: true };

// ---------------------------------------------------------------------------
// Palos (dibujados alrededor del origen)
// ---------------------------------------------------------------------------

function pipShape(suit: Suit): string {
  switch (suit) {
    case 'oros': {
      let dots = '';
      for (let i = 0; i < 12; i++) {
        const a = (i * Math.PI * 2) / 12;
        dots += `<circle cx="${(8.4 * Math.cos(a)).toFixed(2)}" cy="${(8.4 * Math.sin(a)).toFixed(2)}" r="0.75" fill="${GOLD_DARK}"/>`;
      }
      return `
        <circle r="10" fill="${GOLD}" stroke="${GOLD_DARK}" stroke-width="1.3"/>
        <circle r="7" fill="#f6c64a" stroke="${GOLD_DARK}" stroke-width="0.7"/>
        ${dots}
        <circle r="4.2" fill="#ffe08a" stroke="${GOLD_DARK}" stroke-width="0.8"/>
        <circle r="1.5" fill="${GOLD_DARK}"/>
        <path d="M-6,-6 A8.5,8.5 0 0 1 2,-8.2" fill="none" stroke="#fff2b8" stroke-width="1.1" stroke-linecap="round" opacity=".8"/>`;
    }
    case 'copas':
      return `
        <path d="M-9,-11 L9,-11 C9.5,-1 4.5,3.5 0,3.5 C-4.5,3.5 -9.5,-1 -9,-11 Z" fill="#cc3b2f" stroke="#6e1d16" stroke-width="1"/>
        <path d="M-9,-11 L9,-11 L8.8,-8 L-8.8,-8 Z" fill="${GOLD}" stroke="#6e1d16" stroke-width="0.8"/>
        <path d="M-6,-6 C-6,-1 -3.5,1 -1.5,1.6" fill="none" stroke="#f08a7c" stroke-width="1.3" stroke-linecap="round"/>
        <rect x="-1.4" y="3.2" width="2.8" height="5.4" fill="${GOLD}" stroke="#6e1d16" stroke-width="0.7"/>
        <ellipse cx="0" cy="5.8" rx="3.6" ry="1.6" fill="${GOLD}" stroke="#6e1d16" stroke-width="0.7"/>
        <path d="M-7,12 C-6,9 -3,8.4 0,8.4 C3,8.4 6,9 7,12 Z" fill="${GOLD}" stroke="#6e1d16" stroke-width="0.9"/>`;
    case 'espadas':
      return `
        <polygon points="0,-15 -3.2,-11 -3.2,6 0,6" fill="#9ccaf0" stroke="#1d4676" stroke-width="0.7" stroke-linejoin="round"/>
        <polygon points="0,-15 3.2,-11 3.2,6 0,6" fill="#3f7ac0" stroke="#1d4676" stroke-width="0.7" stroke-linejoin="round"/>
        <path d="M-7.5,6.2 Q0,2.6 7.5,6.2 L7.5,8.4 Q0,5.4 -7.5,8.4 Z" fill="${GOLD}" stroke="#6b4a08" stroke-width="0.8" stroke-linejoin="round"/>
        <rect x="-1.5" y="8" width="3" height="5.2" rx="0.8" fill="#7b4a22" stroke="#3b2210" stroke-width="0.6"/>
        <circle cx="0" cy="14" r="1.9" fill="${GOLD}" stroke="#6b4a08" stroke-width="0.7"/>`;
    case 'bastos':
      return `
        <path d="M-3.6,-12.6 C-5.2,-8 -4.8,-3.6 -4.2,0 C-3.6,6 -3,10 -3.2,14 C-1,15.6 1,15.6 3.2,14 C3,10 3.6,6 4.2,0 C5,-4 5.4,-8.6 3.6,-12.6 Z" fill="#a46c36" stroke="#3b2210" stroke-width="0.9" stroke-linejoin="round"/>
        <path d="M-1.8,-11 C-3,-6 -2.2,3 -1.2,12" fill="none" stroke="#d29a5a" stroke-width="1.3" stroke-linecap="round" opacity=".85"/>
        <path d="M2.2,-10 q1.4,2.4 0.2,5 M2.6,2 q1,3 0,6" fill="none" stroke="#6b4020" stroke-width="0.8" stroke-linecap="round"/>
        <ellipse cx="0" cy="-12.8" rx="3.8" ry="2" fill="#e2b877" stroke="#3b2210" stroke-width="0.8"/>
        <ellipse cx="0" cy="-12.8" rx="1.9" ry="0.9" fill="none" stroke="#a46c36" stroke-width="0.5"/>
        <ellipse cx="-1.8" cy="-5.6" rx="1.7" ry="1.3" fill="#5e3517" stroke="#2e1a0a" stroke-width="0.5"/>
        <ellipse cx="1.8" cy="1" rx="1.6" ry="1.2" fill="#5e3517" stroke="#2e1a0a" stroke-width="0.5"/>
        <ellipse cx="-1.4" cy="7.4" rx="1.4" ry="1.1" fill="#5e3517" stroke="#2e1a0a" stroke-width="0.5"/>
        <path d="M-3.9,-5 C-6.4,-8.6 -9.6,-8.2 -10.4,-5.8 C-8,-3.4 -5.4,-3.6 -3.9,-5 Z" fill="#4faa4c" stroke="#1d5a2a" stroke-width="0.7" stroke-linejoin="round"/>
        <path d="M-4.2,-5 L-9.2,-6.4" stroke="#a6e39a" stroke-width="0.6" stroke-linecap="round"/>
        <path d="M4.2,3.6 C6.6,0.4 9.8,0.6 10.6,3 C8.2,5.4 5.6,5.2 4.2,3.6 Z" fill="#4faa4c" stroke="#1d5a2a" stroke-width="0.7" stroke-linejoin="round"/>
        <path d="M4.5,3.4 L9.4,2.4" stroke="#a6e39a" stroke-width="0.6" stroke-linecap="round"/>
        <path d="M-3.4,9.6 C-5.6,7.6 -8.4,8 -9,10 C-7,12 -4.6,11.6 -3.4,9.6 Z" fill="#4faa4c" stroke="#1d5a2a" stroke-width="0.7" stroke-linejoin="round"/>`;
  }
}

function pip(suit: Suit, x: number, y: number, size: number, rot = 0): string {
  const k = size / PIP_DIM[suit];
  return `<g transform="translate(${x} ${y}) rotate(${rot}) scale(${k.toFixed(3)})">${pipShape(suit)}</g>`;
}

// ---------------------------------------------------------------------------
// Sol de Mayo
// ---------------------------------------------------------------------------

function pt(r: number, a: number): [number, number] {
  return [r * Math.cos(a), r * Math.sin(a)];
}

/** El Sol de Mayo, centrado en el origen, con radio exterior ~24. */
export function solGroup(): string {
  let rays = '';
  for (let i = 0; i < 16; i++) {
    const a = (i * Math.PI * 2) / 16;
    if (i % 2 === 0) {
      const [x0, y0] = pt(12.5, a - 0.2);
      const [x1, y1] = pt(12.5, a + 0.2);
      const [tx, ty] = pt(23.5, a);
      rays += `<polygon points="${x0.toFixed(2)},${y0.toFixed(2)} ${tx.toFixed(2)},${ty.toFixed(2)} ${x1.toFixed(2)},${y1.toFixed(2)}" fill="#f4b928" stroke="#9a620c" stroke-width="0.6" stroke-linejoin="round"/>`;
    } else {
      const [sx, sy] = pt(12.5, a);
      const px = -Math.sin(a);
      const py = Math.cos(a);
      const [mx, my] = pt(16, a);
      const [m2x, m2y] = pt(17.5, a);
      const [ex, ey] = pt(22, a);
      rays += `<path d="M${sx.toFixed(2)},${sy.toFixed(2)} Q${(mx + px * 3).toFixed(2)},${(my + py * 3).toFixed(2)} ${m2x.toFixed(2)},${m2y.toFixed(2)} T${ex.toFixed(2)},${ey.toFixed(2)}" fill="none" stroke="#d9941a" stroke-width="1.7" stroke-linecap="round"/>`;
    }
  }
  return `
    ${rays}
    <circle r="12.2" fill="#f7c93c" stroke="#9a620c" stroke-width="0.9"/>
    <circle r="9.6" fill="#ffe28a" stroke="#c98a14" stroke-width="0.6"/>
    <path d="M-5.2,-2.6 q1.6,-1.4 3.2,0" fill="none" stroke="${OUT}" stroke-width="0.8" stroke-linecap="round"/>
    <path d="M2,-2.6 q1.6,-1.4 3.2,0" fill="none" stroke="${OUT}" stroke-width="0.8" stroke-linecap="round"/>
    <circle cx="-3.6" cy="-1.4" r="0.9" fill="${OUT}"/>
    <circle cx="3.6" cy="-1.4" r="0.9" fill="${OUT}"/>
    <path d="M0,-1 L-1.1,2.4 L0.9,2.4" fill="none" stroke="#a8620f" stroke-width="0.7" stroke-linecap="round" stroke-linejoin="round"/>
    <path d="M-3.4,5 Q0,7.6 3.4,5" fill="none" stroke="#a63a1c" stroke-width="0.9" stroke-linecap="round"/>
    <circle cx="-5.6" cy="2.4" r="1.4" fill="#f09a6a" opacity=".55"/>
    <circle cx="5.6" cy="2.4" r="1.4" fill="#f09a6a" opacity=".55"/>`;
}

export function solSvg(size = 40): string {
  return `<svg class="sol-svg" width="${size}" height="${size}" viewBox="-26 -26 52 52" aria-hidden="true">${solGroup()}</svg>`;
}

// ---------------------------------------------------------------------------
// Anchos (los 1), con cinta
// ---------------------------------------------------------------------------

function ribbon(y: number): string {
  return `
    <g>
      <path d="M10,${y - 5} Q50,${y - 14} 90,${y - 5} L84,${y + 3} L90,${y + 11} Q50,${y + 2} 10,${y + 11} L16,${y + 3} Z" fill="${RED}" stroke="#5e130c" stroke-width="1" stroke-linejoin="round"/>
      <path d="M10,${y - 5} Q50,${y - 14} 90,${y - 5}" fill="none" stroke="${GOLD}" stroke-width="0.9"/>
      <path d="M10,${y + 11} Q50,${y + 2} 90,${y + 11}" fill="none" stroke="${GOLD}" stroke-width="0.9"/>
      <text x="50" y="${y + 3.4}" text-anchor="middle" font-family="Lobster, 'Brush Script MT', cursive" font-size="9.5" fill="#fff4d6" letter-spacing="0.6">Truco</text>
    </g>`;
}

function ancho(suit: Suit): string {
  switch (suit) {
    case 'espadas':
      return `
        <circle cx="50" cy="66" r="30" fill="#e3effa" stroke="#a9c8e6" stroke-width="0.8"/>
        ${pip('espadas', 50, 66, 78)}
        ${ribbon(86)}`;
    case 'bastos':
      return `
        <circle cx="50" cy="66" r="30" fill="#e2f1d9" stroke="#b1d6a2" stroke-width="0.8"/>
        ${pip('bastos', 50, 66, 78)}
        ${ribbon(86)}`;
    case 'oros':
      return `
        <g transform="translate(50 62) scale(1.28)">
          <circle r="25" fill="#fff0bd" stroke="${GOLD_DARK}" stroke-width="1"/>
          ${solGroup()}
        </g>
        ${ribbon(108)}`;
    case 'copas':
      return `
        <circle cx="50" cy="62" r="30" fill="#f7d8d0" stroke="#e3aaa0" stroke-width="0.8"/>
        ${pip('copas', 50, 62, 58)}
        ${ribbon(100)}`;
  }
}

// ---------------------------------------------------------------------------
// Figuras (10 sota, 11 caballo, 12 rey)
// ---------------------------------------------------------------------------

function sota(suit: Suit): string {
  const p = PAL[suit];
  const item = suit === 'oros' ? pip(suit, 71, 78, 20) : pip(suit, 71, 78, suit === 'copas' ? 26 : 34);
  return `
    <g stroke="${OUT}" stroke-width="1.1" stroke-linejoin="round">
      <rect x="39" y="96" width="9" height="24" fill="${p.alt}"/>
      <rect x="52" y="96" width="9" height="24" fill="${p.main}"/>
      <path d="M37,118 h12 v6 h-14 z" fill="${p.dark}"/>
      <path d="M51,118 h12 v6 h-12 z" fill="${p.dark}"/>
      <path d="M34,99 L38,64 Q50,58 62,64 L66,99 Q50,105 34,99 Z" fill="${p.main}"/>
      <rect x="35.5" y="86" width="29" height="4" fill="${GOLD}"/>
      <path d="M38,66 L28,88 L33,91 L42,72 Z" fill="${p.main}"/>
      <path d="M62,66 L72,84 L67,87 L58,72 Z" fill="${p.main}"/>
      <circle cx="30.5" cy="90" r="3.2" fill="${SKIN}"/>
      <circle cx="69.5" cy="86" r="3.2" fill="${SKIN}"/>
      <rect x="46" y="55" width="8" height="8" fill="${SKIN_SHADE}"/>
      <circle cx="50" cy="48" r="9" fill="${SKIN}"/>
      <path d="M41,47 Q41,38 50,38 Q59,38 59,47 Q56,43 50,43 Q44,43 41,47Z" fill="${HAIR}"/>
      <path d="M39.5,44 Q50,29 60.5,44 Q50,39.5 39.5,44Z" fill="${p.alt}"/>
      <path d="M57,38 Q73,26 71,43 Q64,35 57,38Z" fill="${GOLD}"/>
      <circle cx="46.5" cy="49.5" r="1" fill="${OUT}" stroke="none"/>
      <circle cx="53.5" cy="49.5" r="1" fill="${OUT}" stroke="none"/>
      <path d="M47,54.5 Q50,56.5 53,54.5" fill="none" stroke-linecap="round"/>
    </g>
    ${item}`;
}

function caballo(suit: Suit): string {
  const p = PAL[suit];
  const item = suit === 'oros' ? pip(suit, 24, 76, 20) : pip(suit, 24, 74, suit === 'copas' ? 26 : 34);
  return `
    <g stroke="${OUT}" stroke-width="1.1" stroke-linejoin="round">
      <path d="M27,90 Q14,98 19,118 Q26,104 31,98Z" fill="${HAIR}"/>
      <rect x="31" y="102" width="6" height="19" fill="${p.horse}"/>
      <rect x="39" y="102" width="6" height="19" fill="${p.horse}"/>
      <rect x="54" y="102" width="6" height="19" fill="${p.horse}"/>
      <rect x="62" y="102" width="6" height="19" fill="${p.horse}"/>
      <rect x="31" y="118" width="6" height="4" fill="${OUT}"/>
      <rect x="39" y="118" width="6" height="4" fill="${OUT}"/>
      <rect x="54" y="118" width="6" height="4" fill="${OUT}"/>
      <rect x="62" y="118" width="6" height="4" fill="${OUT}"/>
      <ellipse cx="47" cy="96" rx="24" ry="12.5" fill="${p.horse}"/>
      <path d="M58,90 L65,63 L73,57 L85,68 L81,75 L74,73 L71,93 Z" fill="${p.horse}"/>
      <path d="M65,63 L59,70 L63,78 L59,85 L68,91 Z" fill="${HAIR}"/>
      <circle cx="76" cy="65" r="1.1" fill="${OUT}" stroke="none"/>
      <path d="M36,86 Q47,82 58,86 L58,99 Q47,103 36,99Z" fill="${p.alt}"/>
      <rect x="43" y="88" width="9" height="19" rx="2.5" fill="${p.dark}"/>
      <rect x="42" y="104" width="12" height="5" rx="2" fill="${OUT}"/>
      <path d="M37,63 Q47,58 56,63 L58,90 L36,90 Z" fill="${p.main}"/>
      <rect x="36.5" y="80" width="21" height="3.6" fill="${GOLD}"/>
      <path d="M40,66 L30,79 L34,83 L44,72Z" fill="${p.main}"/>
      <circle cx="31" cy="81" r="3" fill="${SKIN}"/>
      <circle cx="47" cy="52" r="8.6" fill="${SKIN}"/>
      <circle cx="43.5" cy="52.5" r="1" fill="${OUT}" stroke="none"/>
      <circle cx="50.5" cy="52.5" r="1" fill="${OUT}" stroke="none"/>
      <path d="M44,57 Q47,59 50,57" fill="none" stroke-linecap="round"/>
      <path d="M36,49 Q47,34 58,49 Z" fill="${p.dark}"/>
      <rect x="34" y="48" width="26" height="3.4" rx="1.7" fill="${p.dark}"/>
      <path d="M52,38 Q64,31 63,44 Q58,37 52,38Z" fill="${GOLD}"/>
    </g>
    ${item}`;
}

function rey(suit: Suit): string {
  const p = PAL[suit];
  const item = suit === 'oros' ? pip(suit, 76, 90, 20) : pip(suit, 76, 88, suit === 'copas' ? 28 : 38);
  return `
    <g stroke="${OUT}" stroke-width="1.1" stroke-linejoin="round">
      <path d="M26,123 L32,68 Q50,60 68,68 L74,123 Z" fill="${p.main}"/>
      <rect x="28" y="108" width="44" height="5" fill="${GOLD}"/>
      <path d="M50,70 L50,123" stroke="${p.dark}" stroke-width="0.8" fill="none"/>
      <path d="M33,70 L21,100 L27,104 L40,78 Z" fill="${p.main}"/>
      <path d="M67,70 L79,100 L73,104 L60,78 Z" fill="${p.main}"/>
      <circle cx="24" cy="103" r="3.3" fill="${SKIN}"/>
      <circle cx="76" cy="103" r="3.3" fill="${SKIN}"/>
      <path d="M35,68 Q50,77 65,68 L62,77 Q50,86 38,77Z" fill="#f7f3e8"/>
      <ellipse cx="44" cy="76" rx="1.1" ry="1.8" fill="${OUT}" stroke="none"/>
      <ellipse cx="50" cy="79" rx="1.1" ry="1.8" fill="${OUT}" stroke="none"/>
      <ellipse cx="56" cy="76" rx="1.1" ry="1.8" fill="${OUT}" stroke="none"/>
      <circle cx="50" cy="50" r="10" fill="${SKIN}"/>
      <path d="M40,52 Q40,70 50,72 Q60,70 60,52 Q55,60 50,60 Q45,60 40,52Z" fill="#ddd6c6"/>
      <path d="M44,57 Q50,60 56,57" fill="none" stroke="#a89f8c" stroke-width="0.8"/>
      <circle cx="46" cy="49.5" r="1" fill="${OUT}" stroke="none"/>
      <circle cx="54" cy="49.5" r="1" fill="${OUT}" stroke="none"/>
      <path d="M38.5,44 L39.5,31 L45,38 L50,29 L55,38 L60.5,31 L61.5,44 Z" fill="${GOLD}"/>
      <circle cx="50" cy="40.5" r="1.4" fill="${RED}" stroke="${OUT}" stroke-width="0.5"/>
      <circle cx="43.5" cy="42" r="1" fill="#3f7ac0" stroke="${OUT}" stroke-width="0.4"/>
      <circle cx="56.5" cy="42" r="1" fill="#3f7ac0" stroke="${OUT}" stroke-width="0.4"/>
    </g>
    ${item}`;
}

function figure(suit: Suit, rank: 10 | 11 | 12): string {
  const p = PAL[suit];
  const art = rank === 10 ? sota(suit) : rank === 11 ? caballo(suit) : rey(suit);
  return `
    <rect x="16" y="22" width="68" height="104" rx="3" fill="${p.tint}" stroke="${p.dark}" stroke-width="0.9"/>
    <path d="M16,118 Q50,112 84,118 L84,126 L16,126Z" fill="${p.dark}" opacity=".16"/>
    <g transform="translate(50 75) scale(0.94) translate(-50 -75)">${art}</g>`;
}

// ---------------------------------------------------------------------------
// Numerales
// ---------------------------------------------------------------------------

interface Layout {
  slots: Array<[number, number]>;
  size: number;
}

function layoutFor(suit: Suit, rank: number): Layout {
  const tall = TALL[suit];
  switch (rank) {
    case 2:
      return tall
        ? { slots: [[36, 75], [64, 75]], size: 66 }
        : { slots: [[50, 48], [50, 102]], size: 40 };
    case 3:
      return tall
        ? { slots: [[25, 75], [50, 75], [75, 75]], size: 58 }
        : { slots: [[50, 38], [50, 75], [50, 112]], size: 32 };
    case 4:
      return { slots: [[34, 51], [66, 51], [34, 99], [66, 99]], size: tall ? 44 : 30 };
    case 5:
      return {
        slots: [[32, 47], [68, 47], [32, 103], [68, 103], [50, 75]],
        size: tall ? 38 : 30,
      };
    case 6:
      return tall
        ? { slots: [[28, 52], [50, 52], [72, 52], [28, 98], [50, 98], [72, 98]], size: 42 }
        : { slots: [[33, 40], [67, 40], [33, 75], [67, 75], [33, 110], [67, 110]], size: 30 };
    default:
      return tall
        ? {
            slots: [[24, 50], [41, 50], [59, 50], [76, 50], [32, 100], [50, 100], [68, 100]],
            size: 38,
          }
        : {
            slots: [[33, 36], [67, 36], [50, 56], [33, 75], [67, 75], [33, 112], [67, 112]],
            size: 23,
          };
  }
}

function indexLabel(card: Card): string {
  const color = INDEX_COLOR[card.suit];
  const face = card.rank >= 10;
  const one = `
    <text x="${face ? 9.8 : 11}" y="${face ? 17.6 : 19}" text-anchor="middle" font-family="Georgia, 'Times New Roman', serif" font-weight="700" font-size="${face ? 12 : 14}" fill="${color}">${card.rank}</text>
    ${pip(card.suit, face ? 9.8 : 11, face ? 26 : 27.6, face ? 8 : 9)}`;
  return `${one}<g transform="rotate(180 50 75)">${one}</g>`;
}

// ---------------------------------------------------------------------------
// API pública
// ---------------------------------------------------------------------------

export function cardArt(card: Card): string {
  const { suit, rank } = card;
  let body: string;
  if (rank === 1) body = ancho(suit);
  else if (rank >= 10) body = figure(suit, rank as 10 | 11 | 12);
  else {
    const { slots, size } = layoutFor(suit, rank);
    body = slots.map(([x, y]) => pip(suit, x, y, size)).join('');
  }
  return `
    <rect x="0.75" y="0.75" width="98.5" height="148.5" rx="8" fill="${PAPER}" stroke="#b9a273" stroke-width="1.5"/>
    <rect x="4.5" y="4.5" width="91" height="141" rx="5" fill="none" stroke="#dccb9a" stroke-width="0.7"/>
    ${body}
    ${indexLabel(card)}`;
}

export function cardSvg(card: Card): string {
  return `<svg class="card-svg" viewBox="0 0 100 150" role="img" aria-label="${card.rank} de ${card.suit}">${cardArt(card)}</svg>`;
}

export function cardBackSvg(): string {
  return `<svg class="card-svg" viewBox="0 0 100 150" aria-hidden="true">
    <rect x="0.75" y="0.75" width="98.5" height="148.5" rx="8" fill="${PAPER}" stroke="#b9a273" stroke-width="1.5"/>
    <rect x="5" y="5" width="90" height="140" rx="5" fill="url(#back-pattern)" stroke="${GOLD_DARK}" stroke-width="1"/>
    <rect x="9" y="9" width="82" height="132" rx="3" fill="none" stroke="${GOLD}" stroke-width="1.2"/>
    <ellipse cx="50" cy="75" rx="26" ry="35" fill="#fff6dc" stroke="${GOLD}" stroke-width="1.6"/>
    <ellipse cx="50" cy="75" rx="22.5" ry="31.5" fill="none" stroke="#6aa9dc" stroke-width="0.9"/>
    <g transform="translate(50 75) scale(0.88)">${solGroup()}</g>
    <g fill="${GOLD}" stroke="${GOLD_DARK}" stroke-width="0.4">
      <path d="M17,17 l1.6,3.4 3.6,.4 -2.7,2.5 .8,3.6 -3.3,-1.9 -3.3,1.9 .8,-3.6 -2.7,-2.5 3.6,-.4z"/>
      <path d="M83,17 l1.6,3.4 3.6,.4 -2.7,2.5 .8,3.6 -3.3,-1.9 -3.3,1.9 .8,-3.6 -2.7,-2.5 3.6,-.4z"/>
      <path d="M17,125 l1.6,3.4 3.6,.4 -2.7,2.5 .8,3.6 -3.3,-1.9 -3.3,1.9 .8,-3.6 -2.7,-2.5 3.6,-.4z"/>
      <path d="M83,125 l1.6,3.4 3.6,.4 -2.7,2.5 .8,3.6 -3.3,-1.9 -3.3,1.9 .8,-3.6 -2.7,-2.5 3.6,-.4z"/>
    </g>
  </svg>`;
}

/** Definiciones compartidas (patrón del dorso). Va una sola vez en el documento. */
export function sharedDefs(): string {
  return `<svg width="0" height="0" style="position:absolute" aria-hidden="true" focusable="false">
    <defs>
      <pattern id="back-pattern" width="12" height="12" patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
        <rect width="12" height="12" fill="#5b9ed6"/>
        <path d="M0,0 H12 M0,0 V12" stroke="#b7d8f1" stroke-width="1"/>
        <circle cx="6" cy="6" r="1.3" fill="#ffffff" opacity=".85"/>
      </pattern>
    </defs>
  </svg>`;
}

/** Icono chico de un palo, para usar dentro de texto o botones. */
export function suitIcon(suit: Suit, size = 18): string {
  const k = size / PIP_DIM[suit];
  const w = (TALL[suit] ? 9 : suit === 'copas' ? 20 : 22) * k;
  return `<svg class="suit-icon" width="${w.toFixed(1)}" height="${size}" viewBox="${(-w / 2 / k).toFixed(2)} ${(-PIP_DIM[suit] / 2 - 1).toFixed(2)} ${(w / k).toFixed(2)} ${PIP_DIM[suit] + 2}" aria-hidden="true">${pipShape(suit)}</svg>`;
}

export type { Rank };
