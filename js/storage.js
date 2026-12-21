// Hair Salon: saving photos and trophies on this device.
//
// Photos and the trophy count live in IndexedDB, which keeps them after the
// game is closed, the iPad is turned off, or another game is played. If
// IndexedDB is not available (some private-browsing modes), it falls back to
// localStorage. The first version of the game kept photos in localStorage;
// those are moved over once, the first time this version runs.

const DB_NAME = 'hair-salon', DB_VERSION = 1;
const OLD_PHOTOS = 'hairSalonPhotos.v1', OLD_TROPHIES = 'hairSalonTrophies.v1';
export const MAX_PHOTOS = 200;

let db = null;           // IndexedDB connection, or null when using the fallback

function req(r){ return new Promise((res, rej)=>{ r.onsuccess = ()=>res(r.result); r.onerror = ()=>rej(r.error); }); }
function done(t){ return new Promise((res, rej)=>{ t.oncomplete = ()=>res(); t.onerror = ()=>rej(t.error); t.onabort = ()=>rej(t.error); }); }

function openDB(){
  return new Promise((res, rej)=>{
    if(!('indexedDB' in window)) return rej(new Error('no IndexedDB'));
    const r = indexedDB.open(DB_NAME, DB_VERSION);
    r.onupgradeneeded = ()=>{
      const d = r.result;
      if(!d.objectStoreNames.contains('photos')) d.createObjectStore('photos', {keyPath:'id', autoIncrement:true});
      if(!d.objectStoreNames.contains('meta')) d.createObjectStore('meta');
    };
    r.onsuccess = ()=>res(r.result);
    r.onerror = ()=>rej(r.error);
    r.onblocked = ()=>rej(new Error('IndexedDB blocked'));
  });
}

function readOld(){
  let photos = [], trophies = 0;
  try{ photos = JSON.parse(localStorage.getItem(OLD_PHOTOS)||'[]') || []; }catch(e){}
  try{ trophies = parseInt(localStorage.getItem(OLD_TROPHIES)||'0',10) || 0; }catch(e){}
  return {photos, trophies};
}

// Load everything. Returns {photos:[{id, s, t, stars}], trophies}.
export async function load(){
  // Ask the browser not to clear our data when space runs low.
  try{ if(navigator.storage && navigator.storage.persist) navigator.storage.persist(); }catch(e){}
  try{
    db = await openDB();
  }catch(e){
    db = null;
    const old = readOld();
    old.photos.forEach((p, i)=>{ if(p.id == null) p.id = i+1; });
    return old;
  }
  let t = db.transaction(['photos','meta'], 'readonly');
  let photos = await req(t.objectStore('photos').getAll());
  let trophies = (await req(t.objectStore('meta').get('trophies'))) || 0;

  // Move photos from the first version over, once.
  const old = readOld();
  if(old.photos.length || old.trophies){
    const w = db.transaction(['photos','meta'], 'readwrite');
    if(!photos.length) old.photos.forEach(p=>{ const c = {...p}; delete c.id; w.objectStore('photos').add(c); });
    trophies = Math.max(trophies, old.trophies);
    w.objectStore('meta').put(trophies, 'trophies');
    await done(w);
    try{ localStorage.removeItem(OLD_PHOTOS); localStorage.removeItem(OLD_TROPHIES); }catch(e){}
    t = db.transaction('photos', 'readonly');
    photos = await req(t.objectStore('photos').getAll());
  }
  photos.sort((a, b)=>a.id - b.id);
  return {photos, trophies};
}

// Fallback: write the whole list to localStorage.
function saveOld(photos, trophies){
  try{ localStorage.setItem(OLD_PHOTOS, JSON.stringify(photos)); }catch(e){}
  if(trophies != null){ try{ localStorage.setItem(OLD_TROPHIES, String(trophies)); }catch(e){} }
}

// Save a new photo. `photos` is the in-memory list (oldest first); the photo
// gets its id here. Drops the oldest photos past MAX_PHOTOS.
export async function addPhoto(photos, photo, trophies){
  if(!db){
    photo.id = (photos.length ? photos[photos.length-1].id : 0) + 1;
    photos.push(photo);
    while(photos.length > MAX_PHOTOS) photos.shift();
    saveOld(photos, trophies);
    return;
  }
  const t = db.transaction(['photos','meta'], 'readwrite');
  const store = t.objectStore('photos');
  const r = store.add(photo);
  r.onsuccess = ()=>{ photo.id = r.result; };
  t.objectStore('meta').put(trophies, 'trophies');
  photos.push(photo);
  while(photos.length > MAX_PHOTOS){ const gone = photos.shift(); if(gone.id != null) store.delete(gone.id); }
  await done(t);
}

export async function deletePhoto(photos, id){
  const i = photos.findIndex(p=>p.id === id);
  if(i >= 0) photos.splice(i, 1);
  if(!db){ saveOld(photos, null); return; }
  const t = db.transaction('photos', 'readwrite');
  t.objectStore('photos').delete(id);
  await done(t);
}
