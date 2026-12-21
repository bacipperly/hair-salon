// Hair Salon: a game by Amelia. Phase 1, the salon.
import {KINDS, fresh, draw, hairBottom, starSVG, ACC_ICONS, GLASSES_ICONS} from './draw.js?v=4';
import {wake, beep, noise, throttled, sleepAudio} from './sound.js?v=4';
import * as store from './storage.js?v=4';

const $ = id => document.getElementById(id);
const wrap = $('wrap'), cust = $('cust'), fx = $('fx');

/* ---------- fit the 820x1180 board to the screen ---------- */
function fit(){
  const s = Math.min(window.innerWidth/820, window.innerHeight/1180);
  wrap.style.transform = 'scale('+s+')';
}
window.addEventListener('resize', fit);
window.addEventListener('orientationchange', ()=>setTimeout(fit, 200));
fit();

/* ---------- the customer in the chair ---------- */
let S = fresh('girl');
function render(){ cust.innerHTML = draw(S); }
// While dragging, many pointer events arrive per screen refresh: redraw only once per frame.
let renderQueued = false;
function requestRender(){
  if(renderQueued) return;
  renderQueued = true;
  requestAnimationFrame(()=>{ renderQueued = false; render(); });
}

/* ---------- falling hair bits ---------- */
let bits = [];
// The animation only runs while bits are falling, so the iPad can rest otherwise.
let fxRunning = false;
function spawnBits(x, y){
  if(bits.length < 120) for(let i=0;i<3;i++) bits.push({x:x+(Math.random()*30-15), y, vx:Math.random()*2-1, vy:Math.random()*2, r:Math.random()*40-20, c:S.hair, life:60});
  if(!fxRunning){ fxRunning = true; requestAnimationFrame(fxLoop); }
}
function fxLoop(){
  bits.forEach(b=>{ b.x+=b.vx; b.y+=b.vy; b.vy+=.35; b.r+=3; b.life--; });
  bits = bits.filter(b=>b.life>0 && b.y<520);
  fx.innerHTML = bits.map(b=>`<path d="M-8 0 Q0 -4 8 0" transform="translate(${b.x.toFixed(1)} ${b.y.toFixed(1)}) rotate(${b.r.toFixed(0)})" stroke="${b.c}" stroke-width="4" fill="none" stroke-linecap="round"/>`).join('');
  if(bits.length) requestAnimationFrame(fxLoop); else fxRunning = false;
}

/* ---------- Amelia's toolbar (top to bottom, keys 1-9 and 0) ---------- */
const RIGHT = [
  {t:'dryer', label:'Hair dryer', svg:'<path d="M3 6h11a4 4 0 0 1 0 8H8"/><path d="M8 14l1.5 7h3L11 14"/><path d="M18 9h3M18 11h3"/>'},
  {t:'scissors', label:'Scissors', bg:'#ffe3ec', svg:'<circle cx="6" cy="18" r="3"/><circle cx="18" cy="18" r="3"/><path d="M8 16L16 4M16 16L8 4"/>'},
  {t:'glasses', label:'Glasses', svg:'<circle cx="6.5" cy="13" r="4"/><circle cx="17.5" cy="13" r="4"/><path d="M10.5 13h3M2.5 12L1 9M21.5 12L23 9"/>'},
  {t:'lipstick', label:'Lipstick', svg:'<path d="M9 11V6l6-3v8" fill="#ff6b8f"/><rect x="7" y="11" width="10" height="4" rx="1"/><rect x="8" y="15" width="8" height="7" rx="1.5"/>'},
  {t:'water', label:'Water', svg:'<path d="M12 3s6 7 6 11a6 6 0 0 1-12 0c0-4 6-11 6-11z" fill="#9fd3ff"/>'},
  {t:'bubbles', label:'Bubbles', svg:'<path d="M8 8h6v2l2 2v9H6v-9l2-2z"/><path d="M10 8V5h2"/><circle cx="18" cy="5" r="2"/><circle cx="21" cy="9" r="1.2"/><path d="M9 15c1 1 4 1 5 0"/>'},
  {t:'eye', label:'Eye color', svg:'<path d="M2 12s4-7 10-7 10 7 10 7-4 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3.5" fill="#16101c"/>'},
  {t:'eraser', label:'Eraser', svg:'<path d="M14 4l6 6-9 9H6l-3-3z" fill="#ffb3c8"/><path d="M9 9l6 6M11 19h9"/>'},
  {t:'paint', label:'Hair paint', svg:'<path d="M4 20c3 0 4-2 4-4l9-9-3-3-9 9c-2 0-4 1-4 4" fill="#ff8fb0"/><path d="M14 4l6 6"/><circle cx="19" cy="19" r="2" fill="#7a5cff"/>'},
  {t:'glitter', label:'Glitter', svg:'<path d="M12 2l2 6 6 2-6 2-2 6-2-6-6-2 6-2z" fill="#ffd23f"/><path d="M19 15l1 2 2 1-2 1-1 2-1-2-2-1 2-1z" fill="#ff8fb0"/><circle cx="5" cy="19" r="1.4" fill="#7a5cff"/>'}
];
RIGHT.forEach(r=>{
  const b = document.createElement('button');
  b.className = 'tool'; b.dataset.tool = r.t; b.setAttribute('aria-label', r.label);
  if(r.bg) b.style.background = r.bg;
  b.innerHTML = `<svg viewBox="0 0 24 24" fill="none" stroke="#3a2a3e" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">${r.svg}</svg>`;
  $('right').appendChild(b);
});

/* ---------- pickers: colors, accessories, glasses ---------- */
let tool = 'scissors';
let paintColor = '#ff6bb5', lipColor = '#e0406f', accType = 'flower';
const GOLD = '#d4af37', SILVER = '#c0c0c0';
const COLORS = ['#ff6bb5','#e0303a','#ff9a3c','#ffd23f','#45c46a','#2fb5a8','#3a8fd0','#7a5cff','#b58cff','#7a4a2a','#16101c','#ffffff',GOLD,SILVER];
function swatchBg(c){
  if(c===GOLD) return 'linear-gradient(135deg,#f9e27a,#d4af37 50%,#a8811a)';
  if(c===SILVER) return 'linear-gradient(135deg,#fff,#c0c0c0 50%,#8a8a8a)';
  return c;
}
function addClose(p){
  const x = document.createElement('button'); x.className = 'pclose'; x.setAttribute('aria-label','Close');
  x.innerHTML = '<svg width="34" height="34" viewBox="0 0 24 24" fill="none" stroke="#3a2a3e" stroke-width="3.4" stroke-linecap="round"><path d="M6 6l12 12M18 6L6 18"/></svg>';
  x.addEventListener('click', ()=>{ p.classList.remove('show'); beep(400,.06,'triangle'); });
  p.appendChild(x);
}
function hidePanels(){ ['colors','accs','glassp'].forEach(id=>$(id).classList.remove('show')); }
function showColors(current, pickFn){
  const p = $('colors'); p.innerHTML = '';
  COLORS.forEach(c=>{
    const b = document.createElement('button'); b.className = 'sw'+(c===current?' on':'');
    b.style.background = swatchBg(c); b.setAttribute('aria-label','color');
    b.addEventListener('click', ()=>{ pickFn(c); beep(880,.08,'triangle'); showColors(c, pickFn); });
    p.appendChild(b);
  });
  addClose(p);
  p.classList.add('show');
}
function showAccs(){
  const p = $('accs'); p.innerHTML = '';
  Object.keys(ACC_ICONS).forEach(k=>{
    const b = document.createElement('button'); b.className = 'acc'+(k===accType?' on':'');
    b.setAttribute('aria-label', k);
    b.innerHTML = `<svg viewBox="0 0 80 80">${ACC_ICONS[k]}</svg>`;
    b.addEventListener('click', ()=>{
      accType = k; beep(880,.08,'triangle');
      if(k==='hat'||k==='beanie'){ S.hat = (S.hat===k? null : k); render(); beep(660,.15,'triangle'); }
      showAccs();
    });
    p.appendChild(b);
  });
  addClose(p);
  p.classList.add('show');
}
function showGlasses(){
  const p = $('glassp'); p.innerHTML = '';
  GLASSES_ICONS.forEach(([k, ic])=>{
    const b = document.createElement('button'); b.className = 'acc'+(S.glasses===k?' on':'');
    b.setAttribute('aria-label', k+' glasses');
    b.innerHTML = `<svg viewBox="0 0 80 80" fill="none" stroke="#3a2a3e" stroke-width="4">${ic}</svg>`;
    b.addEventListener('click', ()=>{ S.glasses = (S.glasses===k? null : k); render(); beep(700,.1,'triangle'); showGlasses(); });
    p.appendChild(b);
  });
  addClose(p);
  p.classList.add('show');
}

function setTool(t){
  tool = t;
  document.querySelectorAll('[data-tool]').forEach(b=>b.classList.toggle('on', b.dataset.tool===t));
  hidePanels();
  if(t==='lipstick') showColors(lipColor, c=>{ lipColor = c; });
  if(t==='paint') showColors(paintColor, c=>{ paintColor = c; });
  if(t==='eye') showColors(S.eye, c=>{ S.eye = c; S.funny = false; render(); });
  if(t==='acc') showAccs();
  if(t==='glasses') showGlasses();
}
document.querySelectorAll('[data-tool]').forEach(b=>b.addEventListener('click', ()=>{ beep(520,.06,'triangle'); setTool(b.dataset.tool); }));
setTool('scissors');

/* ---------- using a tool on the customer ---------- */
function pt(e){
  const p = cust.createSVGPoint(); p.x = e.clientX; p.y = e.clientY;
  const q = p.matrixTransform(cust.getScreenCTM().inverse());
  return {x:Math.round(q.x), y:Math.round(q.y)};
}
const near = (list, x, y, d) => list.some(o=>Math.hypot(o.x-x, o.y-y) < d);

function apply(p, first){
  const {x, y} = p;
  const B = hairBottom(S.L);
  switch(tool){
    case 'scissors': {
      const before = S.L;
      if(y > 212 && y < B) S.L = Math.max(0.12, (y-205)/130);
      else if(y <= 212 && y > 40 && x > 60 && x < 340 && S.L > 0) S.L = Math.max(0, S.L - 0.025);
      if(S.L < 0.06) S.L = 0;
      if(S.L < before){ spawnBits(x, Math.min(y, B)); throttled(()=>{ noise(.05,.25); beep(2400,.03,'square',.05); }, 90); }
      break;
    }
    case 'water':
      S.wet = true;
      S.bubbles = S.bubbles.filter(b=>Math.hypot(b.x-x, b.y-y) > 34);
      if(!near(S.drops, x, y, 22) && S.drops.length < 40) S.drops.push({x, y});
      throttled(()=>noise(.12,.08), 120);
      break;
    case 'bubbles':
      if(!near(S.bubbles, x, y, 16) && S.bubbles.length < 90) S.bubbles.push({x, y, r:8+Math.round(Math.random()*10)});
      throttled(()=>beep(900+Math.random()*500,.06,'sine',.08), 80);
      break;
    case 'dryer':
      S.drops = S.drops.filter(d=>Math.hypot(d.x-x, d.y-y) > 50);
      if(S.drops.length===0) S.wet = false;
      S.fluffy = true; S.shiny = false;
      throttled(()=>noise(.15,.06), 140);
      break;
    case 'brush':
      S.shiny = true; S.fluffy = false;
      throttled(()=>noise(.06,.05), 120);
      break;
    case 'paint':
      if(S.L > 0){
        const last = S.paint[S.paint.length-1];
        if(!last || Math.hypot(last.x-x, last.y-y) > 6 || last.c !== paintColor){
          if(last && !first && last.c === paintColor && Math.hypot(last.x-x, last.y-y) < 40){
            // fill in the gap so a fast stroke stays smooth
            const n = Math.ceil(Math.hypot(last.x-x, last.y-y)/8);
            for(let i=1;i<=n;i++) S.paint.push({x:Math.round(last.x+(x-last.x)*i/n), y:Math.round(last.y+(y-last.y)*i/n), c:paintColor});
          } else S.paint.push({x, y, c:paintColor});
          if(S.paint.length > 900) S.paint = S.paint.slice(-900);
        }
        throttled(()=>beep(600,.05,'sine',.06), 120);
      }
      break;
    case 'glitter':
      if(!near(S.glitter, x, y, 12) && S.glitter.length < 140){
        const g = ['#ffd23f','#fff','#ff8fb0','#b58cff','#9fd3ff'];
        S.glitter.push({x:x+Math.round(Math.random()*16-8), y:y+Math.round(Math.random()*16-8), s:(.6+Math.random()*.8).toFixed(2), c:g[Math.floor(Math.random()*g.length)]});
      }
      throttled(()=>beep(1800+Math.random()*800,.05,'triangle',.05), 70);
      break;
    case 'lipstick':
      if(y > 245 && y < 300 && x > 150 && x < 250){ S.lip = lipColor; throttled(()=>beep(500,.06,'sine',.06), 150); }
      break;
    case 'eye':
      if(first && y > 180 && y < 260) beep(980,.08,'triangle');
      break;
    case 'acc':
      if(first){
        if(accType==='hat'||accType==='beanie') S.hat = accType;
        else if(S.acc.length < 20) S.acc.push({t:accType, x, y});
        beep(760,.1,'triangle');
      }
      break;
    case 'glasses':
      if(first && !S.glasses){ S.glasses = 'round'; showGlasses(); beep(700,.1,'triangle'); }
      break;
    case 'eraser': {
      const f = o=>Math.hypot(o.x-x, o.y-y) > 30;
      const n0 = S.paint.length+S.bubbles.length+S.glitter.length+S.drops.length+S.acc.length;
      const had = [S.glasses, S.lip, S.hat].join();
      S.paint = S.paint.filter(f);
      S.bubbles = S.bubbles.filter(f); S.glitter = S.glitter.filter(f); S.drops = S.drops.filter(f); S.acc = S.acc.filter(f);
      if(S.drops.length===0) S.wet = false;
      if(y > 175 && y < 265 && S.glasses) S.glasses = null;
      if(y > 255 && y < 295 && x > 170 && x < 230) S.lip = null;
      if(y < 120 && S.hat) S.hat = null;
      if(S.paint.length+S.bubbles.length+S.glitter.length+S.drops.length+S.acc.length < n0 || had !== [S.glasses, S.lip, S.hat].join())
        throttled(()=>noise(.05,.06), 100);
      break;
    }
  }
  S.funny = false;
  requestRender();
}

let down = null;   // {id, x, y, t, travel} while a finger or mouse button is down
cust.addEventListener('pointerdown', e=>{
  if(down || (e.pointerType==='mouse' && e.button!==0)) return;
  e.preventDefault(); wake();
  try{ cust.setPointerCapture(e.pointerId); }catch(err){}
  const p = pt(e);
  down = {id:e.pointerId, x:p.x, y:p.y, t:Date.now(), travel:0};
  apply(p, true);
});
cust.addEventListener('pointermove', e=>{
  if(!down || e.pointerId!==down.id) return;
  e.preventDefault();
  // use every in-between point the browser saw, so fast strokes stay smooth
  const list = e.getCoalescedEvents ? e.getCoalescedEvents() : [];
  (list.length ? list : [e]).forEach(ev=>{
    const p = pt(ev);
    down.travel = Math.max(down.travel, Math.hypot(p.x-down.x, p.y-down.y));
    apply(p, false);
  });
});
function endStroke(e){
  if(!down || e.pointerId!==down.id) return;
  // a quick tap with hair paint colors ALL the hair
  if(e.type==='pointerup' && tool==='paint' && down.travel < 12 && Date.now()-down.t < 450 && S.L > 0){
    S.hair = paintColor; S.paint = []; S.funny = false; render();
    beep(700,.08,'sine',.08); setTimeout(()=>beep(1050,.12,'sine',.08), 80);
  }
  down = null;
}
cust.addEventListener('pointerup', endStroke);
cust.addEventListener('pointercancel', endStroke);
cust.addEventListener('lostpointercapture', endStroke);

/* ---------- grow hair: tap and hold ---------- */
let growTimer = null;
function growStep(){
  if(S.L < 1.6){ S.L = Math.min(1.6, S.L + (S.L===0? 0.15 : 0.06)); S.funny = false; render(); beep(300+S.L*400,.06,'sine',.07); }
}
function stopGrow(){ clearInterval(growTimer); growTimer = null; }
// When the game goes to the background, stop everything that ticks.
document.addEventListener('visibilitychange', ()=>{ if(document.hidden){ stopGrow(); down = null; sleepAudio(); } });
$('grow').addEventListener('pointerdown', e=>{ e.preventDefault(); wake(); growStep(); stopGrow(); growTimer = setInterval(growStep, 110); });
['pointerup','pointerleave','pointercancel'].forEach(ev=>$('grow').addEventListener(ev, stopGrow));

/* ---------- are you sure? ---------- */
let onYes = null;
function ask(q, fn){ $('cq').textContent = q; onYes = fn; $('confirm').classList.add('show'); }
function answer(yes){
  $('confirm').classList.remove('show');
  const fn = onYes; onYes = null;
  if(yes && fn) fn();
}
$('yes').addEventListener('click', ()=>answer(true));
$('no').addEventListener('click', ()=>answer(false));
$('del').addEventListener('click', ()=>ask('Start over?', ()=>{ S = fresh(S.kind); render(); noise(.3,.15); }));

/* ---------- the wish bubble and stars ---------- */
let photos = [], trophies = 0;
function showTrophies(){ $('tcount').textContent = trophies; }
const pick = a => a[Math.floor(Math.random()*a.length)];
let want = null;
function makeWish(kind){
  const t = fresh(kind);
  t.L = pick([0, .3, .3, .7, .7, 1.2, 1.2]);
  if(t.L > 0 && Math.random() < .65) t.hair = pick(['#ff6bb5','#e0303a','#ff9a3c','#ffd23f','#45c46a','#3a8fd0','#7a5cff',GOLD,SILVER,'#ffffff']);
  if(Math.random() < .4) t.glasses = pick(['round','heart','sun']);
  if(Math.random() < .3) t.hat = pick(['hat','beanie']);
  if(!t.hat && Math.random() < .45) t.acc.push({t:'flower', x:282, y:112});
  if(!t.hat && Math.random() < .3) t.acc.push({t:'clip', x:118, y:122});
  if(t.L > 0 && Math.random() < .3){ const g=['#ffd23f','#fff','#ff8fb0','#b58cff']; for(let i=0;i<14;i++) t.glitter.push({x:90+Math.round(Math.random()*220), y:70+Math.round(Math.random()*90), s:'1', c:pick(g)}); }
  return t;
}
function newWish(){ want = makeWish(S.kind); $('wishsvg').innerHTML = draw(want); }

// How close is the look to the wish? 0 to 3 stars.
function stars(s, t){
  let tot = 0, got = 0;
  const add = (w, v) => { tot += w; got += w*v; };
  const dl = Math.abs(s.L - t.L);
  add(3, t.L === 0 ? (s.L === 0 ? 1 : 0) : (s.L === 0 ? 0 : dl <= .2 ? 1 : dl <= .45 ? .5 : 0));
  if(t.L > 0){
    const painted = s.paint.filter(p => p.c === t.hair).length;
    add(3, s.hair === t.hair ? 1 : painted > 40 ? .6 : 0);
  }
  const has = (x, k) => x.acc.some(a => a.t === k);
  if(t.glasses || s.glasses) add(2, (s.glasses||null) === (t.glasses||null) ? 1 : (s.glasses && t.glasses ? .5 : 0));
  if(t.hat || s.hat) add(2, (s.hat||null) === (t.hat||null) ? 1 : (s.hat && t.hat ? .5 : 0));
  ['flower','clip'].forEach(k => { if(has(t,k) || has(s,k)) add(1.5, has(t,k) === has(s,k) ? 1 : 0); });
  if(t.glitter.length || s.glitter.length > 8) add(1.5, (s.glitter.length > 8) === (t.glitter.length > 0) ? 1 : 0);
  const f = got / tot;
  return f >= .85 ? 3 : f >= .6 ? 2 : f >= .35 ? 1 : 0;
}

let resultTimer = null;
function showResult(n){
  const r = $('rstars'); r.innerHTML = '';
  for(let i=0;i<3;i++){
    const d = document.createElement('div'); d.innerHTML = starSVG(i < n, i < n ? 'pop' : '');
    const sv = d.firstChild; if(i < n) sv.style.animationDelay = (i*.35)+'s';
    r.appendChild(sv);
    if(i < n) setTimeout(()=>beep(700 + i*250, .18, 'triangle', .12), 350 + i*350);
  }
  $('rtrophy').classList.toggle('hidden', n !== 3);
  if(n === 3) setTimeout(()=>{ [0,1,2,3].forEach(i=>setTimeout(()=>beep(880*Math.pow(1.26,i), .2, 'triangle', .12), i*130)); }, 1300);
  $('result').classList.add('show');
  clearTimeout(resultTimer); resultTimer = setTimeout(closeResult, 3800);
}
function closeResult(){
  if(!$('result').classList.contains('show')) return;
  $('result').classList.remove('show'); clearTimeout(resultTimer);
  S = fresh(S.kind); render(); newWish();   // the next customer comes in with a new wish
}
$('result').addEventListener('click', closeResult);
$('newwish').addEventListener('click', ()=>{ beep(600,.08,'triangle'); newWish(); });

/* ---------- the camera ---------- */
let snapping = false;
function snap(){
  if(snapping || overlayOpen()) return;
  snapping = true; setTimeout(()=>{ snapping = false; }, 700);
  wake(); hidePanels();
  if(S.L === 0) S.funny = true;   // bald customers make a funny face
  render();
  noise(.08,.3); setTimeout(()=>beep(1200,.05,'square',.06), 60);
  const f = $('flash'); f.style.transition = 'none'; f.style.opacity = '1';
  requestAnimationFrame(()=>requestAnimationFrame(()=>{ f.style.transition = 'opacity .6s'; f.style.opacity = '0'; }));
  const n = want ? stars(S, want) : 0;
  if(n === 3){ trophies++; showTrophies(); }
  store.addPhoto(photos, {s:JSON.parse(JSON.stringify(S)), t:Date.now(), stars:n}, trophies).catch(err=>console.warn('Could not save photo', err));
  setTimeout(()=>showResult(n), 650);
  const btn = $('wallbtn'); btn.classList.remove('bump'); void btn.offsetWidth; btn.classList.add('bump');
}
$('snap').addEventListener('click', snap);

/* ---------- photo wall ---------- */
const BGS = ['#ffe3ec','#e6f2ff','#e6f7ea','#fff6d6','#f1e4ff'];
// Photos are drawn only when they scroll into view, so a full wall opens fast.
const photoOf = new WeakMap();
let undrawn = [];
// Draw the photos that are on screen (or nearly), and leave the rest for later.
function drawVisible(){
  if(!undrawn.length) return;
  const box = $('wallgrid').getBoundingClientRect(), pad = 400;
  undrawn = undrawn.filter(svg=>{
    const r = svg.getBoundingClientRect();
    if(r.bottom < box.top - pad || r.top > box.bottom + pad) return true;
    svg.innerHTML = draw(photoOf.get(svg).s);
    return false;
  });
}
$('wallgrid').addEventListener('scroll', drawVisible, {passive:true});
function showWall(){
  const g = $('wallgrid'); g.innerHTML = ''; undrawn = [];
  if(!photos.length) g.innerHTML = '<div class="empty">No photos yet. Tap the green check to take one!</div>';
  photos.slice().reverse().forEach(p=>{
    const d = document.createElement('div'); d.className = 'photo';
    d.innerHTML = (typeof p.stars === 'number' ? `<div class="pstars">${[0,1,2].map(i=>starSVG(i < p.stars)).join('')}</div>` : '')
      + `<svg class="pic" viewBox="-20 -100 440 560" style="background:${BGS[(p.id||0)%BGS.length]}"></svg>
      <button class="pdel" aria-label="Delete this photo"><svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="#3a2a3e" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M4 7h16M10 7V4h4v3M6 7l1 13h10l1-13"/></svg></button>`;
    d.querySelector('.pdel').addEventListener('click', ()=>ask('Delete this photo?', ()=>{
      const keep = g.scrollTop;
      store.deletePhoto(photos, p.id).catch(err=>console.warn('Could not delete photo', err));
      showWall(); g.scrollTop = keep; drawVisible();
    }));
    g.appendChild(d);
    const svg = d.querySelector('.pic'); photoOf.set(svg, p); undrawn.push(svg);
  });
  $('wall').classList.add('show');
  drawVisible();
}
$('wallbtn').addEventListener('click', ()=>{ beep(660,.08,'triangle'); hidePanels(); showWall(); });
$('wallback').addEventListener('click', ()=>$('wall').classList.remove('show'));

/* ---------- title and choosing a customer ---------- */
function showChoose(){
  const c = $('cards'); c.innerHTML = '';
  Object.keys(KINDS).forEach(k=>{
    const b = document.createElement('button'); b.className = 'card'; b.setAttribute('aria-label', k);
    b.innerHTML = `<svg viewBox="-20 -100 440 560">${draw(fresh(k))}</svg>`;
    b.addEventListener('click', ()=>{ beep(880,.1,'triangle'); S = fresh(k); render(); newWish(); $('choose').classList.remove('show'); });
    c.appendChild(b);
  });
  hidePanels();
  $('choose').classList.add('show');
}
function play(){
  wake(); beep(660,.1,'triangle'); setTimeout(()=>beep(990,.15,'triangle'),110);
  $('title').classList.remove('show'); showChoose();
}
$('playbtn').addEventListener('click', play);
$('newc').addEventListener('click', ()=>{ beep(520,.06,'triangle'); showChoose(); });

/* ---------- keyboard ---------- */
const isOpen = id => $(id).classList.contains('show');
function overlayOpen(){ return ['title','choose','wall','confirm','result'].some(isOpen); }
document.addEventListener('keydown', e=>{
  if(e.metaKey || e.ctrlKey || e.altKey) return;
  if(isOpen('confirm')){
    if(e.key==='Escape'){ e.preventDefault(); answer(false); }
    return;
  }
  if(isOpen('title')){
    if(e.key==='Enter' || e.key===' '){ e.preventDefault(); play(); }
    return;
  }
  if(isOpen('result')){
    if(e.key==='Enter' || e.key===' ' || e.key==='Escape'){ e.preventDefault(); closeResult(); }
    return;
  }
  if(isOpen('wall')){ if(e.key==='Escape') $('wall').classList.remove('show'); return; }
  if(isOpen('choose')) return;
  if(e.key===' '){ e.preventDefault(); if(!e.repeat) snap(); return; }
  if(e.key==='Escape'){ hidePanels(); return; }
  const n = parseInt(e.key, 10);
  if(n>=1 && n<=9) setTool(RIGHT[n-1].t);
  if(e.key==='0') setTool(RIGHT[9].t);
});

// No pinch-zoom or page bounce on iPad.
['gesturestart','gesturechange'].forEach(ev=>document.addEventListener(ev, e=>e.preventDefault()));
document.addEventListener('touchmove', e=>{ if(!e.target.closest('.cards, #wallgrid')) e.preventDefault(); }, {passive:false});
document.addEventListener('contextmenu', e=>{ if(e.target.closest('#stage')) e.preventDefault(); });

render(); newWish();
store.load().then(d=>{ photos = d.photos; trophies = d.trophies; showTrophies(); })
  .catch(err=>console.warn('Could not load saved photos', err));

// For testing in the browser console.
window.__salon = {get S(){ return S; }, set S(v){ S = v; render(); }, get photos(){ return photos; }, get trophies(){ return trophies; }, get want(){ return want; }, setTool, snap, render};
