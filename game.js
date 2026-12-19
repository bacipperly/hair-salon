/* Hair Salon — a game by Amelia. Phase 1: the salon. */
(() => {
'use strict';
const $ = s => document.querySelector(s);
const stage = $('#stage'), canvas = $('#game'), ctx = canvas.getContext('2d');
const TAU = Math.PI * 2;
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const rand = (a, b) => a + Math.random() * (b - a);

/* ---------- colors ---------- */
const COLORS = ['#1d1a24', '#8a5a35', '#ff3b4e', '#ff8a2b', '#ffd93b', '#3ccf6e',
  '#3b8bff', '#9b5cff', '#ff6fb5', '#ffffff', 'gold', 'silver'];
const COLOR_NAMES = ['black', 'brown', 'red', 'orange', 'yellow', 'green', 'blue', 'purple', 'pink', 'white', 'gold', 'silver'];
const SWATCH_CSS = {
  gold: 'linear-gradient(135deg,#fff3a8,#e2b43a 45%,#a8761a 72%,#ffe680)',
  silver: 'linear-gradient(135deg,#ffffff,#c3c8d2 45%,#8d93a0 72%,#f0f2f6)'
};
const BLACK_EYE = 'black';
function hexToRgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16 & 255, n >> 8 & 255, n & 255]; }
function rgbHex(r, g, b) { return '#' + [r, g, b].map(v => clamp(Math.round(v), 0, 255).toString(16).padStart(2, '0')).join(''); }
function plain(c) { return c === 'gold' ? '#e2b43a' : c === 'silver' ? '#c3c8d2' : c === BLACK_EYE ? '#1d1a24' : c; }
function darken(c, f) { const [r, g, b] = hexToRgb(plain(c)); return rgbHex(r * (1 - f), g * (1 - f), b * (1 - f)); }
function lighten(c, f) { const [r, g, b] = hexToRgb(plain(c)); return rgbHex(r + (255 - r) * f, g + (255 - g) * f, b + (255 - b) * f); }
function metalGrad(g, c, y0, y1) {
  const gr = g.createLinearGradient(0, y0, 0, y1);
  const stops = c === 'gold' ? ['#fff2a0', '#d9a52a', '#fff6c0', '#b8841a', '#f7d860']
    : ['#ffffff', '#aeb4bf', '#f4f6fa', '#8d93a0', '#e6e9ef'];
  stops.forEach((s, i) => gr.addColorStop(i / (stops.length - 1), s));
  return gr;
}
function fillFor(g, c, y0, y1) { return (c === 'gold' || c === 'silver') ? metalGrad(g, c, y0, y1) : c; }

/* ---------- icons (Amelia's toolbar, redrawn) ---------- */
const svg = (body, extra = '') => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 48 48" fill="none" stroke="#3a2a3a" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" ${extra}>${body}</svg>`;
const ICON = {
  dryer: () => svg('<path d="M9 13h21a7 7 0 0 1 0 14H22l-3 13h-7l3-13H9z" fill="#fff"/><path d="M37 16h5M37 24h5"/>'),
  scissors: () => svg('<path d="M18.5 31.5 33 7M29.5 31.5 15 7"/><circle cx="15" cy="36" r="5.5" fill="#fff"/><circle cx="33" cy="36" r="5.5" fill="#fff"/>'),
  glasses: () => svg('<circle cx="14" cy="27" r="7.5" fill="#fff"/><circle cx="34" cy="27" r="7.5" fill="#fff"/><path d="M21.5 27q2.5-3 5 0M6.5 25 3 17M41.5 25 45 17"/>'),
  lipstick: c => svg(`<rect x="16" y="26" width="16" height="15" rx="2" fill="#fff"/><rect x="18.5" y="19" width="11" height="7" fill="#fff"/><path d="M20 19V11l9-5v13z" fill="${plain(c)}"/>`),
  water: () => svg('<path d="M24 6C21 11 12 21 12 29a12 12 0 0 0 24 0c0-8-9-18-12-23z" fill="#9ccfff"/>'),
  bubbles: () => svg('<rect x="13" y="20" width="18" height="21" rx="4" fill="#fff"/><path d="M17 20v-6h10v6M27 16h5M18 30q2-2.5 4 0t4 0"/><circle cx="37" cy="9" r="3.5" fill="#dff1ff"/><circle cx="42.5" cy="16" r="2.5" fill="#dff1ff"/><circle cx="36" cy="19" r="2" fill="#dff1ff"/>'),
  eye: c => svg(`<path d="M4 24Q24 7 44 24Q24 41 4 24z" fill="#fff"/><circle cx="24" cy="24" r="7.5" fill="${plain(c)}"/><circle cx="21.5" cy="21.5" r="2" fill="#fff" stroke="none"/>`),
  eraser: () => svg('<g transform="rotate(-35 24 24)"><rect x="9" y="17" width="30" height="14" rx="3" fill="#fff"/><path d="M12 17h9v14h-9a3 3 0 0 1-3-3v-8a3 3 0 0 1 3-3z" fill="#ff9fb5"/></g><path d="M12 43h26"/>'),
  paint: c => svg(`<path d="M31 6l9 9-13 13-9-9z" fill="#fff"/><path d="M18 19l9 9c-3 9-10 12-19 12 1-9 3-17 10-21z" fill="${plain(c)}"/>`),
  glitter: () => svg('<path d="M20 10l3.5 10.5L34 24l-10.5 3.5L20 38l-3.5-10.5L6 24l10.5-3.5z" fill="#ffd84d"/><path d="M37 5l1.5 4.5L43 11l-4.5 1.5L37 17l-1.5-4.5L31 11l4.5-1.5z" fill="#ff9fd0"/><path d="M38 30l1.2 3 3 1.2-3 1.2-1.2 3-1.2-3-3-1.2 3-1.2z" fill="#9fe0ff"/>'),
  trash: () => svg('<path d="M10 14h28M19 14v-4h10v4M14 14l2 26h16l2-26M21 21v13M27 21v13"/>', 'stroke-width="3.5"'),
  wall: () => svg('<rect x="9" y="9" width="13" height="13" rx="2" fill="#ffb3c9"/><rect x="26" y="9" width="13" height="13" rx="2" fill="#b3dcff"/><rect x="9" y="26" width="13" height="13" rx="2" fill="#ffe08a"/><rect x="26" y="26" width="13" height="13" rx="2" fill="#bdf0c8"/>'),
  back: () => svg('<path d="M29 10 15 24l14 14"/>', 'stroke-width="5"'),
  check: () => svg('<path d="M12 25l8 8 16-17"/>', 'stroke-width="5"'),
  cross: () => svg('<path d="M15 15l18 18M33 15 15 33"/>', 'stroke-width="5"'),
  play: () => '<svg viewBox="0 0 48 48"><path d="M14 8 40 24 14 40z" fill="#fff" stroke="#3a2a3a" stroke-width="3" stroke-linejoin="round"/></svg>',
};
const CAMERA_SVG = `<svg viewBox="0 0 240 150" xmlns="http://www.w3.org/2000/svg">
  <defs><linearGradient id="cb" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ffa3c0"/><stop offset="1" stop-color="#f06292"/></linearGradient>
  <radialGradient id="cl" cx=".38" cy=".35" r=".7"><stop offset="0" stop-color="#bfe4ff"/><stop offset=".45" stop-color="#4f8fd6"/><stop offset="1" stop-color="#1b2f55"/></radialGradient></defs>
  <rect x="92" y="8" width="56" height="36" rx="8" fill="#ff9dbb" stroke="#3a2a3a" stroke-width="5"/>
  <rect x="14" y="36" width="212" height="106" rx="18" fill="url(#cb)" stroke="#3a2a3a" stroke-width="5"/>
  <circle cx="120" cy="89" r="35" fill="url(#cl)" stroke="#3a2a3a" stroke-width="5"/>
  <circle cx="108" cy="77" r="8" fill="#fff" opacity=".7"/></svg>`;
const iconImg = {};
function svgImage(markup) { const im = new Image(); im.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(markup); return im; }

/* ---------- tools ---------- */
const TOOLS = [
  { id: 'dryer', name: 'Hair dryer' },
  { id: 'scissors', name: 'Scissors' },
  { id: 'glasses', name: 'Glasses', tray: 'glasses' },
  { id: 'lipstick', name: 'Lipstick', tray: 'colors' },
  { id: 'water', name: 'Water' },
  { id: 'bubbles', name: 'Bubbles' },
  { id: 'eye', name: 'Eye color', tray: 'colors' },
  { id: 'eraser', name: 'Eraser' },
  { id: 'paint', name: 'Hair paint', tray: 'colors' },
  { id: 'glitter', name: 'Glitter' },
];
const toolColor = { lipstick: '#ff3b4e', eye: BLACK_EYE, paint: '#ff6fb5' };
const GLASSES = ['round', 'heart', 'star', 'sun', 'party'];

/* ---------- customers ---------- */
const N = 36, HW = 1.25, CW = 2 * HW / N;     // hair columns, in head-radius units
const Y0 = -1.45, BH = 0.07, NB = 46;          // paint bands
const topY = x => Math.abs(x) < 1.1 ? -Math.sqrt(1.21 - x * x) : (Math.abs(x) - 1.1) * 1.5;
const TYPES = {
  girl: { skin: '#ffd9c2', hair: '#4a2a1c', kind: 'person',
    len: x => Math.abs(x) < 0.74 ? -0.42 + 0.045 * Math.cos(x * 14) : 1.25 },
  boy: { skin: '#f0c49c', hair: '#2b1d15', kind: 'person',
    len: x => Math.abs(x) < 0.74 ? -0.53 + 0.035 * Math.cos(x * 17) : (Math.abs(x) < 1.02 ? -0.06 : null) },
  cat: { skin: '#f7ad63', hair: '#fff0d4', kind: 'cat', fluff: 0.6,
    len: x => Math.abs(x) < 0.52 ? -0.62 + 0.05 * Math.cos(x * 12) : null },
  bunny: { skin: '#f6f0fa', hair: '#e7b45f', kind: 'bunny',
    len: x => Math.abs(x) < 0.74 ? -0.46 + 0.04 * Math.cos(x * 13) : (Math.abs(x) < 1.18 ? 0.42 : null) },
};
const CUSTOMER_ORDER = ['girl', 'boy', 'cat', 'bunny'];
function newCustomer(type) {
  const T = TYPES[type], cols = [];
  for (let i = 0; i < N; i++) {
    const x = -HW + (i + 0.5) * CW, top = topY(x), max = Math.abs(x) < 0.74 ? -0.3 : 1.45;
    let b = T.len(x);
    b = b == null ? top : clamp(b, top, max);
    cols.push({ x, top, bottom: b, wet: 0, fluff: T.fluff || 0, blow: 0, bands: new Array(NB).fill(null) });
  }
  return { type, T, cols, bubbles: [], glitter: [], glasses: null, lip: { color: null, amt: 0 }, eye: BLACK_EYE, funnyUntil: 0 };
}
const colIndex = x => Math.floor((x + HW) / CW);
function hairAt(c, x, y) {
  const i = colIndex(x); if (i < 0 || i >= N) return -1;
  const col = c.cols[i]; if (col.bottom - col.top < 0.015) return -1;
  if (y >= col.top - 0.1 - col.fluff * 0.12 && y <= col.bottom + 0.06) return i;
  return -1;
}
const isBald = c => {  // almost no hair left (a few stray wisps still count)
  const lens = c.cols.map(col => col.bottom - col.top);
  return lens.reduce((a, b) => a + b, 0) / N < 0.06 && Math.max(...lens) < 0.3;
};

/* ---------- drawing helpers ---------- */
function ell(g, x, y, rx, ry, rot = 0) { g.beginPath(); g.ellipse(x, y, rx, ry, rot, 0, TAU); }
function rrect(g, x, y, w, h, r) {
  g.beginPath(); g.moveTo(x + r, y); g.arcTo(x + w, y, x + w, y + h, r); g.arcTo(x + w, y + h, x, y + h, r);
  g.arcTo(x, y + h, x, y, r); g.arcTo(x, y, x + w, y, r); g.closePath();
}
function heartPath(g, x, y, s) {
  g.moveTo(x, y + s * 0.35);
  g.bezierCurveTo(x - s * 1.1, y - s * 0.35, x - s * 0.45, y - s * 1.05, x, y - s * 0.45);
  g.bezierCurveTo(x + s * 0.45, y - s * 1.05, x + s * 1.1, y - s * 0.35, x, y + s * 0.35);
}
function starPath(g, x, y, ro, ri, n = 5, rot = -Math.PI / 2) {
  for (let k = 0; k < n * 2; k++) {
    const r = k % 2 ? ri : ro, a = rot + k * Math.PI / n;
    k ? g.lineTo(x + Math.cos(a) * r, y + Math.sin(a) * r) : g.moveTo(x + Math.cos(a) * r, y + Math.sin(a) * r);
  }
  g.closePath();
}
function sparklePath(g, x, y, s) {
  g.moveTo(x, y - s); g.quadraticCurveTo(x, y, x + s, y); g.quadraticCurveTo(x, y, x, y + s);
  g.quadraticCurveTo(x, y, x - s, y); g.quadraticCurveTo(x, y, x, y - s); g.closePath();
}
function capsule(g, x, top, bot, w) {
  const r = w / 2; if (bot < top) bot = top;
  g.moveTo(x - r, top + r); g.arc(x, top + r, r, Math.PI, 0); g.lineTo(x + r, bot); g.arc(x, bot, r, 0, Math.PI); g.closePath();
}

/* ---------- the customer (drawn in head-radius units) ---------- */
function drawCustomer(g, c, cx, cy, R, o = {}) {
  const t = o.time || 0;
  g.save(); g.translate(cx, cy); g.scale(R, R);
  const kind = c.T.kind, skin = c.T.skin;
  // neck
  g.fillStyle = darken(skin, 0.1); g.fillRect(-0.3, 0.55, 0.6, 0.5);
  // ears
  drawEars(g, c);
  // head
  const hg = g.createRadialGradient(-0.3, -0.35, 0.1, 0, 0, 1.1);
  hg.addColorStop(0, lighten(skin, 0.25)); hg.addColorStop(1, skin);
  ell(g, 0, 0, 1, 0.95); g.fillStyle = hg; g.fill();
  g.lineWidth = 0.025; g.strokeStyle = darken(skin, 0.28); g.stroke();
  if (kind === 'cat') { // stripes
    g.strokeStyle = darken(skin, 0.18); g.lineWidth = 0.06;
    [[-0.92, -0.05], [0.92, -0.05], [-0.95, 0.15], [0.95, 0.15]].forEach(([x, y]) => {
      g.beginPath(); g.moveTo(x, y); g.lineTo(x * 0.78, y + 0.02); g.stroke(); });
  }
  drawFace(g, c);
  if (!o.noCape) drawCape(g, o.capeBottom != null ? (o.capeBottom - cy) / R : 2.2);
  drawHair(g, c);
  if (c.glasses) drawGlasses(g, c.glasses);
  // bubbles
  for (const b of c.bubbles) {
    const s = 1 + Math.sin(t * 3 + b.ph) * 0.06;
    ell(g, b.x, b.y, b.r * s, b.r * s);
    g.fillStyle = 'rgba(255,255,255,.86)'; g.fill();
    g.lineWidth = 0.012; g.strokeStyle = 'rgba(150,190,230,.9)'; g.stroke();
    ell(g, b.x - b.r * 0.35, b.y - b.r * 0.35, b.r * 0.22, b.r * 0.22); g.fillStyle = '#fff'; g.fill();
  }
  // glitter
  for (const s of c.glitter) {
    const tw = 0.55 + 0.45 * Math.sin(t * 5 + s.ph);
    g.beginPath(); sparklePath(g, s.x, s.y, 0.045 * tw + 0.012);
    g.fillStyle = s.c; g.fill();
  }
  g.restore();
}
function drawEars(g, c) {
  const kind = c.T.kind, skin = c.T.skin, dk = darken(skin, 0.28);
  g.lineWidth = 0.025; g.strokeStyle = dk;
  if (kind === 'person') {
    for (const s of [-1, 1]) {
      ell(g, s * 0.97, 0.1, 0.15, 0.21); g.fillStyle = skin; g.fill(); g.stroke();
      ell(g, s * 0.98, 0.11, 0.07, 0.12); g.fillStyle = darken(skin, 0.1); g.fill();
    }
  } else if (kind === 'cat') {
    for (const s of [-1, 1]) {
      g.beginPath(); g.moveTo(s * 0.97, -0.28); g.lineTo(s * 0.78, -1.32); g.lineTo(s * 0.22, -0.82); g.closePath();
      g.fillStyle = skin; g.fill(); g.stroke();
      g.beginPath(); g.moveTo(s * 0.84, -0.42); g.lineTo(s * 0.76, -1.1); g.lineTo(s * 0.38, -0.8); g.closePath();
      g.fillStyle = '#ffb6c8'; g.fill();
    }
  } else if (kind === 'bunny') {
    for (const s of [-1, 1]) {
      ell(g, s * 0.42, -1.3, 0.22, 0.62, s * 0.16); g.fillStyle = skin; g.fill(); g.stroke();
      ell(g, s * 0.42, -1.3, 0.11, 0.46, s * 0.16); g.fillStyle = '#ffc2d6'; g.fill();
    }
  }
}
function drawEye(g, x, y, col) {
  const r = 0.2;
  let fill;
  if (col === BLACK_EYE) {
    fill = g.createRadialGradient(x - 0.05, y - 0.05, 0.01, x, y, r);
    fill.addColorStop(0, '#4a3d6b'); fill.addColorStop(1, '#15111f');
  } else if (col === 'gold' || col === 'silver') {
    fill = g.createRadialGradient(x - 0.05, y - 0.06, 0.01, x, y, r);
    const st = col === 'gold' ? ['#fff6b8', '#e2b43a', '#7a5208'] : ['#ffffff', '#c3c8d2', '#5d6370'];
    st.forEach((s, i) => fill.addColorStop(i / 2, s));
  } else {
    fill = g.createRadialGradient(x - 0.04, y - 0.05, 0.01, x, y, r);
    fill.addColorStop(0, lighten(col, 0.45)); fill.addColorStop(0.55, col); fill.addColorStop(1, darken(col, 0.5));
  }
  ell(g, x, y, r, r * 1.04); g.fillStyle = fill; g.fill();
  g.lineWidth = 0.028; g.strokeStyle = '#1d1a24'; g.stroke();
  if (col !== BLACK_EYE) { ell(g, x, y + 0.01, 0.085, 0.09); g.fillStyle = 'rgba(20,15,30,.88)'; g.fill(); }
  ell(g, x - 0.065, y - 0.07, 0.068, 0.068); g.fillStyle = '#fff'; g.fill();
  ell(g, x + 0.075, y + 0.075, 0.032, 0.032); g.fill();
}
function drawFace(g, c) {
  const kind = c.T.kind;
  const funny = c.funnyUntil > performance.now();
  g.fillStyle = funny ? 'rgba(255,90,120,.5)' : 'rgba(255,120,140,.38)';
  ell(g, -0.6, 0.3, 0.15, 0.085); g.fill(); ell(g, 0.6, 0.3, 0.15, 0.085); g.fill();
  g.lineCap = 'round'; g.lineJoin = 'round';
  if (funny) {
    g.strokeStyle = '#1d1a24'; g.lineWidth = 0.065;
    g.beginPath(); g.moveTo(-0.5, -0.06); g.lineTo(-0.28, 0.05); g.lineTo(-0.5, 0.16); g.stroke();
    g.beginPath(); g.moveTo(0.5, -0.06); g.lineTo(0.28, 0.05); g.lineTo(0.5, 0.16); g.stroke();
    // sweat drop
    g.beginPath(); g.moveTo(0.78, -0.45); g.quadraticCurveTo(0.7, -0.3, 0.78, -0.27); g.quadraticCurveTo(0.86, -0.3, 0.78, -0.45);
    g.fillStyle = '#8fd0ff'; g.fill(); g.lineWidth = 0.02; g.strokeStyle = '#3a7fb8'; g.stroke();
  } else {
    drawEye(g, -0.36, 0.05, c.eye); drawEye(g, 0.36, 0.05, c.eye);
  }
  // lips
  if (c.lip.amt > 0 && c.lip.color) {
    g.save(); g.globalAlpha = Math.min(1, c.lip.amt);
    g.fillStyle = fillFor(g, c.lip.color, 0.28, 0.42);
    ell(g, 0, 0.335, 0.13, 0.05); g.fill(); ell(g, 0, 0.372, 0.11, 0.048); g.fill();
    g.restore();
  }
  g.strokeStyle = '#7a3a3a'; g.lineWidth = 0.03;
  if (funny) {
    g.beginPath(); g.moveTo(-0.16, 0.37);
    for (let k = 1; k <= 8; k++) g.lineTo(-0.16 + k * 0.04, 0.37 + (k % 2 ? -0.035 : 0.035));
    g.lineWidth = 0.035; g.stroke();
  } else if (kind === 'person') {
    g.beginPath(); g.arc(0, 0.25, 0.1, 0.22 * Math.PI, 0.78 * Math.PI); g.stroke();
  } else {
    // animal nose + mouth
    g.beginPath();
    if (kind === 'cat') { g.moveTo(-0.06, 0.2); g.lineTo(0.06, 0.2); g.lineTo(0, 0.26); g.closePath(); }
    else ell(g, 0, 0.22, 0.055, 0.038);
    g.fillStyle = '#ff8fab'; g.fill();
    g.beginPath(); g.moveTo(0, 0.26); g.lineTo(0, 0.31);
    g.arc(-0.055, 0.31, 0.055, 0, Math.PI * 0.85); g.moveTo(0, 0.31); g.arc(0.055, 0.31, 0.055, Math.PI, Math.PI * 0.15, true);
    g.stroke();
    if (kind === 'bunny') { rrect(g, -0.045, 0.335, 0.09, 0.07, 0.015); g.fillStyle = '#fff'; g.fill(); g.lineWidth = 0.015; g.stroke(); }
    if (kind === 'cat') {
      g.strokeStyle = 'rgba(90,55,30,.55)'; g.lineWidth = 0.018;
      for (const s of [-1, 1]) for (const d of [-0.05, 0.04]) {
        g.beginPath(); g.moveTo(s * 0.42, 0.27 + d * 0.3); g.lineTo(s * 0.88, 0.24 + d * 1.6); g.stroke(); }
    }
  }
}
function drawCape(g, yb) {
  g.save();
  g.beginPath(); g.moveTo(-0.8, 0.86); g.lineTo(0.8, 0.86); g.lineTo(1.3, yb); g.lineTo(-1.3, yb); g.closePath();
  const cg = g.createLinearGradient(0, 0.86, 0, yb); cg.addColorStop(0, '#fff4f7'); cg.addColorStop(1, '#fbe3ea');
  g.fillStyle = cg; g.fill(); g.lineWidth = 0.025; g.strokeStyle = '#3a2a3a'; g.stroke();
  g.clip();
  g.fillStyle = '#ff5c8a';
  let row = 0;
  for (let y = 1.12; y < yb + 0.2; y += 0.3, row++) {
    for (let x = -1.4 + (row % 2) * 0.2; x < 1.5; x += 0.42) { g.beginPath(); heartPath(g, x, y, 0.12); g.fill(); }
  }
  g.restore();
  rrect(g, -0.84, 0.8, 1.68, 0.1, 0.05); g.fillStyle = '#f6c3d3'; g.fill();
  g.lineWidth = 0.018; g.strokeStyle = '#d99ab0'; g.stroke();
}
function colGeom(col, i) {
  const f = col.fluff, w = col.wet, len = col.bottom - col.top;
  return {
    x: col.x + f * 0.03 * Math.sin(i * 2.3) + col.blow * Math.min(len, 1) * 0.12,
    top: col.top - f * 0.12 + w * 0.03,
    bot: col.bottom + (len > 0.05 ? w * 0.05 + f * 0.05 * Math.sin(i * 1.7 + 1) : 0),
    wid: CW * (1.75 + f * 1.1 - w * 0.3),
  };
}
function drawHair(g, c) {
  const geo = [];
  c.cols.forEach((col, i) => { if (col.bottom - col.top > 0.015) geo.push([i, colGeom(col, i)]); });
  if (!geo.length) return;
  const base = c.T.hair;
  const path = () => {
    g.beginPath();
    for (const [, q] of geo) capsule(g, q.x, q.top, q.bot, q.wid);
    // bridge neighbouring columns so the outline is smooth, not stair-stepped
    for (let n = 0; n + 1 < geo.length; n++) {
      const [i, a] = geo[n], [j, b] = geo[n + 1];
      if (j !== i + 1) continue;
      const lo = Math.min(a.bot, b.bot);
      g.moveTo(a.x, a.top); g.lineTo(b.x, b.top); g.lineTo(b.x, lo); g.lineTo(a.x, lo); g.closePath();
    }
  };
  path(); g.lineJoin = 'round'; g.strokeStyle = darken(base, 0.5); g.lineWidth = 0.035; g.stroke();
  path(); g.fillStyle = base; g.fill();
  g.save(); path(); g.clip();
  // painted bands
  const metal = {};
  for (const [i, q] of geo) {
    const col = c.cols[i];
    for (let b = 0; b < NB; b++) {
      const pc = col.bands[b]; if (!pc) continue;
      if (pc === 'gold' || pc === 'silver') pc in metal || (metal[pc] = metalGrad(g, pc, -1.4, 1.5));
      g.fillStyle = metal[pc] || pc;
      g.fillRect(q.x - q.wid * 0.62, Y0 + b * BH - 0.01, q.wid * 1.24, BH + 0.02);
    }
  }
  // wet look, strands
  let wetSum = 0;
  for (const [i, q] of geo) {
    const col = c.cols[i]; wetSum += col.wet;
    if (col.wet > 0.02) { g.beginPath(); capsule(g, q.x, q.top - 0.05, q.bot + 0.05, q.wid * 1.3); g.fillStyle = `rgba(20,30,60,${0.28 * col.wet})`; g.fill(); }
    if (q.bot - q.top > 0.12 && i % 2 === 0) {
      g.lineWidth = 0.012;
      g.strokeStyle = 'rgba(0,0,0,.09)'; g.beginPath(); g.moveTo(q.x + q.wid * 0.18, q.top + 0.08); g.lineTo(q.x + q.wid * 0.18, q.bot - 0.03); g.stroke();
      g.strokeStyle = 'rgba(255,255,255,.07)'; g.beginPath(); g.moveTo(q.x - q.wid * 0.2, q.top + 0.1); g.lineTo(q.x - q.wid * 0.2, q.bot - 0.05); g.stroke();
    }
  }
  const avgWet = wetSum / geo.length;
  g.strokeStyle = `rgba(255,255,255,${0.2 + 0.3 * avgWet})`; g.lineWidth = 0.07; g.lineCap = 'round';
  g.beginPath(); g.arc(0, 0.05, 0.93, 1.17 * Math.PI, 1.42 * Math.PI); g.stroke();
  if (avgWet > 0.1) { g.lineWidth = 0.035; g.beginPath(); g.arc(0, 0.05, 0.88, 1.55 * Math.PI, 1.72 * Math.PI); g.stroke(); }
  g.restore();
}
function drawGlasses(g, kind) {
  g.save(); g.lineCap = 'round'; g.lineJoin = 'round';
  const E = [-0.36, 0.36], ey = 0.05;
  const arms = (col, w) => { g.strokeStyle = col; g.lineWidth = w;
    g.beginPath(); g.moveTo(-0.62, ey - 0.03); g.lineTo(-0.98, ey - 0.08); g.moveTo(0.62, ey - 0.03); g.lineTo(0.98, ey - 0.08); g.stroke(); };
  if (kind === 'round') {
    arms('#5a3b2a', 0.04);
    for (const x of E) { ell(g, x, ey, 0.26, 0.26); g.fillStyle = 'rgba(200,230,255,.18)'; g.fill(); g.lineWidth = 0.05; g.strokeStyle = '#5a3b2a'; g.stroke(); }
    g.beginPath(); g.moveTo(-0.1, ey - 0.02); g.quadraticCurveTo(0, ey - 0.1, 0.1, ey - 0.02); g.stroke();
  } else if (kind === 'heart') {
    arms('#ff3d8f', 0.04);
    for (const x of E) { g.beginPath(); heartPath(g, x, ey + 0.08, 0.32); g.fillStyle = 'rgba(255,140,190,.3)'; g.fill(); g.lineWidth = 0.05; g.strokeStyle = '#ff3d8f'; g.stroke(); }
    g.beginPath(); g.moveTo(-0.1, ey - 0.05); g.quadraticCurveTo(0, ey - 0.12, 0.1, ey - 0.05); g.stroke();
  } else if (kind === 'star') {
    arms('#f0a800', 0.04);
    for (const x of E) { g.beginPath(); starPath(g, x, ey + 0.01, 0.33, 0.17); g.fillStyle = 'rgba(255,225,90,.28)'; g.fill(); g.lineWidth = 0.045; g.strokeStyle = '#f0a800'; g.stroke(); }
    g.beginPath(); g.moveTo(-0.13, ey - 0.03); g.lineTo(0.13, ey - 0.03); g.stroke();
  } else if (kind === 'sun') {
    arms('#111', 0.045);
    for (const x of E) {
      rrect(g, x - 0.28, ey - 0.17, 0.56, 0.38, 0.14);
      const sg = g.createLinearGradient(0, ey - 0.17, 0, ey + 0.21); sg.addColorStop(0, '#3b3b4c'); sg.addColorStop(1, '#0d0d14');
      g.fillStyle = sg; g.fill(); g.lineWidth = 0.045; g.strokeStyle = '#111'; g.stroke();
      g.beginPath(); g.moveTo(x - 0.16, ey - 0.08); g.lineTo(x - 0.04, ey - 0.12); g.strokeStyle = 'rgba(255,255,255,.55)'; g.lineWidth = 0.035; g.stroke();
    }
    g.beginPath(); g.moveTo(-0.08, ey - 0.06); g.lineTo(0.08, ey - 0.06); g.strokeStyle = '#111'; g.lineWidth = 0.045; g.stroke();
  } else if (kind === 'party') {
    arms('#9b3cff', 0.04);
    for (const s of [-1, 1]) {
      const x = s * 0.36;
      g.beginPath(); g.moveTo(x - s * 0.24, ey + 0.1); g.quadraticCurveTo(x, ey + 0.3, x + s * 0.27, ey + 0.08);
      g.lineTo(x + s * 0.36, ey - 0.22); g.quadraticCurveTo(x, ey - 0.2, x - s * 0.26, ey - 0.1); g.closePath();
      g.fillStyle = 'rgba(190,120,255,.22)'; g.fill(); g.lineWidth = 0.05; g.strokeStyle = '#9b3cff'; g.stroke();
      g.fillStyle = '#ffd84d'; ell(g, x + s * 0.3, ey - 0.15, 0.04, 0.04); g.fill();
    }
    g.beginPath(); g.moveTo(-0.1, ey - 0.06); g.quadraticCurveTo(0, ey - 0.12, 0.1, ey - 0.06); g.strokeStyle = '#9b3cff'; g.stroke();
  }
  g.restore();
}

/* ---------- salon background (cached) ---------- */
function drawBottle(g, x, base, w, h, col, cap) {
  const gr = g.createLinearGradient(x, 0, x + w, 0);
  gr.addColorStop(0, darken(col, 0.15)); gr.addColorStop(0.35, lighten(col, 0.35)); gr.addColorStop(1, darken(col, 0.25));
  rrect(g, x, base - h, w, h, w * 0.3); g.fillStyle = gr; g.fill();
  rrect(g, x + w * 0.25, base - h - h * 0.18, w * 0.5, h * 0.2, 3); g.fillStyle = cap; g.fill();
  g.fillStyle = 'rgba(255,255,255,.75)'; g.fillRect(x + w * 0.15, base - h * 0.62, w * 0.7, h * 0.22);
  g.fillStyle = 'rgba(0,0,0,.12)'; ell(g, x + w / 2, base + 2, w * 0.6, 3); g.fill();
}
function drawPlant(g, x, base, s) {
  g.fillStyle = '#2f7d4f';
  for (let k = 0; k < 9; k++) {
    const a = -Math.PI / 2 + (k - 4) * 0.28;
    g.save(); g.translate(x, base - s * 0.55); g.rotate(a + Math.PI / 2);
    ell(g, 0, -s * 0.45, s * 0.12, s * 0.45); g.fillStyle = k % 2 ? '#3f9a62' : '#2f7d4f'; g.fill(); g.restore();
  }
  const pg = g.createLinearGradient(x - s * 0.35, 0, x + s * 0.35, 0);
  pg.addColorStop(0, '#d9d2c8'); pg.addColorStop(0.4, '#ffffff'); pg.addColorStop(1, '#bfb6aa');
  g.beginPath(); g.moveTo(x - s * 0.35, base - s * 0.55); g.lineTo(x + s * 0.35, base - s * 0.55); g.lineTo(x + s * 0.27, base); g.lineTo(x - s * 0.27, base); g.closePath();
  g.fillStyle = pg; g.fill();
}
function drawBackground(g, L) {
  const { LW, LH, cx, cy, R } = L, counterY = cy + 0.12 * R;
  // wall
  let gr = g.createLinearGradient(0, 0, 0, counterY);
  gr.addColorStop(0, '#f4eadc'); gr.addColorStop(1, '#e6d5bf');
  g.fillStyle = gr; g.fillRect(0, 0, LW, counterY);
  for (let x = 45; x < LW; x += 95) {
    g.fillStyle = 'rgba(255,255,255,.28)'; g.fillRect(x, 0, 2, counterY);
    g.fillStyle = 'rgba(150,120,90,.10)'; g.fillRect(x + 2, 0, 2, counterY);
  }
  // soft light from above
  gr = g.createRadialGradient(cx, -50, 50, cx, -50, LH * 0.8);
  gr.addColorStop(0, 'rgba(255,250,235,.55)'); gr.addColorStop(1, 'rgba(255,250,235,0)');
  g.fillStyle = gr; g.fillRect(0, 0, LW, counterY);
  // shelves (landscape has room)
  if (L.shelf) {
    const { x, y, w } = L.shelf;
    for (const [sy, items] of [[y, [['#ff8fb1', '#fff'], ['#7fc4ff', '#2b4c7e'], ['#e9c46a', '#5a3b2a'], ['#b388ff', '#fff']]],
                                [y + 150, [['#9be2c3', '#2b6b4f'], ['#ffb38a', '#7a3d1a'], ['#ffffff', '#ff5c8a']]]]) {
      items.forEach(([c, cap], k) => drawBottle(g, x + 18 + k * (w - 30) / items.length, sy, 30, 62 + (k % 2) * 18, c, cap));
      gr = g.createLinearGradient(0, sy, 0, sy + 14); gr.addColorStop(0, '#fbf7f1'); gr.addColorStop(1, '#cbbba5');
      g.fillStyle = gr; g.fillRect(x, sy, w, 14);
      g.fillStyle = 'rgba(0,0,0,.12)'; g.fillRect(x + 4, sy + 14, w - 8, 6);
    }
  }
  // mirror
  const m = L.mirror, mh = counterY - m.y - 6, r = m.w / 2;
  g.save(); g.shadowColor = 'rgba(70,45,20,.3)'; g.shadowBlur = 24; g.shadowOffsetY = 8;
  g.beginPath(); g.moveTo(m.x, m.y + r); g.arc(m.x + r, m.y + r, r, Math.PI, 0); g.lineTo(m.x + m.w, m.y + mh); g.lineTo(m.x, m.y + mh); g.closePath();
  gr = g.createLinearGradient(m.x, m.y, m.x + m.w, m.y + mh);
  gr.addColorStop(0, '#e8c27a'); gr.addColorStop(0.4, '#c9973f'); gr.addColorStop(0.7, '#f1d48f'); gr.addColorStop(1, '#b6842f');
  g.fillStyle = gr; g.fill(); g.restore();
  const ins = 20, gx = m.x + ins, gw = m.w - ins * 2, gr2 = gw / 2;
  g.beginPath(); g.moveTo(gx, m.y + ins + gr2); g.arc(gx + gr2, m.y + ins + gr2, gr2, Math.PI, 0); g.lineTo(gx + gw, m.y + mh); g.lineTo(gx, m.y + mh); g.closePath();
  gr = g.createLinearGradient(gx, m.y, gx + gw, m.y + mh);
  gr.addColorStop(0, '#dfeaef'); gr.addColorStop(0.5, '#c4d5de'); gr.addColorStop(1, '#d6e3e9');
  g.fillStyle = gr; g.fill();
  g.save(); g.clip();
  // faint reflection of the room in the mirror
  g.fillStyle = 'rgba(190,160,120,.18)'; g.fillRect(gx, m.y + mh - 90, gw, 90);
  g.fillStyle = 'rgba(255,255,255,.4)';
  g.beginPath(); g.moveTo(gx + gw * 0.18, m.y + mh); g.lineTo(gx + gw * 0.32, m.y + mh); g.lineTo(gx + gw * 0.62, m.y); g.lineTo(gx + gw * 0.48, m.y); g.closePath(); g.fill();
  g.fillStyle = 'rgba(255,255,255,.22)';
  g.beginPath(); g.moveTo(gx + gw * 0.38, m.y + mh); g.lineTo(gx + gw * 0.43, m.y + mh); g.lineTo(gx + gw * 0.73, m.y); g.lineTo(gx + gw * 0.68, m.y); g.closePath(); g.fill();
  g.restore();
  // cabinet + counter
  gr = g.createLinearGradient(0, counterY, 0, LH);
  gr.addColorStop(0, '#c39466'); gr.addColorStop(1, '#9e6d43');
  g.fillStyle = gr; g.fillRect(0, counterY, LW, LH - counterY);
  for (let x = 0; x < LW; x += 118) {
    g.fillStyle = 'rgba(90,55,25,.45)'; g.fillRect(x, counterY + 14, 3, LH);
    g.fillStyle = 'rgba(255,230,190,.15)'; g.fillRect(x + 3, counterY + 14, 2, LH);
  }
  for (let k = 0; k < 40; k++) { // wood grain
    g.strokeStyle = 'rgba(110,70,35,.08)'; g.lineWidth = 2; g.beginPath();
    const y = counterY + 30 + (k * 37) % (LH - counterY), x = (k * 211) % LW;
    g.moveTo(x, y); g.bezierCurveTo(x + 30, y - 4, x + 60, y + 4, x + 100, y); g.stroke();
  }
  gr = g.createLinearGradient(0, counterY - 16, 0, counterY + 6);
  gr.addColorStop(0, '#fffdf8'); gr.addColorStop(1, '#d9cfc2');
  g.fillStyle = gr; g.fillRect(0, counterY - 16, LW, 20);
  g.fillStyle = 'rgba(0,0,0,.18)'; g.fillRect(0, counterY + 4, LW, 8);
  // products on the counter
  const px = m.x - 50;
  drawBottle(g, px + 2, counterY - 16, 30, 70, '#ff8fb1', '#fff');
  drawBottle(g, px + 40, counterY - 16, 26, 54, '#8fcfff', '#2b4c7e');
  drawBottle(g, px + 72, counterY - 16, 30, 62, '#e9c46a', '#5a3b2a');
  if (L.plantX) drawPlant(g, L.plantX, counterY - 16, 110);
  // styling chair
  const chx = cx - 1.5 * R, chy = cy - 0.02 * R, chw = 3 * R, chh = 1.6 * R;
  g.save(); g.shadowColor = 'rgba(0,0,0,.3)'; g.shadowBlur = 20; g.shadowOffsetY = 10;
  rrect(g, chx, chy, chw, chh, 0.32 * R);
  gr = g.createLinearGradient(chx, 0, chx + chw, 0);
  gr.addColorStop(0, '#1f6a63'); gr.addColorStop(0.35, '#3a9a8e'); gr.addColorStop(1, '#1b5c56');
  g.fillStyle = gr; g.fill(); g.restore();
  g.strokeStyle = 'rgba(255,255,255,.18)'; g.lineWidth = 3;
  rrect(g, chx + 12, chy + 12, chw - 24, chh - 24, 0.26 * R); g.stroke();
}

/* ---------- layouts ---------- */
const PORT = { name: 'portrait', LW: 820, LH: 1180, cx: 370, cy: 875, R: 140,
  cam: { x: 180, y: 28, w: 380, h: 200 }, mirror: { x: 90, y: 255, w: 560 },
  tools: TOOLS.map((_, i) => ({ x: 716, y: 118 + i * 88 })),
  trash: { x: 28, y: 1076 }, wall: { x: 716, y: 1076 }, back: { x: 24, y: 24 }, plantX: 0 };
const LAND = { name: 'landscape', LW: 1180, LH: 820, cx: 520, cy: 598, R: 128,
  cam: { x: 330, y: 18, w: 380, h: 190 }, mirror: { x: 230, y: 228, w: 580 },
  tools: TOOLS.map((_, i) => ({ x: i < 5 ? 994 : 1084, y: 118 + (i % 5) * 88 })),
  trash: { x: 28, y: 718 }, wall: { x: 1084, y: 718 }, back: { x: 24, y: 24 },
  shelf: { x: 30, y: 300, w: 170 }, plantX: 880 };
let L = PORT, k = 1;
const bg = document.createElement('canvas');

function resize() {
  const w = window.innerWidth, h = window.innerHeight;
  L = w > h * 1.05 ? LAND : PORT;
  const s = Math.min(w / L.LW, h / L.LH);
  stage.style.width = L.LW + 'px'; stage.style.height = L.LH + 'px';
  stage.style.transform = `translate(${(w - L.LW * s) / 2}px, ${(h - L.LH * s) / 2}px) scale(${s})`;
  stage.className = L.name;
  k = Math.min((window.devicePixelRatio || 1) * s, 3);
  canvas.width = Math.round(L.LW * k); canvas.height = Math.round(L.LH * k);
  canvas.style.width = L.LW + 'px'; canvas.style.height = L.LH + 'px';
  k = canvas.width / L.LW;
  bg.width = canvas.width; bg.height = canvas.height;
  const bgc = bg.getContext('2d'); bgc.setTransform(k, 0, 0, k, 0, 0); drawBackground(bgc, L);
  placeUI();
}
const place = (el, p, w, h) => { el.style.left = p.x + 'px'; el.style.top = p.y + 'px'; if (w) { el.style.width = w + 'px'; el.style.height = h + 'px'; } };
function placeUI() {
  place($('#camera'), L.cam, L.cam.w, L.cam.h);
  place($('#shutter'), { x: L.cam.x + L.cam.w - 42, y: L.cam.y - 22 });
  toolBtns.forEach((b, i) => place(b, L.tools[i]));
  place($('#trash'), L.trash); place($('#wallBtn'), L.wall); place($('#backBtn'), L.back);
  if (!tray.hidden && tool) openTray(tool);
}

/* ---------- state ---------- */
let screen = 'title', cust = newCustomer('girl'), tool = null;
const photos = [], parts = [];
const pointer = { id: null, down: false, over: false, x: 0, y: 0, px: 0, py: 0, tookGlasses: false };
let snapping = false, lastSnip = 0, snipAnim = 0, lastNudge = 0;

/* ---------- UI build ---------- */
const toolsEl = $('#tools'), tray = $('#tray');
const toolBtns = TOOLS.map((t, i) => {
  const b = document.createElement('button');
  b.className = 'btn'; b.dataset.tool = t.id;
  b.setAttribute('aria-label', t.name + ' (' + ((i + 1) % 10) + ')');
  b.addEventListener('click', () => selectTool(t));
  toolsEl.appendChild(b); return b;
});
function refreshIcons() {
  TOOLS.forEach((t, i) => {
    const c = toolColor[t.id];
    toolBtns[i].innerHTML = ICON[t.id](c);
    iconImg[t.id] = svgImage(ICON[t.id](c));
  });
}
function selectTool(t) {
  tool = t;
  toolBtns.forEach(b => b.classList.toggle('active', b.dataset.tool === t.id));
  if (t.tray) openTray(t); else tray.hidden = true;
}
function openTray(t) {
  tray.innerHTML = ''; tray.hidden = false;
  tray.className = t.tray === 'glasses' ? 'glasses' : '';
  if (t.tray === 'colors') {
    COLORS.forEach((c, i) => {
      const b = document.createElement('button');
      b.style.background = SWATCH_CSS[c] || c;
      b.setAttribute('aria-label', COLOR_NAMES[i]);
      const cur = toolColor[t.id] === BLACK_EYE ? '#1d1a24' : toolColor[t.id];
      if (t.id === 'eye' ? (cust.eye === BLACK_EYE ? c === '#1d1a24' : cust.eye === c) : cur === c) b.classList.add('sel');
      b.addEventListener('click', () => pickColor(t, c, b));
      tray.appendChild(b);
    });
  } else {
    GLASSES.forEach(gk => {
      const b = document.createElement('button');
      b.setAttribute('aria-label', gk + ' glasses');
      const cv = document.createElement('canvas'); cv.width = 260; cv.height = 116;
      const g = cv.getContext('2d'); g.translate(130, 56); g.scale(118, 118); g.translate(0, -0.03); drawGlasses(g, gk);
      b.appendChild(cv);
      if (cust.glasses === gk) b.classList.add('sel');
      b.addEventListener('click', () => { cust.glasses = gk; [...tray.children].forEach(x => x.classList.toggle('sel', x === b)); });
      tray.appendChild(b);
    });
  }
  const perRow = t.tray === 'glasses' ? 1 : 2;
  const rows = Math.ceil(tray.children.length / perRow), th = rows * 70 + 16 - 6, tw = 2 * 70 + 16 - 6;
  const ti = TOOLS.indexOf(t), bp = L.tools[ti];
  const left = Math.min(...L.tools.map(p => p.x)) - 14 - tw;
  const top = clamp(bp.y + 38 - th / 2, 16, L.LH - th - 110);
  place(tray, { x: left, y: top });
}
function pickColor(t, c, btn) {
  if (t.id === 'eye') { cust.eye = c === '#1d1a24' ? BLACK_EYE : c; toolColor.eye = cust.eye; }
  else toolColor[t.id] = c;
  [...tray.children].forEach(x => x.classList.toggle('sel', x === btn));
  refreshIcons();
}

/* ---------- screens ---------- */
function show(name) {
  screen = name;
  $('#title').hidden = name !== 'title';
  $('#choose').hidden = name !== 'choose';
  $('#wall').hidden = name !== 'wall';
  $('#salonUI').hidden = name !== 'salon';
  if (name === 'wall') buildWall();
}
function startSalon(type) {
  cust = newCustomer(type); parts.length = 0;
  tool = null; tray.hidden = true; toolBtns.forEach(b => b.classList.remove('active'));
  show('salon');
}
function buildCards() {
  const cards = $('#cards'); cards.innerHTML = '';
  CUSTOMER_ORDER.forEach(type => {
    const b = document.createElement('button');
    b.setAttribute('aria-label', type);
    const cv = document.createElement('canvas'); cv.width = 480; cv.height = 540;
    const g = cv.getContext('2d');
    const gr = g.createLinearGradient(0, 0, 0, 540); gr.addColorStop(0, '#fdf3f6'); gr.addColorStop(1, '#f1e2d4'); g.fillStyle = gr; g.fillRect(0, 0, 480, 540);
    drawCustomer(g, newCustomer(type), 240, 330, 125, { capeBottom: 560 });
    b.appendChild(cv);
    b.addEventListener('click', () => startSalon(type));
    cards.appendChild(b);
  });
}
function buildWall() {
  const grid = $('#photoGrid'); grid.innerHTML = '';
  if (!photos.length) {
    grid.innerHTML = `<div class="empty-wall">${CAMERA_SVG}</div>`; return;
  }
  photos.forEach((ph, i) => {
    const d = document.createElement('div'); d.className = 'polaroid';
    d.style.transform = `rotate(${[-3, 2, -1.5, 3, -2.5, 1][i % 6]}deg)`;
    const cv = document.createElement('canvas'); cv.width = ph.width; cv.height = ph.height;
    cv.getContext('2d').drawImage(ph, 0, 0);
    d.appendChild(cv); grid.appendChild(d);
  });
}

/* ---------- sound (snip + camera click only) ---------- */
let AC = null;
function ensureAudio() {
  try { if (!AC) AC = new (window.AudioContext || window.webkitAudioContext)(); if (AC.state === 'suspended') AC.resume(); } catch (e) { AC = null; }
}
function noise(t0, dur, freq, q, vol) {
  const len = Math.max(1, Math.floor(AC.sampleRate * dur)), buf = AC.createBuffer(1, len, AC.sampleRate), d = buf.getChannelData(0);
  for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / len, 2);
  const src = AC.createBufferSource(); src.buffer = buf;
  const f = AC.createBiquadFilter(); f.type = 'bandpass'; f.frequency.value = freq; f.Q.value = q;
  const gn = AC.createGain(); gn.gain.value = vol;
  src.connect(f); f.connect(gn); gn.connect(AC.destination); src.start(t0);
}
function playSnip() { if (!AC) return; const t = AC.currentTime; noise(t, 0.035, 6000, 1.5, 0.9); noise(t + 0.06, 0.05, 4200, 1.8, 1.1); }
function playClick() { if (!AC) return; const t = AC.currentTime; noise(t, 0.03, 2500, 1, 1.2); noise(t + 0.1, 0.07, 1100, 0.8, 1.0); }

/* ---------- tool actions (unit = head radius) ---------- */
const toUnit = (x, y) => ({ x: (x - L.cx) / L.R, y: (y - L.cy) / L.R });
const toScreen = (x, y) => ({ x: L.cx + x * L.R, y: L.cy + y * L.R });
function along(a, b, step, fn) {
  const d = Math.hypot(b.x - a.x, b.y - a.y), n = Math.max(1, Math.ceil(d / step));
  for (let i = 1; i <= n; i++) fn(a.x + (b.x - a.x) * i / n, a.y + (b.y - a.y) * i / n);
}
function bandColor(col, y) { const b = Math.floor((y - Y0) / BH); return (b >= 0 && b < NB && col.bands[b]) || cust.T.hair; }
function cutSeg(a, b) {
  const minx = Math.min(a.x, b.x) - CW * 0.5, maxx = Math.max(a.x, b.x) + CW * 0.5, dx = b.x - a.x;
  let cut = false;
  cust.cols.forEach((col, i) => {
    if (col.x < minx || col.x > maxx) return;
    let y;
    if (Math.abs(dx) < 1e-4) y = Math.min(a.y, b.y);
    else y = a.y + clamp((col.x - a.x) / dx, 0, 1) * (b.y - a.y);
    if (y < col.bottom - 0.02 && y > col.top - 0.25 && col.bottom - col.top > 0.015) {
      const ny = Math.max(col.top, y);
      spawnBits(col, ny, col.bottom);
      col.bottom = ny - col.top < 0.03 ? col.top : ny;
      dropStuck(i, col);
      cut = true;
    }
  });
  if (cut) { const now = performance.now(); snipAnim = now; if (now - lastSnip > 110) { lastSnip = now; playSnip(); } }
}
function spawnBits(col, y0, y1) {
  const n = clamp(Math.round((y1 - y0) / 0.07), 1, 9);
  for (let j = 0; j < n; j++) {
    const yy = rand(y0, y1), p = toScreen(col.x + rand(-CW, CW), yy);
    let c = plain(bandColor(col, yy)); if (col.wet > 0.3) c = darken(c, 0.25);
    parts.push({ k: 'bit', x: p.x, y: p.y, vx: rand(-60, 60), vy: rand(-80, 10), rot: rand(0, TAU), vr: rand(-6, 6),
      len: rand(8, 18), c, life: 2.6 });
  }
}
function dropStuck(i, col) {
  const below = o => colIndex(o.x) === i && o.y > col.bottom + 0.03;
  cust.bubbles = cust.bubbles.filter(o => { if (below(o)) { pop(o); return false; } return true; });
  cust.glitter = cust.glitter.filter(o => { if (below(o)) { const p = toScreen(o.x, o.y); parts.push({ k: 'spark', x: p.x, y: p.y, vx: rand(-30, 30), vy: 0, c: o.c, life: 1.5 }); return false; } return true; });
}
function pop(o) { const p = toScreen(o.x, o.y); parts.push({ k: 'pop', x: p.x, y: p.y, r: o.r * L.R, life: 0.35, max: 0.35 }); }
function addBubbles(x, y) {
  const i = hairAt(cust, x, y);
  if (i < 0) return;
  if (cust.cols[i].wet < 0.3) { nudge(toolBtns[4], 'wiggle'); return; }
  if (cust.bubbles.length > 260) cust.bubbles.shift();
  for (let n = 0; n < 2; n++) {
    const bx = x + rand(-0.08, 0.08), by = y + rand(-0.08, 0.08), bi = hairAt(cust, bx, by);
    if (bi >= 0) cust.bubbles.push({ x: bx, y: by, r: rand(0.045, 0.11), ph: rand(0, TAU) });
  }
}
function addGlitter(x, y) {
  const cols = ['#ffd84d', '#ffffff', '#ff8fd0', '#8fe3ff', '#c9a0ff', 'silver'];
  for (let n = 0; n < 3; n++) {
    const gx = x + rand(-0.1, 0.1), gy = y + rand(-0.1, 0.1), c = plain(cols[(Math.random() * cols.length) | 0]);
    const p = toScreen(gx, gy - 0.3);
    parts.push({ k: 'spark', x: p.x, y: p.y, vx: rand(-20, 20), vy: rand(80, 160), c, life: 0.35 });
    if (hairAt(cust, gx, gy) >= 0) { if (cust.glitter.length > 450) cust.glitter.shift(); cust.glitter.push({ x: gx, y: gy, c, ph: rand(0, TAU) }); }
  }
}
function paintAt(x, y) {
  const r = 0.15, c = toolColor.paint;
  cust.cols.forEach(col => {
    if (Math.abs(col.x - x) > r || col.bottom - col.top < 0.015) return;
    for (let b = 0; b < NB; b++) {
      const yb = Y0 + (b + 0.5) * BH;
      if (Math.hypot(col.x - x, yb - y) < r && yb > col.top - 0.25 && yb < col.bottom + 0.12) col.bands[b] = c;
    }
  });
}
function lipstickAt(x, y) {
  if (Math.hypot(x, (y - 0.35) * 1.4) < 0.26) {
    if (cust.lip.color !== toolColor.lipstick) { cust.lip.color = toolColor.lipstick; cust.lip.amt = Math.min(cust.lip.amt, 0.35); }
    cust.lip.amt = Math.min(1, cust.lip.amt + 0.12);
  }
}
function eraseAt(x, y) {
  const crumbs = () => { const p = toScreen(x, y); parts.push({ k: 'crumb', x: p.x + rand(-8, 8), y: p.y + rand(-8, 8), vx: rand(-40, 40), vy: rand(-60, 0), life: 0.7 }); };
  if (pointer.tookGlasses) return;  // glasses came off this rub: that's the one thing
  if (cust.glasses && Math.abs(y - 0.05) < 0.3 && Math.abs(x) < 0.8) { cust.glasses = null; pointer.tookGlasses = true; crumbs(); return; }
  let did = false;
  cust.bubbles = cust.bubbles.filter(o => { if (Math.hypot(o.x - x, o.y - y) < 0.16) { pop(o); did = true; return false; } return true; });
  cust.glitter = cust.glitter.filter(o => { if (Math.hypot(o.x - x, o.y - y) < 0.14) { did = true; return false; } return true; });
  if (cust.lip.amt > 0 && Math.hypot(x, (y - 0.35) * 1.4) < 0.26) { cust.lip.amt = Math.max(0, cust.lip.amt - 0.15); did = true; }
  if (cust.eye !== BLACK_EYE && (Math.hypot(x + 0.36, y - 0.05) < 0.25 || Math.hypot(x - 0.36, y - 0.05) < 0.25)) { cust.eye = BLACK_EYE; toolColor.eye = BLACK_EYE; refreshIcons(); did = true; }
  cust.cols.forEach(col => {
    if (Math.abs(col.x - x) > 0.15) return;
    for (let b = 0; b < NB; b++) if (col.bands[b] && Math.hypot(col.x - x, Y0 + (b + 0.5) * BH - y) < 0.15) { col.bands[b] = null; did = true; }
  });
  if (did) crumbs();
}
function nudge(el, cls) {
  const now = performance.now(); if (now - lastNudge < 700) return; lastNudge = now;
  el.classList.remove(cls); void el.offsetWidth; el.classList.add(cls);
  setTimeout(() => el.classList.remove(cls), 600);
}
function applyStroke(a, b, first) {
  if (!tool) { nudge(toolsEl, 'nudge'); return; }
  const ua = toUnit(a.x, a.y), ub = toUnit(b.x, b.y);
  switch (tool.id) {
    case 'scissors': if (!first) cutSeg(ua, ub); break;
    case 'bubbles': along(ua, ub, 0.06, addBubbles); break;
    case 'glitter': along(ua, ub, 0.08, addGlitter); break;
    case 'paint': along(ua, ub, 0.04, paintAt); break;
    case 'lipstick': along(ua, ub, 0.05, lipstickAt); break;
    case 'eraser': along(ua, ub, 0.05, eraseAt); break;
    case 'water': along(ua, ub, 0.05, (x, y) => waterAt(x, y, 0.3)); break;
    case 'dryer': along(ua, ub, 0.05, (x, y) => dryAt(x, y, 0.08)); break;
  }
}
function waterAt(x, y, amt) {
  for (const col of cust.cols) if (Math.abs(col.x - x) < 0.32 && y > col.top - 0.45 && y < col.bottom + 0.4 && col.bottom - col.top > 0.015) col.wet = Math.min(1, col.wet + amt);
  cust.bubbles = cust.bubbles.filter(o => { if (Math.hypot(o.x - x, o.y - y) < 0.3) { pop(o); return false; } return true; });
  const p = toScreen(x, y);
  for (let n = 0; n < 2; n++) parts.push({ k: 'drop', x: p.x + rand(-6, 6) + 18, y: p.y - 26, vx: rand(-140, -40), vy: rand(80, 220), life: 0.45 });
}
function dryAt(x, y, amt) {
  for (const col of cust.cols) {
    if (Math.abs(col.x - x) < 0.38 && y > col.top - 0.55 && y < col.bottom + 0.5 && col.bottom - col.top > 0.015) {
      if (col.wet > 0) { col.wet = Math.max(0, col.wet - 0.9 * amt); col.fluff = Math.min(1, col.fluff + amt); }
      col.blow = clamp(col.blow + Math.sign(col.x - x) * 6 * amt, -1, 1);
    }
  }
  const p = toScreen(x, y);
  if (Math.random() < 0.7) parts.push({ k: 'air', x: p.x + rand(-10, 10), y: p.y + rand(-10, 10), vx: rand(-90, -30), vy: rand(-20, 20), life: 0.5, max: 0.5 });
}
function holdTools(dt) {
  if (!pointer.down || !tool) return;
  const u = toUnit(pointer.x, pointer.y);
  if (tool.id === 'water') waterAt(u.x, u.y, 2.5 * dt);
  else if (tool.id === 'dryer') dryAt(u.x, u.y, 1.0 * dt);
}

/* ---------- photo ---------- */
function snap() {
  if (screen !== 'salon' || snapping || !$('#confirm').hidden) return;
  snapping = true; ensureAudio(); playClick();
  const cam = $('#camera'); cam.classList.remove('click'); void cam.offsetWidth; cam.classList.add('click');
  if (isBald(cust)) cust.funnyUntil = performance.now() + 2800;
  render(false);
  const R = L.R, rx = L.cx - 1.75 * R, ry = L.cy - 2.0 * R, rw = 3.5 * R, rh = 3.3 * R;
  const ph = document.createElement('canvas'); ph.width = 420; ph.height = Math.round(420 * rh / rw);
  ph.getContext('2d').drawImage(canvas, rx * k, ry * k, rw * k, rh * k, 0, 0, ph.width, ph.height);
  photos.unshift(ph);
  const fl = $('#flash'); fl.classList.remove('go'); void fl.offsetWidth; fl.classList.add('go');
  // the photo slides onto the photo wall button
  const fly = document.createElement('div'); fly.className = 'flyer';
  const fw = rw * 0.75, fh = rh * 0.75 + 18;
  fly.style.left = (L.cx - fw / 2) + 'px'; fly.style.top = (ry + 30) + 'px'; fly.style.width = fw + 'px'; fly.style.height = fh + 'px';
  const cv = document.createElement('canvas'); cv.width = ph.width; cv.height = ph.height; cv.getContext('2d').drawImage(ph, 0, 0);
  fly.appendChild(cv); stage.appendChild(fly);
  setTimeout(() => {
    const tx = L.wall.x + 10 - (L.cx - fw / 2), ty = L.wall.y + 8 - (ry + 30);
    fly.style.transform = `translate(${tx}px, ${ty}px) rotate(-8deg) scale(${56 / fw})`;
  }, 380);
  setTimeout(() => {
    fly.remove();
    const wb = $('#wallBtn'), badge = $('#badge');
    badge.hidden = false; badge.textContent = photos.length;
    wb.classList.remove('bump'); void wb.offsetWidth; wb.classList.add('bump');
    snapping = false;
  }, 1250);
}

/* ---------- particles ---------- */
function updateParts(dt) {
  const floor = L.LH - 8;
  for (let i = parts.length - 1; i >= 0; i--) {
    const p = parts[i]; p.life -= dt;
    if (p.life <= 0) { parts.splice(i, 1); continue; }
    if (p.k === 'bit' || p.k === 'crumb' || p.k === 'spark') {
      p.vy += (p.k === 'spark' ? 300 : 900) * dt; p.x += p.vx * dt; p.y += p.vy * dt;
      if (p.rot != null) p.rot += p.vr * dt;
      if (p.y > floor) { p.y = floor; p.vy = 0; p.vx *= 0.8; p.vr = 0; }
    } else if (p.k === 'drop' || p.k === 'air') { p.x += p.vx * dt; p.y += p.vy * dt; }
  }
  for (const col of cust.cols) col.blow *= Math.pow(0.04, dt);
}
function drawParts(g) {
  for (const p of parts) {
    const a = Math.min(1, p.life * 2);
    g.globalAlpha = a;
    if (p.k === 'bit') {
      g.save(); g.translate(p.x, p.y); g.rotate(p.rot);
      g.strokeStyle = p.c; g.lineWidth = 3.5; g.lineCap = 'round';
      g.beginPath(); g.moveTo(-p.len / 2, 0); g.quadraticCurveTo(0, -4, p.len / 2, 0); g.stroke(); g.restore();
    } else if (p.k === 'drop') {
      ell(g, p.x, p.y, 3, 4.5); g.fillStyle = 'rgba(110,180,255,.85)'; g.fill();
    } else if (p.k === 'air') {
      const t = 1 - p.life / p.max; ell(g, p.x, p.y, 6 + t * 16, 6 + t * 16);
      g.globalAlpha = 0.35 * (1 - t); g.fillStyle = '#fff'; g.fill();
    } else if (p.k === 'pop') {
      const t = 1 - p.life / p.max; ell(g, p.x, p.y, p.r * (1 + t), p.r * (1 + t));
      g.globalAlpha = 1 - t; g.lineWidth = 2; g.strokeStyle = '#bfe0ff'; g.stroke();
    } else if (p.k === 'spark') {
      g.beginPath(); sparklePath(g, p.x, p.y, 6); g.fillStyle = p.c; g.fill();
    } else if (p.k === 'crumb') {
      ell(g, p.x, p.y, 3, 2); g.fillStyle = '#ff9fb5'; g.fill();
    }
  }
  g.globalAlpha = 1;
}
function drawCursor(g) {
  if (!tool || !(pointer.down || pointer.over)) return;
  const im = iconImg[tool.id]; if (!im || !im.complete) return;
  const { x, y } = pointer;
  if (['paint', 'eraser', 'bubbles', 'glitter', 'lipstick'].includes(tool.id)) {
    const r = (tool.id === 'paint' || tool.id === 'eraser' ? 0.15 : 0.1) * L.R;
    ell(g, x, y, r, r); g.lineWidth = 2.5; g.strokeStyle = 'rgba(255,255,255,.9)'; g.stroke();
    g.lineWidth = 1.2; g.strokeStyle = 'rgba(58,42,58,.6)'; g.stroke();
  }
  g.save(); g.translate(x, y);
  let rot = 0;
  if (tool.id === 'scissors') rot = (performance.now() - snipAnim < 140) ? -0.35 : 0;
  if (tool.id === 'dryer') { g.scale(-1, 1); }
  g.rotate(rot);
  ell(g, 34, -34, 30, 30); g.fillStyle = 'rgba(255,255,255,.85)'; g.fill();
  g.drawImage(im, 12, -56, 44, 44);
  g.restore();
}

/* ---------- render loop ---------- */
function render(withCursor = true) {
  ctx.setTransform(k, 0, 0, k, 0, 0);
  ctx.drawImage(bg, 0, 0, L.LW, L.LH);
  const now = performance.now();
  const shake = cust.funnyUntil > now ? Math.sin(now / 35) * 3 : 0;
  drawCustomer(ctx, cust, L.cx + shake, L.cy, L.R, { time: now / 1000, capeBottom: L.LH + 10 });
  drawParts(ctx);
  if (withCursor) drawCursor(ctx);
}
let last = performance.now();
function frame(now) {
  const dt = Math.min(0.05, (now - last) / 1000); last = now;
  if (screen === 'salon') { holdTools(dt); updateParts(dt); render(); }
  requestAnimationFrame(frame);
}

/* ---------- input ---------- */
function toLogical(e) {
  const r = canvas.getBoundingClientRect();
  return { x: (e.clientX - r.left) * L.LW / r.width, y: (e.clientY - r.top) * L.LH / r.height };
}
canvas.addEventListener('pointerdown', e => {
  if (screen !== 'salon' || pointer.id !== null) return;
  e.preventDefault(); ensureAudio();
  pointer.id = e.pointerId; try { canvas.setPointerCapture(e.pointerId); } catch (_) {}
  const p = toLogical(e); Object.assign(pointer, { down: true, over: true, x: p.x, y: p.y, px: p.x, py: p.y, tookGlasses: false });
  applyStroke(p, p, true);
});
canvas.addEventListener('pointermove', e => {
  const p = toLogical(e);
  if (pointer.id === null) { if (e.pointerType === 'mouse') { pointer.over = true; pointer.x = p.x; pointer.y = p.y; } return; }
  if (e.pointerId !== pointer.id) return;
  const prev = { x: pointer.x, y: pointer.y };
  pointer.x = p.x; pointer.y = p.y;
  applyStroke(prev, p, false);
});
const endPointer = e => { if (e.pointerId === pointer.id) { pointer.id = null; pointer.down = false; if (e.pointerType !== 'mouse') pointer.over = false; } };
canvas.addEventListener('pointerup', endPointer);
canvas.addEventListener('pointercancel', endPointer);
canvas.addEventListener('pointerleave', e => { if (e.pointerType === 'mouse' && pointer.id === null) pointer.over = false; });

window.addEventListener('keydown', e => {
  if (screen === 'title' && (e.key === 'Enter' || e.code === 'Space')) { e.preventDefault(); ensureAudio(); show('choose'); return; }
  if (screen !== 'salon') { if (e.key === 'Escape' && screen === 'wall') show('salon'); return; }
  if (!$('#confirm').hidden) {
    if (e.key === 'Escape') $('#confirm').hidden = true;
    if (e.key === 'Enter') $('#yesBtn').click();
    return;
  }
  if (e.code === 'Space') { e.preventDefault(); snap(); return; }
  const i = '1234567890'.indexOf(e.key);
  if (i >= 0) selectTool(TOOLS[i]);
  if (e.key === 'Escape') tray.hidden = true;
});
['gesturestart', 'gesturechange', 'dblclick', 'contextmenu'].forEach(ev => document.addEventListener(ev, e => e.preventDefault()));
document.addEventListener('touchmove', e => { if (!e.target.closest('#photoGrid')) e.preventDefault(); }, { passive: false });
window.addEventListener('pointerdown', ensureAudio, { capture: true });

/* ---------- wiring ---------- */
$('#camera').innerHTML = CAMERA_SVG;
$('#shutter').innerHTML = ICON.check();
$('#trash').innerHTML = ICON.trash().replace('stroke="#3a2a3a"', 'stroke="#fff"');
$('#wallBtn').insertAdjacentHTML('afterbegin', ICON.wall());
$('#backBtn').innerHTML = ICON.back();
$('#chooseBack').innerHTML = ICON.back();
$('#wallBack').innerHTML = ICON.back();
$('#yesBtn').innerHTML = ICON.check();
$('#noBtn').innerHTML = ICON.cross();
$('#playBtn').innerHTML = ICON.play();
$('#wallTitle').innerHTML = ICON.wall();
$('#shutter').addEventListener('click', snap);
$('#camera').addEventListener('click', snap);
$('#trash').addEventListener('click', () => { $('#confirm').hidden = false; });
$('#yesBtn').addEventListener('click', () => {
  $('#confirm').hidden = true; cust = newCustomer(cust.type); parts.length = 0;
  toolColor.eye = BLACK_EYE; refreshIcons(); if (tool && tool.tray) openTray(tool);
});
$('#noBtn').addEventListener('click', () => { $('#confirm').hidden = true; });
$('#wallBtn').addEventListener('click', () => show('wall'));
$('#wallBack').addEventListener('click', () => show('salon'));
$('#backBtn').addEventListener('click', () => show('choose'));
$('#chooseBack').addEventListener('click', () => show('title'));
$('#playBtn').addEventListener('click', () => show('choose'));
{ const g = $('#titleArt').getContext('2d'); drawCustomer(g, newCustomer('girl'), 180, 205, 110, { capeBottom: 380 }); }
refreshIcons(); buildCards();
window.addEventListener('resize', resize);
resize(); show('title');
requestAnimationFrame(frame);

// test hook for automated checks (harmless in play)
window.__salon = { get cust() { return cust; }, get photos() { return photos; }, get L() { return L; }, get tool() { return tool; } };
})();
