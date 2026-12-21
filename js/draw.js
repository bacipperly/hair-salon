// Hair Salon: the customers and how they are drawn (as SVG markup).
// Everything is in a 400x460 box: head centred at (200, 205), radius 126.

export const KINDS = {
  girl:  {skin:'#ffd9c4', hair:'#4a2c20', L:1.0},
  boy:   {skin:'#f6c9a8', hair:'#7a4a2a', L:0.3},
  cat:   {skin:'#ffcf8a', hair:'#e8913a', L:0.5},
  bunny: {skin:'#fbeff3', hair:'#f3c1d2', L:0.5},
  dog:   {skin:'#f0d2a8', hair:'#a8703c', L:0.4},
  bear:  {skin:'#c9905c', hair:'#7a4a2a', L:0.3},
  panda: {skin:'#ffffff', hair:'#2a1d3a', L:0.3},
  fox:   {skin:'#ffb36b', hair:'#e8702a', L:0.5},
  mouse: {skin:'#e4dfe6', hair:'#9b93a3', L:0.3},
  lion:  {skin:'#ffd27a', hair:'#c97a2b', L:0.8},
  tiger: {skin:'#ff9a3c', hair:'#c45a14', L:0.3},
  pig:   {skin:'#ffc4d6', hair:'#ff8fb0', L:0.3}
};

// A customer straight from the door: nothing styled yet.
export function fresh(kind){
  const k = KINDS[kind] || KINDS.girl;
  return {kind, skin:k.skin, hair:k.hair, L:k.L, eye:'#16101c', lip:null, glasses:null,
    wet:false, fluffy:false, shiny:false, paint:[], bubbles:[], glitter:[], drops:[], acc:[], hat:null, funny:false};
}

// Hair length L: 0 is bald, 1 is shoulder length, 1.6 is the longest.
export const hairBottom = L => 205 + L*130;

export function darken(hex, f){
  const n = parseInt(hex.slice(1),16);
  const r = Math.round(((n>>16)&255)*f), g = Math.round(((n>>8)&255)*f), b = Math.round((n&255)*f);
  return '#'+((1<<24)+(r<<16)+(g<<8)+b).toString(16).slice(1);
}

export const HEART = 'M0 4 C0 -2 8 -4 10 2 C12 -4 20 -2 20 4 C20 10 12 15 10 18 C8 15 0 10 0 4Z';
export const STAR = 'M12 2l3 6.5 7 .8-5.2 4.8 1.5 7L12 17.5 5.7 21.1l1.5-7L2 9.3l7-.8z';

export function starSVG(on, cls){
  return `<svg ${cls?`class="${cls}"`:''} viewBox="0 0 24 24"><path d="${STAR}" fill="${on?'#ffd23f':'#e6dfe8'}" stroke="#3a2a3e" stroke-width="1.6" stroke-linejoin="round"/></svg>`;
}

function accSVG(a){
  const {x,y} = a;
  if(a.t==='clip') return `<rect x="${x-22}" y="${y-6}" width="44" height="12" rx="6" fill="#ffd23f" stroke="#3a2a3e" stroke-width="3" transform="rotate(-20 ${x} ${y})"/>`;
  if(a.t==='flower'){
    let p='';
    for(let i=0;i<5;i++){const an=-Math.PI/2+i*2*Math.PI/5; p+=`<circle cx="${(x+Math.cos(an)*14).toFixed(1)}" cy="${(y+Math.sin(an)*14).toFixed(1)}" r="12"/>`;}
    return `<g fill="${a.c||'#ff8fb0'}" stroke="#3a2a3e" stroke-width="3">${p}</g><circle cx="${x}" cy="${y}" r="8" fill="#ffd23f" stroke="#3a2a3e" stroke-width="3"/>`;
  }
  return '';
}

function hatSVG(h){
  if(h==='hat') return `<g stroke="#3a2a3e" stroke-width="4"><path d="M130 92 L138 18 Q200 0 262 18 L270 92 Z" fill="#7a5cff"/><rect x="134" y="66" width="132" height="18" fill="#ffd23f"/><ellipse cx="200" cy="94" rx="152" ry="24" fill="#7a5cff"/></g>`;
  if(h==='beanie') return `<g stroke="#3a2a3e" stroke-width="4"><path d="M80 122 Q80 16 200 14 Q320 16 320 122 Z" fill="#ff6b8f"/><rect x="72" y="104" width="256" height="34" rx="16" fill="#ffb3c8"/><circle cx="200" cy="10" r="22" fill="#fff"/></g>`;
  return '';
}

const EARS = {
  cat:   s=>`<path d="M84 140 L92 30 L170 92 Z" fill="${s.skin}"/><path d="M316 140 L308 30 L230 92 Z" fill="${s.skin}"/><path d="M100 118 L104 58 L150 96 Z" fill="#ffb3c8"/><path d="M300 118 L296 58 L250 96 Z" fill="#ffb3c8"/>`,
  bunny: s=>`<ellipse cx="150" cy="10" rx="28" ry="86" fill="${s.skin}"/><ellipse cx="250" cy="10" rx="28" ry="86" fill="${s.skin}"/><ellipse cx="150" cy="14" rx="13" ry="64" fill="#ffc4d6"/><ellipse cx="250" cy="14" rx="13" ry="64" fill="#ffc4d6"/>`,
  dog:   ()=>`<ellipse cx="78" cy="200" rx="36" ry="84" transform="rotate(18 78 200)" fill="#8a5a30"/><ellipse cx="322" cy="200" rx="36" ry="84" transform="rotate(-18 322 200)" fill="#8a5a30"/>`,
  bear:  s=>`<circle cx="98" cy="96" r="44" fill="${s.skin}"/><circle cx="302" cy="96" r="44" fill="${s.skin}"/><circle cx="98" cy="96" r="22" fill="#a8703c"/><circle cx="302" cy="96" r="22" fill="#a8703c"/>`,
  panda: ()=>`<circle cx="96" cy="94" r="44" fill="#2a1d3a"/><circle cx="304" cy="94" r="44" fill="#2a1d3a"/>`,
  fox:   s=>`<path d="M78 150 L80 20 L176 90 Z" fill="${s.skin}"/><path d="M322 150 L320 20 L224 90 Z" fill="${s.skin}"/><path d="M96 120 L98 52 L150 94 Z" fill="#fff"/><path d="M304 120 L302 52 L250 94 Z" fill="#fff"/>`,
  mouse: s=>`<circle cx="78" cy="100" r="66" fill="${s.skin}"/><circle cx="322" cy="100" r="66" fill="${s.skin}"/><circle cx="78" cy="100" r="40" fill="#ffc4d6"/><circle cx="322" cy="100" r="40" fill="#ffc4d6"/>`,
  lion:  s=>{ let m=''; for(let i=0;i<14;i++){ const an=i*2*Math.PI/14; m+=`<circle cx="${(200+Math.cos(an)*138).toFixed(1)}" cy="${(205+Math.sin(an)*138).toFixed(1)}" r="44"/>`; } return `<g fill="${s.wet?darken(s.hair,.68):s.hair}">${m}</g>`; },
  tiger: s=>`<circle cx="100" cy="98" r="40" fill="${s.skin}" stroke="#2a1d3a" stroke-width="5"/><circle cx="300" cy="98" r="40" fill="${s.skin}" stroke="#2a1d3a" stroke-width="5"/><circle cx="100" cy="98" r="18" fill="#fff"/><circle cx="300" cy="98" r="18" fill="#fff"/>`,
  pig:   s=>`<path d="M86 130 L96 62 L150 104 Z" fill="${s.skin}" stroke="#e07a9a" stroke-width="4"/><path d="M314 130 L304 62 L250 104 Z" fill="${s.skin}" stroke="#e07a9a" stroke-width="4"/>`
};

const BANGS = 'M76 190 Q86 74 200 68 Q314 74 324 190 Q296 140 254 128 Q234 160 200 150 Q166 160 146 128 Q104 140 76 190 Z';
function backHair(B){
  return B < 232 ? 'M70 205 Q64 50 200 50 Q336 50 330 205 Z'
    : `M68 205 Q68 58 200 58 Q332 58 332 205 L344 ${B} Q306 ${B+12} 282 ${B-12} L118 ${B-12} Q94 ${B+12} 56 ${B} Z`;
}

// Many small shapes of one color are drawn as one shape: far less work for the iPad.
const dot = (x, y, r) => `M${x-r} ${y}a${r} ${r} 0 1 0 ${2*r} 0a${r} ${r} 0 1 0 ${-2*r} 0`;
function paintPaths(paint){
  let o = '', run = '', c = null;
  for(const p of paint){                   // keep the order, so later colors go on top
    if(p.c !== c){ if(run) o += `<path d="${run}" fill="${c}"/>`; run = ''; c = p.c; }
    run += dot(p.x, p.y, 17);
  }
  if(run) o += `<path d="${run}" fill="${c}"/>`;
  return o;
}
const SPARK = [[0,-8],[2,-2],[8,0],[2,2],[0,8],[-2,2],[-8,0],[-2,-2]];
function glitterPaths(glitter){
  const by = {};
  for(const g of glitter){
    const s = +g.s;
    by[g.c] = (by[g.c]||'') + 'M' + SPARK.map(([a,b])=>`${+(g.x+a*s).toFixed(1)} ${+(g.y+b*s).toFixed(1)}`).join('L') + 'Z';
  }
  return Object.keys(by).map(c=>`<path d="${by[c]}" fill="${c}"/>`).join('');
}
function dropPath(drops){
  if(!drops.length) return '';
  const d = drops.map(d=>`M${d.x} ${d.y-10}Q${d.x+7} ${d.y} ${d.x} ${d.y+5}Q${d.x-7} ${d.y} ${d.x} ${d.y-10}Z`).join('');
  return `<path d="${d}" fill="#9fd3ff" stroke="#3a8fd0" stroke-width="1.5"/>`;
}

let maskN = 0;
export function draw(s){
  const B = hairBottom(s.L);
  let o = '';
  // cape with hearts
  o += `<path d="M30 460 L64 322 Q200 290 336 322 L370 460 Z" fill="#fff0f5" stroke="#3a2a3e" stroke-width="4"/>
        <path d="M90 318 Q200 296 310 318" fill="none" stroke="#f3c6d4" stroke-width="10" stroke-linecap="round"/>
        <g fill="#ff5c8a">${[[92,352],[168,338],[250,350],[66,412],[140,400],[216,410],[292,404]].map(p=>`<path transform="translate(${p[0]} ${p[1]}) scale(1.6)" d="${HEART}"/>`).join('')}</g>`;
  if(EARS[s.kind]) o += EARS[s.kind](s);
  const hc = s.wet ? darken(s.hair, .68) : s.hair;
  const fl = s.fluffy ? 'transform="translate(200 200) scale(1.07) translate(-200 -200)"' : '';
  if(s.L > 0.05) o += `<g ${fl}><path d="${backHair(B)}" fill="${hc}"/></g>`;
  // head
  o += `<circle cx="200" cy="205" r="126" fill="${s.skin}"/>`;
  if(s.kind==='tiger') o += `<ellipse cx="200" cy="262" rx="62" ry="40" fill="#fff4e6"/><g fill="#2a1d3a"><path d="M76 200 L118 210 L78 222Z"/><path d="M80 240 L122 246 L84 258Z"/><path d="M324 200 L282 210 L322 222Z"/><path d="M320 240 L278 246 L316 258Z"/></g>`;
  if(s.L > 0.12) o += `<g ${fl}><path d="${BANGS}" fill="${hc}"/></g>`;
  // painted strokes, only on the hair
  if(s.L > 0.05 && s.paint && s.paint.length){
    const id = 'hm' + (++maskN);
    o += `<mask id="${id}" maskUnits="userSpaceOnUse" x="-100" y="-100" width="600" height="700"><g ${fl}><path d="${backHair(B)}" fill="#fff"/></g><circle cx="200" cy="205" r="126" fill="#000"/>${s.L>0.12?`<g ${fl}><path d="${BANGS}" fill="#fff"/></g>`:''}</mask>`;
    o += `<g mask="url(#${id})">${paintPaths(s.paint)}</g>`;
  }
  if(s.L > 0.12 && s.shiny) o += `<path d="M120 104 Q200 72 280 104" fill="none" stroke="#fff" stroke-opacity=".6" stroke-width="9" stroke-linecap="round"/><path d="M110 150 Q118 122 132 108" fill="none" stroke="#fff" stroke-opacity=".5" stroke-width="6" stroke-linecap="round"/>`;
  // face
  if(s.kind==='panda' && !s.funny) o += `<ellipse cx="146" cy="222" rx="46" ry="54" transform="rotate(20 146 222)" fill="#2a1d3a"/><ellipse cx="254" cy="222" rx="46" ry="54" transform="rotate(-20 254 222)" fill="#2a1d3a"/>`;
  if(s.funny){
    // bald and not happy about it
    o += `<path d="M126 206 L160 220 L126 234" fill="none" stroke="#2a1d3a" stroke-width="9" stroke-linecap="round" stroke-linejoin="round"/>
          <path d="M274 206 L240 220 L274 234" fill="none" stroke="#2a1d3a" stroke-width="9" stroke-linecap="round" stroke-linejoin="round"/>
          <path d="M170 280 Q180 268 190 280 Q200 292 210 280 Q220 268 230 280" fill="none" stroke="#7a3b2a" stroke-width="6" stroke-linecap="round"/>
          <path d="M300 140 Q312 160 300 168 Q288 160 300 140Z" fill="#9fd3ff" stroke="#3a2a3e" stroke-width="2"/>`;
  } else {
    o += `<ellipse cx="150" cy="218" rx="31" ry="36" fill="#2a1d3a"/><ellipse cx="250" cy="218" rx="31" ry="36" fill="#2a1d3a"/>
          <ellipse cx="150" cy="226" rx="22" ry="24" fill="${s.eye}"/><ellipse cx="250" cy="226" rx="22" ry="24" fill="${s.eye}"/>
          <circle cx="139" cy="203" r="11" fill="#fff"/><circle cx="239" cy="203" r="11" fill="#fff"/>
          <circle cx="161" cy="234" r="5" fill="#fff"/><circle cx="261" cy="234" r="5" fill="#fff"/>`;
    if(s.lip) o += `<path d="M182 266 Q200 262 218 266 Q212 284 200 284 Q188 284 182 266Z" fill="${s.lip}" stroke="#7a3b2a" stroke-width="2"/>`;
    else o += `<path d="M186 268 Q200 282 214 268" fill="none" stroke="#7a3b2a" stroke-width="5" stroke-linecap="round"/>`;
  }
  o += `<ellipse cx="114" cy="262" rx="19" ry="12" fill="#ff9fb2" opacity=".75"/><ellipse cx="286" cy="262" rx="19" ry="12" fill="#ff9fb2" opacity=".75"/>`;
  // noses and whiskers
  if(s.kind==='cat') o += `<path d="M194 250 L206 250 L200 258Z" fill="#ff8fb0"/><g stroke="#3a2a3e" stroke-width="3" stroke-linecap="round"><path d="M96 268 L40 258M96 280 L42 288M304 268 L360 258M304 280 L358 288"/></g>`;
  if(s.kind==='bunny') o += `<ellipse cx="200" cy="254" rx="8" ry="6" fill="#ff8fb0"/>`;
  if(['dog','bear','panda','fox','lion','tiger'].includes(s.kind)) o += `<ellipse cx="200" cy="252" rx="13" ry="9" fill="#2a1d3a"/>`;
  if(s.kind==='mouse') o += `<circle cx="200" cy="254" r="9" fill="#ff8fb0"/><g stroke="#3a2a3e" stroke-width="3" stroke-linecap="round"><path d="M100 266 L44 256M100 278 L46 288M300 266 L356 256M300 278 L354 288"/></g>`;
  if(s.kind==='pig') o += `<ellipse cx="200" cy="252" rx="26" ry="18" fill="#ff9fbf" stroke="#e07a9a" stroke-width="3"/><circle cx="191" cy="252" r="4" fill="#c0507a"/><circle cx="209" cy="252" r="4" fill="#c0507a"/>`;
  // glasses
  if(s.glasses==='round') o += `<g fill="rgba(255,255,255,.18)" stroke="#3a2a3e" stroke-width="7"><circle cx="150" cy="222" r="44"/><circle cx="250" cy="222" r="44"/></g><path d="M194 218 Q200 210 206 218" fill="none" stroke="#3a2a3e" stroke-width="7"/>`;
  if(s.glasses==='heart') o += `<g fill="rgba(255,120,160,.3)" stroke="#e0406f" stroke-width="1.3" stroke-linejoin="round"><path transform="translate(104 186) scale(4.6)" d="${HEART}"/><path transform="translate(204 186) scale(4.6)" d="${HEART}"/></g><path d="M192 208 Q200 200 208 208" fill="none" stroke="#e0406f" stroke-width="6" stroke-linecap="round"/>`;
  if(s.glasses==='sun') o += `<g fill="#241a30" fill-opacity=".88" stroke="#3a2a3e" stroke-width="6"><rect x="104" y="190" width="90" height="62" rx="24"/><rect x="206" y="190" width="90" height="62" rx="24"/></g><path d="M194 210 L206 210" stroke="#3a2a3e" stroke-width="6"/><path d="M118 202 L150 202" stroke="#fff" stroke-opacity=".5" stroke-width="6" stroke-linecap="round"/>`;
  // water drops, bubbles, glitter, accessories
  o += dropPath(s.drops);
  o += s.bubbles.map(b=>`<circle cx="${b.x}" cy="${b.y}" r="${b.r}" fill="#fff" fill-opacity=".85" stroke="#b9d8f0" stroke-width="2"/><circle cx="${b.x-b.r/3}" cy="${b.y-b.r/3}" r="${b.r/4}" fill="#fff"/>`).join('');
  o += glitterPaths(s.glitter);
  o += s.acc.map(accSVG).join('');
  o += hatSVG(s.hat);
  return o;
}

// Icons for the accessory and glasses pickers.
export const ACC_ICONS = {
  clip:'<rect x="14" y="34" width="52" height="14" rx="7" fill="#ffd23f" stroke="#3a2a3e" stroke-width="4" transform="rotate(-20 40 41)"/>',
  flower:'<g fill="#ff8fb0" stroke="#3a2a3e" stroke-width="3"><circle cx="40" cy="22" r="12"/><circle cx="56" cy="34" r="12"/><circle cx="50" cy="54" r="12"/><circle cx="30" cy="54" r="12"/><circle cx="24" cy="34" r="12"/></g><circle cx="40" cy="40" r="9" fill="#ffd23f" stroke="#3a2a3e" stroke-width="3"/>',
  hat:'<g stroke="#3a2a3e" stroke-width="3"><path d="M24 52 L27 18 Q40 12 53 18 L56 52Z" fill="#7a5cff"/><rect x="25" y="40" width="30" height="8" fill="#ffd23f"/><ellipse cx="40" cy="54" rx="34" ry="8" fill="#7a5cff"/></g>',
  beanie:'<g stroke="#3a2a3e" stroke-width="3"><path d="M12 54 Q12 20 40 18 Q68 20 68 54Z" fill="#ff6b8f"/><rect x="10" y="48" width="60" height="14" rx="7" fill="#ffb3c8"/><circle cx="40" cy="14" r="8" fill="#fff"/></g>'
};
export const GLASSES_ICONS = [
  ['round','<circle cx="22" cy="42" r="15"/><circle cx="58" cy="42" r="15"/><path d="M37 40h6"/>'],
  ['heart','<path transform="translate(6 26) scale(1.6)" d="'+HEART+'" fill="#ffc4d6"/><path transform="translate(42 26) scale(1.6)" d="'+HEART+'" fill="#ffc4d6"/>'],
  ['sun','<rect x="6" y="30" width="30" height="22" rx="8" fill="#241a30"/><rect x="44" y="30" width="30" height="22" rx="8" fill="#241a30"/><path d="M36 38h8"/>']
];
