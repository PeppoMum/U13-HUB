/* Start vom Gerät: Die App (Startseite und eigene Dateien) kommt sofort aus dem Speicher, die neue Fassung wird im Hintergrund geholt.
   Eine neue Fassung gilt erst, wenn alles vollständig da ist und zusammenpasst (gleiche Kennung in index.html und web.js, siehe build_web.py); die offene App
   bekommt dann Bescheid (u13neu) und zeigt einen kleinen Hinweis. Sonst gilt sie beim nächsten Öffnen.
   Daten laufen über Firestore (eigene Offline-Speicherung). Die Firebase-Bausteine (gstatic) werden mitgespeichert; ihre Version muss zu web.js passen. */
const V="u13-v6",APP=["index.html","web.js","firebase-config.js"],REST=["manifest.webmanifest","manifest-link.webmanifest","icon-180.png","icon-192.png","icon-512.png","icon-maskable-512.png"];
const SDK="https://www.gstatic.com/firebasejs/10.14.1/",SDKF=["firebase-app-compat.js","firebase-auth-compat.js","firebase-firestore-compat.js"].map((f)=>SDK+f);
const U=(f)=>new URL(f,self.registration.scope).href,NAME=(u)=>{const s=self.registration.scope,p=u.origin+u.pathname;return p===s?"index.html":p.startsWith(s)?p.slice(s.length):""};
const holen=(f,cache)=>fetch(new Request(U(f),{cache})).then((r)=>{if(!r.ok)throw new Error(f+" "+r.status);return r});
const keep=(c,r)=>fetch(r).then((res)=>{if(res.ok||res.type==="opaque")return c.put(r,res)}).catch(()=>{});
const kennung=(t)=>(t.match(/data-v="([0-9a-f]+)"/)||[])[1]||"";
/* Neue Fassung holen. Übernommen wird nur alles zusammen. */
async function appHolen(cache){const c=await caches.open(V),R=await Promise.all(APP.map((f)=>holen(f,cache))),t=await R[0].clone().text(),w=await R[1].clone().text(),k=kennung(t);
  if(k&&w.indexOf("/*v:"+k+"*/")<0)throw new Error("passt nicht zusammen");   /* gerade wird hochgeladen: später noch einmal */
  await Promise.all(APP.map((f,i)=>c.put(U(f),R[i])))}
let lauf=null,zuletzt=0;
const nachsehen=()=>{if(lauf)return lauf;if(Date.now()-zuletzt<2e4)return Promise.resolve();return lauf=appHolen("no-cache").catch(()=>{}).then(()=>{zuletzt=Date.now();lauf=null})};
const stand=async()=>{const r=await caches.match(U("index.html"));return r?kennung(await r.text()):""};
self.addEventListener("install",e=>{e.waitUntil(caches.open(V).then(c=>Promise.all([appHolen("reload"),...REST.map((f)=>holen(f,"reload").then((r)=>c.put(U(f),r)).catch(()=>{})),...SDKF.map((u)=>keep(c,new Request(u,{mode:"no-cors"})))])).then(()=>self.skipWaiting()))});
self.addEventListener("activate",e=>{e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x!==V&&x!=="u13-zahl").map(x=>caches.delete(x)))).then(()=>self.clients.claim()))});
/* Die Seite fragt mit ihrer Kennung nach (nach dem Start und beim Zurückkehren) */
self.addEventListener("message",e=>{const d=e.data||{};if(d.u13check==null||!e.source)return;e.waitUntil(nachsehen().then(stand).then((k)=>{if(k&&d.u13check&&k!==d.u13check)e.source.postMessage({u13neu:k})}))});
self.addEventListener("fetch",e=>{
  const r=e.request,u=new URL(r.url);
  if(r.method!=="GET")return;
  if(r.url.startsWith("https://www.gstatic.com/firebasejs/")){              // feste Version: zuerst aus dem Speicher
    e.respondWith(caches.match(r,{ignoreVary:true}).then(m=>m||fetch(r).then(res=>{const c=res.clone();caches.open(V).then(x=>x.put(r,c)).catch(()=>{});return res})));return}
  if(u.hostname==="firestore.googleapis.com"&&/\/documents\/pub\/[^/]+$/.test(u.pathname)){  // Link-Inhalte (verschlüsselt): zuerst Netz, ohne Netz der letzte Stand
    const netz=fetch(r).then(res=>{const c=res.clone(),w=caches.open(V).then(x=>res.ok||res.status===404?x.put(r,c):0).catch(()=>{});return w.then(()=>res)}),alt=()=>caches.match(r);
    e.waitUntil(netz.catch(()=>{}));                                        // auch eine späte Antwort noch merken
    e.respondWith(new Promise((ja,nein)=>{netz.then(ja,()=>alt().then(m=>m?ja(m):nein(new Error("offline")),nein));
      setTimeout(()=>alt().then(m=>{if(m)ja(m)},()=>{}),4000)}));return}     // schlechtes Netz: nach 4 s der letzte Stand
  if(u.origin!==location.origin)return;                                     // andere Firebase/Google-Anfragen nie anfassen
  const n=NAME(u);
  if(APP.includes(n)||REST.includes(n)){                                    // eigene Dateien: sofort vom Gerät
    e.respondWith(caches.match(U(n)).then(m=>m||fetch(r)));
    if(n==="index.html")e.waitUntil(new Promise(f=>setTimeout(f,5000)).then(nachsehen));   // auch wenn die Seite selbst nicht nachfragt
    return}
  e.respondWith(fetch(r).then(res=>{if(res.ok){const c=res.clone();caches.open(V).then(x=>x.put(r,c)).catch(()=>{})}return res}).catch(()=>caches.match(r,{ignoreSearch:true}).then(m=>m||caches.match(U("index.html")))));   // Kurzlinks und alles andere: zuerst Netz
});
/* Zahl am App-Symbol: je Mitteilung eins mehr. Die offene App setzt sie auf den echten Stand (bereiche.js). */
const zaehl=async()=>{try{if(!navigator.setAppBadge)return;const c=await caches.open("u13-zahl"),r=await c.match("zahl"),n=(r?+(await r.text())||0:0)+1;await c.put("zahl",new Response(String(n)));await navigator.setAppBadge(n)}catch(x){}};
/* Benachrichtigungen (vom Zeitplan bei GitHub): t Titel, b Text, u Adresse beim Antippen (Links: ./?link setzt den gemerkten Link wieder ein) */
self.addEventListener("push",e=>{let d={};try{d=e.data?e.data.json():{}}catch(x){d={b:e.data?e.data.text():""}}
  e.waitUntil(zaehl());
  e.waitUntil(self.registration.showNotification(d.t||"U13",{body:d.b||"",icon:"icon-192.png",badge:"icon-192.png",tag:d.g||undefined,data:{u:d.u||"./"}}))});
self.addEventListener("notificationclick",e=>{e.notification.close();const u=new URL((e.notification.data&&e.notification.data.u)||"./",self.registration.scope).href;
  e.waitUntil(clients.matchAll({type:"window",includeUncontrolled:true}).then(L=>{const c=L.find(x=>x.url.startsWith(self.registration.scope)&&"focus" in x);if(!c)return clients.openWindow(u);const m=u.match(/[?&]e=([^&#]+)/);if(m)c.postMessage({u13e:decodeURIComponent(m[1])});return c.focus()}))});
