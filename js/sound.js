// Hair Salon: little sounds made on the fly with Web Audio (no sound files).

let AC = null;
let sleepTimer = null;

// Switch the audio off when nothing has played for a few seconds: a running
// audio engine keeps the iPad's sound hardware awake and uses battery.
function sleepSoon(){
  clearTimeout(sleepTimer);
  sleepTimer = setTimeout(sleepAudio, 4000);
}
export function sleepAudio(){
  clearTimeout(sleepTimer);
  if(AC && AC.state === 'running') AC.suspend().catch(()=>{});
}

// Make (or wake up) the audio. iPad only allows sound after a touch, and it
// pauses audio when the game goes to the background, so call this on every touch.
export function wake(){
  if(!AC){ try{ AC = new (window.AudioContext||window.webkitAudioContext)(); }catch(e){ return null; } }
  if(AC.state !== 'running') AC.resume().catch(()=>{});
  sleepSoon();
  return AC;
}

export function beep(freq, dur, type, vol){
  const a = wake(); if(!a) return;
  const o = a.createOscillator(), g = a.createGain();
  o.type = type||'sine'; o.frequency.value = freq;
  g.gain.setValueAtTime(vol||.15, a.currentTime); g.gain.exponentialRampToValueAtTime(.001, a.currentTime+dur);
  o.connect(g); g.connect(a.destination); o.start(); o.stop(a.currentTime+dur);
}

const noiseCache = {};
export function noise(dur, vol){
  const a = wake(); if(!a) return;
  let buf = noiseCache[dur];
  if(!buf){
    buf = noiseCache[dur] = a.createBuffer(1, Math.max(1, Math.floor(a.sampleRate*dur)), a.sampleRate);
    const d = buf.getChannelData(0);
    for(let i=0;i<d.length;i++) d[i] = (Math.random()*2-1)*(1-i/d.length);
  }
  const src = a.createBufferSource(), g = a.createGain(); g.gain.value = vol||.2;
  src.buffer = buf; src.connect(g); g.connect(a.destination); src.start();
}

// Play at most one sound every `ms` while dragging, so it doesn't buzz.
let last = 0;
export function throttled(fn, ms){ const t = Date.now(); if(t-last>ms){ last=t; fn(); } }
