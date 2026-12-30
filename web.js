/* ===== U13 Teamzentrale – Web-Variante (Firebase) =====
   Ersetzt die Artifact-Umgebung durch Firebase (Anmeldung + Firestore) und stellt der App dieselbe Schnittstelle bereit
   (window.claude.use("db" | "downloads" | "artifact")). Die Spielerlinks lesen nur das öffentliche, verschlüsselte Fach „pub“. */
(function(){
"use strict";
if(window.__WEBINIT)return;window.__WEBINIT=true;
const CFG=window.U13_FIREBASE||{};
/* Vereinsname für die Anmeldeseite: zuletzt in der App gesehen (Einstellungen › Mannschaft › Verein) */
const SDK=(CFG.sdkBase||"https://www.gstatic.com/firebasejs/10.14.1/");   /* Version auch in sw.js anpassen (Offline-Start) */
const XIDS=["plan","demo","demosp"];
window.__WEB=true;
window.__WEB_BASE=location.origin+location.pathname.replace(/index\.html$/,"");
const IOS=/iPad|iPhone|iPod/.test(navigator.userAgent)||(navigator.platform==="MacIntel"&&navigator.maxTouchPoints>1);
if(IOS){const vp=document.querySelector('meta[name="viewport"]');if(vp&&!/maximum-scale/.test(vp.content))vp.content+=",maximum-scale=1"}   /* iPhone/iPad: kein Heranzoomen beim Tippen in Eingabefelder (z. B. Schwerpunkte); Zoomen mit zwei Fingern geht weiter */
/* Vorschau für Trainer (?vorschau=s|e, in der Trainer-App eingebettet): Spieler- bzw. Elternansicht ohne Konto.
   Eigener Speicher nur für dieses Fenster: nichts wird auf dem Gerät gemerkt, Eingaben gehen nicht an den Server (siehe __vidNet unten). */
const VS=((location.search.match(/[?&]vorschau=([se])(?:&|$)/)||[])[1])||"";
window.__VORSCHAU=VS;window.__TRAINERDEV=(()=>{try{return!VS&&!!localStorage.getItem("u13role")}catch(e){return false}})();
if(VS){
  const M=new Map();try{const t=localStorage.getItem("u13theme");if(t)M.set("u13theme",t)}catch(e){}
  const pm=location.hash.match(/^#([A-Za-z0-9]+)\./);if(pm)M.set("u13wer."+pm[1],JSON.stringify(VS==="s"?{r:"s"}:{r:"e",n:"Elternteil"}));
  const mem={getItem:(k)=>M.has(String(k))?M.get(String(k)):null,setItem:(k,v)=>{M.set(String(k),String(v))},removeItem:(k)=>{M.delete(String(k))},clear:()=>M.clear(),key:(i)=>[...M.keys()][i]||null,get length(){return M.size}};
  try{Object.defineProperty(window,"localStorage",{configurable:true,get:()=>mem})}catch(e){}}
/* Trainer-Gerät (hier hat sich schon ein Trainer angemeldet): Die App startet immer in der Trainer-Ansicht, nie in einem gemerkten Link */
const TRAINER=window.__TRAINERDEV;
/* Start der installierten Link-App („./?link“ ohne Link): den auf diesem Gerät gespeicherten Link wieder einsetzen */
if(/[?&]link\b/.test(location.search)&&!location.hash){try{const s=localStorage.getItem("u13link");
  if(TRAINER)history.replaceState(null,"",location.pathname);
  else if(s&&/^#/.test(s))history.replaceState(null,"",location.pathname+location.search+s)}catch(e){}}
const H=location.hash;
const isScout=/^#scout\.[A-Za-z0-9_-]{16,}$/.test(H);
window.__SCOUTKEY=isScout?H.slice(7):"";
const isKurz=/^#k\/[A-Za-z0-9_-]{4,40}$/.test(H);
/* Konto für Spieler und Eltern: #sp/<Schlüssel> (Spielerlink), #mt/<Schlüssel> (Mannschaftslink), #konto (eigene Ansicht nach der Anmeldung) */
const isKonto=/^#(konto|sp\/[A-Za-z0-9_-]{16,80}|mt\/[A-Za-z0-9_-]{16,80})$/.test(H);
const isViewerHash=(/^#[A-Za-z0-9]+\.[A-Za-z0-9_-]{16,}$/.test(H)&&!/^#co[A-Za-z0-9]+\./.test(H)&&!isScout)||isKurz||isKonto;
/* Spieler-, Eltern- und externe Links als eigene App. Rechte ändern sich nicht: Die App zeigt dasselbe wie der Link im Browser.
   Android/Computer: eigene App-Datei (manifest-link) mit Startadresse „./?link“; beim Start wird der zuletzt geöffnete Link auf diesem Gerät wieder eingesetzt (siehe oben).
   iPhone/iPad: ohne App-Datei, dann speichert das iPhone genau die geöffnete Adresse samt Link. */
/* Gemerkter Link: der persönliche (Konto oder Spielerlink) geht vor. Wer zwischendurch den Teamlink oder eine Demo öffnet, landet beim nächsten Start trotzdem wieder in seiner eigenen Ansicht. */
const lRank=(h)=>/^#(konto|sp\/|mt\/)/.test(h)?3:new RegExp("^#("+XIDS.join("|")+")\\.").test(h)?1:h?2:0;
if(isViewerHash&&!VS)try{const neu=isKonto?"#konto":H;if(lRank(neu)>=lRank(localStorage.getItem("u13link")||""))localStorage.setItem("u13link",neu)}catch(e){}
/* Trainer-Gerät in einer Link-Ansicht: Leiste oben mit dem Weg zurück zur Trainer-Ansicht */
if(isViewerHash&&TRAINER)document.addEventListener("DOMContentLoaded",()=>{if(document.getElementById("u13tback"))return;const d=document.createElement("div");d.id="u13tback";
  d.style.cssText="position:sticky;top:0;z-index:70;display:flex;gap:10px;align-items:center;justify-content:space-between;padding:8px 14px;padding-top:calc(8px + env(safe-area-inset-top,0px));background:#004AAD;color:#fff;font-size:14px";
  d.innerHTML='<span>Du siehst gerade einen Link wie Spieler und Eltern.</span><button type="button" style="flex:none;border:0;border-radius:99px;padding:6px 14px;background:#fff;color:#004AAD;font:inherit;font-weight:600;cursor:pointer">Zur Trainer-Ansicht</button>';
  d.querySelector("button").onclick=()=>{location.replace(location.pathname)};document.body.insertAdjacentElement("afterbegin",d)});
if(VS)document.addEventListener("DOMContentLoaded",()=>{const st=document.createElement("style");st.textContent="#u13vinst,#u13push,#u13tback{display:none!important}";document.head.appendChild(st);
  if(window.top===window){const d=document.createElement("div");d.style.cssText="padding:8px 14px;background:var(--ys,#fff7e0);color:var(--tx,#111);font-size:14px;text-align:center";d.textContent="Vorschau für Trainer · Eingaben werden nicht gespeichert";document.body.insertAdjacentElement("afterbegin",d)}});
{const mf=VS?"":isViewerHash?(IOS?"":"manifest-link.webmanifest"):"manifest.webmanifest";   /* App-Datei steht deshalb nicht fest in index.html */
  if(mf){const l=document.createElement("link");l.rel="manifest";l.href=mf;document.head.appendChild(l)}}
const cfgOk=()=>!!(CFG.apiKey&&CFG.projectId&&CFG.authDomain&&!/DEIN|EINTRAGEN|XXXX/i.test(CFG.apiKey+CFG.projectId));
const E=(s)=>String(s==null?"":s).replace(/[&<>"]/g,(c)=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]));
/* Start: Aussehen (hell/dunkel, Hintergrund) steht vor dem ersten Bild fest. Trainer sehen eine graue Vorschau (Klasse laedt, siehe start.js), bis die Daten da sind;
   Links für Spieler und Eltern bleiben leer, bis ihre Ansicht steht (Klasse vlink), statt kurz das Trainer-Menü zu zeigen. */
{const DE=document.documentElement;
  if(isViewerHash||isScout){DE.classList.add("vlink");document.addEventListener("DOMContentLoaded",()=>DE.classList.remove("vlink"))}
  else{DE.classList.add("laedt");try{const t=localStorage.getItem("u13theme")||"";if(t)DE.setAttribute("data-theme",t);const c=localStorage.getItem((t?t==="dark":matchMedia("(prefers-color-scheme:dark)").matches)?"u13bgD":"u13bgL");if(c)DE.style.setProperty("--bg",c)}catch(e){}}}
const clean=(o)=>o==null?o:JSON.parse(JSON.stringify(o));

/* ---------- Download: Datei direkt speichern ---------- */
const MIME={pdf:"application/pdf",png:"image/png",jpg:"image/jpeg",json:"application/json",zip:"application/zip",xlsx:"application/vnd.openxmlformats-officedocument.spreadsheetml.sheet"};
function nativeSave(o){
  const name=o.filename,data=o.data,ext=String(name).split(".").pop().toLowerCase();
  const blob=data instanceof Blob?data:new Blob([data],{type:MIME[ext]||"application/octet-stream"});
  const u=URL.createObjectURL(blob),a=document.createElement("a");a.href=u;a.download=name;a.style.display="none";document.body.appendChild(a);a.click();
  setTimeout(()=>{a.remove();URL.revokeObjectURL(u)},5000);return Promise.resolve();
}

/* ---------- Öffentliche Link-Fächer lesen (ohne Anmeldung, ohne Firebase-Bibliothek) ---------- */
/* Allererstes Öffnen: der Gerätespeicher (sw.js) ist noch nicht aktiv. Sobald er läuft, die Fächer noch einmal holen, damit der Link ab dem zweiten Öffnen auch ohne Netz geht. */
const gelesen=new Set();let ersteP=null;
const erstMerken=()=>{const SW=navigator.serviceWorker;if(ersteP||!SW||!SW.addEventListener||SW.controller||VS)return;ersteP=1;SW.addEventListener("controllerchange",()=>{gelesen.forEach((id)=>{restDoc(id).catch(()=>{})})},{once:true})};
async function restDoc(id){
  gelesen.add(id);
  const url="https://firestore.googleapis.com/v1/projects/"+encodeURIComponent(CFG.projectId)+"/databases/(default)/documents/pub/"+encodeURIComponent(id)+"?key="+encodeURIComponent(CFG.apiKey);
  const r=await fetch(url);
  if(r.status===404)return null;
  if(!r.ok)throw new Error("http "+r.status);
  const j=await r.json(),o={};
  Object.keys(j.fields||{}).forEach((k)=>{const v=j.fields[k];o[k]=v.stringValue!=null?v.stringValue:v.integerValue!=null?+v.integerValue:v.booleanValue!=null?v.booleanValue:null});
  return o;
}
async function restBlob(id){
  const m=await restDoc(id);if(!m||typeof m.b!=="string")return null;
  let b=m.b;for(let i=1;i<(m.n||1);i++){const c=await restDoc(id+"~"+i);if(!c)return null;b+=c.b}
  return b;
}
/* ---------- Scouting-Eingabe ohne Anmeldung: nur Schreiben in den Posteingang, abgesichert durch den geheimen Schlüssel im Link ---------- */
const FSB=()=>"https://firestore.googleapis.com/v1/projects/"+encodeURIComponent(CFG.projectId)+"/databases/(default)/documents/";
function toFs(v){if(v==null)return{nullValue:null};if(typeof v==="boolean")return{booleanValue:v};if(typeof v==="number")return Number.isInteger(v)?{integerValue:String(v)}:{doubleValue:v};if(Array.isArray(v))return{arrayValue:{values:v.map(toFs)}};if(typeof v==="object"){const f={};Object.keys(v).forEach((k)=>{f[k]=toFs(v[k])});return{mapValue:{fields:f}}}return{stringValue:String(v)}}
const scoutGet=async()=>{let aus=false;try{const m=await restDoc("scout");aus=!!(m&&m.aus)}catch(e){}return{exists:true,data:()=>({kaderAus:aus})}};
window.__scoutDb=()=>scoutDb;
const scoutDb={doc:()=>({get:scoutGet}),collection:(c)=>({doc:(id)=>({get:scoutGet,set:async(o)=>{
  if(c!=="kinbox")throw{code:"unsupported"};
  const f={};Object.keys(o).forEach((k)=>{f[k]=toFs(o[k])});
  const r=await fetch(FSB()+"kinbox?documentId="+encodeURIComponent(id)+"&key="+encodeURIComponent(CFG.apiKey),{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({fields:f})});
  if(!r.ok)throw{code:r.status===403?"permission-denied":"http-"+r.status}}})})};
/* Kurzlinks: Passwort-Paket lesen und (mit Nachweis des alten Passworts) ersetzen, ohne Anmeldung */
{const hd={"Content-Type":"application/json"},K=()=>"key="+encodeURIComponent(CFG.apiKey),fail=(r)=>{throw{code:r.status===403?"permission-denied":"http-"+r.status}};
window.__kurzNet={
  get:(aid)=>restDoc(aid),
  async setPw(aid,t,o){
    let r=await fetch(FSB()+"aliasin/"+encodeURIComponent(aid)+"?"+K(),{method:"PATCH",headers:hd,body:JSON.stringify({fields:{t:{stringValue:t}}})});if(!r.ok)fail(r);
    r=await fetch(FSB()+"pub/"+encodeURIComponent(aid)+"?updateMask.fieldPaths=s&updateMask.fieldPaths=w&updateMask.fieldPaths=v&currentDocument.exists=true&"+K(),{method:"PATCH",headers:hd,body:JSON.stringify({fields:{s:{stringValue:o.s},w:{stringValue:o.w},v:{integerValue:String(o.v|0)}}})});
    fetch(FSB()+"aliasin/"+encodeURIComponent(aid)+"?"+K(),{method:"DELETE"}).catch(()=>{});
    if(!r.ok)fail(r)}};}
/* Videos und Feedback im Spielerlink: Kommentare (geheimer Pfad, verschlüsselt) und Nachrichten an den Trainer, ohne Anmeldung */
{const hd={"Content-Type":"application/json"},K=()=>"key="+encodeURIComponent(CFG.apiKey),P=(p)=>p.split("/").map(encodeURIComponent).join("/"),fail=(r)=>{throw{code:r.status===403?"permission-denied":"http-"+r.status}};
const fromFs=(v)=>v.stringValue!=null?v.stringValue:v.integerValue!=null?+v.integerValue:v.doubleValue!=null?v.doubleValue:v.booleanValue!=null?v.booleanValue:v.timestampValue!=null?v.timestampValue:null;
window.__vidNet={
  async list(path){const out=[];let tok="";
    do{const r=await fetch(FSB()+P(path)+"?pageSize=300&"+K()+(tok?"&pageToken="+encodeURIComponent(tok):""));if(r.status===404)return out;if(!r.ok)fail(r);const j=await r.json();
      (j.documents||[]).forEach((x)=>{const o={id:x.name.split("/").pop()},F=x.fields||{};Object.keys(F).forEach((k)=>{o[k]=fromFs(F[k])});if(F.at&&F.at.timestampValue!=null){o.server=true;o.at=new Date(F.at.timestampValue).toISOString()}out.push(o)});tok=j.nextPageToken||""}while(tok&&out.length<3000);
    return out},
  async create(coll,id,obj,ts){const f={};Object.keys(obj).forEach((k)=>{f[k]=toFs(obj[k])});if(ts)f.at={timestampValue:new Date().toISOString()};
    const r=await fetch(FSB()+P(coll)+"?documentId="+encodeURIComponent(id)+"&"+K(),{method:"POST",headers:hd,body:JSON.stringify({fields:f})});if(!r.ok)fail(r)},
  async update(path,obj){const ks=Object.keys(obj),f={};ks.forEach((k)=>{f[k]=toFs(obj[k])});
    const r=await fetch(FSB()+P(path)+"?"+ks.map((k)=>"updateMask.fieldPaths="+encodeURIComponent(k)).join("&")+"&currentDocument.exists=true&"+K(),{method:"PATCH",headers:hd,body:JSON.stringify({fields:f})});if(!r.ok)fail(r)}};}
/* Vorschau: Lesen wie gewohnt, Eingaben bleiben nur in diesem Fenster */
if(VS){const real=window.__vidNet,S={};window.__vidNet={
  async list(p){const a=await real.list(p),loc=S[p]||[];return a.filter((x)=>!loc.some((y)=>y.id===x.id)).concat(loc.map((x)=>({...x})))},
  async create(c,id,o){const L=S[c]=(S[c]||[]).filter((x)=>x.id!==id);L.push({...o,id,at:new Date().toISOString(),server:true})},
  async update(p,o){const q=p.split("/"),id=q.pop(),c=q.join("/"),L=S[c]=S[c]||[],x=L.find((y)=>y.id===id);if(x)Object.assign(x,o)}};
  window.__kurzNet={get:async()=>null,setPw:async()=>{}}}
window.__webFile=(fid)=>/^[0-9a-f]{24}$/.test(fid)?restBlob("f_"+fid):Promise.resolve(null);   /* Eigentraining: verschlüsselte Datei */
window.__webSnap=async function(pid){
  if(!cfgOk())throw new Error("config");
  const x=XIDS.indexOf(pid)>=0,[b,bg]=await Promise.all([restBlob((x?"x_":"p_")+pid),restDoc("bg").catch(()=>null)]),s={p:{},x:{}};
  erstMerken();
  if(b)(x?s.x:s.p)[pid]=b;
  if(bg)s.bg={L:bg.L||"",D:bg.D||"",i:bg.i||""};
  return s;
};

/* ---------- Anmeldung ---------- */
let fb=null,fs=null,auth=null;
/* Gemeinsames Gerät: nichts dauerhaft speichern (Anmeldung gilt nur bis zum Schließen, kein Offline-Speicher). Abmelden räumt immer auf. */
const SHARED=(()=>{try{return localStorage.getItem("u13shared")==="1"}catch(e){return false}})();
async function wipeLocal(){
  try{await fs.terminate()}catch(e){}
  try{await fs.clearPersistence()}catch(e){}
  try{Object.keys(localStorage).filter((k)=>/^(u13v:|u13rolle$|u13role$|u13kz\.|u13wer\.|u13kpid$|u13kplanr$|u13ktok$|u13uid$|u13menu$|u13kopf$)/.test(k)).forEach((k)=>localStorage.removeItem(k))}catch(e){}
}
async function signOutClean(){try{await auth.signOut()}catch(e){}await wipeLocal();location.reload()}

function loadScript(src){return new Promise((res,rej)=>{const s=document.createElement("script");s.src=src;s.async=false;s.onload=res;s.onerror=()=>rej(new Error("Konnte "+src+" nicht laden"));document.head.appendChild(s)})}
/* ===== Anmeldefenster (beide Apps) =====
   build_web.py setzt diese Datei in web.js an der Stelle ANMELDEN ein. Hier liegen das Aussehen (Spielfeld in den App-Farben) und alle Wege:
   Start (zwei Knöpfe) → mit Google | mit E-Mail (Anmelden, neues Passwort) | Konto anlegen (Passwort zweimal).
   overlay() benutzen auch die Hinweise danach (Bestätigen, Nicht freigegeben, „Wer bist du?“ …). */
const anD="--e:#FF7373;--fl:#30343c;--rd:#2C2F36;--zg:1.45";
const CSS='#u13login{position:fixed;inset:0;z-index:9999;overflow:auto;overscroll-behavior:contain;background:var(--bg,#F2F5FA);color:var(--tx,#000);font:400 16px/1.45 Inter,-apple-system,BlinkMacSystemFont,"Segoe UI",Roboto,Helvetica,Arial,sans-serif;--e:#D61F1F;--fl:#CBD5E5;--rd:#C9D1DE;--p:var(--ac,#004AAD);--k:var(--bt,var(--ac,#004AAD));--f:var(--card,#fff);--m:var(--mu,#596273);--l:var(--ln,#DDE3EE)}'
+'@media(prefers-color-scheme:dark){html:not([data-theme="light"]) #u13login{'+anD+'}}html[data-theme="dark"] #u13login{'+anD+'}'
+'#u13login *{box-sizing:border-box}#u13login [hidden]{display:none!important}'
+'#u13login .lc{position:relative;display:flex;flex-direction:column;width:100%;max-width:390px;min-height:100%;margin:0 auto;padding:calc(24px + env(safe-area-inset-top,0px)) 24px calc(24px + env(safe-area-inset-bottom,0px))}'
+'#u13login h1{font-size:30px;font-weight:800;line-height:1.1;letter-spacing:-.03em;margin:0;color:inherit;overflow-wrap:anywhere}'
+'#u13login .lgz{display:block;width:var(--w,52px);height:var(--w,52px);flex:none;border-radius:23%;background:#000;transform:scale(var(--zg,1))}'
+'#u13login .mk{display:flex;align-items:center;gap:14px;margin:0 0 24px}#u13login .mk h1{flex:1;min-width:0}'
/* Knöpfe und Felder */
+'#u13login button{display:flex;align-items:center;justify-content:center;gap:12px;width:100%;min-height:54px;margin:0 0 12px;padding:8px 16px;font:inherit;font-size:17px;font-weight:600;line-height:1.25;border-radius:16px;border:0;box-shadow:inset 0 0 0 1px var(--l);background:var(--f);color:inherit;cursor:pointer}'
+'#u13login button.pr{background:var(--p);color:#fff;box-shadow:none}#u13login button:disabled,#u13login button.aus{opacity:.45;cursor:default}'
+'#u13login button.ln{display:inline-flex;width:auto;min-height:44px;margin:0;padding:0 2px;background:none;box-shadow:none;color:var(--k);font-size:16px}#u13login button.li{width:100%}'
+'#u13login :is(button,input):focus-visible{outline:2px solid var(--p);outline-offset:2px}'
+'#u13login input{width:100%;min-height:54px;margin:0 0 12px;padding:10px 16px;font:inherit;font-size:17px;color:inherit;background:var(--f);border:0;border-radius:16px;box-shadow:inset 0 0 0 1px var(--l)}'
+'#u13login .sb{display:block;height:auto;max-height:none;overflow:visible;border-radius:0;background:none;border:0;padding:0;color:var(--m);font-size:15px;line-height:1.45;margin:0 0 16px}'   /* .sb ist in der App ein Balken (feste Höhe), hier normaler Text */
+'#u13login .ms{min-height:22px;font-size:15px;font-weight:500;margin:4px 2px 10px}#u13login.an .ms:empty{min-height:0;margin:0}#u13login .ms.er{color:var(--e)}#u13login .ms.ok{color:var(--g,#22A06B)}'
/* Anmelden: Felder mit Beschriftung im Feld */
+'#u13login .an-kz{display:flex;margin:0 0 12px -14px}#u13login .an-kz button{width:48px;min-height:48px;margin:0;padding:0;background:none;box-shadow:none}'
+'#u13login .fe{position:relative;margin:0 0 12px}#u13login .fe label{position:absolute;left:16px;top:9px;font-size:13px;line-height:1.4;color:var(--m);pointer-events:none}'
+'#u13login .fe input{height:60px;margin:0;padding:24px 16px 6px;font-weight:500}#u13login .fe.au input{padding-right:56px}#u13login .fe input:focus{outline:0;box-shadow:inset 0 0 0 2px var(--p)}#u13login .fe.er input{box-shadow:inset 0 0 0 2px var(--e)}'
+'#u13login .fx{margin:7px 2px 0;color:var(--e);font-size:15px;font-weight:500}#u13login .fx:empty{display:none}#u13login #lf.im{margin:-6px 0 6px 2px;padding:0}'
+'#u13login button.auge{position:absolute;right:4px;top:6px;width:48px;min-height:48px;margin:0;padding:0;background:none;box-shadow:none;color:var(--m)}#u13login .hak{position:absolute;right:17px;top:18px;color:#22A06B}'
+'#u13login .sw{display:flex;align-items:center;justify-content:space-between;gap:12px;min-height:48px;margin:0 2px 14px;font-size:16px;font-weight:500;cursor:pointer}'
+'#u13login .sw input{appearance:none;-webkit-appearance:none;position:relative;flex:none;width:50px;height:30px;min-height:0;margin:0;padding:0;border-radius:15px;background:#8A93A3;box-shadow:none;cursor:pointer;transition:background .15s}#u13login .sw input:after{content:"";position:absolute;left:2px;top:2px;width:26px;height:26px;border-radius:50%;background:#fff;transition:transform .15s}#u13login .sw input:checked{background:var(--p)}#u13login .sw input:checked:after{transform:translateX(20px)}@media(prefers-reduced-motion:reduce){#u13login .sw input,#u13login .sw input:after{transition:none}}'
/* Start: Zeichen im Anstoßkreis, unten die Knöpfe */
+'#u13login.start .lc{max-width:none;overflow:hidden;align-items:center}#u13login.start .kf{flex:1 0 auto;display:flex;flex-direction:column;align-items:center;justify-content:center;padding:clamp(56px,20vh,172px) 0 32px;text-align:center}'
+'#u13login.start .lz{position:relative;--w:132px;display:grid;place-items:center}#u13login.start .lz:before{content:"";position:absolute;width:236px;height:236px;border-radius:50%;border:2px solid var(--fl);background:var(--bg,#F2F5FA);z-index:1}#u13login.start .lgz,#u13login.start h1,#u13login.start .un{position:relative;z-index:2}'
+'#u13login.start h1{font-size:32px;margin:76px 0 0}#u13login.start .un{width:100%;max-width:342px}'
+'#u13login .lz .tb{display:none}'
+'#u13login .feld,#u13login .feldq{display:none;color:var(--fl);pointer-events:none}#u13login.start .lz .feld{display:block;position:absolute;left:50%;top:50%;height:max(118vh,160vw);width:auto;max-width:none;transform:translate(-50%,-50%)}'
+'#u13login .un button:not(.ln){justify-content:flex-start;gap:14px;padding:8px 14px 8px 20px}#u13login .un .tl{flex:1;text-align:left}#u13login .un svg{flex:none}#u13login button.go{background:#fff;color:#1f1f1f;box-shadow:inset 0 0 0 1px var(--rd)}'
+'#u13login .chz{font-size:14px;font-weight:600;line-height:30px;padding:0 12px;border-radius:15px;background:#E6EEFA;color:#004AAD}#u13login .pr .chz{background:#ffffff2e;color:#fff}'
+'@media(max-width:699px) and (max-height:640px){#u13login.start .lz{--w:96px}#u13login.start .lz:before{width:170px;height:170px}#u13login.start .kf{padding:44px 0 20px}#u13login.start h1{font-size:28px;margin-top:50px}}'
/* Tablet und Computer: alles in der Mitte, dahinter das Spielfeld mit großem Anstoßkreis */
+'@media(min-width:700px){#u13login .lc,#u13login.start .lc{max-width:400px;justify-content:center;padding-left:0;padding-right:0;overflow:visible}#u13login.start .kf{flex:none;padding:0 0 34px}#u13login.start .lz{--w:124px}#u13login.start .lz:before,#u13login.start .lz .feld{display:none}#u13login.start h1{margin-top:22px}#u13login.start .un{max-width:none}'
+'#u13login:not(.an) .lc{min-height:0;max-width:460px;margin:max(24px,8vh) auto;padding:32px;background:var(--f);border-radius:28px;box-shadow:inset 0 0 0 1px var(--l)}#u13login:not(.an) :is(input,button:not(.pr,.ln)){background:var(--bg,#F2F5FA)}}'
+'@media(min-width:700px) and (min-height:760px){#u13login.an{background-image:radial-gradient(circle at 50% 50%,var(--bg,#F2F5FA) 348px,var(--fl) 349px,var(--fl) 350px,transparent 351px)}#u13login.an>.feldq{display:block;position:fixed;inset:0;width:100%;height:100%;z-index:0}#u13login.an>.kreis{position:fixed;left:50%;top:50%;width:700px;height:700px;transform:translate(-50%,-50%);border-radius:50%;border:2px solid var(--fl);background:var(--bg,#F2F5FA)}#u13login.an .lc{z-index:1}}'
+'@media(min-width:700px) and (min-height:760px) and (orientation:portrait){#u13login.an>.feldq{display:none}#u13login.an>.feld{display:block;position:fixed;inset:0;width:100%;height:100%}}'
+'@media(max-width:359px){#u13login .un button:not(.ln){font-size:16px;gap:10px;padding:8px 10px 8px 14px}}'
+'#u13out{margin-left:10px;font:inherit;font-size:13px;padding:3px 9px;border-radius:8px;border:1px solid var(--ln,#e5e7eb);background:var(--card,#fff);color:var(--tx,#1c1f24);cursor:pointer;vertical-align:middle}';
const ERR={"auth/invalid-credential":"E-Mail oder Passwort stimmt nicht.","auth/wrong-password":"E-Mail oder Passwort stimmt nicht.","auth/invalid-login-credentials":"E-Mail oder Passwort stimmt nicht.","auth/user-not-found":"E-Mail oder Passwort stimmt nicht.","auth/invalid-email":"Diese E-Mail-Adresse ist ungültig.","auth/email-already-in-use":"Zu dieser E-Mail gibt es schon ein Konto. Bitte anmelden.","auth/weak-password":"Das Passwort ist zu schwach (mindestens 10 Zeichen, am besten mehrere Wörter).","auth/too-many-requests":"Zu viele Versuche. Bitte kurz warten und erneut versuchen.","auth/network-request-failed":"Keine Verbindung zum Server.","auth/popup-closed-by-user":"Die Anmeldung wurde abgebrochen.","auth/cancelled-popup-request":"Die Anmeldung wurde abgebrochen.","auth/unauthorized-domain":"Diese Internetadresse ist in Firebase noch nicht freigegeben (Authentication → Einstellungen → Autorisierte Domains).","auth/operation-not-allowed":"Diese Anmeldeart ist in Firebase noch nicht eingeschaltet.","auth/missing-password":"Bitte das Passwort eintragen.","auth/missing-email":"Bitte die E-Mail-Adresse eintragen."};
const errTxt=(e)=>ERR[e&&e.code]||("Das hat nicht geklappt"+(e&&(e.code||e.message)?" ("+(e.code||e.message)+")":"")+".");
/* Zeichen der App (Nummer 8) und Name: bewusst ohne Verein und Altersklasse, damit jede Mannschaft die App nutzen kann */
const anLogo='<svg class="lgz" viewBox="0 0 100 100" aria-hidden="true"><path fill="#fff" d="M48 20a24 24 0 0 0 0 48zM52 32a24 24 0 0 1 0 48z"/></svg>',anName=()=>"Teamzentrale";
const anSvg=(p,g,w)=>'<svg viewBox="0 0 24 24" width="'+g+'" height="'+g+'" fill="none" stroke="currentColor" stroke-width="'+w+'" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">'+p+'</svg>';
const anG='<svg viewBox="0 0 48 48" width="20" height="20" aria-hidden="true"><path fill="#EA4335" d="M24 9.5c3.5 0 6.7 1.2 9.2 3.6l6.9-6.9C35.9 2.4 30.5 0 24 0 14.6 0 6.5 5.4 2.6 13.2l8 6.2C12.4 13.7 17.7 9.5 24 9.5z"/><path fill="#4285F4" d="M47 24.6c0-1.6-.2-3.1-.4-4.6H24v9h12.9c-.6 3-2.2 5.5-4.8 7.2l7.7 6C44.4 38 47 31.9 47 24.6z"/><path fill="#FBBC05" d="M10.5 28.6a14.5 14.5 0 0 1 0-9.2l-8-6.2a24 24 0 0 0 0 21.6l8-6.2z"/><path fill="#34A853" d="M24 48c6.500 0 11.900-2.100 15.900-5.800l-7.700-6c-2.200 1.500-4.900 2.300-8.200 2.300-6.300 0-11.600-4.200-13.500-9.900l-8 6.200C6.500 42.600 14.600 48 24 48z"/></svg>';
const anFeld='<svg class="feld" viewBox="0 0 680 1050" preserveAspectRatio="xMidYMid slice" fill="none" stroke="currentColor" stroke-width="2.5" aria-hidden="true"><path d="M20 20H660V1030H20zM20 525H660M138 20V185H542V20M248 20V75H432V20M267 185a92 92 0 0 0 146 0"/><path class="tb" d="M138 1030V865H542V1030M248 1030V975H432V1030M267 865a92 92 0 0 1 146 0"/></svg>';
const anFeldq='<svg class="feldq" viewBox="0 0 1440 900" preserveAspectRatio="xMidYMid slice" fill="none" stroke="currentColor" stroke-width="2.5" aria-hidden="true"><path d="M28 28H1412V872H28zM720 28V872M28 200H238V700H28M28 330H98V570H28M1412 200H1202V700H1412M1412 330H1342V570H1412M238 372a110 110 0 0 1 0 156M1202 372a110 110 0 0 0 0 156"/></svg>';
let ov=null;
/* art: "" = Hinweis mit Kopf (Zeichen und Name), "an" = Anmeldeseite, "an start" = erste Seite */
function overlay(html,art){
  document.documentElement.classList.remove("laedt");
  if(!document.getElementById("u13css")){const st=document.createElement("style");st.id="u13css";st.textContent=CSS;document.head.appendChild(st)}
  if(!ov){ov=document.createElement("div");ov.id="u13login";(document.body||document.documentElement).appendChild(ov)}
  ov.className=art||"";
  ov.innerHTML=(art?anFeld+anFeldq+'<div class="kreis"></div>':"")+'<div class="lc">'+(art?"":'<div class="mk"><h1>'+anName()+'</h1>'+anLogo+'</div>')+html+"</div>";ov.scrollTop=0;return ov;
}
const hideOverlay=()=>{if(ov){ov.remove();ov=null}};
function showSetup(){overlay('<div class="ms er">Die Verbindung zu Firebase ist noch nicht eingerichtet.</div><p class="sb">Bitte die Datei <b>firebase-config.js</b> mit den Werten aus dem Firebase-Projekt ausfüllen (siehe Anleitung) und die Dateien erneut hochladen.</p>')}
function showDenied(email){
  const o=overlay('<div class="ms er">Dieses Konto ist nicht freigegeben.</div><p class="sb">Angemeldet als <b>'+E(email)+'</b>. Zugriff haben nur Personen, die der Besitzer unter Einstellungen → Mannschaft → „Zugang zur App“ freigegeben hat.</p><p class="sb">Spieler und Eltern: Bitte öffnet den Link, den ihr vom Trainer bekommen habt.</p><button id="u13so">Abmelden</button>');
  o.querySelector("#u13so").onclick=()=>signOutClean();
}
function showVerify(user){
  return new Promise((res)=>{
    const o=overlay('<p style="margin:0 0 16px">Bitte die E-Mail-Adresse <b>'+E(user.email)+'</b> bestätigen. Wir haben dir dazu eine Nachricht geschickt (auch im Spam-Ordner nachsehen).</p><div class="ms" id="vm" role="alert"></div><button class="pr" id="vok">Ich habe bestätigt</button><button id="vre">Nachricht noch einmal senden</button><button class="ln li" id="vso">Abmelden</button>'),m=o.querySelector("#vm");
    o.querySelector("#vok").onclick=async()=>{try{await user.reload();if(auth.currentUser&&auth.currentUser.emailVerified){await auth.currentUser.getIdToken(true);m.className="ms ok";m.textContent="Bestätigt. Einen Moment …";o.querySelectorAll("button").forEach((x)=>{x.disabled=true});res()}else{m.className="ms er";m.textContent="Noch nicht bestätigt. Bitte zuerst auf den Link in der E-Mail klicken."}}catch(e){m.className="ms er";m.textContent=errTxt(e)}};
    o.querySelector("#vre").onclick=async()=>{try{await user.sendEmailVerification();m.className="ms ok";m.textContent="Gesendet."}catch(e){m.className="ms er";m.textContent=errTxt(e)}};
    o.querySelector("#vso").onclick=()=>signOutClean();
  });
}
/* „Angemeldet bleiben“ aus = Gemeinsames Gerät (u13shared), siehe SHARED. „Zuletzt“ (u13letzt: google | mail) merkt sich das Gerät nur, wenn man angemeldet bleibt; ein Name oder eine Adresse wird nie gemerkt */
const anLs=(k,v)=>{try{if(v===undefined)return localStorage.getItem(k);v===null?localStorage.removeItem(k):localStorage.setItem(k,v)}catch(e){}return null};
const anGeteilt=()=>anLs("u13shared")==="1";
function showLogin(){
  if(window.__googleVor)window.__googleVor();
  return new Promise((res)=>{
    let o,mail="",weg="",arbeit=Promise.resolve(),drin=false;
    const q=(s)=>o.querySelector(s);
    const msg=(t,k)=>{const m=q("#lm");m.className="ms"+(k?" "+k:"");m.textContent=t||""};
    const busy=(b)=>o.querySelectorAll("button").forEach((x)=>{x.disabled=b});
    const run=(f)=>{const s=o.firstChild;busy(true);msg("");const p=(async()=>{try{await f()}catch(e){if(o.firstChild===s)fehler(e)}if(!drin)busy(false)})();arbeit=p;return p};
    /* Fehler direkt am Feld (id des Eingabefelds), sonst über den Knöpfen */
    const feld=(id,t)=>{const i=q(id),f=i.closest(".fe");f.classList.toggle("er",!!t);f.querySelector(".fx").textContent=t||"";i.setAttribute("aria-invalid",t?"true":"false");return i};
    const fehler=(e)=>{const c=String(e&&e.code||""),wo=/invalid-email|missing-email|already-in-use/.test(c)?"#le":/credential|password|user-not-found/.test(c)?"#lp":"";
      if(wo&&o.querySelector(wo)){feld(wo,errTxt(e));if(/credential|wrong-password|user-not-found/.test(c))pwNeu(true);setTimeout(()=>{if(!drin)q(wo)&&q(wo).focus()},0)}else msg(errTxt(e),"er")};
    /* „Passwort vergessen?“ steht unten; nach einem falschen Passwort rückt der Knopf als „Neues Passwort schicken“ direkt unter das Feld */
    const pwNeu=(an)=>{const b=q("#lf");if(!b)return;b.classList.toggle("im",an);b.classList.toggle("li",!an);b.textContent=an?"Neues Passwort schicken":"Passwort vergessen?";if(an)q("#lp").closest(".fe").after(b);else q("form").append(b)};
    const fe=(id,l,x,mehr)=>'<div class="fe'+(mehr?" au":"")+'"><label for="'+id+'">'+l+'</label><input id="'+id+'" '+x+' aria-describedby="'+id+'x">'+(mehr||"")+'<p class="fx" id="'+id+'x" role="alert"></p></div>';
    const auge='<button type="button" class="auge" id="lsp" aria-pressed="false" aria-label="Passwort anzeigen">'+anSvg('<path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/><path class="zu" d="M4 20 20 4" hidden/>',22,1.8)+'</button>';
    const kopf=(t)=>'<div class="an-kz"><button type="button" id="anzu" aria-label="Zurück">'+anSvg('<path d="M15 5l-7 7 7 7"/>',24,2)+'</button></div><div class="mk"><h1>'+t+'</h1>'+anLogo+'</div>';
    const adr=()=>fe("le","E-Mail",'type="email" inputmode="email" autocomplete="username" autocapitalize="none" autocorrect="off" spellcheck="false" maxlength="200"');
    const seite=(html,art)=>{o=overlay(html,art);const z=q("#anzu");if(z)z.onclick=()=>{mail=q("#le").value;start()};
      const le=q("#le");if(le){le.value=mail;o.querySelectorAll(".fe input").forEach((i)=>i.addEventListener("input",()=>feld("#"+i.id,"")))}
      const a=q("#lsp");if(a)a.onclick=()=>{const an=q("#lp").type==="password";o.querySelectorAll("#lp,#lp2").forEach((i)=>{i.type=an?"text":"password"});a.setAttribute("aria-pressed",String(an));a.setAttribute("aria-label",an?"Passwort verbergen":"Passwort anzeigen");a.querySelector(".zu").toggleAttribute("hidden",!an)};
      if(le)(mail?q("#lp"):le).focus({preventScroll:true})};
    /* Google-Anmeldung nur als eigenes Fenster: In App-Fenstern (WhatsApp, Instagram …) geht das nicht, und der Umweg über eine Weiterleitung endet dort auf einer Fehlerseite („missing initial state“). Stattdessen erklären und den Link zum Kopieren anbieten */
    const inApp=()=>{const ua=navigator.userAgent||"";return/FBAN|FBAV|Instagram|WhatsApp|Snapchat|TikTok|musical_ly|Line\/|GSA\//i.test(ua)||(/iPhone|iPad|iPod/.test(ua)&&!/Safari\//.test(ua)&&navigator.standalone!==true)||/; wv\)/.test(ua)};
    const gNo=()=>{const m=q("#lm");m.className="ms er";const sa=navigator.standalone===true||(window.matchMedia&&matchMedia("(display-mode: standalone)").matches);m.innerHTML=(sa?"Die Anmeldung mit Google klappt in der App vom Startbildschirm nicht.":"Die Anmeldung mit Google klappt in diesem Fenster nicht (z. B. in WhatsApp).")+' Bitte melde dich mit E-Mail an. Oder öffne den Link in Safari oder Chrome.<button type="button" class="ln" id="lgk" style="display:flex">Link kopieren</button>';const k=m.querySelector("#lgk");k.onclick=async()=>{let ok=false;try{await navigator.clipboard.writeText(location.href);ok=true}catch(e){}k.textContent=ok?"Kopiert. Jetzt Safari oder Chrome öffnen und oben einfügen.":location.href}};
    const start=()=>{const z=anGeteilt()?"":anLs("u13letzt"),ch=(w)=>z===w?'<span class="chz">Zuletzt</span>':"";
      seite('<div class="kf"><div class="lz">'+anFeld+anLogo+'</div><h1>'+anName()+'</h1></div><div class="un"><div class="ms" id="lm" role="alert"></div>'
        +'<button type="button" class="go" id="lgoo">'+anG+'<span class="tl">Mit Google weiter</span>'+ch("google")+'</button>'+'<button type="button" class="pr" id="anma">'+anSvg('<rect x="3" y="5" width="18" height="14" rx="3"/><path d="M4 7.5l8 6 8-6"/>',22,2)+'<span class="tl">Mit E-Mail weiter</span>'+ch("mail")+'</button><button type="button" class="ln li" id="ankn">Neu hier? Konto anlegen</button>'+'</div>',"an start");
      q("#lgoo").onclick=()=>run(async()=>{if(inApp()){gNo();return}weg="google";const p=new fb.auth.GoogleAuthProvider();try{await auth.signInWithPopup(p)}catch(e){weg="";if(e&&/popup-blocked|operation-not-supported|web-storage-unsupported/.test(String(e.code))){gNo();return}throw e}});
      q("#anma").onclick=anmelden;q("#ankn").onclick=konto};
    const anmelden=()=>{
      seite(kopf("Anmelden")+'<form novalidate>'+adr()+fe("lp","Passwort",'type="password" autocomplete="current-password"',auge)
        +'<label class="sw"><span>Angemeldet bleiben</span><input type="checkbox" role="switch" id="lsh"></label><div class="ms" id="lm" role="alert"></div><button class="pr" id="li">Anmelden</button><button type="button" class="ln li" id="lf">Passwort vergessen?</button></form>',"an");
      q("form").onsubmit=(e)=>{e.preventDefault();mail=q("#le").value.trim();const pw=q("#lp").value;
        if(!mail){feld("#le",ERR["auth/missing-email"]).focus();return}if(!pw){feld("#lp",ERR["auth/missing-password"]).focus();return}
        feld("#le","");feld("#lp","");pwNeu(false);run(async()=>{weg="mail";try{await auth.signInWithEmailAndPassword(mail,pw)}catch(x){weg="";throw x}})};
      q("#lf").onclick=()=>{mail=q("#le").value.trim();if(!mail){feld("#le",ERR["auth/missing-email"]).focus();return}
        run(async()=>{try{await auth.sendPasswordResetEmail(mail)}catch(x){if(!/user-not-found/.test(String(x&&x.code)))throw x}feld("#lp","");pwNeu(false);msg("Die E-Mail für ein neues Passwort ist unterwegs. Schau auch im Spam-Ordner nach.","ok")})};
      const sh=q("#lsh");sh.checked=!anGeteilt();
      sh.onchange=()=>{anLs("u13shared",sh.checked?null:"1");if(!sh.checked)anLs("u13letzt",null);
        try{const P=fb.auth.Auth.Persistence;auth.setPersistence(sh.checked?P.LOCAL:P.SESSION).catch(()=>{})}catch(e){}}};
    const konto=()=>{
      seite(kopf("Konto anlegen")+'<form novalidate>'+adr()+fe("lp","Passwort (mindestens 10 Zeichen)",'type="password" autocomplete="new-password"',auge)+fe("lp2","Passwort wiederholen",'type="password" autocomplete="new-password"','<span class="hak" hidden>'+anSvg('<path d="M5 12.5l4.5 4.5L19 7.5"/>',24,2.6)+'</span>')
        +'<div class="ms" id="lm" role="alert"></div><button class="pr aus" id="lr">Konto anlegen</button><button type="button" class="ln li" id="anhab">Ich habe schon ein Konto</button></form>',"an");
      const p1=q("#lp"),p2=q("#lp2"),lang=()=>p1.value.length>=10,gleich=()=>!!p2.value&&p1.value===p2.value,UN="Die Passwörter sind nicht gleich.",KZ="Bitte mindestens 10 Zeichen, am besten mehrere Wörter.";
      /* Beim Tippen: Haken, sobald beide gleich sind; der Fehler kommt erst, wenn der bisher getippte Anfang nicht mehr passt oder man das Feld verlässt */
      const sehen=()=>{q(".hak").hidden=!(lang()&&gleich());q("#lr").classList.toggle("aus",!(q("#le").value.trim()&&lang()&&gleich()));feld("#lp2",p2.value&&p1.value.indexOf(p2.value)!==0?UN:"")};
      [q("#le"),p1,p2].forEach((i)=>i.addEventListener("input",sehen));
      const raus=(i,f)=>i.addEventListener("blur",()=>setTimeout(()=>{if(i.isConnected&&document.activeElement!==i)f()},250));   /* kurz warten: sonst rutscht der Knopf unter dem Finger weg */
      raus(p1,()=>{if(p1.value&&!lang())feld("#lp",KZ)});raus(p2,()=>{if(p2.value&&!gleich())feld("#lp2",UN)});
      q("#anhab").onclick=()=>{mail=q("#le").value;anmelden()};
      q("form").onsubmit=(e)=>{e.preventDefault();mail=q("#le").value.trim();
        if(!mail){feld("#le",ERR["auth/missing-email"]).focus();return}
        if(!lang()){feld("#lp",p1.value?KZ:ERR["auth/missing-password"]).focus();return}
        if(!gleich()){feld("#lp2",p2.value?UN:"Bitte das Passwort noch einmal eintragen.").focus();return}
        const pw=p1.value;run(async()=>{weg="mail";let c;try{c=await auth.createUserWithEmailAndPassword(mail,pw)}catch(x){weg="";throw x}try{await c.user.sendEmailVerification()}catch(x){}})}};
    start();
    try{if(sessionStorage.getItem("u13expired")){sessionStorage.removeItem("u13expired");msg("Aus Sicherheitsgründen bitte neu anmelden.")}}catch(e){}
    const un=auth.onAuthStateChanged((u)=>{if(!u||drin)return;drin=true;un();busy(true);if(weg)anLs("u13letzt",anGeteilt()?null:weg);
      /* „Angemeldet bleiben“ umgestellt: Der Gerätespeicher ist schon anders gestartet. Einmal neu laden, die Anmeldung bleibt dabei erhalten */
      if(anGeteilt()!==SHARED)arbeit.then(()=>location.reload());else res()});
  });
}
   /* Anmeldefenster (overlay, showLogin, showVerify …): web/anmelden.js im Gemeinsamen Kern, build_web.py setzt es hier ein */
const needsVerify=(u)=>u&&!u.emailVerified&&(u.providerData||[]).every((p)=>p&&p.providerId==="password");
/* Anmeldung beim Start nicht am Internet hängen lassen (28.12.): Firebase fragt vor dem ersten Bild nach, ob das Konto noch gilt (bis zu 60 s Wartezeit),
   und lädt in Safari vorher noch ein unsichtbares Google-Fenster. Bei schlechtem Netz blieb die App deshalb bei „Verbinde …“ stehen.
   Jetzt: nach 4 s geht es mit der gemerkten Anmeldung weiter (die Rechte prüft die Datenbank ohnehin), das Google-Fenster lädt erst mit dem Anmeldefenster. */
let zaeh=false;   /* das Netz hat beim Start schon einmal nicht geantwortet: danach nicht jedes Mal wieder 4 s warten */
function anmeldungSanft(){
  const r=auth._delegate&&auth._delegate._popupRedirectResolver;
  try{if(r)Object.defineProperty(r,"_shouldInitProactively",{value:false,configurable:true})}catch(e){}
  window.__googleVor=()=>{window.__googleVor=null;try{if(r)Promise.resolve(r._initialize(auth._delegate)).catch(()=>{})}catch(e){}};
  const f0=window.fetch,neu=function(u,o){
    if(!/accounts:lookup|securetoken\./.test(String((u&&u.url)||u))||typeof AbortController==="undefined")return f0.apply(window,arguments);
    const a=new AbortController(),t=setTimeout(()=>{zaeh=true;a.abort()},4000);return f0.call(window,u,{...o,signal:a.signal}).finally(()=>clearTimeout(t))};
  window.fetch=neu;return()=>{if(window.fetch===neu)window.fetch=f0};
}
function firstUser(){const zurueck=anmeldungSanft();return new Promise((res)=>{const un=auth.onAuthStateChanged((u)=>{un();zurueck();res(u)})})}
/* Lesen mit Rückfall: kommt nach 4 s nichts aus dem Netz, gilt der letzte Stand vom Gerät (sofern vorhanden) */
const holNah=(ref)=>{const n=ref.get();n.catch(()=>{});return Promise.race([n,new Promise((res)=>setTimeout(()=>ref.get({source:"cache"}).then((s)=>{if(s.docs?!s.empty:s.exists){zaeh=true;res(s)}}).catch(()=>{}),zaeh?300:4000))])};

/* ---------- Datenbank-Hülle: gleiche Aufrufe wie in der Artifact-Umgebung ---------- */
const noWrite=()=>window.__ROLE==="lesen"||(window.__KPLAN&&!window.__KPLAN.edit)?Promise.reject({code:"permission-denied"}):null;
/* patch: nur die genannten Stellen ändern (Liste [Pfad, Wert], ohne Wert = entfernen); setm: anlegen und mit Vorhandenem zusammenführen. Gibt es nur mit der echten Firebase-Bibliothek; in der Demo (eigener Nachbau) wird wie bisher das ganze Dokument gespeichert */
const patchArgs=(ch)=>{const F=fb.firestore,a=[];ch.forEach((c)=>{a.push(new F.FieldPath(...c[0]),c.length>1?clean(c[1]):F.FieldValue.delete())});return a};
function docW(ref){return{get:()=>ref.get(),set:(d)=>noWrite()||ref.set(clean(d)),update:(d)=>noWrite()||ref.update(clean(d)),...(fb&&fb.firestore.FieldPath?{patch:(ch)=>noWrite()||ref.update(...patchArgs(ch)),setm:(d)=>noWrite()||ref.set(clean(d),{merge:true})}:{}),delete:()=>noWrite()||ref.delete(),onSnapshot:(a,b)=>ref.onSnapshot(a,b),collection:(n)=>colW(ref.collection(n))}}
function colW(ref){return{get:()=>ref.get(),onSnapshot:(a,b)=>ref.onSnapshot(a,b),doc:(id)=>docW(ref.doc(id)),where:(f,o,v)=>({get:()=>ref.where(f,o,v).get(),onSnapshot:(a,b)=>ref.where(f,o,v).onSnapshot(a,b)})}}
const wrap=()=>({collection:(n)=>colW(fs.collection(n)),doc:(p)=>docW(fs.doc(p))});

/* Zugang nur zu einer Kaderplanung: die Person darf die Einstellungen nicht lesen, nur ihren eigenen Eintrag in der Zugangsliste */
async function kplanRole(u){try{const me=await fs.doc("trainer/"+String((u&&u.email)||"").toLowerCase()).get();return!!(me.exists&&/^plan(lesen|bearb)$/.test((me.data()||{}).rolle||""))}catch(e){return false}}
/* Wächter für den Start (Phil 08.12.: App blieb bei „Verbinde …“ / „Daten werden geladen …“ hängen, nur ein Neustart half).
   Bekannte Safari-Schwäche: der Gerätespeicher (IndexedDB) antwortet manchmal nicht, dann warten Anmeldung und Datenbank ewig.
   Hängt der Start 20 s (nur sichtbare Zeit, nicht während Anmeldefenster/Fehlermeldung): Seite selbst neu laden, höchstens 2-mal
   in 3 Minuten, beim 2. Mal ohne Gerätespeicher (wenn Internet da ist). Hilft das nicht: Hinweis oben zum Antippen. */
const WD="u13wd";let wdStep="",wdOff=false;
const wdGet=()=>{try{const o=JSON.parse(sessionStorage.getItem(WD)||"{}");return Date.now()-(o.t||0)<18e4?o:{n:0}}catch(e){return{n:0}}};
const wdNoPers=()=>wdGet().n>=2&&navigator.onLine!==false;
const wdReady=()=>{try{return typeof D!=="undefined"&&!!D&&!!D.ready}catch(e){return false}};
function wdStart(){
  let vis=0;
  const iv=setInterval(()=>{
    if(wdReady()){clearInterval(iv);try{sessionStorage.removeItem(WD)}catch(e){}return}
    if(wdOff){clearInterval(iv);return}
    const st=document.getElementById("st");
    if(ov||(st&&/\berr\b/.test(st.className))){vis=0;return}
    if(document.hidden||++vis<20)return;
    clearInterval(iv);
    const o=wdGet();try{console.warn("Start hängt bei: "+wdStep)}catch(e){}
    if((o.n|0)<2){try{sessionStorage.setItem(WD,JSON.stringify({n:(o.n|0)+1,t:o.t||Date.now(),s:wdStep}))}catch(e){}location.reload();return}
    if(st){st.textContent="Verbindung hängt – hier tippen";st.title="Neu laden ("+wdStep+")";st.className="pill err";st.style.cursor="pointer";
      st.onclick=()=>{try{sessionStorage.removeItem(WD)}catch(e){}location.reload()}}
  },1000);
}
/* Firebase-Bausteine: gleichzeitig laden, ausgeführt wird in dieser Reihenfolge. Beginnt schon, während die Seite noch gelesen wird. */
let sdkP=null;const sdkLaden=()=>sdkP||(sdkP=Promise.all(["firebase-app-compat.js","firebase-auth-compat.js","firebase-firestore-compat.js"].map((f)=>loadScript(SDK+f))));
if(cfgOk()&&!isViewerHash&&!isScout)sdkLaden().catch(()=>{});
async function start(){
  if(!cfgOk()){showSetup();{wdOff=true;return new Promise(()=>{})}}
  if(!window.__DEMO)wdStart();wdStep="bausteine";
  try{
    await sdkLaden();
  }catch(e){overlay('<div class="ms er">Die Firebase-Bausteine konnten nicht geladen werden. Bitte die Internetverbindung prüfen und die Seite neu laden.</div>');{wdOff=true;return new Promise(()=>{})}}
  fb=window.firebase;fb.initializeApp(CFG);auth=fb.auth();fs=fb.firestore();wdStep="speicher";
  if(SHARED){try{await auth.setPersistence(fb.auth.Auth.Persistence.SESSION)}catch(e){}try{await fs.clearPersistence()}catch(e){}}
  else if(!wdNoPers()){try{await fs.enablePersistence({synchronizeTabs:true})}catch(e){}}
  wdStep="anmeldung";let u=await firstUser();
  if(!u){await showLogin();u=auth.currentUser}
  if(needsVerify(u)){try{await u.reload()}catch(e){}u=auth.currentUser;if(needsVerify(u)){await showVerify(u);u=auth.currentUser}}
  if(schnell(u)){hideOverlay();const co=lsG("u13role")!=="owner";wdStep="daten";addSignOut();window.__zugriffOk=true;window.__frisch=false;window.__fsFrueh=fs;setzeRolle(!co,"voll");pruefen(u,co);return wrap()}
  /* Zugriffstest; bei leerer Datenbank ein Grundgerüst anlegen, damit die Sicherung eingespielt werden kann */
  wdStep="zugriff";
  try{
    const c=await fs.doc("config/main").get();
    if(!c.exists){await fs.doc("config/main").set({saison:"2026/27"})}
  }catch(e){
    if(e&&/permission|denied|insufficient/i.test(String(e.code)+" "+String(e.message))&&!(await kplanRole(u))){
      /* Kein Trainer: hat die Person ein Konto für Spieler/Eltern (verknüpft oder Anfrage offen), geht es zu ihrer Ansicht */
      if(await kontoHas()){location.replace(location.pathname+location.search+"#konto");setTimeout(()=>location.reload(),50);{wdOff=true;return new Promise(()=>{})}}
      showDenied(u&&u.email);{wdOff=true;return new Promise(()=>{})}}
    /* offline: weiter, die Daten kommen aus dem Gerätespeicher */
  }
  hideOverlay();addSignOut();window.__webFs=fs;
  wdStep="rolle";await afterLogin();wdStep="daten";if(!SHARED&&u)try{localStorage.setItem("u13uid",u.uid||"")}catch(e){}
  return wrap();
}
/* Schnellstart: Dieses Konto war auf diesem Gerät schon mit vollem Zugriff da. Dann erscheint sofort der letzte Stand vom Gerät, geprüft wird nebenher.
   Bis die Prüfung durch ist (__frisch=false), schreibt die App nichts von selbst. */
const lsG=(k)=>{try{return localStorage.getItem(k)||""}catch(e){return""}};
const schnell=(u)=>!!(u&&u.uid&&!SHARED&&!window.__DEMO&&!wdNoPers()&&lsG("u13uid")===u.uid&&(lsG("u13role")==="owner"||(lsG("u13role")==="co"&&lsG("u13rolle")==="voll")));
async function pruefen(u,co){
  try{await fs.doc("config/main").get()}
  catch(e){if(denied(e)){try{localStorage.removeItem("u13uid")}catch(x){}
    if(await kplanRole(u)){location.reload();return}
    if(await kontoHas()){location.replace(location.pathname+location.search+"#konto");setTimeout(()=>location.reload(),50);return}
    await wipeLocal();document.querySelectorAll("body>.app").forEach((x)=>x.remove());showDenied(u.email);return}}
  const r=await holeRolle();
  if(r.owner===co||r.role!=="voll"){location.reload();return}   /* Rolle hat sich geändert: neu starten, die neue Rolle ist schon gemerkt */
  window.__webFs=fs;window.__frisch=true;document.dispatchEvent(new Event("u13frisch"));
  await scoutUndKarten(!co);
}
/* ---------- Nach der Anmeldung: Rolle, Scouting-Schlüssel, Zugangsliste ---------- */
let scoutKey="";
const rndKey=()=>{const a=new Uint8Array(18);crypto.getRandomValues(a);return btoa(String.fromCharCode.apply(null,a)).replace(/\+/g,"-").replace(/\//g,"_").replace(/=/g,"")};
const denied=(e)=>!!(e&&/permission|denied|insufficient/i.test(String(e.code)+" "+String(e.message)));
async function afterLogin(){const r=await holeRolle();if(!setzeRolle(r.owner,r.role,r.kpid))return;await scoutUndKarten(r.owner)}
/* Rolle beim Server erfragen (ohne Netz: zuletzt gemerkte) und auf dem Gerät merken */
async function holeRolle(){
  let owner=null;
  try{await fs.doc("ownercheck/x").get();owner=true}catch(e){if(denied(e))owner=false}
  try{if(owner===null)owner=localStorage.getItem("u13role")==="owner";else if(!SHARED)localStorage.setItem("u13role",owner?"owner":"co")}catch(e){if(owner===null)owner=false}
  let role="voll",kpid="";
  if(!owner){
    try{const em=((auth.currentUser&&auth.currentUser.email)||"").toLowerCase(),me=await fs.doc("trainer/"+em).get();role=(me.exists&&me.data()&&me.data().rolle)||"voll";kpid=(me.exists&&me.data()&&me.data().plan)||"";if(!SHARED)try{localStorage.setItem("u13rolle",role);localStorage.setItem("u13kplanr",kpid)}catch(e){}}
    catch(e){try{role=localStorage.getItem("u13rolle")||"lesen";kpid=localStorage.getItem("u13kplanr")||""}catch(x){role="lesen"}}
  }
  return{owner,role,kpid};
}
/* Rolle in der App setzen. Ergebnis: true = Scouting-Schlüssel und Karten folgen noch */
function setzeRolle(owner,role,kpid){
  window.__webOwner=owner;
  if(!owner){
    /* Nur eine Kaderplanung: in der App wie „Nur Scouting“ (nur der Kader), dazu welche Planung und ob bearbeitet werden darf */
    if(role==="planlesen"||role==="planbearb"){window.__KPLAN={id:kpid,edit:role==="planbearb"};role="scout"}
  }
  window.__ROLE=owner?"voll":role;window.__ACCT=(((auth.currentUser&&auth.currentUser.email)||"")+"").toLowerCase().replace(/[^a-z0-9@._-]/g,"_")||"main";
  if(!owner)document.body.classList.add("co");
  instCard();
  if(window.__ROLE!=="scout")pushCard();
  if(window.__ROLE==="scout"){document.body.classList.add("scoutonly");const o=document.getElementById("u13out"),t=document.querySelector(".top .note");if(o&&t)t.appendChild(o)}   /* Scouts sehen keine Einstellungen: Abmelden bleibt oben */
  if(window.__ROLE==="lesen"||window.__ROLE==="scout"){const t=document.querySelector(".top .note");if(t){const sp=document.createElement("span");sp.style.marginLeft="8px";sp.textContent=window.__ROLE==="lesen"?"· Nur Ansicht":window.__KPLAN?(window.__KPLAN.edit?"· Nur Kaderplanung":"· Nur Kaderplanung (ansehen)"):"· Scouting-Zugang";t.appendChild(sp)}}
  if(window.__ROLE==="scout"){window.__scoutLink=()=>"(nur für Trainer sichtbar)";return false}
  if(window.__ROLE!=="lesen"){window.__scoutLink=()=>scoutKey?window.__WEB_BASE+"#scout."+scoutKey:"";window.__scoutNew=true}
  return true;
}
async function scoutUndKarten(owner){
  if(window.__ROLE==="lesen"){try{const r=await fs.doc("config/scout").get();scoutKey=(r.exists&&r.data()&&r.data().k)||""}catch(e){}window.__scoutLink=()=>scoutKey?window.__WEB_BASE+"#scout."+scoutKey:"(nicht verfügbar)";return}
  try{const r=await fs.doc("config/scout").get();let k=r.exists&&r.data()&&r.data().k;if(!k){k=rndKey();await fs.doc("config/scout").set({k})}scoutKey=k;const i=document.getElementById("sclink");if(i)i.value=window.__scoutLink()}catch(e){}
  let last=null;
  fs.doc("config/main").onSnapshot((d)=>{const aus=!!(d.exists&&d.data()&&d.data().kaderAus);if(aus===last)return;const first=last===null;last=aus;
    const w=()=>fs.doc("pub/scout").set({aus}).catch(()=>{});
    if(first)fs.doc("pub/scout").get().then((x)=>{if(!x.exists||!!(x.data()&&x.data().aus)!==aus)w()}).catch(()=>{});else w()},()=>{});
  document.addEventListener("click",async(ev)=>{const b=ev.target.closest&&ev.target.closest("[data-scn]");if(!b)return;
    if(!b.dataset.arm){b.dataset.arm="1";b.textContent="Wirklich neu erzeugen?";return}
    const k=rndKey();try{await fs.doc("config/scout").set({k});scoutKey=k;const i=document.getElementById("sclink");if(i)i.value=window.__scoutLink();b.dataset.arm="";b.textContent="Neu erzeugen";document.dispatchEvent(new Event("u13scoutkey"))}catch(e){b.textContent="Hat nicht geklappt"}});
  if(owner)cards();
}
/* Hinweis „Als App installieren“ unter Einstellungen → Für mich (für alle Angemeldeten, auch eingeschränkte Ansicht) */
function instCard(){
  const put=()=>{
    const pp=document.getElementById("etp-p");if(!pp){setTimeout(put,500);return}
    if(!document.getElementById("u13inst")){
      const c=document.createElement("div");c.className="card";c.id="u13inst";c.style.display="block";
      const done=STANDALONE();
      c.innerHTML='<h3>Als App installieren</h3>'+(done?'<p class="note" style="margin-top:0">Die App ist auf diesem Gerät schon installiert.</p>':'<p class="note" style="margin-top:0">Dann liegt die Teamzentrale wie eine normale App auf dem Startbildschirm, öffnet in einem eigenen Fenster und startet auch ohne Netz. Daten und Updates bleiben dieselben wie im Browser.</p><button class="btn" id="u13instb" style="display:none;margin:4px 0 8px">App jetzt installieren</button><ul style="margin:6px 0 6px 20px;padding:0"><li><b>iPhone/iPad:</b> in Safari unten auf <b>Teilen</b> (Quadrat mit Pfeil) → <b>Zum Home-Bildschirm</b>.</li><li><b>Android:</b> in Chrome oben rechts auf <b>⋮</b> → <b>App installieren</b> (oder „Zum Startbildschirm hinzufügen“).</li><li><b>Mac/PC:</b> in Chrome oder Edge rechts in der Adresszeile auf das Symbol <b>Installieren</b>. In Safari auf dem Mac: <b>Ablage</b> → <b>Zum Dock hinzufügen</b>.</li></ul><p class="note">Ohne Netz kannst du ansehen und ändern. Die Änderungen werden geschickt, sobald wieder Netz da ist. Anmelden und Spielerlinks brauchen Netz. Auf einem gemeinsam genutzten Gerät wird nichts gespeichert, dort geht es nur mit Netz.</p>');
      const b=c.querySelector("#u13instb"),show=()=>{if(b&&instEv)b.style.display=""};show();window.addEventListener("u13inst",show);
      if(b)b.onclick=async()=>{const ev=instEv;if(!ev)return;instEv=null;b.style.display="none";try{await ev.prompt()}catch(e){}};
      const me=document.getElementById("mecard");pp.insertBefore(c,me&&me.parentNode===pp?me.nextSibling:pp.firstChild);   /* nach „Darstellung“ */
    }
  };put();
}
/* Hinweis „Als App speichern“ in der Link-Ansicht (nicht in der installierten App): zuerst oben mit Anleitung; ausgeblendet wandert er zugeklappt nach unten */
const STANDALONE=()=>!!(window.matchMedia&&matchMedia("(display-mode: standalone)").matches)||navigator.standalone===true;
const VSTEP={ios:["iPhone/iPad","Unten auf <b>Teilen</b> tippen (Quadrat mit Pfeil nach oben).","Nach unten wischen und <b>Zum Home-Bildschirm</b> wählen.","Oben rechts auf <b>Hinzufügen</b> tippen."],
  android:["Android","In Chrome oben rechts auf <b>⋮</b> tippen.","<b>App installieren</b> wählen (oder „Zum Startbildschirm hinzufügen“).","Mit <b>Installieren</b> bestätigen."],
  pc:["Computer","In Chrome oder Edge rechts in der Adresszeile auf das Symbol <b>Installieren</b> klicken.","Mit <b>Installieren</b> bestätigen.","In Safari auf dem Mac stattdessen: <b>Ablage</b> → <b>Zum Dock hinzufügen</b>."]};
function viewerInstall(){
  if(STANDALONE())return;
  const dev=IOS?"ios":/Android/i.test(navigator.userAgent)?"android":"pc",gone=()=>{try{return localStorage.getItem("u13vinstx")==="1"}catch(e){return false}};
  /* Terminplan-Link (planOnly in links.js setzt data-plan): kein Spieler-Hinweis oben, keine Benachrichtigungen, kein Passwort */
  const plan=()=>{const v=document.getElementById("vw2");return!!(v&&v.dataset.plan)};
  const ol=(k)=>'<ol style="margin:6px 0 6px 20px;padding:0">'+VSTEP[k].slice(1).map((t)=>"<li>"+t+"</li>").join("")+(plan()?"":"<li>Die App auf dem Startbildschirm öffnen und oben auf <b>Einschalten</b> (Benachrichtigungen) tippen.</li>")+"</ol>";
  /* Eltern: Rolle aus dem Konto (steht schon vor dem Aufbau der Ansicht fest), sonst wie bisher über die Benachrichtigungen */
  const eltern=()=>{const K=window.__KONTO;if(K&&K.cur)return K.wer?K.wer==="e":K.cur.rolle==="eltern";const c=window.__pushCtx&&window.__pushCtx();return!!c&&c.ro==="e"};
  const body=()=>(plan()?'<p style="margin:4px 0 6px;font-size:14.5px">Wer mag, kann den Terminplan als App speichern. Dann öffnet er sich mit einem Tipp vom Startbildschirm.</p>'
      :eltern()?'<p style="margin:4px 0 6px;font-size:14.5px">Für Eltern ist das freiwillig. Wer mag, kann die Seite als App speichern und dort die Benachrichtigungen einschalten, zum Beispiel für Antworten vom Trainer und neue Hinweise.</p>'
      :'<p style="margin:4px 0 6px;font-size:14.5px"><b>Für Spieler: Bitte speichere diese Seite als App auf deinem Handy und schalte danach in der App die Benachrichtigungen ein.</b> Nur dann bekommst du Bescheid, wenn es einen neuen Clip, einen neuen Hinweis, eine Erinnerung an eine Aufgabe oder eine Antwort vom Trainer gibt, auch wenn die App geschlossen ist. Danke!</p><p class="note" style="margin:0 0 6px">Eltern brauchen die App nicht unbedingt, können sie aber natürlich auch speichern.</p>')+'<p class="note" style="margin:0 0 6px">Außerdem öffnest du die Seite dann mit einem Tipp vom Startbildschirm, auch ohne Netz (letzter Stand). Die App zeigt genau das, was du hier siehst.</p><button class="btn" data-vib style="display:none;margin:2px 0 8px">App jetzt installieren</button><b style="font-size:14px">So geht’s ('+VSTEP[dev][0]+'):</b>'+ol(dev)
    +'<details style="margin:4px 0"><summary class="note" style="cursor:pointer">Anleitung für andere Geräte</summary>'+["ios","android","pc"].filter((k)=>k!==dev).map((k)=>'<b style="font-size:13px">'+VSTEP[k][0]+'</b>'+ol(k)).join("")+"</details>"
    +(plan()?"":isKurz?'<p class="note" style="margin:4px 0 0">Beim ersten Öffnen der App einmal das Passwort eingeben und „Auf diesem Gerät angemeldet bleiben“ anhaken.</p>':"")+(isKonto?'<p class="note" style="margin:4px 0 0">In der App meldest du dich einmal mit deinem Konto an. Diese Anleitung findest du auch jederzeit unter <b>Einstellungen</b>.</p>':plan()?"":'<p class="note" style="margin:4px 0 0">Den Link bitte nicht weitergeben. Er gehört nur dir.</p>');
  const wire=(c)=>{const b=c.querySelector("[data-vib]"),show=()=>{if(instEv)b.style.display=""};show();window.addEventListener("u13inst",show);
    b.onclick=async()=>{const ev=instEv;if(!ev)return;instEv=null;b.style.display="none";try{await ev.prompt()}catch(e){}}};
  const top=()=>{const c=document.createElement("div");c.id="u13vinst";c.className="card";c.style.cssText="margin:0 0 14px;border-color:var(--ac,#2563eb)";
    c.innerHTML='<div style="display:flex;gap:8px;align-items:flex-start"><b style="flex:1;font-size:16px"><i class=sy data-sy=handy></i> Spieler: Bitte als App speichern</b><button type="button" class="xcl" data-vix style="position:static;flex:none;margin:-5px -6px 0 0" aria-label="Ausblenden" title="Ausblenden">✕</button></div>'+body();
    wire(c);c.querySelector("[data-vix]").onclick=()=>{try{localStorage.setItem("u13vinstx","1")}catch(e){}c.remove();put()};return c};
  const low=()=>{const c=document.createElement("details");c.id="u13vinst";c.className="card";c.style.cssText="margin:14px 0 0";
    c.innerHTML='<summary style="cursor:pointer;font-weight:600"><span style="display:inline-flex;gap:8px;align-items:center;width:calc(100% - 24px)"><span style="flex:1"><i class=sy data-sy=handy></i> Als App auf dem Handy speichern'+(eltern()||plan()?" (freiwillig)":"")+'</span><button type="button" class="xcl" data-vioff style="position:static;flex:none;margin:-5px 0" aria-label="Ausblenden" title="Ausblenden">✕</button></span></summary>'+body();wire(c);
    c.querySelector("[data-vioff]").onclick=(e)=>{e.preventDefault();e.stopPropagation();try{localStorage.setItem("u13vinstx","2")}catch(x){}c.remove()};return c};
  const off=()=>{try{return localStorage.getItem("u13vinstx")==="2"}catch(e){return false}};   /* ganz ausgeblendet */
  const bottom=(v,el)=>{const f=v.querySelector(":scope>.vf");if(f)v.insertBefore(el,f);else v.appendChild(el)};   /* „Stand“ bleibt ganz unten */
  const put=()=>{const v=document.getElementById("vw2");if(!v||off())return;
    const was=document.getElementById("u13vinst");if(was){if(was.tagName==="DETAILS"||!(eltern()||plan()))return;was.remove()}   /* Rolle erst später bekannt: oberen Hinweis wieder wegnehmen */
    if(gone()||eltern()||plan()){bottom(v,low());return}
    const hd=v.querySelector(".vh");if(!hd)return;   /* erst wenn die Ansicht da ist (nicht auf der Passwortseite) */
    const kf=document.getElementById("kzf"),at=kf&&kf.parentNode===v?kf:hd;at.insertAdjacentElement("afterend",top())};
  new MutationObserver(put).observe(document.documentElement,{childList:true,subtree:true});put();
}
if(isViewerHash&&!VS)document.addEventListener("DOMContentLoaded",viewerInstall);
/* ---------- Benachrichtigungen (Web-Push) ----------
   Das Gerät meldet sich unter einem geheimen Pfad an (push/<64 Zeichen>), abgesichert mit dem Feedback-Schlüssel aus Link bzw. App.
   Verschickt wird von einem Zeitplan bei GitHub alle paar Minuten (siehe push/LIESMICH.md). Die Nachrichten enthalten keine Namen.
   Spielerlinks: nur in der installierten App (iPhone kann es nur dort). Trainer: Einstellungen → Für mich. */
const VAPID="BA1CPAVyJeqOF8ANijTZ6ykGbY4n_gXJMExX4VKQslCF_ES6SJ_ZFJGpQWYDuhbTiSMT_fqGmb_xMy0g3gZFO04";
const PUSH_OK=()=>"serviceWorker" in navigator&&"PushManager" in window&&"Notification" in window;
const pls={get:(k)=>{try{return localStorage.getItem(k)}catch(e){return null}},set:(k,v)=>{try{v==null?localStorage.removeItem(k):localStorage.setItem(k,v)}catch(e){}}};
const pushSid=()=>{let s=pls.get("u13push");if(!/^[0-9a-f]{64}$/.test(s||"")){const a=new Uint8Array(32);crypto.getRandomValues(a);s=Array.from(a,(x)=>x.toString(16).padStart(2,"0")).join("");pls.set("u13push",s)}return s};
const pushPerm=()=>{try{return Notification.permission}catch(e){return"default"}};
const u8=(s)=>Uint8Array.from(atob(s.replace(/-/g,"+").replace(/_/g,"/")+"===".slice((s.length+3)%4)),(c)=>c.charCodeAt(0));
async function pushSub(ask){
  if(ask&&pushPerm()!=="granted"&&await Notification.requestPermission()!=="granted")return null;
  if(pushPerm()!=="granted")return null;
  const reg=await navigator.serviceWorker.ready,old=await reg.pushManager.getSubscription();
  return old||(ask?reg.pushManager.subscribe({userVisibleOnly:true,applicationServerKey:u8(VAPID)}):null);
}
/* Anmeldung speichern: Trainer über die Datenbank-Verbindung, Links ohne Anmeldung direkt */
async function pushSave(sub,c){
  const j=sub.toJSON?sub.toJSON():sub,ky=j.keys||{},sid=pushSid(),o={e:j.endpoint,p:ky.p256dh||"",a:ky.auth||"",k:c.k,pid:c.pid||"",ro:c.ro||"",r:c.r||"",at:Date.now(),x:pwAus().join(",")};
  if(c.ro==="t"&&fs){await fs.doc("push/"+sid).set(o);return}
  const f={};Object.keys(o).forEach((x)=>{f[x]=toFs(o[x])});
  const r=await fetch(FSB()+"push/"+sid+"?key="+encodeURIComponent(CFG.apiKey),{method:"PATCH",headers:{"Content-Type":"application/json"},body:JSON.stringify({fields:f})});
  if(!r.ok)throw{code:"http-"+r.status};
}
/* c: Feedback-Schlüssel k, Spieler pid, Rolle ro (s Spieler, e Elternteil, t Trainer), Antwort-Pfad r */
const pushApi={
  on:()=>pls.get("u13pushon")==="1",
  async enable(c){const s=await pushSub(true);if(!s)return pushPerm()==="denied"?"denied":"no";await pushSave(s,c);pls.set("u13pushon","1");return"ok"},
  async disable(c){pls.set("u13pushon",null);pls.set("u13pushx","1");try{const reg=await navigator.serviceWorker.ready,s=await reg.pushManager.getSubscription();if(s)await s.unsubscribe()}catch(e){}
    const sid=pushSid();try{if(c.ro==="t"&&fs)await fs.doc("push/"+sid).delete();else await fetch(FSB()+"push/"+sid+"?key="+encodeURIComponent(CFG.apiKey),{method:"DELETE"})}catch(e){}},
  /* beim Öffnen: Anmeldung auffrischen (Rolle oder Adresse des Geräts können sich ändern) */
  async sync(c){if(!pushApi.on())return;try{const s=await pushSub(false);if(s)await pushSave(s,c);else pls.set("u13pushon",null)}catch(e){}}
};
/* Wofür dieses Gerät Bescheid bekommt: abgewählte Arten stehen im Feld x der Anmeldung (durch Komma getrennt, siehe push/senden.mjs).
   Spieler/Eltern sehen nur, was der Trainer für die Mannschaft eingeschaltet hat (pz im Link), Clips nur Spieler. */
const PW={hinweis:"Neue Hinweise und Aufgaben",termin:"Abgesagte oder verlegte Termine",afrist:"Erinnerung an Aufgaben",dienst:"Erinnerung an Dienste (montags)",etplan:"Neue Eigentrainingspläne",clip:"Neue Clips",spielv:"Neue Spielvideos",frist:"Erinnerung an Clips",antwort:"Antworten vom Trainer",zusage:"Erinnerung an fehlende Zusagen",
  fb:"Nachrichten von Spielern und Eltern",aantw:"Antworten auf Aufgaben",skom:"Clip-Kommentare von Spielern",kanfr:"Neue Konto-Anfragen",todo:"Fällige To-Dos (fällig am) und Probetraining"};
const pwAus=()=>(pls.get("u13pushw")||"").split(",").filter((k)=>k in PW);
function pwHtml(c){const A=pwAus(),L=c.ro==="t"?["fb","aantw","skom","kanfr","todo"]:String(c.pz!=null?c.pz:"hinweis,notiz,clip,frist,antwort").split(",").filter((k)=>k in PW&&!(c.ro==="e"&&(k==="clip"||k==="spielv"||k==="frist"||k==="etplan")));
  return L.length?'<div class="pwl" style="display:flex;flex-direction:column;gap:6px;margin:10px 0 0">'+L.map((k)=>'<label style="display:flex;gap:8px;align-items:center"><input type="checkbox" data-pw="'+k+'"'+(A.includes(k)?"":" checked")+"> "+PW[k]+"</label>").join("")+"</div>":""}
document.addEventListener("change",(e)=>{const i=e.target.closest&&e.target.closest("input[data-pw]");if(!i)return;const A=new Set(pwAus());if(i.checked)A.delete(i.dataset.pw);else A.add(i.dataset.pw);pls.set("u13pushw",[...A].join(",")||null);
  const c=i.closest("#u13pushc")?{k:(window.__vid&&window.__vid.fbKey)||"",ro:"t"}:window.__pushCtx&&window.__pushCtx();if(c&&c.k)pushApi.sync(c)});
const pushMsg=(r)=>r==="denied"?"Benachrichtigungen wurden nicht erlaubt. Du kannst sie in den Einstellungen des Geräts erlauben.":"Das hat nicht geklappt. Bitte später noch einmal versuchen.";
function viewerPush(){
  const ctx=()=>window.__pushCtx&&window.__pushCtx();
  let synced=false;
  const put=()=>{
    const v=document.getElementById("vw2"),c=ctx();if(!v||!c||!c.k||!STANDALONE()||!PUSH_OK())return;
    const hd=v.querySelector(".vh");if(!hd)return;
    if(!synced){synced=true;pushApi.sync(c).then(put)}
    const x=pls.get("u13pushx")||"",later=/^s\d+$/.test(x)&&Date.now()-+x.slice(1)<7*864e5;   /* „Später“: Bitte erst nach 7 Tagen wieder oben */
    const st=pushApi.on()?"an":pushPerm()==="denied"?"zu":x==="1"||later||c.ro==="e"?"aus":"frage",old=document.getElementById("u13push");
    if(old&&old.dataset.st===st)return;if(old)old.remove();
    const el=document.createElement("div");el.id="u13push";el.className="card";el.dataset.st=st;
    if(st==="frage"){el.style.cssText="margin:0 0 14px;border-color:var(--ac,#2563eb)";
      el.innerHTML='<b style="font-size:16px"><i class=sy data-sy=glocke></i> Bitte Benachrichtigungen einschalten</b><p class="note" style="margin:4px 0 8px">Dann bekommst du Bescheid, wenn es einen neuen Clip, einen neuen Hinweis, eine Erinnerung an eine Aufgabe oder eine Antwort vom Trainer gibt, auch wenn die App geschlossen ist. In den Nachrichten stehen keine Namen.</p><div class="bar"><button class="btn" data-pon style="background:var(--ac,#2563eb);color:#fff;border-color:var(--ac,#2563eb);font-weight:600;min-height:44px">Einschalten</button><button class="btn" data-plater style="min-height:44px">Später</button></div><div class="note" style="margin-top:6px">Einschalten geht auch später jederzeit: ganz unten in der App.</div><div class="note warn" data-pm></div>';
      const kf=document.getElementById("kzf");(kf&&kf.parentNode===v?kf:hd).insertAdjacentElement("afterend",el)}
    else{el.style.cssText="margin:14px 0 0";
      el.innerHTML=st==="zu"?'<div class="note"><i class=sy data-sy=glockeaus></i> Benachrichtigungen sind auf diesem Gerät blockiert. Du kannst sie in den Einstellungen des Handys erlauben (iPhone: Einstellungen → Mitteilungen → diese App → Mitteilungen erlauben). Danach die App neu öffnen.</div>'
        :'<div class="bar" style="align-items:center"><span style="flex:1">'+(st==="an"?"<i class=sy data-sy=glocke></i> Benachrichtigungen sind an.":"<i class=sy data-sy=glockeaus></i> Benachrichtigungen sind aus. Hier kannst du sie jederzeit einschalten.")+'</span><button class="btn" '+(st==="an"?"data-poff>Ausschalten":"data-pon>Einschalten")+'</button></div>'+(st==="an"?pwHtml(c):"")+'<div class="note warn" data-pm></div>';
      {const f=v.querySelector(":scope>.vf");if(f)v.insertBefore(el,f);else v.appendChild(el)}}
  };
  document.addEventListener("click",async(e)=>{const t=e.target.closest&&e.target.closest("#u13push button");if(!t)return;const c=ctx();if(!c)return;
    if(t.hasAttribute("data-plater")){pls.set("u13pushx","s"+Date.now());put();return}
    t.disabled=true;
    if(t.hasAttribute("data-poff")){await pushApi.disable(c);put();return}
    let r;try{r=await pushApi.enable(c)}catch(x){r="fehler"}
    if(r!=="ok"){const m=document.querySelector("#u13push [data-pm]");if(m)m.textContent=pushMsg(r);t.disabled=false}
    put()});
  new MutationObserver(put).observe(document.documentElement,{childList:true,subtree:true});put();
}
if(isViewerHash)document.addEventListener("DOMContentLoaded",viewerPush);
/* Trainer: Karte unter Einstellungen → Für mich (nach „Als App installieren“) */
function pushCard(){
  const key=()=>(window.__vid&&window.__vid.fbKey)||"";
  const put=()=>{
    const pp=document.getElementById("etp-p");if(!pp){setTimeout(put,500);return}
    let c=document.getElementById("u13pushc");
    if(!c){c=document.createElement("div");c.className="card";c.id="u13pushc";c.style.display="block";const i=document.getElementById("u13inst");if(i&&i.parentNode===pp)i.insertAdjacentElement("afterend",c);else pp.appendChild(c)}
    const st=!PUSH_OK()?"nein":IOS&&!STANDALONE()?"ios":!key()?"warte":pushApi.on()?"an":pushPerm()==="denied"?"zu":"aus";
    if(c.dataset.st===st)return;c.dataset.st=st;
    c.innerHTML='<h3>Meine Benachrichtigungen</h3>'
      +(st==="nein"?'<p class="note">Dieser Browser kann keine Benachrichtigungen empfangen.</p>'
      :st==="ios"?'<p class="note"><b>Auf dem iPhone und iPad geht das nur in der App vom Home-Bildschirm.</b> Bitte zuerst als App installieren (siehe oben) und dort einschalten.</p>'
      :st==="warte"?'<p class="note">Wird vorbereitet …</p>'
      :st==="zu"?'<p class="note warn">Benachrichtigungen sind auf diesem Gerät blockiert. Bitte in den Einstellungen des Geräts für diese App erlauben.</p>'
      :'<div class="bar" style="align-items:center"><span style="flex:1">'+(st==="an"?"<i class=sy data-sy=glocke></i> Auf diesem Gerät eingeschaltet.":"<i class=sy data-sy=glockeaus></i> Auf diesem Gerät aus.")+'</span><button class="btn" id="u13pushb">'+(st==="an"?"Ausschalten":"Einschalten")+'</button></div>'+(st==="an"?pwHtml({ro:"t"}):"")+'<div class="note warn" id="u13pushm"></div>');
    const b=c.querySelector("#u13pushb");
    if(b)b.onclick=async()=>{b.disabled=true;const cx={k:key(),ro:"t"};let r="ok";
      if(st==="an")await pushApi.disable(cx);else{try{r=await pushApi.enable(cx)}catch(e){r="fehler"}}
      if(r!=="ok"){c.querySelector("#u13pushm").textContent=pushMsg(r);b.disabled=false;return}
      c.dataset.st="";put()};
    if(st==="warte")setTimeout(put,1000);
  };put();
  const syn=()=>{if(!key()){setTimeout(syn,1500);return}pushApi.sync({k:key(),ro:"t"}).then(()=>{const c=document.getElementById("u13pushc");if(c)c.dataset.st="";put()})};if(PUSH_OK())syn();
}
let instEv=null;   /* Installations-Angebot des Browsers (Chrome/Edge/Android), siehe unten */
/* Zugang zu genau einer Kaderplanung: Auswahl „pl:<Planung>:l“ (ansehen) oder „pl:<Planung>:b“ (bearbeiten) */
const accPlans=()=>{const K=window.__kader;return(K&&K.KD&&K.KD.plans)||[]};
const accVal=(r,p)=>r==="planlesen"||r==="planbearb"?"pl:"+p+":"+(r==="planbearb"?"b":"l"):r;
function accOpt(v){const o=[["voll","Voller Zugriff"],["lesen","Nur lesen"],["scout","Nur Scouting"]];
  accPlans().forEach((p)=>{const n=p.name||((p.stufe||"")+" "+(p.saison||""));o.push(["pl:"+p.id+":l","Nur Planung „"+n+"“ ansehen"],["pl:"+p.id+":b","Nur Planung „"+n+"“ bearbeiten"])});
  if(!o.some((x)=>x[0]===v))o.push([v,/^pl:/.test(v)?"Nur eine Planung (gelöscht oder im Archiv)":v]);
  return o.map((x)=>'<option value="'+E(x[0])+'"'+(x[0]===v?" selected":"")+">"+E(x[1])+"</option>").join("")}
const accDoc=(mail,v)=>{const m=/^pl:(.+):([lb])$/.exec(v),d={email:mail,rolle:v,am:new Date().toISOString()};if(m){d.rolle=m[2]==="b"?"planbearb":"planlesen";d.plan=m[1]}return d};
document.addEventListener("u13kplans",()=>{document.querySelectorAll("#u13accr,[data-acr]").forEach((s)=>{s.innerHTML=accOpt(s.value)})});
function cards(){
  const put=()=>{
    const m=document.getElementById("etp-m"),sv=document.getElementById("etp-s");if(!m||!sv){setTimeout(put,500);return}
    if(!document.getElementById("u13acc")){
      const c=document.createElement("div");c.className="card";c.id="u13acc";
      c.innerHTML='<h3>Zugang zur App</h3><p class="note" style="margin-top:0">Wer die App nach der Anmeldung (Google oder E-Mail) öffnen darf. Du und Mathis sind fest eingetragen. Weitere Personen trägst du hier ein. Sie müssen sich mit genau dieser E-Mail-Adresse anmelden und sehen die Mannschafts- und Sicherungs-Einstellungen nicht.</p><p class="note"><b>Voller Zugriff:</b> sehen und ändern wie ein Co-Trainer. <b>Nur lesen:</b> alles ansehen, nichts ändern. <b>Nur Scouting:</b> sieht und bearbeitet nur den Kader (Beobachtungen, Eingang, Spieler), nicht die Mannschaft. <b>Nur Planung … ansehen / bearbeiten:</b> sieht nur diese eine Kaderplanung mit ihren Spielern (auch Beobachtungen und Notizen), sonst nichts.</p><div id="u13accl"></div><div class="bar" style="margin:8px 0 0"><input id="u13acce" type="email" placeholder="E-Mail-Adresse" autocomplete="off" style="flex:1;min-width:200px"><select id="u13accr" aria-label="Zugriff">'+accOpt("voll")+'</select><button class="btn" id="u13acca">Hinzufügen</button></div><div class="note" id="u13accm"></div>';
      {const sa=document.getElementById("esa"),k=sa&&sa.closest(".card");if(k&&k.parentNode===m)k.insertAdjacentElement("afterend",c);else m.appendChild(c)}
      const L=c.querySelector("#u13accl"),M=c.querySelector("#u13accm");
      fs.collection("trainer").onSnapshot((q)=>{const rows=q.docs.map((d)=>({id:d.id,r:(d.data()&&d.data().rolle)||"voll",p:(d.data()&&d.data().plan)||""})).sort((a,b)=>a.id<b.id?-1:1);
        L.innerHTML=rows.length?rows.map((x)=>'<div class="bar" style="margin:4px 0"><span style="flex:1;min-width:0;overflow-wrap:anywhere">'+E(x.id)+'</span><select data-acr="'+E(x.id)+'" aria-label="Zugriff">'+accOpt(accVal(x.r,x.p))+'</select><button class="btn" data-acd="'+E(x.id)+'">Entfernen</button></div>').join(""):'<div class="note">Noch keine weiteren Personen.</div>'},()=>{L.innerHTML='<div class="note">Liste konnte nicht geladen werden.</div>'});
      c.addEventListener("change",async(ev)=>{const r=ev.target.closest&&ev.target.closest("[data-acr]");if(!r)return;
        try{await fs.doc("trainer/"+r.dataset.acr).set(accDoc(r.dataset.acr,r.value));M.className="note";M.textContent="Zugriff geändert. Gilt beim nächsten Öffnen der App durch die Person."}catch(e){M.className="note warn";M.textContent="Das konnte nicht gespeichert werden (nur der Besitzer darf das)."}});
      c.addEventListener("click",async(ev)=>{
        const d=ev.target.closest("[data-acd]");
        if(d){if(!d.dataset.arm){d.dataset.arm="1";d.textContent="Wirklich entfernen?";return}try{await fs.doc("trainer/"+d.dataset.acd).delete();M.className="note";M.textContent="Entfernt. Die Person kommt ab sofort nicht mehr hinein."}catch(e){M.className="note warn";M.textContent="Das konnte nicht gespeichert werden (nur der Besitzer darf das)."}return}
        if(ev.target.id==="u13acca"){const i=c.querySelector("#u13acce"),mail=i.value.trim().toLowerCase();
          if(!/^[^\s@\/]+@[^\s@\/]+\.[^\s@\/]+$/.test(mail)){M.className="note warn";M.textContent="Bitte eine gültige E-Mail-Adresse eintragen.";return}
          try{await fs.doc("trainer/"+mail).set(accDoc(mail,c.querySelector("#u13accr").value));i.value="";M.className="note";M.textContent="Hinzugefügt. Die Person kann sich jetzt anmelden."}catch(e){M.className="note warn";M.textContent="Das konnte nicht gespeichert werden (nur der Besitzer darf das)."}}});
    }
    if(!document.getElementById("u13upd")){
      const c=document.createElement("details");c.className="card";c.id="u13upd";
      c.innerHTML='<summary style="cursor:pointer;font-weight:600">Weiteres</summary><h3 style="margin-top:12px">Update der App einspielen (GitHub)</h3><p class="note" style="margin-top:0">Nur nötig, wenn Claude dir eine neue ZIP-Datei gibt. Löschen musst du nichts: Gleichnamige Dateien werden beim Hochladen ersetzt.</p><ol style="margin:6px 0 6px 20px;padding:0"><li>Neue ZIP-Datei auf dem Computer entpacken.</li><li>Auf github.com das Repository öffnen → <b>Add file</b> → <b>Upload files</b>.</li><li>Alle Dateien aus dem entpackten Ordner in das Fenster ziehen (den <b>Inhalt</b>, nicht den Ordner selbst; <b>index.html</b> muss ganz oben im Repository liegen, nicht in einem Unterordner).</li><li>Unten <b>Commit changes</b> klicken.</li><li>1–3 Minuten warten (Reiter <b>Actions</b>: grüner Haken). Dann die App neu laden, am iPad und Handy gegebenenfalls zweimal.</li><li>Nur wenn Claude es ausdrücklich sagt: <b>firestore.rules</b> in Firebase unter Firestore → Regeln einfügen und <b>Veröffentlichen</b>.</li></ol><p class="note" style="margin-bottom:0">Deine Daten bleiben bei einem Update unverändert.</p>';
      sv.appendChild(c);
    }
  };put();
}
function addSignOut(){
  const put=()=>{if(!document.getElementById("u13css")){const st=document.createElement("style");st.id="u13css";st.textContent=CSS;document.head.appendChild(st)}const t=(!document.body.classList.contains("scoutonly")&&document.getElementById("mebar"))||document.querySelector(".top .note")||document.querySelector(".top");if(!t||document.getElementById("u13out"))return;const b=document.createElement("button");b.id="u13out";b.type="button";b.textContent="Abmelden";b.title=(auth.currentUser&&auth.currentUser.email)||"";b.onclick=()=>signOutClean();t.appendChild(b)};
  if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",put);else put();setTimeout(put,800);
}

/* ---------- Spielerlinks veröffentlichen (verschlüsselte Fächer in „pub“) ---------- */
const CH=600000;
async function publishSnap(snap){
  const keep=new Set(),put=async(id,b)=>{const parts=[];for(let i=0;i<b.length;i+=CH)parts.push(b.slice(i,i+CH));if(!parts.length)parts.push("");
    keep.add(id);await fs.doc("pub/"+id).set({b:parts[0],n:parts.length});
    for(let i=1;i<parts.length;i++){keep.add(id+"~"+i);await fs.doc("pub/"+id+"~"+i).set({b:parts[i]})}};
  for(const pid of Object.keys(snap.p||{}))await put("p_"+pid,snap.p[pid]);
  for(const k of Object.keys(snap.x||{}))await put("x_"+k,snap.x[k]);
  /* Eigentraining-Dateien (auch Videos): Teile zuerst, dann ein kleiner Kopf {b:"",n} – liegt der Kopf da, ist die Datei vollständig.
     So lässt sich „ist online?“ mit einem winzigen Lesezugriff prüfen, ohne die ganze Datei zu laden (Phil 13.11.: Videos). */
  const putF=async(id,b)=>{const parts=[];for(let i=0;i<b.length;i+=CH)parts.push(b.slice(i,i+CH));if(!parts.length)parts.push("");
    for(let i=0;i<parts.length;i++){keep.add(id+"~"+(i+1));await fs.doc("pub/"+id+"~"+(i+1)).set({b:parts[i]})}
    keep.add(id);await fs.doc("pub/"+id).set({b:"",n:parts.length+1});return parts.length+1};
  const kopf=async(id)=>{try{const d=await fs.doc("pub/"+id).get();const x=d.exists?d.data():null;return x&&x.b===""&&(x.n|0)>1?x.n|0:0}catch(e){return 0}};
  const blobOf=async(v)=>{try{return typeof v==="function"?await v():v}catch(e){return null}};
  /* Eigentraining-Dateien: ändern sich nie (neue Datei = neue ID), deshalb nur neue hochladen; Liste mit Teilezahl in linkmeta.
     Überspringen nur, wenn der Kopf online liegt (Fehler 10.11.: Plan beim Spieler nicht ladbar); Dateien im alten Format werden einmal neu hochgeladen. */
  let m0=null;try{const m=await fs.doc("linkmeta/main").get();m0=m.exists?m.data():null}catch(e){}
  const ff={};for(const fid of Object.keys(snap.f||{})){const id="f_"+fid,n=await kopf(id);if(n){ff[fid]=n;keep.add(id);for(let i=1;i<n;i++)keep.add(id+"~"+i);continue}
    const b=await blobOf(snap.f[fid]);if(typeof b!=="string")continue;ff[fid]=await putF(id,b)}
  if(snap.bg){let bg=clean(snap.bg);if(JSON.stringify(bg).length>900000)bg={L:bg.L||"",D:bg.D||"",i:""};keep.add("bg");await fs.doc("pub/bg").set(bg)}
  keep.add("scout");
  /* Alte Fächer aufräumen: die Liste vom letzten Mal steht in linkmeta (die ganze Sammlung nur beim ersten Mal lesen, sie enthält auch alle Dateien) */
  let prev=m0&&Array.isArray(m0.ids)?m0.ids:null;
  if(!prev)prev=(await fs.collection("pub").get()).docs.map((d)=>d.id);
  for(const id of prev)if(!keep.has(id)&&id.slice(0,2)!=="a_")await fs.doc("pub/"+id).delete();
  await fs.doc("linkmeta/main").set({u:snap.u,k:snap.k||{},xk:snap.xk||{},fp:snap.fp||"",fa:snap.fa||"",fs:snap.fs||"",dzs:snap.dzs||"",ok:snap.ok?1:0,ff,ids:[...keep].filter((id)=>id!=="scout")});
}
/* Kurzlinks (Trainer): Passwort-Paket veröffentlichen/entfernen; das geheime Zeichen liegt nur für Trainer lesbar in „aliasauth“ */
if(!isViewerHash&&!isScout)window.__kurzTr={
  async put(aid,o,t){await (dbP||(dbP=start()));await fs.doc("aliasauth/"+aid).set({t});await fs.doc("pub/"+aid).set(o.v===2?{s:"",w:"",v:2,i:o.i,k:o.k}:{s:o.s,w:o.w,v:o.v|0})},
  async del(aid){await (dbP||(dbP=start()));await fs.doc("pub/"+aid).delete();await fs.doc("aliasauth/"+aid).delete()}};
/* Trainer-Ansicht: Stand der veröffentlichten Links (für Statusanzeige und Prüfung) */
window.__webOwnerSnap=function(cb){
  if(!fs){const t=setInterval(()=>{if(fs){clearInterval(t);window.__webOwnerSnap(cb)}},300);return}
  let docs=null,meta=null,tm=null;
  const build=()=>{
    if(docs==null||meta==null)return;
    const raw={};docs.forEach((d)=>{raw[d.id]=d.data()});
    const join=(id)=>{const m=raw[id];if(!m||typeof m.b!=="string")return null;let b=m.b;for(let i=1;i<(m.n||1);i++){const c=raw[id+"~"+i];if(!c)return null;b+=c.b}return b};
    const s={u:meta.u||"",k:meta.k||{},xk:meta.xk||{},fp:meta.fp||"",fa:meta.fa||"",fs:meta.fs||"",dzs:meta.dzs||"",ok:meta.ok|0,p:{},x:{},a:{}};
    s.fh={...fhC};   /* Eigentraining-Dateien, die vollständig online sind */
    Object.keys(raw).forEach((id)=>{if(id.indexOf("~")>=0)return;if(id.slice(0,2)==="a_"){s.a[id]={s:raw[id].s,w:raw[id].w,v:raw[id].v|0};return}if(id.slice(0,2)==="p_"){const b=join(id);if(b)s.p[id.slice(2)]=b}else if(id.slice(0,2)==="x_"){const b=join(id);if(b)s.x[id.slice(2)]=b}});
    window.__webSnapReady=true;cb(s);
  };
  const later=()=>{clearTimeout(tm);tm=setTimeout(build,window.__lkLaeuft?1200:150)/* beim Veröffentlichen kommt jedes Fach einzeln zurück: einmal am Ende auswerten reicht */};
  /* Sparsam (13.11., wegen Videos): nicht die ganze Sammlung „pub“ beobachten (darin liegen alle Dateien), sondern nur die Link-Fächer laut linkmeta
     (je Fach ein Beobachter, damit „Inhalt beschädigt“ weiter auffällt) und die Kurzlink-Fächer einzeln. */
  const own={},al={},alU={},fhC={},ownU={};let bases=[];
  const merge=()=>{docs=Object.keys(own).concat(Object.keys(al)).map((id)=>{const v=own[id]||al[id];return{id,data:()=>v}});later()};
  const one=async(id)=>{try{const s=await fs.doc("pub/"+id).get();return s.exists?s.data():null}catch(e){return null}};
  const syncOwn=()=>{const want=new Set(bases);bases.forEach((id)=>{const d=own[id];for(let i=1;i<((d&&d.n)||1);i++)want.add(id+"~"+i)});
    Object.keys(ownU).forEach((id)=>{if(!want.has(id)){ownU[id]();delete ownU[id];delete own[id]}});
    want.forEach((id)=>{if(ownU[id])return;ownU[id]=fs.doc("pub/"+id).onSnapshot((s)=>{if(s.exists)own[id]=s.data();else delete own[id];syncOwn();merge()},()=>{})});merge()};
  const fetchOwn=async(m)=>{bases=Object.keys(m.k||{}).map((k)=>"p_"+k).concat(Object.keys(m.xk||{}).map((k)=>"x_"+k));syncOwn();
    /* Eigentraining-Dateien: nur der kleine Kopf wird gelesen (altes Format zählt als fehlend und wird beim nächsten Veröffentlichen neu hochgeladen) */
    for(const fid of Object.keys(m.ff||{})){if(fhC[fid])continue;const h=await one("f_"+fid);if(h&&h.b===""&&(h.n|0)>1)fhC[fid]=1}
    merge()};
  const watchA=()=>{const want=new Set(((window.__kzAids&&window.__kzAids())||[]).filter(Boolean));
    Object.keys(alU).forEach((id)=>{if(!want.has(id)){alU[id]();delete alU[id];delete al[id];merge()}});
    want.forEach((id)=>{if(alU[id])return;alU[id]=fs.doc("pub/"+id).onSnapshot((s)=>{if(s.exists)al[id]=s.data();else delete al[id];merge()},()=>{})})};
  watchA();setInterval(watchA,3000);
  let lastU=null;
  fs.doc("linkmeta/main").onSnapshot((s)=>{meta=s.exists?s.data():{};const u=JSON.stringify([meta.u,meta.k,meta.xk,meta.ff]);if(u===lastU){later();return}lastU=u;fetchOwn(meta).catch(()=>{})},()=>{});
};

/* ---------- Konten für Spieler und Eltern ----------
   Spielerlink (#sp/<Schlüssel>): Konto anlegen, ohne Genehmigung mit dem Spieler verknüpft (höchstens 4 Konten je Spieler).
   Mannschaftslink (#mt/<Schlüssel>): Konto anlegen und Anfrage schicken, der Trainer ordnet zu und genehmigt.
   Danach (#konto): Der Schlüssel zum verschlüsselten Spielerstand kommt aus „kkey/<spieler>“ (nur für verknüpfte Konten lesbar),
   die Ansicht ist dieselbe wie beim Spielerlink. Rolle und Name stehen im Konto, „Wer bist du?“ entfällt. */
const mkeyOf=(em)=>String(em||"").toLowerCase().replace(/[.]/g,"_").replace(/@/g,"_at_");
const kEm=()=>(((auth&&auth.currentUser&&auth.currentUser.email)||"")+"").toLowerCase();
const nm2=(s)=>String(s||"").trim().split(/\s+/).filter(Boolean).length>=2;
const kls={get:(k)=>{try{return localStorage.getItem(k)}catch(e){return null}},set:(k,v)=>{try{v==null?localStorage.removeItem(k):localStorage.setItem(k,v)}catch(e){}}};
async function myLinks(){try{const r=await holNah(fs.collection("kverkn").where("email","==",kEm()));if(r.empty&&r.metadata&&r.metadata.fromCache)return null;return r.docs.map((d)=>({id:d.id,...d.data()}))}catch(e){return null}}
/* Neue Konto-Anfrage: Benachrichtigung an die Trainer (ohne Namen) */
const kanfrPush=()=>{fs.doc("pushq/q"+Date.now().toString(36)+Math.random().toString(36).slice(2,6)).set({art:"kanfr",t:Date.now()}).catch(()=>{})};
async function myAnfrage(){try{const s=await fs.doc("kanfr/"+mkeyOf(kEm())).get();return s.exists?s.data():null}catch(e){return null}}
/* Nach einer Trainer-Anmeldung ohne Trainer-Zugang: hat die Person ein Konto als Spieler/Elternteil? */
async function kontoHas(){const l=await myLinks();if(l&&l.length)return true;return!!(await myAnfrage())}
const kSo='<button class="ln" id="u13so" style="margin-top:6px">Abmelden</button>';
function kMsg(title,text,bad){const o=overlay('<div class="ms '+(bad?"er":"ok")+'" style="font-size:16px;font-weight:600">'+E(title)+'</div><p class="sb" style="font-size:14px">'+text+'</p><div class="sb">Angemeldet als <b>'+E(kEm())+'</b></div>'+kSo+'<button class="ln" id="kdel" style="margin:6px 0 0 16px">Konto löschen</button><div class="ms" id="kdm"></div>');
  o.querySelector("#u13so").onclick=()=>signOutClean();
  const d=o.querySelector("#kdel");d.onclick=async()=>{if(!d.dataset.arm){d.dataset.arm="1";d.textContent="Wirklich löschen?";return}
    try{const l=(await myLinks())||[];for(const x of l)await fs.doc("kverkn/"+x.id).delete();try{await fs.doc("kanfr/"+mkeyOf(kEm())).delete()}catch(x){}await auth.currentUser.delete();signOutClean()}
    catch(x){const m=o.querySelector("#kdm");m.className="ms er";m.textContent="Bitte melde dich ab, wieder an und tippe dann noch einmal auf „Konto löschen“."}};
  return new Promise(()=>{})}
/* Warten auf die Freigabe: alle 15 Sekunden (und beim Zurückkehren auf die Seite) nachsehen; sobald der Spieler freigeschaltet ist, geht es automatisch weiter */
let kWaitOn=false;
function kWait(){if(kWaitOn)return;kWaitOn=true;
  const chk=async()=>{try{const l=((await myLinks())||[]).filter((x)=>x.gesperrt!==true);if(!l.length)return;
    const s=await fs.doc("kkey/"+l[0].pid).get();if(s.exists&&s.data()&&s.data().k)location.reload()}catch(e){}};
  setInterval(chk,15000);document.addEventListener("visibilitychange",()=>{if(!document.hidden)chk()})}
/* Wer bist du? Erst Spieler oder Elternteil, danach nur die Namen, die noch fehlen.
   o.sp = Name des Spielers (Spielerlink: Spieler müssen gar nichts eintippen), sonst Mannschaftslink. */
function kForm(o){
  return new Promise((res)=>{
    const sp=o.sp||"",step=(r)=>{
      const kid=!sp&&(r==="eltern"||r==="beide");
      const ov=overlay('<div style="font-size:17px;font-weight:600;margin:0 0 4px">Wer bist du?</div><p class="sb" style="margin-bottom:12px">Angemeldet als&nbsp;<b>'+E(kEm())+'</b></p>'
        +(r?'<div style="margin:0 0 2px;font-weight:600">'+(r==="spieler"?"Ich bin Spieler":r==="beide"?"Beides: "+(sp?E(sp):"Spieler")+" und ich als Elternteil":"Ich bin Elternteil"+(sp?" von "+E(sp):""))+'</div><button class="ln" id="kfz" style="margin:0 0 12px">Auswahl ändern</button>'
          +'<label class="sb" for="kfn" style="display:block;margin:0 0 4px">'+(r==="spieler"?"Dein Vor- und Nachname":"Dein Vor- und Nachname (Elternteil)")+'</label><input id="kfn" maxlength="60" autocomplete="name" placeholder="Vor- und Nachname">'
          +(kid?'<label class="sb" for="kfk" style="display:block;margin:0 0 4px">Vor- und Nachname deines Kindes</label><input id="kfk" maxlength="60" placeholder="Vor- und Nachname des Kindes">':"")
          +'<div class="ms" id="kfm"></div><button class="pr" id="kfgo">'+E(o.btn)+'</button>'
        :'<button class="pr" data-kr="spieler">Ich bin '+(sp?E(sp):"Spieler")+'</button><button data-kr="eltern">Ich bin Elternteil'+(sp?" von "+E(sp):"")+'</button><button data-kr="beide">Beides: '+(sp?E(sp):"Spieler")+' und ich als Elternteil</button>')
        +kSo);
      ov.querySelector("#u13so").onclick=()=>signOutClean();
      ov.querySelectorAll("[data-kr]").forEach((b)=>{b.onclick=()=>{const v=b.dataset.kr;if(v==="spieler"&&sp){res({rolle:"spieler",name:sp,kind:sp});return}step(v)}});
      const z=ov.querySelector("#kfz");if(z)z.onclick=()=>step("");
      const go=ov.querySelector("#kfgo");if(!go)return;const n=ov.querySelector("#kfn");n.focus();
      go.onclick=()=>{const name=n.value.trim(),k=kid?ov.querySelector("#kfk").value.trim():"",m=ov.querySelector("#kfm");
        if(!nm2(name)){m.className="ms er";m.textContent="Bitte Vor- und Nachnamen eintragen.";return}
        if(kid&&!nm2(k)){m.className="ms er";m.textContent="Bitte Vor- und Nachnamen deines Kindes eintragen.";return}
        /* „Beides“: Spieler und Elternteil im selben Konto. Spielerlink: Konto des Spielers mit dem Elternteil als zweiter Person (zw);
           Mannschaftslink: Anfrage als Elternteil, nach der Freigabe kommt der Spieler als zweite Person dazu (u13kzw, siehe kontoStart) */
        if(r==="beide"){res(sp?{rolle:"spieler",name:sp,kind:sp,zw:name}:{rolle:"eltern",name,kind:k,zw:"1"});return}
        res({rolle:r,name,kind:r==="spieler"?name:k})};
    };step("");
  });
}
async function kClaimSp(tok){
  let e=null;try{const s=await fs.doc("spielereinl/"+tok).get();e=s.exists?s.data():null}catch(x){e=null}
  if(!e||e.aktiv!==true)return"bad";
  const kid=e.pid+"~"+mkeyOf(kEm());
  try{const ex=await fs.doc("kverkn/"+kid).get();if(ex.exists)return"ok"}catch(x){}
  const f=await kForm({sp:e.n||"",btn:"Weiter"});
  const zr=fs.doc("kzaehl/"+e.pid);let n=0;
  try{const z=await zr.get();if(z.exists)n=+z.data().n||0}catch(x){}
  if(n>=4)return"voll";
  const b=fs.batch();b.set(fs.doc("kverkn/"+kid),{pid:e.pid,email:kEm(),rolle:f.rolle,name:f.name.slice(0,60),pn:String(e.n||"").slice(0,80),at:new Date().toISOString(),s:tok,...(f.zw?{zw:f.zw.slice(0,60)}:{})});
  if(n)b.update(zr,{n:n+1});else b.set(zr,{n:1});
  try{await b.commit();kls.set("u13kpid",e.pid);kls.set("u13kzwh","1");return"ok"}catch(x){return denied(x)?"voll":"fehler"}
}
async function kAnfrage(tok){
  let e=null;try{const s=await fs.doc("mteinl/"+tok).get();e=s.exists?s.data():null}catch(x){e=null}
  if(!e||e.aktiv!==true)return"bad";
  /* Schon freigeschaltet: direkt ins Menü, keine neue Anfrage (ein weiteres Kind geht über „Einstellungen“) */
  if(((await myLinks())||[]).some((l)=>l.gesperrt!==true))return"drin";
  if(await myAnfrage())return"offen";
  const f=await kForm({btn:"Anfrage senden"});
  try{await fs.doc("kanfr/"+mkeyOf(kEm())).set({email:kEm(),name:f.name.slice(0,60),kind:f.kind.slice(0,60),rolle:f.rolle,at:new Date().toISOString(),s:tok,status:"offen"});kanfrPush();kls.set("u13kzwh","1");if(f.zw)kls.set("u13kzw","1");return"gesendet"}catch(x){return"fehler"}
}
/* Zwei Personen im Konto (Feld zw): Name des Elternteils, wer gerade schaut, Auswahl beim ersten Öffnen und Wechsel oben rechts */
const kEltern=(c)=>c.rolle==="eltern"?c.name:c.zw;
const kVn=(n)=>String(n||"").trim().split(/\s+/)[0];
function kWho(c){return new Promise((res)=>{
  const ov=overlay('<div style="font-size:17px;font-weight:600;margin:0 0 12px">Wer schaut gerade?</div><button class="pr" data-kw="s">'+E(c.pn||"Spieler")+'</button><button data-kw="e">'+E(kEltern(c))+' (Elternteil)</button>'+kSo);
  ov.querySelector("#u13so").onclick=()=>signOutClean();
  ov.querySelectorAll("[data-kw]").forEach((b)=>{b.onclick=()=>res(b.dataset.kw)})})}
function kPick(btn){
  const K=window.__KONTO,c=K.cur;let m=document.getElementById("vkwm");if(m){m.remove();return}
  const r=btn.getBoundingClientRect(),row=(w,n,sub)=>'<button type="button" data-kwp="'+w+'" class="vkwr'+(K.wer===w?" on":"")+'"><span class="vkwa'+(w==="e"?" e":"")+'">'+E(kVn(n).charAt(0).toUpperCase())+'</span><span style="flex:1;min-width:0;text-align:left"><b>'+E(n)+'</b><span class="note" style="display:block;margin:0">'+sub+'</span></span>'+(K.wer===w?'<i class="sy" data-sy="ok"></i>':"")+'</button>';
  m=document.createElement("div");m.id="vkwm";m.className="card";m.style.top=Math.round(r.bottom+8)+"px";m.style.left=Math.max(8,Math.round(r.right-260))+"px";
  m.innerHTML=row("s",c.pn||"Spieler","Spieler")+row("e",kEltern(c),"Elternteil von "+E(kVn(c.pn)));
  document.body.appendChild(m);btn.setAttribute("aria-expanded","true");
  m.onclick=(e)=>{const b=e.target.closest("[data-kwp]");if(!b)return;if(b.dataset.kwp!==K.wer){kls.set("u13kwer."+c.pid,b.dataset.kwp);location.reload()}else{m.remove();btn.setAttribute("aria-expanded","false")}};
  setTimeout(()=>document.addEventListener("click",function f(e){if(m.contains(e.target)||btn.contains(e.target))return;m.remove();btn.setAttribute("aria-expanded","false");document.removeEventListener("click",f)}),0);
}
async function kontoStart(){
  if(!cfgOk()){showSetup();return}
  /* Einladung merken: übersteht Anmeldung, Bestätigungs-E-Mail und Neuladen */
  const tk=H.match(/^#(sp|mt)\/([A-Za-z0-9_-]{16,80})$/);if(tk)kls.set("u13ktok",tk[1]+"/"+tk[2]);
  try{for(const f of["firebase-app-compat.js","firebase-auth-compat.js","firebase-firestore-compat.js"])await loadScript(SDK+f)}
  catch(e){overlay('<div class="ms er">Die Verbindung konnte nicht aufgebaut werden. Bitte die Internetverbindung prüfen und die Seite neu laden.</div>');return}
  fb=window.firebase;fb.initializeApp(CFG);auth=fb.auth();fs=fb.firestore();
  if(SHARED){try{await auth.setPersistence(fb.auth.Auth.Persistence.SESSION)}catch(e){}}
  else try{await fs.enablePersistence({synchronizeTabs:true})}catch(e){}   /* ohne Netz: Verknüpfung und Schlüssel vom Gerät, wie in der Vereins-App */
  let u=await firstUser();
  if(!u){await showLogin();u=auth.currentUser}
  if(needsVerify(u)){try{await u.reload()}catch(e){}u=auth.currentUser;if(needsVerify(u)){await showVerify(u);u=auth.currentUser}}
  window.__webFs=fs;
  const t=(kls.get("u13ktok")||"").split("/");
  if(t[0]==="sp"&&t[1]){const r=await kClaimSp(t[1]);kls.set("u13ktok",null);
    if(r==="bad")await kMsg("Dieser Link gilt nicht mehr.","Der Link wurde erneuert oder beendet. Bitte frag den Trainer nach dem aktuellen Link.",1);
    if(r==="voll")await kMsg("Dieser Link ist schon vergeben.","Pro Spieler können sich höchstens 4 Konten über den Link anmelden. Bitte frag den Trainer, ob er dich freischaltet.",1);
    if(r==="fehler")await kMsg("Das hat nicht geklappt.","Bitte öffne den Link noch einmal. Wenn es wieder nicht geht, frag den Trainer nach einem neuen Link.",1)}
  if(t[0]==="mt"&&t[1]){const r=await kAnfrage(t[1]);kls.set("u13ktok",null);
    if(r==="bad")await kMsg("Dieser Link gilt nicht mehr.","Der Link wurde erneuert oder beendet. Bitte frag den Trainer nach dem aktuellen Link.",1);
    if(r==="fehler")await kMsg("Das hat nicht geklappt.","Bitte öffne den Link noch einmal.",1);
    const l0=(await myLinks())||[];
    if(!l0.length){kWait();await kMsg(r==="gesendet"?"Danke, deine Anfrage ist angekommen.":"Deine Anfrage wartet noch auf den Trainer.","Der Trainer prüft sie und schaltet dich frei. Sobald der Trainer dich freischaltet, geht es hier von allein weiter. Du kannst die Seite auch schließen und später wieder öffnen.");}}
  if(location.hash!=="#konto")try{history.replaceState(null,"",location.pathname+location.search+"#konto")}catch(e){}
  const all=await myLinks();
  if(all===null)return kMsg("Keine Verbindung.","Bitte die Internetverbindung prüfen und die Seite neu laden.",1);
  const act=all.filter((l)=>l.gesperrt!==true);
  if(!act.length){
    if(all.length)return kMsg("Dein Zugang ist gesperrt.","Bitte wende dich an den Trainer.",1);
    if(await myAnfrage()){kWait();return kMsg("Deine Anfrage wartet noch auf den Trainer.","Der Trainer prüft sie und schaltet dich frei. Sobald der Trainer dich freischaltet, geht es hier von allein weiter. Du kannst die Seite auch schließen und später wieder öffnen.")}
    return kMsg("Noch kein Spieler verknüpft.","Bitte öffne den Link, den du vom Trainer bekommen hast (Mannschaftslink oder Spielerlink).",1)}
  const want=kls.get("u13kpid"),cur=act.find((l)=>l.pid===want)||act[0];kls.set("u13kpid",cur.pid);
  let key="";try{const s=await holNah(fs.doc("kkey/"+cur.pid));key=(s.exists&&s.data()&&s.data().k)||""}catch(e){key=""}
  if(!key){kWait();return kMsg("Gleich geht’s los.","Der Trainer hat die Ansicht für "+E(cur.pn||"deinen Spieler")+" noch nicht freigeschaltet. Sobald das passiert ist, geht es hier von allein weiter.")}
  /* Mannschaftslink mit „Beides“: nach der Freigabe kommt der Spieler als zweite Person ins Konto */
  if(kls.get("u13kzw")){if(cur.rolle==="eltern"&&!cur.zw&&cur.pn){try{await fs.doc("kverkn/"+cur.id).update({zw:String(cur.pn).slice(0,60)});cur.zw=String(cur.pn).slice(0,60)}catch(e){}}kls.set("u13kzw",null)}
  /* Spieler und Elternteil im selben Konto: dieses Gerät merkt sich, wer gerade schaut (Wechsel oben rechts in der Ansicht) */
  let wr=cur.rolle==="spieler"?"s":"e";
  if(cur.zw){wr=kls.get("u13kwer."+cur.pid);if(wr!=="s"&&wr!=="e"){wr=await kWho(cur);kls.set("u13kwer."+cur.pid,wr)}}
  kls.set("u13wer."+cur.pid,JSON.stringify(wr==="s"?{r:"s"}:{r:"e",n:kEltern(cur)}));
  window.__KONTO={email:kEm(),links:act,cur,render:kRender,wer:wr,pick:kPick};
  hideOverlay();
  window.__showViewer(cur.pid,key);
}
window.__kontoStart=()=>{kontoStart().catch((e)=>{overlay('<div class="ms er">Das hat nicht geklappt. Bitte die Seite neu laden.</div>')})};
/* Karte „App und Benachrichtigungen“ in den Einstellungen: im Browser die Anleitung zum Speichern als App, in der App der Schalter */
function kNotif(){
  const h='<div class="card" id="kstp" style="margin:0 0 12px"><h3 style="margin-top:0">App und Benachrichtigungen</h3>',was='<div class="note" style="margin:0 0 8px">Mit Benachrichtigungen bekommst du Bescheid bei einem neuen Clip, einem neuen Hinweis, einer Erinnerung an eine Aufgabe oder einer Antwort vom Trainer, auch wenn die App geschlossen ist. In den Nachrichten stehen keine Namen.</div>';
  if(STANDALONE()){
    if(!PUSH_OK())return h+'<div class="note">Die App ist auf diesem Gerät eingerichtet. Benachrichtigungen gehen auf diesem Gerät leider nicht.</div></div>';
    if(pushPerm()==="denied")return h+'<div class="note" style="margin:0 0 6px"><i class=sy data-sy=ok></i> Die App ist auf diesem Gerät eingerichtet.</div><div class="note"><i class=sy data-sy=glockeaus></i> Benachrichtigungen sind auf diesem Gerät blockiert. Du kannst sie in den Einstellungen des Handys erlauben (iPhone: Einstellungen → Mitteilungen → diese App → Mitteilungen erlauben). Danach die App neu öffnen.</div></div>';
    const on=pushApi.on(),pc=window.__pushCtx&&window.__pushCtx();
    return h+'<div class="note" style="margin:0 0 6px"><i class=sy data-sy=ok></i> Die App ist auf diesem Gerät eingerichtet.</div>'+was+'<div class="bar" style="align-items:center;margin:0"><span style="flex:1">'+(on?"<i class=sy data-sy=glocke></i> Benachrichtigungen sind an.":"<i class=sy data-sy=glockeaus></i> Benachrichtigungen sind aus.")+'</span><button class="btn" data-ks="'+(on?"poff":"pon")+'"'+(on?"":' style="background:var(--ac,#2563eb);color:#fff;border-color:var(--ac,#2563eb);font-weight:600"')+'>'+(on?"Ausschalten":"Einschalten")+'</button></div>'+(on&&pc?pwHtml(pc):"")+'</div>';
  }
  const dev=IOS?"ios":/Android/i.test(navigator.userAgent)?"android":"pc",ol=(k)=>'<ol style="margin:4px 0 6px 20px;padding:0">'+VSTEP[k].slice(1).map((t)=>"<li>"+t+"</li>").join("")+"</ol>";
  return '<details class="card" id="kstp" style="margin:0 0 12px"><summary style="cursor:pointer;font-weight:600">App und Benachrichtigungen einrichten</summary>'+was+'<div style="font-weight:600;margin:6px 0 2px">1. Seite als App speichern</div>'+(instEv?'<button class="btn" data-ks="inst" style="margin:4px 0 6px">App jetzt installieren</button>':"")
    +ol(dev)+'<details style="margin:0 0 6px"><summary class="note" style="cursor:pointer">Anleitung für andere Geräte</summary>'+["ios","android","pc"].filter((k)=>k!==dev).map((k)=>'<b style="font-size:13px">'+VSTEP[k][0]+'</b>'+ol(k)).join("")+'</details>'
    +'<div style="font-weight:600;margin:6px 0 2px">2. Benachrichtigungen einschalten</div><div class="note">Die App auf dem Startbildschirm öffnen, einmal mit deinem Konto anmelden und hier unter <b>Einstellungen</b> auf <b>Einschalten</b> tippen. Auf dem iPhone geht das nur in der App, nicht im Browser.</div></details>';
}
/* Reiter „Einstellungen“ in der Konto-Ansicht */
const KS={msg:"",bad:false,arm:"",anf:undefined,r:"",n:null,ed:false,zw:false};   /* r, n: gewählte Rolle und eingetippter Name, bis gespeichert; ed: „Ändern“ offen; zw: Feld „Elternteil hinzufügen“ offen */
function kRender(el){
  const K=window.__KONTO;if(!K||!el)return;const c=K.cur,rr=KS.r||c.rolle,sp=rr==="spieler";
  if(KS.anf===undefined){KS.anf=null;myAnfrage().then((a)=>{KS.anf=a||false;kRender(el)})}
  const radio=(v,t)=>'<label style="display:flex;gap:8px;align-items:center;margin:4px 0"><input type="radio" name="krl" value="'+v+'"'+(rr===v?" checked":"")+'>'+t+'</label>';
  /* Wer nutzt das Konto: eine Person (wie bisher, „Ändern“ öffnet Spieler/Elternteil und Name) oder Spieler und Elternteil zusammen (zw) */
  const pr=(w,n,sub,btn)=>'<div class="vd-row" style="gap:10px;align-items:center"><span class="vkwa'+(w==="e"?" e":"")+'">'+E(kVn(n).charAt(0).toUpperCase())+'</span><div style="flex:1;min-width:0"><b>'+E(n)+'</b><div class="note">'+sub+'</div></div>'+btn+'</div>';
  const pSp=pr("s",c.pn||"Spieler","Spieler",""),pEl=(btn)=>pr("e",kEltern(c),"Elternteil"+(c.pn?" von "+E(kVn(c.pn)):""),btn);
  el.innerHTML='<div class="card" style="margin:0 0 12px"><h3 style="margin-top:0">Dein Konto</h3><div class="note">Angemeldet als <b>'+E(K.email)+'</b></div>'
    +'<div style="margin:10px 0 4px;font-weight:600">Wer nutzt dieses Konto?</div>'
    +(c.zw?(c.rolle==="spieler"?pSp+pEl('<button class="btn" data-ks="zwrm">'+(KS.arm==="zwrm"?"Wirklich entfernen?":"Entfernen")+'</button>'):pEl("")+pr("s",c.pn||"Spieler","Spieler",'<button class="btn" data-ks="zwrm">'+(KS.arm==="zwrm"?"Wirklich entfernen?":"Entfernen")+'</button>'))
      :(c.rolle==="spieler"?pr("s",c.pn||"Spieler","Spieler",KS.ed?"":'<button class="btn" data-ks="ed">Ändern</button>'):pEl(KS.ed?"":'<button class="btn" data-ks="ed">Ändern</button>'))
       +(KS.ed?'<div style="margin:10px 0 4px;font-weight:600">Ich bin</div>'+radio("spieler",(c.pn?E(c.pn):"der Spieler")+" selbst")+radio("eltern","Elternteil"+(c.pn?" von "+E(c.pn):""))
         +'<div id="kstn"'+(sp?" hidden":"")+'><label class="note" for="kstni">Dein Vor- und Nachname</label><input id="kstni" maxlength="60" autocomplete="name" value="'+E(KS.n!=null?KS.n:c.rolle==="spieler"?"":c.name)+'" style="width:100%;box-sizing:border-box;margin-top:2px"></div>'
         +'<div class="bar" style="margin:10px 0 0"><button class="btn" data-ks="edx">Abbrechen</button><button class="btn" data-ks="save">Speichern</button></div>'
        :KS.zw?'<div style="margin-top:10px"><b>Elternteil hinzufügen</b><label class="note" for="kstz" style="display:block;margin:6px 0 2px">Vor- und Nachname des Elternteils</label><input id="kstz" maxlength="60" autocomplete="name" style="width:100%;box-sizing:border-box"><div class="bar" style="margin:8px 0 0"><button class="btn" data-ks="zwx">Abbrechen</button><button class="btn" data-ks="zwok" style="background:var(--ac);color:#fff;border-color:var(--ac);font-weight:600">Hinzufügen</button></div></div>'
        :'<div class="bar" style="margin:10px 0 0"><button class="btn" data-ks="zw">'+(c.rolle==="spieler"?"+ Elternteil hinzufügen":"+ "+E(kVn(c.pn)||"Spieler")+" als Spieler hinzufügen")+'</button></div>'))
    +'</div>'
    +(K.links.length>1?'<div class="card" style="margin:0 0 12px"><h3 style="margin-top:0">Deine Spieler</h3>'
    +K.links.map((l)=>'<div class="vd-row"><div style="flex:1;min-width:0"><b>'+E(l.pn||"Spieler")+'</b><div class="note">'+(l.zw?"als Spieler und Elternteil":l.rolle==="spieler"?"als Spieler":"als Elternteil")+'</div></div>'+(l.pid===c.pid?'<span class="note">wird gerade angezeigt</span>':'<button class="btn" data-ks="go" data-pid="'+E(l.pid)+'">Anzeigen</button>')+'</div>').join("")+"</div>":"")
    +'<details class="card" style="margin:0 0 12px"'+(KS.anf?" open":"")+'><summary style="cursor:pointer;font-weight:600">Weiteres Kind hinzufügen</summary>'
    +(KS.anf?'<div class="note" style="margin-top:4px">Deine Anfrage für <b>'+E(KS.anf.kind)+'</b> wartet auf den Trainer.</div>'
      :KS.anf===null?'<div class="note">Wird geladen …</div>'
      :'<div class="note" style="margin:2px 0 6px">Der Trainer bekommt eine Anfrage und schaltet das Kind frei.</div><input id="kstk" maxlength="60" placeholder="Vor- und Nachname des Kindes" style="width:100%;box-sizing:border-box"><div class="bar" style="margin:8px 0 0"><button class="btn" data-ks="kid">Anfrage senden</button></div>')
    +'</details>'
    +kNotif()
    +'<div class="card" style="margin:0 0 12px"><div class="bar" style="margin:0"><button class="btn" data-ks="out">Abmelden</button><button class="btn" data-ks="del" style="color:var(--r)">'+(KS.arm==="del"?"Wirklich löschen? Dann ist alles weg.":"Konto löschen")+'</button></div></div>'
    +'<div class="note'+(KS.bad?" warn":"")+'" id="kstm" role="status">'+E(KS.msg)+'</div>';
  el.querySelectorAll('[name="krl"]').forEach((r)=>{r.onchange=()=>{if(r.checked)KS.r=r.value;el.querySelector("#kstn").hidden=KS.r==="spieler"}});
  const ni=el.querySelector("#kstni");if(ni)ni.oninput=(ev)=>{KS.n=ev.target.value};
  el.onclick=async(ev)=>{const b=ev.target.closest&&ev.target.closest("[data-ks]");if(!b)return;const k=b.dataset.ks,say=(t,bad)=>{KS.msg=t;KS.bad=!!bad;kRender(el)};
    if(k!=="del"&&k!=="zwrm")KS.arm="";
    if(k==="ed"||k==="edx"){KS.ed=k==="ed";KS.r="";KS.n=null;KS.msg="";kRender(el);return}
    /* Zweite Person: Elternteil (Name nötig) bzw. der Spieler selbst (Name ist bekannt); dieses Gerät bleibt bei der Person, die gerade schaut */
    if(k==="zw"){if(c.rolle==="spieler"){KS.zw=true;KS.msg="";kRender(el);const i=el.querySelector("#kstz");if(i)i.focus();return}
      try{await fs.doc("kverkn/"+c.id).update({zw:String(c.pn||"Spieler").slice(0,60)});kls.set("u13kwer."+c.pid,"e");location.reload()}catch(x){say("Das hat nicht geklappt. Bitte später noch einmal versuchen.",1)}return}
    if(k==="zwx"){KS.zw=false;KS.msg="";kRender(el);return}
    if(k==="zwok"){const n=el.querySelector("#kstz").value.trim();if(!nm2(n)){say("Bitte Vor- und Nachnamen des Elternteils eintragen.",1);return}
      try{await fs.doc("kverkn/"+c.id).update({zw:n.slice(0,60)});kls.set("u13kwer."+c.pid,"s");location.reload()}catch(x){say("Das hat nicht geklappt. Bitte später noch einmal versuchen.",1)}return}
    if(k==="zwrm"){if(KS.arm!=="zwrm"){KS.arm="zwrm";kRender(el);return}KS.arm="";
      try{await fs.doc("kverkn/"+c.id).update({zw:""});kls.set("u13kwer."+c.pid,null);location.reload()}catch(x){say("Das hat nicht geklappt. Bitte später noch einmal versuchen.",1)}return}
    if(k==="save"){const r=(el.querySelector('[name="krl"]:checked')||{}).value||c.rolle,n=r==="spieler"?(c.rolle==="spieler"?c.name:(c.pn||c.name)):el.querySelector("#kstni").value.trim();
      if(r==="eltern"&&!nm2(n)){say("Bitte deinen Vor- und Nachnamen eintragen.",1);return}
      try{await fs.doc("kverkn/"+c.id).update({name:n.slice(0,60),rolle:r});kls.set("u13wer."+c.pid,JSON.stringify(r==="spieler"?{r:"s"}:{r:"e",n}));KS.msg="";location.reload()}catch(x){say("Das hat nicht geklappt. Bitte später noch einmal versuchen.",1)}return}
    if(k==="go"){kls.set("u13kpid",b.dataset.pid);location.reload();return}
    if(k==="inst"){const e2=instEv;if(!e2)return;instEv=null;try{await e2.prompt()}catch(x){}kRender(el);return}
    if(k==="pon"||k==="poff"){const pc=window.__pushCtx&&window.__pushCtx();if(!pc)return;b.disabled=true;
      if(k==="poff"){await pushApi.disable(pc);say("Benachrichtigungen sind aus.");return}
      let r;try{r=await pushApi.enable(pc)}catch(x){r="fehler"}
      if(r==="ok")say("Benachrichtigungen sind an.");else say(pushMsg(r),1);return}
    if(k==="kid"){const n=el.querySelector("#kstk").value.trim();if(!nm2(n)){say("Bitte Vor- und Nachnamen des Kindes eintragen.",1);return}
      const a={email:K.email,name:String(c.rolle==="spieler"?c.pn||c.name:c.name).slice(0,60),kind:n.slice(0,60),rolle:"eltern",at:new Date().toISOString(),via:c.pid,status:"offen"};
      try{await fs.doc("kanfr/"+mkeyOf(K.email)).set(a);kanfrPush();KS.anf=a;say("Anfrage gesendet. Der Trainer schaltet das Kind frei.")}catch(x){say("Das hat nicht geklappt. Bitte später noch einmal versuchen.",1)}return}
    if(k==="out"){signOutClean();return}
    if(k==="del"){if(KS.arm!=="del"){KS.arm="del";kRender(el);return}KS.arm="";
      try{const l=(await myLinks())||[];for(const x of l)await fs.doc("kverkn/"+x.id).delete();try{await fs.doc("kanfr/"+mkeyOf(K.email)).delete()}catch(x){}}catch(x){say("Das hat nicht geklappt. Bitte später noch einmal versuchen.",1);return}
      try{await auth.currentUser.delete();signOutClean()}
      catch(x){say("Deine Verbindungen zu den Spielern sind gelöscht. Um auch das Konto selbst zu löschen, melde dich bitte ab, wieder an und tippe noch einmal auf „Konto löschen“.",1)}
      return}
  };
}

/* ---------- Schnittstelle zur App ---------- */
let dbP=null;
window.claude={use:async function(name){
  if(name==="db")return isScout?scoutDb:isViewerHash?null:(dbP||(dbP=start()));
  if(name==="downloads")return isViewerHash?null:{save:nativeSave};
  if(name==="artifact")return isViewerHash?null:{publish:async(snap)=>{await (dbP||(dbP=start()));return publishSnap(snap)}};
  return null;
}};

/* ---------- Offline-Start (Service Worker) und Installation ---------- */
window.addEventListener("beforeinstallprompt",(e)=>{e.preventDefault();instEv=e;window.dispatchEvent(new Event("u13inst"))});
window.addEventListener("appinstalled",()=>{instEv=null;const b=document.getElementById("u13instb");if(b)b.style.display="none"});
if("serviceWorker" in navigator&&/^https:|^http:\/\/localhost/.test(location.protocol+"//"+location.hostname)){window.addEventListener("load",()=>{navigator.serviceWorker.register("sw.js").catch(()=>{})});
  /* Neue Fassung: die App startet vom Gerät, sw.js holt Neues im Hintergrund. Ist etwas Neues da, erscheint für Trainer ein kleiner Hinweis; antippen lädt neu.
     Links für Spieler und Eltern bekommen die neue Fassung einfach beim nächsten Öffnen. */
  const SW=navigator.serviceWorker,VK=document.documentElement.dataset.v||"";let ts=0;
  const frag=()=>{const c=SW.controller;if(!c||!VK)return;ts=Date.now();try{c.postMessage({u13check:VK})}catch(e){}};
  if(SW.addEventListener){
    window.addEventListener("load",()=>setTimeout(frag,1500));
    SW.addEventListener("controllerchange",()=>setTimeout(frag,1500));
    document.addEventListener("visibilitychange",()=>{if(!document.hidden&&Date.now()-ts>6e5)frag()});
    SW.addEventListener("message",(e)=>{if(!e.data||!e.data.u13neu||isViewerHash||isScout||document.getElementById("u13neu"))return;
      const b=document.createElement("button");b.type="button";b.id="u13neu";b.textContent="Neue Version · antippen";b.onclick=()=>{b.disabled=true;location.reload()};document.body.appendChild(b)})}}
})();


/* ---------- Zurück-Wischen (iPhone) und Zurück-Taste (Android) wie in anderen Apps ----------
   Zurück schließt zuerst ein offenes Fenster oder Menü, sonst geht es eine Seite zurück. Auf der ersten Seite verlässt Zurück die App. */
(function(){
  const W=window,H=W.history;if(!H||!H.pushState)return;
  let curK=null,ovPushed=false,ignore=0,busy=false;
  /* Fremde replaceState(null, …) (Adresse aufräumen) sollen den gemerkten Seitenstand nicht löschen */
  {const oR=H.replaceState.bind(H);H.replaceState=function(s,t,u){if(s==null&&H.state&&H.state.u13k)s=H.state;return oR(s,t,u)}}
  const vis=(e)=>{if(!e||e.hidden)return false;const s=getComputedStyle(e);return s.display!=="none"&&s.visibility!=="hidden"};
  const sheets=()=>[...document.querySelectorAll(".mobsheet")].filter(vis);
  const SKIP=/^(SCRIPT|STYLE|LINK|META|TITLE|NAV|TEMPLATE)$/;
  const ovs=()=>{const app=document.querySelector("body > .app");const c=[...document.body.children].concat(app?[...app.children]:[]);
    return c.filter((e)=>{if(SKIP.test(e.tagName)||e.id==="u13demo"||e.id==="vnav"||e.classList.contains("mobsheet"))return false;if(e.hidden)return false;
      const s=getComputedStyle(e);if(s.position!=="fixed"||s.display==="none"||s.visibility==="hidden")return false;const r=e.getBoundingClientRect();if(!(r.width>=W.innerWidth*0.9&&r.height>=W.innerHeight*0.85))return false;return!(e.querySelector&&e.querySelector("#li,#u13so"))})};
  const open=()=>sheets().length>0||ovs().length>0;
  const key=()=>{const vt=document.querySelector("#vtab button.on[data-v]");if(vt&&vis(vt.parentElement))return "l:"+vt.dataset.v;
    const V=W.__V;if(V&&V.cur)return "v:"+V.cur;
    const b=document.querySelector("body > .app > nav button[data-s].on")||document.querySelector("nav button[data-s].on");return b?"s:"+b.dataset.s:""};
  const go=(k)=>{const t=k.slice(0,1),v=k.slice(2),V=W.__V;
    if(t==="l"){const b=document.querySelector('#vtab button[data-v="'+v+'"]');if(b)b.click();return}
    if(t==="v"){if(V&&V.open)V.open(v);return}
    if(V&&V.cur&&V.app){V.app(v);return}
    const b=document.querySelector('body > .app > nav button[data-s="'+v+'"]')||document.querySelector('nav button[data-s="'+v+'"]');if(b)b.click()};
  const closeTop=()=>{const sh=sheets();if(sh.length){sh.forEach((x)=>{x.hidden=true});return true}
    const o=ovs();if(!o.length)return false;const el=o[o.length-1];
    (el.querySelector(":focus")||el).dispatchEvent(new KeyboardEvent("keydown",{key:"Escape",bubbles:true,cancelable:true}));
    if(ovs().indexOf(el)<0)return true;
    const btn=[...el.querySelectorAll("button,[role=button]")].find((b)=>vis(b)&&/^(✕|×|schließen|fenster schließen|abbrechen|zurück|fertig)$/i.test((b.getAttribute("aria-label")||b.textContent||"").trim()));
    if(btn)btn.click();return true};
  W.addEventListener("popstate",(e)=>{if(ignore){ignore--;return}const st=e.state||{};busy=true;
    try{if(closeTop()){ovPushed=false;if(!(st.u13k===curK&&!st.ov))H.pushState({u13k:curK},"");return}
      if(st.u13k&&st.u13k!==curK){go(st.u13k);curK=st.u13k}}finally{setTimeout(()=>{busy=false},80)}});
  const tick=()=>{if(busy||Date.now()-lastKey<1200)return;const k=key();if(!k)return;
    if(curK===null){curK=k;H.replaceState({u13k:k},"");return}
    const o=open();
    if(k!==curK){curK=k;if(ovPushed&&H.state&&H.state.ov)H.replaceState({u13k:k},"");else H.pushState({u13k:k},"");ovPushed=false}
    if(o&&!ovPushed){H.pushState({u13k:curK,ov:1},"");ovPushed=true}
    else if(!o&&ovPushed){ovPushed=false;if(H.state&&H.state.ov){ignore++;H.back()}}};
  /* Beim Tippen nicht prüfen: die Prüfung zwingt den Browser jedes Mal, die Seite neu zu vermessen (Ruckeln in Safari) */
  let lastKey=0;document.addEventListener("keydown",()=>{lastKey=Date.now()},true);document.addEventListener("input",()=>{lastKey=Date.now()},true);
  setInterval(tick,250);
  document.addEventListener("click",()=>{setTimeout(tick,60)},true);
})();
/*v:b3e073637a3d*/
