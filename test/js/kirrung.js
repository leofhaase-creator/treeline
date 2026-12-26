'use strict';
// ===================== Kirrung (Update 12/2026) =====================
// - Futter bestellen an der Palette im Anbau hinter dem Schlachthaus (E / Knopf): Schlachtreste gratis (Bütt), Mais, Futterrüben, Apfeltrester, Heu, Salzleckstein.
//   Alle Sorten im selben Sack-Modell, oben ein Etikett mit dem Inhalt. Gekaufte Ware liegt hinter der Hütte beim Anbau.
// - Tragen von Hand: 1 Sack oder 1 Bütt (langsamer gehen). Quad: 4 Säcke ODER 1 volle Bütt, Ladung sichtbar.
// - Kirrung vor Kanzel 1 (Kanzel Dickung, 34 m vor der Kanzel – näher verdeckt die Brüstung die Schale, mittig im Blick): Futterschale + Salzleckstein am Pfahl; Säcke stellt man daneben auf den Boden (keine Palette an der Kirrung – Palette nur am Schlachthaus).
//   Wild frisst mit dem Kopf in der Schale (feste Fressplätze an der Schale). Neues Futter ersetzt den alten Inhalt.
//   Höchstens 4 Säcke (oder Inhalt einer Bütt). Füllstand sichtbar, sinkt, wenn Wild frisst. Haltbarkeit je Sorte (Spieltage), danach wirkungslos.
//   Volle Kirrung lockt mehr Wild an, passend zur Sorte.
// Spielstand: eigenes Feld s.kirrung (fehlt in alten Ständen → leer). Einziger globaler Name: KIRRUNG.
const KIRRUNG=(()=>{
// Wirkung: ++ = 1 · + = .6 · o = .3 · – = .05
const ARTEN={
  reste:{name:'Schlachtreste',kurz:'SCHLACHTRESTE',preis:0,tage:2,butt:true,farbe:'#7c2219',w:{fuchs:1,sau:1,reh:.05,rot:.05,dam:.05}},
  mais:{name:'Mais',kurz:'MAIS',preis:40,tage:10,farbe:'#e3b11f',w:{sau:1,rot:.6,dam:.6,reh:.3}},
  rueben:{name:'Futterrüben',kurz:'FUTTERRÜBEN',preis:30,tage:7,farbe:'#d7b27a',w:{rot:1,dam:1,reh:.6,sau:.6}},
  trester:{name:'Apfeltrester / Obst',kurz:'APFELTRESTER',preis:25,tage:3,farbe:'#b9532c',w:{reh:1,dam:1,sau:.6}},
  heu:{name:'Heu',kurz:'HEU',preis:20,tage:14,farbe:'#b9b46a',w:{rot:.6,dam:.6,reh:.3}},
  salz:{name:'Salzleckstein',kurz:'SALZLECKSTEIN',preis:35,tage:0,farbe:'#e9e4df',w:{reh:.6,rot:.6,dam:.6}}};
const REIHE=['reste','mais','rueben','trester','heu','salz'];
const WILD={reh:'Reh',rot:'Rotwild',dam:'Damwild',sau:'Sauen',fuchs:'Fuchs'};
const K={kanzel:0,dist:34,cap:4,ware:[],carry:null,ql:[],trog:[],salz:false,last:null,next:1,ov:null,
  // Lagerplätze hinter der Hütte (Lodge-Koordinaten), Palette im Anbau
  // Ware liegt offen auf einer Palette hinter der Hütte (8 Plätze, 2 Reihen); alte Plätze (bis 08.12.) werden beim Laden auf die Palette umgezogen
  plaetze:[[23.65,-2.65],[24.3,-2.65],[24.95,-2.65],[25.6,-2.65],[23.65,-1.55],[24.3,-1.55],[24.95,-1.55],[25.6,-1.55]],
  altPlaetze:[[24.2,-3.4],[25.3,-3.4],[24.2,-2.3],[25.3,-2.3],[24.2,-1.2],[25.3,-1.2],[24.2,-.1],[25.3,-.1]],
  lager:{x:24.62,z:-2.1,w:2.75,d:2.15,h:.145},palette:[20.5,-1.9],
  // Abstellplatz für Säcke an der Kirrung (links neben der Schale, Kirrungs-Koordinaten: x quer, z zur Kanzel hin): 4 Plätze direkt auf dem Boden, keine Palette
  ablage:{x:-2.5,z:.5,h:0,slots:[[-.3,-.3,0],[.3,-.3,0],[-.3,.3,0],[.3,.3,0]]},
  trogM:{hl:1.1,hw:.3,top:.38},qs:'h',stellen:[],stellenDaten:{},tab:'futter',orderTabs:null,orderExtra:null,orderKlick:null,salzTage:30,
  essen:{sau:.012,rot:.01,dam:.008,reh:.004,fuchs:.004},   // Einheiten (Sack) je Tier und Spielminute
  hinter:1.2,                                               // ohne Zuschauer: Einheiten je Spieltag
  ARTEN,REIHE,WILD};
const now=()=>typeof wkNow==='function'?wkNow():0;
const L=()=>ISLE.lodge;
const lw=(lx,lz)=>({x:L().x+lx,z:L().z+lz});
function artOf(kk){if(!kk)return null;if(/^dam/.test(kk))return 'dam';if(kk==='fuchs')return 'fuchs';
  if(['rehbock','ricke','kitz','schmalreh'].includes(kk))return 'reh';if(['hirsch','alttier','kalb','schmaltier'].includes(kk))return 'rot';
  if(['keiler','bache','ueberl','frischling'].includes(kk))return 'sau';const k=typeof KINDS!=='undefined'&&KINDS[kk];return k?(k.body==='sau'?'sau':k.body==='reh'?'reh':k.body==='fuchs'?'fuchs':'rot'):null}
const GRP_ART={rehbock:'reh',ricke:'reh',hirsch:'rot',alttier:'rot',damtier:'dam',damhirsch:'dam',bache:'sau',ueberl:'sau',keiler:'sau',fuchs:'fuchs'};
const abgelaufen=it=>it.art!=='salz'&&it.bis!=null&&it.bis<=now();
function restTage(it){if(it.art==='salz')return 'dauerhaft';const d=(it.bis-now())/1440;return d<=0?'abgelaufen':d<1?'noch '+Math.max(1,Math.round(d*24))+' Std.':'noch '+(Math.round(d*10)/10).toString().replace('.',',')+' Tage'}
function itName(it){return it.art==='reste'?'Bütt Schlachtreste':ARTEN[it.art].name+'-Sack'}
// ---------- Kirrung: Lage ----------
// Mehrere Futterstellen (Bauen 12/2026): Stelle 0 = Kirrung an der Kanzel (Grundzustand in K/S), weitere Stellen = gebaute Futterschalen/Salzlecken (K.stellen).
// mit(st,fn) lädt eine gebaute Stelle in K/S, führt fn aus und schreibt zurück – so nutzen alle Stellen dieselbe Logik.
let CUR=null;
const sid=()=>CUR?CUR.id:'k0';
function mit(st,fn){if(!st||st===CUR)return fn();const alt={trog:K.trog,salz:K.salz,last:K.last,trogM:K.trogM,kir:S.kir,inhalt:S.inhalt,reste:S.reste,salzM:S.salzM,kipp:S.kipp,cur:CUR};
  K.trog=st.trog;K.salz=st.salz;K.last=st.last;K.trogM=st.trogM||K.trogM;S.kir=st.S.kir||null;S.inhalt=st.S.inhalt||null;S.reste=st.S.reste||null;S.salzM=st.S.salzM||null;S.kipp=st.S.kipp||null;CUR=st;
  try{return fn()}finally{st.trog=K.trog;st.salz=K.salz;st.last=K.last;st.S.kipp=S.kipp;
    K.trog=alt.trog;K.salz=alt.salz;K.last=alt.last;K.trogM=alt.trogM;S.kir=alt.kir;S.inhalt=alt.inhalt;S.reste=alt.reste;S.salzM=alt.salzM;S.kipp=alt.kipp;CUR=alt.cur}}
const alsText=t=>String(t).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;');   // Name eines Hochsitzes kann vom Spieler stammen (Testordner)
function stelleName(){return CUR?CUR.name:'Kirrung · '+ISLE.kanz[K.kanzel].name}
const typ=()=>CUR?CUR.typ:'kirrung';
function stelle(){if(CUR){const y=CUR.yaw;return {x:CUR.x,z:CUR.z,yaw:y,r:{x:Math.cos(y),z:-Math.sin(y)}}}const k=ISLE.kanz[K.kanzel],f={x:-Math.sin(k.yaw),z:-Math.cos(k.yaw)};const x=k.x+f.x*K.dist,z=k.z+f.z*K.dist;return {x,z,yaw:k.yaw,r:{x:Math.cos(k.yaw),z:-Math.sin(k.yaw)}}}
// Kirrungs-Koordinaten → Welt (lx quer, lz zur Kanzel hin)
function kw(lx,lz){const st=stelle(),fx=Math.sin(st.yaw),fz=Math.cos(st.yaw);return {x:st.x+st.r.x*lx+fx*lz,z:st.z+st.r.z*lx+fz*lz}}
// Wirkung, wenn man in der Nähe sitzt (Kanzel oder gebauter Hochsitz, bis 200 m); Stelle 0 wie bisher an ihrer Kanzel
function amSitz(){const z=typeof isleSeatZone==='function'?isleSeatZone():null;if(!z)return false;if(!CUR&&ISLE.cur===K.kanzel&&!(typeof BAU!=='undefined'&&BAU.sitz))return true;
  const st=stelle();return Math.hypot((z.kx||0)-st.x,(z.kz||0)-st.z)<200}
// Stelle, deren Wirkung gerade zählt: die nächste wirksame (sonst Stelle 0)
function aktivSt(){let best=null,bd=1e9;const z=typeof isleSeatZone==='function'?isleSeatZone():null;if(!z)return null;
  if(amSitz()){const st=stelle();best='k0';bd=Math.hypot((z.kx||0)-st.x,(z.kz||0)-st.z)}
  for(const s of K.stellen){if(!s.S.kir)continue;mit(s,()=>{if(amSitz()){const st=stelle(),d=Math.hypot((z.kx||0)-st.x,(z.kz||0)-st.z);if(d<bd){bd=d;best=s}}})}
  return best==='k0'?null:best}
const mitAktiv=fn=>{const s=aktivSt();return s?mit(s,fn):fn()}
function menge(){return K.trog.reduce((s,p)=>s+p.menge,0)}
function resteMenge(){return K.trog.reduce((s,p)=>s+(p.art==='reste'?p.menge:0),0)}
// Wirkung je Wildart 0…1 (volle Kirrung der passenden Sorte = 1), Salzleckstein dauerhaft
function wirkung(){const e={reh:0,rot:0,dam:0,sau:0,fuchs:0};
  for(const p of K.trog)for(const a in e)e[a]+=p.menge*(ARTEN[p.art].w[a]||0)/K.cap;
  if(K.salz){const sf=typ()==='salz'?.75:.18;for(const a in e)e[a]+=sf*(ARTEN.salz.w[a]||0)}
  for(const a in e)e[a]=Math.min(1,e[a]);return e}
const wort=v=>v>=.75?'sehr stark':v>=.45?'mittel':v>=.2?'schwach':v>.02?'kaum':'–';
// ---------- Modelle ----------
const M={sack:null,trog:null,pfahl:null,ready:false};
function laden(){if(M.loading)return;M.loading=true;
  Promise.all(['futtersack','futtertrog','pfahl'].map(n=>typeof wkGlb==='function'?wkGlb(n):Promise.resolve(null))).then(([s,t,p])=>{M.sack=s;M.trog=t;M.pfahl=p;M.ready=true;K.dirty=true})}
function etikett(art){const A=ARTEN[art],c=document.createElement('canvas');c.width=256;c.height=148;const x=c.getContext&&c.getContext('2d');
  if(x){x.fillStyle='#f3ead6';x.fillRect(0,0,256,148);x.fillStyle=A.farbe;x.fillRect(0,0,256,34);x.fillRect(0,124,256,24);
    x.fillStyle='#2a1d12';x.font='bold '+(A.kurz.length>10?30:40)+'px sans-serif';x.textAlign='center';x.textBaseline='middle';x.fillText(A.kurz,128,80);
    x.fillStyle='#fff';x.font='bold 20px sans-serif';x.fillText('TREELINE FUTTER',128,18)}
  const t=new THREE.CanvasTexture(c);if(THREE.sRGBEncoding)t.encoding=THREE.sRGBEncoding;return t}
const ETI={};
function sackMesh(art){const G=new THREE.Group();
  if(M.sack){const m=M.sack.clone(true);m.updateMatrixWorld(true);const b=new THREE.Box3().setFromObject(m),sz=b.getSize(new THREE.Vector3());
    const s=.78/Math.max(sz.x,sz.z);m.scale.multiplyScalar(s);if(sz.z>sz.x)m.rotation.y=Math.PI/2;m.updateMatrixWorld(true);const b2=new THREE.Box3().setFromObject(m);
    m.position.set(-(b2.min.x+b2.max.x)/2,-b2.min.y,-(b2.min.z+b2.max.z)/2);G.add(m);G.userData.h=b2.max.y-b2.min.y}
  else{const m=new THREE.Mesh(new THREE.BoxGeometry(.78,.15,.45),new THREE.MeshStandardMaterial({color:0xcbb68e,roughness:.95}));m.position.y=.075;G.add(m);G.userData.h=.15}
  const e=new THREE.Mesh(new THREE.PlaneGeometry(.36,.21),new THREE.MeshStandardMaterial({map:ETI[art]||(ETI[art]=etikett(art)),roughness:.8}));
  e.rotation.x=-Math.PI/2;e.position.y=G.userData.h+.006;G.add(e);G.userData.art=art;return G}
// Schlachtreste: einzelne Stücke (Fleischfetzen, Knochen, Fett) als drei InstancedMeshes – leicht
const RST={geo:[new THREE.IcosahedronGeometry(.065,0),new THREE.CylinderGeometry(.018,.022,.22,5),new THREE.DodecahedronGeometry(.045,0)],
  mat:[new THREE.MeshStandardMaterial({color:0x8c2118,roughness:.5,emissive:0x0c0101}),new THREE.MeshStandardMaterial({color:0xe9e0c8,roughness:.7}),new THREE.MeshStandardMaterial({color:0xf0dcb0,roughness:.55})]};
function resteStuecke(n,rx,rz,seed){const G=new THREE.Group();let sd=seed||1;const rnd=()=>{sd=(sd*16807)%2147483647;return sd/2147483647};
  const anz=[Math.ceil(n*.55),Math.round(n*.2),Math.round(n*.25)],m=new THREE.Matrix4(),q=new THREE.Quaternion(),e=new THREE.Euler(),v=new THREE.Vector3(),sc=new THREE.Vector3();
  anz.forEach((k,t)=>{if(k<1)return;const im=new THREE.InstancedMesh(RST.geo[t],RST.mat[t],k);
    for(let i=0;i<k;i++){const a=rnd()*6.283,r=Math.sqrt(rnd());v.set(Math.cos(a)*r*rx,rnd()*.05,Math.sin(a)*r*rz);e.set(rnd()*3,rnd()*6.3,t===1?1.45+rnd()*.3:rnd()*3);q.setFromEuler(e);
      const g=.75+rnd()*.6;if(t===0)sc.set(g*1.5,g*.55,g*1.1);else if(t===1)sc.set(g,g*(.8+rnd()*.5),g);else sc.set(g*1.2,g*.7,g);m.compose(v,q,sc);im.setMatrixAt(i,m)}
    im.castShadow=true;G.add(im)});return G}
const BUTT_M=new THREE.MeshStandardMaterial({color:0x3e5560,roughness:.55});
function buttMesh(it){const G=new THREE.Group();
  const w=new THREE.Mesh(new THREE.CylinderGeometry(.34,.28,.5,18,1,true),BUTT_M);w.position.y=.25;w.material.side=THREE.DoubleSide;G.add(w);
  const bo=new THREE.Mesh(new THREE.CircleGeometry(.28,18),BUTT_M);bo.rotation.x=-Math.PI/2;bo.position.y=.01;G.add(bo);
  const r=new THREE.Mesh(new THREE.TorusGeometry(.34,.018,6,24),BUTT_M);r.rotation.x=Math.PI/2;r.position.y=.5;G.add(r);
  for(const s of [-1,1]){const h=new THREE.Mesh(new THREE.TorusGeometry(.07,.015,5,10,Math.PI),BUTT_M);h.position.set(s*.35,.45,0);h.rotation.y=Math.PI/2;G.add(h)}
  // Inhalt: dunkler Grund mit einzelnen Stücken obendrauf
  const inh=new THREE.Group(),bd=new THREE.Mesh(new THREE.CircleGeometry(.3,18),new THREE.MeshStandardMaterial({color:0x4a1410,roughness:.6}));bd.rotation.x=-Math.PI/2;inh.add(bd);inh.add(resteStuecke(16,.24,.24,7));G.add(inh);
  G.userData.inh=inh;buttFill(G,it);G.userData.h=.5;return G}
function buttFill(G,it){const f=Math.max(0,Math.min(1,(it?it.menge:4)/4)),inh=G.userData.inh;if(!inh)return;inh.visible=f>.02;inh.position.y=.06+.42*f;inh.scale.setScalar(.82+.18*f)}
const itMesh=it=>ARTEN[it.art].butt?buttMesh(it):sackMesh(it.art);
// ---------- Szene: Palette, Ware, Kirrung, Quad-Ladung ----------
const S={pal:null,ware:new Map(),kir:null,inhalt:null,salzM:null,quad:null};
const HOLZ=new THREE.MeshStandardMaterial({color:0xa98a5e,roughness:.95});
function palette(w,d){const G=new THREE.Group(),bx=(a,b,c,x,y,z)=>{const m=new THREE.Mesh(new THREE.BoxGeometry(a,b,c),HOLZ);m.position.set(x,y,z);m.castShadow=m.receiveShadow=true;G.add(m)};
  for(const z of [-d/2+.05,0,d/2-.05])bx(w,.08,.1,0,.04,z);const n=Math.max(3,Math.round(w/.24));for(let i=0;i<n;i++)bx(.14,.025,d,-w/2+.07+i*(w-.14)/(n-1),.092,0);return G}
function baue(){if(CUR||typeof isleG==='undefined'||!ISLE.lodge||!M.ready)return;
  if(!S.pal&&typeof WK!=='undefined'&&WK.ext){// Palette mit zwei Säcken und Bestellzettel im Anbau
    const G=new THREE.Group(),p=lw(K.palette[0],K.palette[1]);G.position.set(p.x,heightAt(p.x,p.z),p.z);isleG.add(G);S.pal=G;
    const holz=new THREE.MeshStandardMaterial({color:0xa98a5e,roughness:.95});const bx=(w,h,d,x,y,z)=>{const b=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),holz);b.position.set(x,y,z);b.castShadow=b.receiveShadow=true;G.add(b)};
    for(const z of [-.5,0,.5])bx(1.2,.08,.1,0,.04,z);for(const x of [-.5,-.25,0,.25,.5])bx(.14,.025,1.1,x,.092,0);
    for(const [art,y] of [['mais',.105],['heu',.27]]){const s=sackMesh(art);s.position.set(0,y,0);s.rotation.y=Math.PI/2+(art==='heu'?.12:0);G.add(s)}
    const z=new THREE.Mesh(new THREE.PlaneGeometry(.42,.3),new THREE.MeshBasicMaterial({map:signTex(['BESTELLEN','E / Knopf'],384,272,'#f3ead6','#2a1d12')}));z.position.set(.62,.9,0);z.rotation.y=Math.PI/2;G.add(z);
    const st=new THREE.Mesh(new THREE.BoxGeometry(.04,.9,.04),holz);st.position.set(.62,.45,-.18);G.add(st)}
  if(!S.lager&&typeof WK!=='undefined'&&WK.ext){// große Palette hinter der Hütte: hier liegt die gekaufte Ware offen sichtbar
    const L=K.lager,p=lw(L.x,L.z),G=new THREE.Group();G.position.set(p.x,heightAt(p.x,p.z),p.z);isleG.add(G);S.lager=G;G.add(palette(L.w,L.d));
    const z=new THREE.Mesh(new THREE.PlaneGeometry(.5,.3),new THREE.MeshBasicMaterial({map:signTex(['WARE','Futter abholen'],384,230,'#f3ead6','#2a1d12')}));z.position.set(L.w/2+.12,.95,0);z.rotation.y=Math.PI/2;G.add(z);
    const st=new THREE.Mesh(new THREE.BoxGeometry(.04,.95,.04),HOLZ);st.position.set(L.w/2+.12,.47,-.2);G.add(st)}
  if(!S.kir){const st=stelle(),G=new THREE.Group();G.position.set(st.x,heightAt(st.x,st.z),st.z);G.rotation.y=st.yaw;isleG.add(G);S.kir=G;
    // Futterschale (Trog), quer zur Kanzel
    if(M.trog){const t=M.trog.clone(true);G.add(t);t.updateMatrixWorld(true);const b=new THREE.Box3().setFromObject(t);if(isFinite(b.min.x)){K.trogM={hl:Math.max(.4,(b.max.x-b.min.x)/2),hw:Math.max(.15,(b.max.z-b.min.z)/2),top:Math.max(.2,b.max.y-b.min.y)}}}else{const t=new THREE.Mesh(new THREE.BoxGeometry(2.4,.38,.78),new THREE.MeshStandardMaterial({color:0x6b5232,roughness:.9}));t.position.y=.19;G.add(t)}
    const T=K.trogM;S.inhalt=new THREE.Mesh(new THREE.BoxGeometry(Math.max(.5,T.hl*2-.3),1,Math.max(.2,T.hw*2-.26)),new THREE.MeshStandardMaterial({color:0xe3b11f,roughness:.9}));S.inhalt.visible=false;G.add(S.inhalt);
    S.reste=new THREE.Group();G.add(S.reste);
    // Pfahl mit Salzleckstein rechts daneben
    const P=new THREE.Group();P.position.set(2.1,0,.3);G.add(P);
    if(M.pfahl){const p=M.pfahl.clone(true);p.updateMatrixWorld(true);const b=new THREE.Box3().setFromObject(p),h=b.max.y-b.min.y,s=1.25/h;p.scale.multiplyScalar(s);p.updateMatrixWorld(true);
      const b2=new THREE.Box3().setFromObject(p);p.position.set(-(b2.min.x+b2.max.x)/2,-b2.min.y,-(b2.min.z+b2.max.z)/2);P.add(p)}
    else{const p=new THREE.Mesh(new THREE.CylinderGeometry(.08,.1,1.25,8),new THREE.MeshStandardMaterial({color:0x6b5232,roughness:.95}));p.position.y=.62;P.add(p)}
    S.salzM=new THREE.Mesh(new THREE.BoxGeometry(.24,.14,.18),new THREE.MeshStandardMaterial({color:0xece6e1,roughness:.7}));S.salzM.position.set(0,1.32,0);P.add(S.salzM);
    K.dirty=true}}
function sync(){if(!S.kir)return;bodenAblage();syncStelle();for(const st of K.stellen)if(st.S.kir)mit(st,syncStelle);syncWare()}
function syncStelle(){
  // Inhalt der Schale: Höhe nach Füllstand, Farbe nach Mischung
  if(!S.inhalt||!S.reste){if(S.salzM)S.salzM.visible=!!K.salz;return}
  const m=menge(),f=Math.min(1,m/K.cap);S.inhalt.visible=f>.01;
  const rm=resteMenge();
  if(f>.01){S.inhalt.scale.y=(.04+.24*f)*(1-.55*rm/m);S.inhalt.position.y=.1+S.inhalt.scale.y/2;const c=new THREE.Color(0,0,0),rest=m-rm;
    if(rest>.01)for(const p of K.trog){if(p.art!=='reste')c.add(new THREE.Color(ARTEN[p.art].farbe).multiplyScalar(p.menge/rest))}else c.set(0x2c0c09);S.inhalt.material.color.copy(c)}
  // Schlachtreste: einzelne Stücke obenauf (Anzahl nach Menge)
  const nR=rm>.02?Math.round(8+22*Math.min(1,rm/K.cap)):0;if(S.reste.userData.n!==nR){while(S.reste.children.length)S.reste.remove(S.reste.children[0]);S.reste.userData.n=nR;
    if(nR){const T=K.trogM;S.reste.add(resteStuecke(nR,Math.max(.3,T.hl-.3),Math.max(.1,T.hw-.16),11))}}
  if(nR)S.reste.position.y=f>.01?S.inhalt.position.y+S.inhalt.scale.y/2-.02:.1;
  if(S.salzM)S.salzM.visible=!!K.salz}
function syncWare(){
  // Ware hinter der Hütte
  const ids=new Set(K.ware.map(w=>w.id));for(const [id,g] of S.ware)if(!ids.has(id)){isleG.remove(g);S.ware.delete(id)}
  for(const w of K.ware){let g=S.ware.get(w.id);if(!g||g.userData.mr!==M.ready){if(g)isleG.remove(g);g=itMesh(w);g.userData.mr=M.ready;isleG.add(g);S.ware.set(w.id,g)}
    g.position.set(w.x,heightAt(w.x,w.z)+(w.h||0),w.z);g.rotation.y=w.ry||0;if(ARTEN[w.art].butt)buttFill(g,w)}
  quadSync()}
// Quad-Ladung: Futter liegt auf EINER Ladefläche (hinten oder vorne, K.qs), die andere bleibt frei für Wild
function quadSync(){if(typeof FZ==='undefined')return;
  const Q=FZQ,QL=K.ql.filter(i=>(i.fz||'quad')==='quad');
  if(Q.g){if(!S.quad){S.quad=new THREE.Group();S.quad.userData.key=''}
  if(S.quad.parent!==Q.g)Q.g.add(S.quad);
  const key=QL.map(i=>i.id+':'+i.art+':'+Math.round(i.menge*10)).join(',')+'|'+M.ready+'|'+K.qs;if(S.quad.userData.key!==key){S.quad.userData.key=key;
  while(S.quad.children.length)S.quad.remove(S.quad.children[0]);
  const v=K.qs==='v',y0=v?.87:.95,z0=v?-.78:.71;
  QL.forEach((it,i)=>{const g=itMesh(it);if(ARTEN[it.art].butt){g.position.set(0,y0,z0);S.quad.add(g);return}
    const h=g.userData.h||.15;if(v){g.rotation.y=0;g.position.set(0,y0+i*h*.85,z0)}else{g.rotation.y=Math.PI/2;g.position.set(i%2?.23:-.23,y0+Math.floor(i/2)*h*.85,z0)}S.quad.add(g)})}}
  // Carry/Truck: Säcke zu zweit auf einem Platz, Bütt allein (Plätze aus fzBelegung, js/vehicle.js)
  for(const f of FZ.list){if(f.id==='quad'||!f.g)continue;const g=fzLadeGruppe(f,'futter'),B=fzBelegung(f),L=K.ql.filter(i=>i.fz===f.id);
    const key=L.map(i=>i.id+':'+i.art+':'+Math.round(i.menge*10)+':'+B.pos.get(i).slot).join(',')+'|'+M.ready;if(g.userData.key===key)continue;g.userData.key=key;
    while(g.children.length)g.remove(g.children[0]);
    for(const it of L){const p=B.pos.get(it),m=itMesh(it),sp=fzSlotPos(f,p.slot);if(ARTEN[it.art].butt)m.position.copy(sp);else{m.rotation.y=Math.PI/2;m.position.set(sp.x+(p.sub?.25:-.25),sp.y,sp.z)}g.add(m)}}}
// ---------- Bestellen ----------
function freierPlatz(){return lagerPlatz()}
function bestellen(art){const A=ARTEN[art];if(!A)return;const p=freierPlatz();
  if(!p){msg('Die Palette hinter der Hütte ist voll (8 Plätze) – erst etwas abholen',3);return false}
  if(A.preis>0){shopLoad();if(SH.money<A.preis){msg('Nicht genug Geld für '+A.name+' ('+fmtD(A.preis)+')',2.6);return false}earn(-A.preis)}
  const t=now(),it={id:'f'+Date.now().toString(36)+(K.next++),art,menge:A.butt?4:1,kauf:t,bis:A.tage?t+A.tage*1440:null,x:p.x,z:p.z,h:p.h,ry:Math.PI/2+R(-.08,.08)};
  K.ware.push(it);K.dirty=true;msg((A.butt?'Bütt mit Schlachtresten (gratis)':A.name+(art==='salz'?'':'-Sack')+' · −'+fmtD(A.preis))+' – liegt auf der Palette hinter der Hütte',2.8);saveSoon('futter');return true}
// ---------- Tragen / Ablegen / Quad ----------
// Fahrzeuge (12/2026): Quad wie bisher (eine Seite für Futter); Carry/Truck: Ladefläche mit Plätzen, 2 Säcke oder 1 Bütt je Platz. Es zählt das nächste gekaufte Fahrzeug (fzCur).
function quadNah(d){if(typeof FZ==='undefined')return false;const f=fzCur();return f.ready&&f.owned&&!FZ.driving&&fzDist(f,PL.x,PL.z)<=d}
const FQ=()=>typeof fzCur==='function'?fzCur():{id:'quad',t:{auf:'aufs Quad',vom:'vom Quad',der:'Das Quad',name:'Quad',plaetze:0}};
const QLf=()=>{const id=FQ().id;return K.ql.filter(i=>(i.fz||'quad')===id)};
const aufDem=()=>FQ().t.auf.replace(/^auf(s| den)/,'auf dem');
// freie Ladefläche fürs Futter: liegt schon Futter, dieselbe Seite; sonst hinten, wenn dort kein Wild liegt, sonst vorne
function quadSeite(){const QL=K.ql.filter(i=>(i.fz||'quad')==='quad');if(QL.length)return K.qs;const L=typeof WK!=='undefined'&&WK.ql?WK.ql.filter(x=>(x.fz||'quad')==='quad'):[];const h=L.some(x=>x.qpos!=='v'),v=L.some(x=>x.qpos==='v');return !h?'h':!v?'v':null}
function quadPasst(it){const f=FQ();if(typeof BAU!=='undefined'&&BAU.holzAuf(f.id))return f.t.der+' hat Holz geladen – erst abladen';if(f.id!=='quad')return fzPlatz(f,ARTEN[it.art].butt?'butt':'sack')?null:f.t.der+' ist voll ('+f.t.plaetze+' Plätze)';
  const QL=K.ql.filter(i=>(i.fz||'quad')==='quad');
  if(!quadSeite())return 'Auf dem Quad liegt vorne und hinten Wild – erst am Schlachthaus abladen';
  if(QL.some(i=>ARTEN[i.art].butt))return 'Auf dem Quad steht schon eine Bütt';
  if(ARTEN[it.art].butt){if(QL.length)return 'Die Bütt passt nur aufs leere Quad';if(it.menge<3.95)return 'Nur eine volle Bütt kommt aufs Quad';return null}
  if(QL.length>=4)return 'Das Quad ist voll (4 Säcke)';return null}
function aufnehmen(it){if(K.carry){msg('Du trägst schon etwas',2);return}if(typeof WK!=='undefined'&&WK.carry){msg('Du trägst schon ein Stück Wild',2);return}
  const i=K.ware.indexOf(it);if(i>=0)K.ware.splice(i,1);it.ort='trag';K.carry=it;K.dirty=true;hud();msg(itName(it)+' aufgenommen – du gehst langsamer',2.2);saveSoon('tragen')}
// freie Plätze: Ablage an der Kirrung (unten zuerst, oben nur auf einem Sack) und Palette hinter der Hütte
function belegt(p){return K.ware.some(w=>Math.hypot(w.x-p.x,w.z-p.z)<.25&&Math.abs((w.h||0)-p.h)<.1)}
function ablagePlatz(it){const A=K.ablage,st=stelle(),bt=ARTEN[it.art].butt;
  for(const [dx,dz,lag] of A.slots){const p=kw(A.x+dx,A.z+dz);p.h=A.h+(lag?.15:0);p.ry=st.yaw+(bt?0:Math.PI/2);if(belegt(p))continue;
    if(lag){const u=K.ware.find(w=>Math.hypot(w.x-p.x,w.z-p.z)<.25&&Math.abs((w.h||0)-A.h)<.05);if(!u||bt||ARTEN[u.art].butt)continue}
    else if(bt){const o={x:p.x,z:p.z,h:A.h+.15};if(belegt(o))continue}
    return p}return null}
function lagerPlatz(){for(const [lx,lz] of K.plaetze){const p=lw(lx,lz);p.h=K.lager.h;p.ry=Math.PI/2;if(!belegt(p))return p}return null}
function nahAblage(d){const A=K.ablage,p=kw(A.x,A.z);return Math.hypot(p.x-PL.x,p.z-PL.z)<d}
function nahLager(d){const p=lw(K.lager.x,K.lager.z);return Math.hypot(p.x-PL.x,p.z-PL.z)<d}
function ablegen(){const it=K.carry;if(!it)return;K.carry=null;let p=null,wo='';
  if(nahAblage(3.2)){p=ablagePlatz(it);wo=p?' neben der Schale':''}else if(nahLager(3.4)){p=lagerPlatz();wo=p?' auf die Palette':''}
  if(p){it.x=p.x;it.z=p.z;it.h=p.h;it.ry=p.ry+R(-.08,.08)}else{it.x=PL.x-Math.sin(yaw)*1.1;it.z=PL.z-Math.cos(yaw)*1.1;it.h=0;it.ry=yaw+Math.PI/2}
  it.ort='ware';K.ware.push(it);K.dirty=true;hud();msg(itName(it)+wo+' abgelegt',1.6);saveSoon('ablegen')}
function aufsQuad(it,vonHand){const w=quadPasst(it);if(w){const f=FQ();
    // Liste 3: Holz auf dem Fahrzeug → fragen, ob es hier abgeladen werden soll
    if(typeof BAU!=='undefined'&&BAU.holzAuf(f.id)&&typeof STEU!=='undefined'&&STEU.frage){STEU.frage('Ladung ablegen?',f.t.der+' hat Holz geladen ('+BAU.ladung(f.id)+'). Futter geht erst, wenn es abgeladen ist.',[['Nein',null],['Holz abladen, Futter laden',()=>{BAU.abladen(f);if(!BAU.holzAuf(f.id))aufsQuad(it,vonHand)}]]);return false}
    msg(w,2.6);return false}
  if(vonHand)K.carry=null;else{const i=K.ware.indexOf(it);if(i>=0)K.ware.splice(i,1)}
  const f=FQ();it.fz=f.id;
  if(f.id==='quad'){if(!K.ql.some(i=>(i.fz||'quad')==='quad'))K.qs=quadSeite()||'h';
    it.ort='quad';K.ql.push(it);const n=QLf().length;K.dirty=true;hud();msg(itName(it)+(K.qs==='v'?' vorne':' hinten')+' aufs Quad geladen ('+n+(ARTEN[it.art].butt?'':'/4')+')',2.2);saveSoon('quad');return true}
  it.ort='quad';K.ql.push(it);K.dirty=true;hud();const B=fzBelegung(f);msg(itName(it)+' '+f.t.auf+' geladen (Platz '+B.used+'/'+f.t.plaetze+')',2.2);saveSoon('quad');return true}
function vomQuad(){if(K.carry||(typeof WK!=='undefined'&&WK.carry)){msg('Du trägst schon etwas',2);return}const L=QLf(),it=L[L.length-1];if(!it)return;K.ql.splice(K.ql.indexOf(it),1);it.ort='trag';delete it.fz;K.carry=it;K.dirty=true;hud();msg(itName(it)+' '+FQ().t.vom+' genommen',1.8);saveSoon('quad')}
// ---------- Einfüllen ----------
function passtHin(it){const T=typ();if(T==='salz'&&it.art!=='salz')return 'An die Salzlecke gehört nur ein Salzleckstein';if(T==='schale'&&it.art==='salz')return 'Den Salzleckstein setzt du auf eine Salzlecke (Pfahl)';return null}
function einfuellen(it){const t=now();{const w=passtHin(it);if(w){msg(w,2.6);return false}}
  if(abgelaufen(it)){it.menge=0;msg(itName(it)+' war abgelaufen – entsorgt (keine Wirkung mehr)',3);return true}
  if(it.art==='salz'){if(K.salz){msg('Am Pfahl liegt schon ein Salzleckstein',2.4);return false}K.salz=true;it.menge=0;K.dirty=true;if(CUR){CUR.salzBis=t+K.salzTage*1440;msg('Salzleckstein aufgesetzt – hält '+K.salzTage+' Spieltage',2.6)}else msg('Salzleckstein auf den Pfahl gesetzt – wirkt dauerhaft',2.6);return true}
  // neues Futter ersetzt den alten Inhalt komplett (alte Sorte und Haltbarkeit weg); was auf diesem Gang schon eingefüllt wurde (letzte 30 Spielminuten), bleibt
  const alt=K.trog.filter(p=>!(p.ein!=null&&t>=p.ein&&t-p.ein<30));const ersetzt=alt.some(p=>p.menge>.05);if(alt.length)K.trog=K.trog.filter(p=>!alt.includes(p));
  const frei=K.cap-menge();if(frei<.05){msg('Die Kirrung ist voll (4 Säcke)',2.4);return false}
  const m=Math.min(frei,it.menge);it.menge-=m;
  let p=K.trog.find(q=>q.art===it.art&&Math.abs((q.bis||0)-(it.bis||0))<60);if(p){p.menge+=m;p.ein=t}else K.trog.push({art:it.art,menge:m,bis:it.bis,ein:t});
  if(ARTEN[it.art].butt)kippen(it.menge<=.05);
  K.dirty=true;msg((CUR?CUR.name+': ':'')+ARTEN[it.art].name+(ARTEN[it.art].butt?' in die Schale gekippt':' eingefüllt')+(ersetzt?' – alter Inhalt ersetzt':'')+(it.menge>.05?' – Rest bleibt '+(ARTEN[it.art].butt?'in der Bütt':'im Sack'):'')+' · Füllstand '+Math.round(menge()/K.cap*100)+' %',2.8);return true}
// Bütt an der Schale auskippen (kurze Animation, danach verschwindet die leere Bütt)
function kippen(leer){if(!S.kir)return;const g=buttMesh({menge:4}),T=K.trogM;g.position.set(0,T.top*.6,-T.hw-.42);S.kir.add(g);const t0=performance.now();
  if(S.kipp)S.kir.remove(S.kipp);S.kipp=g;
  (function an(){const u=Math.min(1,(performance.now()-t0)/1600);if(S.kipp!==g)return;
    const k=u<.45?u/.45:u<.75?1:1-(u-.75)/.25;g.rotation.x=1.9*Math.sin(k*Math.PI/2);g.position.y=T.top*.6+.25*Math.sin(k*Math.PI/2);buttFill(g,{menge:4*(1-Math.min(1,u/.6))});
    if(u<1)requestAnimationFrame(an);else{S.kir.remove(g);S.kipp=null}})()}
function fuellenHand(){const it=K.carry;if(!it)return;einfuellen(it);if(it.menge<=.05){K.carry=null}hud();saveSoon('kirrung')}
function fuellenQuad(){let n=0;for(const it of QLf()){if(passtHin(it))continue;if(menge()>=K.cap-.05&&it.art!=='salz'&&!abgelaufen(it))break;const ok=einfuellen(it);if(ok)n++;if(it.menge<=.05)K.ql.splice(K.ql.indexOf(it),1)}
  K.dirty=true;if(n)msg(n+(n>1?' Ladungen':' Ladung')+' eingefüllt · Füllstand '+Math.round(menge()/K.cap*100)+' %'+(QLf().length?' · Rest bleibt '+aufDem():''),3);saveSoon('kirrung')}
// ---------- Fressen, Haltbarkeit ----------
function fressen(art,ein){// aus der Portion mit der stärksten Wirkung für diese Wildart
  let rest=ein;const L=K.trog.filter(p=>(ARTEN[p.art].w[art]||0)>=.2).sort((a,b)=>(ARTEN[b.art].w[art]||0)-(ARTEN[a.art].w[art]||0));
  for(const p of L){const m=Math.min(p.menge,rest);p.menge-=m;rest-=m;if(rest<=0)break}
  K.trog=K.trog.filter(p=>p.menge>.002);return ein-rest}
function tick(dt){if(!started||typeof isIsle!=='function'||!isIsle()||!ISLE.lodge)return;
  if(!M.loading)laden();baue();
  const t=now();tickStelle(dt,t);for(const st of K.stellen)if(st.S.kir)mit(st,()=>tickStelle(dt,t));
  // Ablegen-Knopf: Ziel anzeigen
  if(K.carry){const b=$('krgDropB'),t=nahAblage(3.2)?'Neben die Schale':nahLager(3.4)?'Auf die Palette':'Ablegen';if(b&&b.textContent!==t)b.textContent=t}
  if(K.dirty){K.dirty=false;sync()}else quadSync()
  // Kirrung zieht Wild schneller nach (Lichtung nicht lange leer)
  if(typeof WLICHT!=='undefined')mitAktiv(()=>{const f=amSitz()?Math.min(1,Math.max(menge()/K.cap,K.salz&&typ()==='salz'?.5:0)):0;WLICHT.leerMax=25-13*f})}
function tickStelle(dt,t){if(K.last==null)K.last=t;const dm=t-K.last;
  // Salzleckstein an der Salzlecke nutzt sich ab
  if(CUR&&K.salz&&CUR.salzBis!=null&&CUR.salzBis<=t){K.salz=false;CUR.salzBis=null;K.dirty=true}
  if(dm>0){K.last=t;const v=menge();
    K.trog=K.trog.filter(p=>p.bis==null||p.bis>t);
    // ohne Zuschauer frisst das Wild nebenher (nachts mehr)
    if(!amSitz()&&dm<60*24*30){let r=K.hinter/1440*Math.min(dm,1440*20);const e=wirkung(),best=Math.max(e.reh,e.rot,e.dam,e.sau,e.fuchs);if(best>0)for(const a of ['sau','rot','dam','reh','fuchs']){if(r<=0)break;r-=fressen(a,r*e[a]/Math.max(.01,e.sau+e.rot+e.dam+e.reh+e.fuchs))}}
    if(Math.abs(menge()-v)>.005)K.dirty=true}
  // sichtbares Fressen an der Schale: feste Fressplätze, Kopf in der Schale
  if(S.kir){fressPlaetze(dt);const gm=dt*(typeof TD_RATE==='function'?TD_RATE():.13);
    for(const a of animals){if(!a||!a.krgFrisst||a.krgSt!==sid())continue;const art=artOf(a.kk);if(art&&fressen(art,(K.essen[art]||.005)*gm)>0)K.dirty=true}}}
// ---------- Fressplätze: Wild steht an der Schale, Kopf in der Schale ----------
// Plätze in Kirrungs-Koordinaten: [Kopf x, Kopf z, Richtung Körper→Kopf x, z]; zuerst an den Enden (breit zur Kanzel), dann hinten, dann vorn
function plaetzeF(){if(typ()==='salz')return [[0,-.2,0,1],[0,.2,0,-1],[-.2,0,1,0],[.2,0,-1,0]];const T=K.trogM,e=Math.max(.2,T.hl-.2),q=Math.min(.6,T.hl*.5);return [[-e,0,1,0],[e,0,-1,0],[-q,-.05,0,1],[q,-.05,0,1],[-q,.05,0,-1],[q,.05,0,-1]]}
const _hv=new THREE.Vector3();
function kopf(a){const h=a.glb&&a.glb.head?a.glb.head:(a.hd&&a.hd.getWorldPosition?a.hd:null);if(h){h.getWorldPosition(_hv);return {x:_hv.x,z:_hv.z}}
  const r=a.g.rotation.y;return {x:a.g.position.x+Math.sin(r)*.8*(a.s||1),z:a.g.position.z+Math.cos(r)*.8*(a.s||1)}}
function fressPlaetze(dt){const st=stelle(),P=plaetzeF(),fx=Math.sin(st.yaw),fz=Math.cos(st.yaw),voll=menge()>.05||(typ()==='salz'&&K.salz),bel=[],me=sid();
  for(const a of animals){if(!a||(a.krgSt&&a.krgSt!==me))continue;a.krgFrisst=false;
    const ok=voll&&!a.removed&&a.g&&a.state!=='down'&&!a.wounded&&(a.state==='graze'||a.state==='stand')&&artOf(a.kk)&&Math.hypot(a.g.position.x-st.x,a.g.position.z-st.z)<9;
    if(!ok){a.krgP=null;a.krgSt=null;continue}if(a.krgP!=null&&!bel[a.krgP])bel[a.krgP]=a;else{a.krgP=null;a.krgSt=null}}
  for(const a of animals){if(!a||a.krgP!==null&&a.krgP!==undefined||(a.krgSt&&a.krgSt!==me))continue;
    if(!voll||a.removed||!a.g||a.state==='down'||a.wounded||!(a.state==='graze'||a.state==='stand')||!artOf(a.kk))continue;
    if(Math.hypot(a.g.position.x-st.x,a.g.position.z-st.z)>8)continue;const i=P.findIndex((p,j)=>!bel[j]);if(i<0)break;
    a.krgP=i;a.krgSt=me;bel[i]=a;a.krgAm=false;const k=kopf(a);a.krgHd=Math.max(.25,Math.min(1.6,Math.hypot(k.x-a.g.position.x,k.z-a.g.position.z)))}
  for(const a of animals){if(!a||a.krgP==null||a.krgSt!==me)continue;const p=P[a.krgP],H=kw(p[0],p[1]),D={x:st.r.x*p[2]+fx*p[3],z:st.r.z*p[2]+fz*p[3]},g=a.g.position;
    const B={x:H.x-D.x*a.krgHd,z:H.z-D.z*a.krgHd},d=Math.hypot(B.x-g.x,B.z-g.z);
    let ziel=Math.atan2(D.x,D.z);
    if(!a.krgAm&&d>.3){// hingehen
      ziel=Math.atan2(B.x-g.x,B.z-g.z);const st2=Math.min(d,.85*dt);g.x+=(B.x-g.x)/d*st2;g.z+=(B.z-g.z)/d*st2;a.v=.85;if(typeof animateGait==='function'&&!a.glb)try{animateGait(a,dt)}catch(e){}
      if(a.wait<20)a.wait=20}
    else{if(!a.krgAm){a.krgAm=true;if(!a.leader)a.wait=Math.max(a.wait,typ()==='salz'?R(60,160):R(30,80));a.sich=0}
      a.v=0;if(!(a.sich>0)){const k=kopf(a),q=Math.min(1,dt*1.5);g.x+=(H.x-k.x)*q;g.z+=(H.z-k.z)*q}
      a.krgFrisst=a.state==='graze'||a.state==='stand'}
    // Folgetier: Platz im Rudel auf den Fressplatz legen, sonst läuft es zurück zur Rudel-Ordnung
    if(a.leader&&a.off&&a.leader.g){const L=a.leader.g,dx=B.x-L.position.x,dz=B.z-L.position.z,t=-L.rotation.y;if(Math.hypot(dx,dz)<7)a.off.set(dx*Math.cos(t)+dz*Math.sin(t),0,-dx*Math.sin(t)+dz*Math.cos(t))}
    let df=ziel-a.g.rotation.y;df=Math.atan2(Math.sin(df),Math.cos(df));a.g.rotation.y+=df*Math.min(1,dt*(a.krgAm?3:4));g.y=heightAt(g.x,g.z)}}
// ---------- Wild: mehr Stücke, passende Arten, Weg zur Kirrung ----------
if(typeof tdMaxWild==='function'){const _m=tdMaxWild;tdMaxWild=function(){const n=_m.apply(this,arguments);return mitAktiv(()=>{if(!amSitz())return n;return n+4+Math.round(10*Math.min(1,menge()/K.cap)+(K.salz?2:0))})}}
if(typeof pickGroup==='function'){const _pg=pickGroup;pickGroup=function(){const self=this,args=arguments;return mitAktiv(()=>pick0.call(self,_pg,args))};function pick0(_pg,args){
  // Schlachtreste in der Schale: deutlich mehr Füchse (auch mehrere gleichzeitig), vor allem in der Dämmerung und nachts
  if(amSitz()){const rm=resteMenge();if(rm>.1){const ph=typeof tdOn==='function'&&tdOn()?(TD.phase||tdPhaseOf(TD.min)):'abend',nF=animals.filter(a=>a.kk==='fuchs'&&a.state!=='down').length;
    const p=({nacht:.5,abend:.45,morgen:.4,tag:.12}[ph]||.35)*Math.min(1,.45+rm/2.5);if(nF<5&&Math.random()<p){const L=['fuchs'];L.krg=1;return L}}}
  if(amSitz()&&(K.trog.length||K.salz)){const e=wirkung(),best=Math.max(e.reh,e.rot,e.dam,e.sau,e.fuchs),p=Math.min(.85,.15+.75*best);
    if(Math.random()<p){const ws=GROUPS.map(g=>{const a=GRP_ART[g.k],v=a?e[a]:0;return v>.08?(MP.weights[g.k]!==undefined?MP.weights[g.k]:g.w)*Math.pow(v,1.5):0}),sum=ws.reduce((a,b)=>a+b,0);
      if(sum>0){let s=sum*Math.random();for(let i=0;i<GROUPS.length;i++){if((s-=ws[i])<=0){const L=GROUPS[i].m();L.krg=1;return L}}}}}
  return _pg.apply(this,args)}}
if(typeof wgOffen==='function'){const _wo=wgOffen;wgOffen=function(p){const r=mitAktiv(()=>{
  if(amSitz()&&(K.trog.length||K.salz)){const a=animals.find(x=>x.g&&x.g.position===p),art=a?artOf(a.kk):null,e=wirkung(),v=art?e[art]:0;
    if(v>.08&&Math.random()<.5+.5*v){const st=stelle();for(let n=0;n<12;n++){const an=R(0,6.28),r=R(2.5,5),x=st.x+Math.sin(an)*r,z=st.z+Math.cos(an)*r;if(landOK(x,z))return new THREE.Vector3(x,0,z)}}}return null});
  return r||_wo.apply(this,arguments)}}
// ---------- Antippen (E / Knopf) ----------
function setAct(t){actTarget=t;const b=$('act');if(b.textContent!==t.label)b.textContent=t.label;if(b.style.display!=='grid')b.style.display='grid'}
{const _ui=updateInteract;updateInteract=function(){_ui.apply(this,arguments);
  // mit Sack/Bütt in der Hand am Quad: erst aufladen statt aufsitzen
  if(actTarget&&actTarget.k==='veh_quad'&&(K.carry||K.ware.some(w=>Math.hypot(w.x-PL.x,w.z-PL.z)<1.6))){actTarget=null;$('act').style.display='none'}
  if(actTarget||!started||ended||paused||typeof isIsle!=='function'||!isIsle()||!PL.onFoot||LODGE.in||optKind==='scope'||optKind==='glass'||(typeof VEHG!=='undefined'&&VEHG.driving)||!ISLE.lodge||K.ov)return;
  let ns=null,nd=3.4;for(const s of K.stellen){if(!s.S.kir)continue;const d=Math.hypot(s.x-PL.x,s.z-PL.z);if(d<nd){nd=d;ns=s}}K.zielSt=ns;
  return mit(ns,interact0)}}
function interact0(){
  const st=stelle(),dk=Math.hypot(st.x-PL.x,st.z-PL.z);
  if(K.carry){const it=K.carry;
    if(dk<3.4&&!passtHin(it))return setAct({k:'krg_fill',label:it.art==='salz'?'Salzleckstein aufsetzen':ARTEN[it.art].name+' einfüllen'});
    if(quadNah(3.6)&&!quadPasst(it))return setAct({k:'krg_qload',label:itName(it)+' '+FQ().t.auf+' laden'});
    return}
  if(typeof WK!=='undefined'&&WK.carry)return;
  const pp=lw(K.palette[0],K.palette[1]);if(Math.hypot(pp.x-PL.x,pp.z-PL.z)<3.2)return setAct({k:'krg_order',label:K.orderTabs&&K.orderTabs()?'Bestellen':'Futter bestellen'});
  let best=null,bd=1.6;for(const w of K.ware){const d=Math.hypot(w.x-PL.x,w.z-PL.z);if(d<bd){bd=d;best=w}}
  if(best){K.ziel=best;return setAct(quadNah(5)&&!quadPasst(best)?{k:'krg_wq',label:itName(best)+' '+FQ().t.auf+' laden'}:{k:'krg_take',label:itName(best)+' aufnehmen'})}
  if(dk<3.4&&QLf().some(it=>!passtHin(it))&&quadNah(12))return setAct({k:'krg_qfill',label:FQ().t.name+' entladen: einfüllen ('+QLf().filter(it=>!passtHin(it)).length+')'});
  if(dk<3.4)return setAct({k:'krg_info',label:CUR?CUR.name+' ansehen':'Kirrung ansehen'});
  const ql=QLf();if(ql.length&&quadNah(3.2))return setAct({k:'krg_qtake',label:'V'+FQ().t.vom.slice(1)+' nehmen: '+itName(ql[ql.length-1])})}
{const _da=doAct;doAct=function(){const t=actTarget;if(!t||!/^krg_/.test(t.k))return _da.apply(this,arguments);
  if(t.k==='krg_order')return panel('order');if(t.k==='krg_info'){K.ovSt=K.zielSt;return panel('kirrung')}
  return mit(K.zielSt,()=>act0(t))}}
function act0(t){
  if(t.k==='krg_take'&&K.ziel)return aufnehmen(K.ziel);if(t.k==='krg_wq'&&K.ziel)return aufsQuad(K.ziel,false);
  if(t.k==='krg_qload'&&K.carry)return aufsQuad(K.carry,true);if(t.k==='krg_fill')return fuellenHand();
  if(t.k==='krg_qfill')return fuellenQuad();if(t.k==='krg_qtake')return vomQuad()}
// langsamer gehen beim Tragen
{const _u=updatePirsch;updatePirsch=function(dt){const px=PL.x,pz=PL.z;const r=_u.apply(this,arguments);
  if(K.carry&&PL.onFoot&&!LODGE.in&&!(typeof VEHG!=='undefined'&&VEHG.driving)){const f=ARTEN[K.carry.art].butt?.6:.7;PL.x=px+(PL.x-px)*f;PL.z=pz+(PL.z-pz)*f;cam.position.x=PL.x;cam.position.z=PL.z}
  return r}}
// Aufsitzen mit Sack/Bütt in der Hand: aufs Quad legen
if(typeof vehMount==='function'){const _m=vehMount;vehMount=function(){if(K.carry){if(quadPasst(K.carry)){msg('Erst ablegen – '+quadPasst(K.carry),2.6);return}aufsQuad(K.carry,true)}return _m.apply(this,arguments)}}
// ---------- Anzeige: getragene Ware ----------
(function css(){const c=document.createElement('style');c.textContent=`
#krgOv{display:none;position:fixed;left:50%;top:50%;transform:translate(-50%,-50%);z-index:60;width:min(540px,94vw);max-height:calc(100vh - 24px);overflow-y:auto;-webkit-overflow-scrolling:touch;
  padding:12px 14px;border-radius:16px;background:rgba(16,20,18,.74);border:1px solid rgba(255,255,255,.18);backdrop-filter:blur(10px);-webkit-backdrop-filter:blur(10px);
  color:#fff6ea;font:16px/1.25 'Barlow Condensed',sans-serif;box-sizing:border-box}
#krgOv h2{margin:0;font-size:22px}#krgOv .sub{opacity:.75;font-size:14px}#krgOv .row{display:flex;gap:8px;align-items:center}
#krgOv .x{margin-left:auto}#krgOv .tabs{margin:6px 0 2px;flex-wrap:wrap}#krgOv .tabs button.on{background:rgba(216,166,64,.4);border-color:#e8c070}#krgOv button{font:600 16px 'Barlow Condensed',sans-serif;color:inherit;background:rgba(255,246,234,.1);border:1px solid rgba(255,236,210,.25);border-radius:10px;padding:6px 12px;min-height:38px}
#krgOv button.buy{background:rgba(70,110,40,.6);border-color:#a8d070;min-width:118px}#krgOv button:disabled{opacity:.35}
#krgOv .it{display:flex;align-items:center;gap:10px;padding:7px 0;border-top:1px solid rgba(255,255,255,.1)}#krgOv .it .t{flex:1;min-width:0}
#krgOv i.c{display:inline-block;width:12px;height:12px;border-radius:3px;margin-right:6px;vertical-align:-1px;border:1px solid rgba(0,0,0,.3)}
#krgOv .bar{height:10px;border-radius:5px;background:rgba(255,255,255,.15);overflow:hidden;margin:6px 0}#krgOv .bar b{display:block;height:100%;background:#d8a640}
#krgCarry{display:none;position:fixed;left:50%;top:calc(46px + env(safe-area-inset-top));transform:translateX(-50%);z-index:4;padding:6px 8px 6px 14px;font:500 16px 'Barlow Condensed',sans-serif;color:#fff6ea;align-items:center;gap:10px;border-radius:14px;
  background:rgba(16,20,18,.6);border:1px solid rgba(255,255,255,.18);backdrop-filter:blur(8px);-webkit-backdrop-filter:blur(8px)}
#krgCarry button{font:600 15px 'Barlow Condensed',sans-serif;color:#fff6ea;background:rgba(255,246,234,.12);border:1px solid rgba(255,236,210,.3);border-radius:10px;padding:5px 10px}
body.drive #krgCarry,body.rev #krgCarry,body.inLodge #krgCarry,body.wkov #krgCarry{display:none!important}
@media (max-height:520px){#krgOv{font-size:15px;padding:8px 12px}#krgOv h2{font-size:19px}#krgOv .it{padding:4px 0}#krgOv button{min-height:34px;padding:4px 10px}}`;document.head.appendChild(c);
  const o=document.createElement('div');o.id='krgOv';document.body.appendChild(o);
  for(const ev of ['pointerdown','touchstart','mousedown'])o.addEventListener(ev,e=>e.stopPropagation(),{passive:true});o.addEventListener('click',klick);
  const k=document.createElement('div');k.id='krgCarry';k.innerHTML='<span id="krgCarryT"></span><button id="krgDropB">Ablegen</button>';document.body.appendChild(k);
  $('krgDropB').addEventListener('click',e=>{e.stopPropagation();ablegen()});
  addEventListener('keydown',e=>{if(e.key==='Escape'&&K.ov)zu()})})();
function hud(){const k=$('krgCarry');if(!k)return;const it=K.carry;if(!it){k.style.display='none';return}
  $('krgCarryT').textContent='Du trägst: '+itName(it)+(it.art==='reste'&&it.menge<3.95?' ('+Math.round(it.menge/4*100)+' % voll)':'')+' · '+restTage(it);k.style.display='flex'}
setInterval(()=>{if(K.carry)hud()},5000);
// ---------- Fenster: Bestellen / Kirrung ----------
function panel(w){K.ov=w;document.body.classList.add('wkov');try{if(typeof pcUnlock==='function')pcUnlock(true)}catch(e){}render();$('krgOv').style.display='block'}
function zu(){K.ov=null;const o=$('krgOv');if(o)o.style.display='none';if(!(typeof WK!=='undefined'&&WK.ov))document.body.classList.remove('wkov')}
function wirkText(art){const w=ARTEN[art].w,L=[];for(const a of ['sau','rot','dam','reh','fuchs']){const v=w[a]||0;if(v>=.25)L.push(WILD[a]+' '+(v>=.95?'++':v>=.55?'+':'o'))}return L.join(' · ')}
function render(){const o=$('krgOv');if(!o||!K.ov)return;let h='';shopLoad();
  if(K.ov==='order'){
    const tabs=K.orderTabs?K.orderTabs():null;if(!tabs||!tabs.some(x=>x[0]===K.tab))K.tab='futter';
    h+='<div class="row"><h2>'+(tabs?'Bestellen':'Futter bestellen')+'</h2><button class="x" data-a="zu">✕ Schließen</button></div>';
    if(tabs)h+='<div class="row tabs">'+[['futter','Futter']].concat(tabs).map(x=>'<button data-a="tab" data-k="'+x[0]+'" class="'+(x[0]===K.tab?'on':'')+'">'+x[1]+'</button>').join('')+'</div>';
    if(K.tab!=='futter'&&K.orderExtra){h+=K.orderExtra(K.tab);o.innerHTML=h;return}
    h+='<div class="sub">Kontostand '+fmtD(Math.round(SH.money))+' · Ware liegt hinter der Hütte beim Anbau ('+K.ware.length+'/'+K.plaetze.length+' Plätze)</div>';
    for(const art of REIHE){const A=ARTEN[art];
      h+='<div class="it"><div class="t"><b><i class="c" style="background:'+A.farbe+'"></i>'+A.name+(A.butt?' (Bütt)':art==='salz'?'':' (Sack)')+'</b><div class="sub">'+wirkText(art)+' · '+(A.tage?'hält '+A.tage+' Spieltage':'dauerhaft, steht fest')+'</div></div>'+
        '<button class="buy" data-a="buy" data-k="'+art+'"'+((A.preis>SH.money)?' disabled':'')+'>'+(A.preis?fmtD(A.preis):'gratis')+'</button></div>'}
    const alt=K.ware.filter(abgelaufen).length;if(alt)h+='<div class="it"><div class="t">'+alt+' abgelaufen (wirkungslos)</div><button data-a="weg">Entsorgen</button></div>';
    h+='<div class="sub" style="margin-top:6px">Tragen: 1 Sack oder 1 Bütt · Quad: 4 Säcke oder 1 volle Bütt · Carry/Truck: je Platz 2 Säcke oder 1 Bütt · Kirrung '+(typeof SITZNAME!=='undefined'?'bei „'+alsText(ISLE.kanz[K.kanzel].name)+'“':'an der '+ISLE.kanz[K.kanzel].name)+': höchstens 4 Säcke</div>'}
  else{const st=K.ovSt&&K.stellen.includes(K.ovSt)?K.ovSt:null;h=mit(st,()=>stellePanel());}
  o.innerHTML=h}
function stellePanel(){let h='';{const m=menge(),f=Math.min(1,m/K.cap),e=wirkung(),T=typ();
    h+='<div class="row"><h2>'+alsText(stelleName())+'</h2><button class="x" data-a="zu">✕ Schließen</button></div>';
    if(T!=='salz')
    h+='<div class="row"><span>Füllstand '+Math.round(f*100)+' %</span><div class="bar" style="flex:1"><b style="width:'+Math.round(f*100)+'%"></b></div></div>';
    if(!K.trog.length&&T!=='salz')h+='<div class="sub">Die Schale ist leer. Futter bestellst du an der Palette hinter dem Schlachthaus.</div>';
    for(const p of K.trog)h+='<div class="it"><div class="t"><i class="c" style="background:'+ARTEN[p.art].farbe+'"></i>'+ARTEN[p.art].name+' · '+(Math.round(p.menge*10)/10).toString().replace('.',',')+' Sack</div><span class="sub">'+restTage(p)+'</span></div>';
    if(T!=='schale')h+='<div class="it"><div class="t"><i class="c" style="background:#e9e4df"></i>Salzleckstein</div><span class="sub">'+(K.salz?(CUR&&CUR.salzBis!=null?'steht – '+restTage({art:'mais',bis:CUR.salzBis}):'steht – dauerhaft'):'fehlt – Salzleckstein bestellen und aufsetzen')+'</span></div>';
    if(T==='salz')h+='<div class="sub">Salz lockt Reh-, Rot- und Damwild. Wild an der Salzlecke bleibt länger stehen und leckt in Ruhe. Ein Stein hält '+K.salzTage+' Spieltage.</div>';
    h+='<div class="sub" style="margin-top:6px">Lockt an: '+['sau','rot','dam','reh','fuchs'].map(a=>WILD[a]+' '+wort(e[a])).join(' · ')+' · wirkt, wenn du in der Nähe (bis 200 m) ansitzt</div>'}
  return h}
function klick(e){const b=e.target.closest('button');if(!b||b.disabled)return;e.stopPropagation();const a=b.dataset.a;
  if(a==='zu')return zu();if(a==='tab'){K.tab=b.dataset.k;render();return}if(K.orderKlick&&K.orderKlick(b)){render();return}if(a==='buy'){bestellen(b.dataset.k);render();return}
  if(a==='weg'){const n=K.ware.filter(abgelaufen).length;K.ware=K.ware.filter(w=>!abgelaufen(w));K.dirty=true;sync();msg(n+' abgelaufene Ware entsorgt',2);saveSoon('futter');render()}}
// ---------- Spielstand ----------
const pick=it=>({art:it.art,menge:+(+it.menge).toFixed(3),kauf:it.kauf,bis:it.bis,x:+(+it.x||0).toFixed(2),z:+(+it.z||0).toFixed(2),h:+(+it.h||0).toFixed(3),ry:+(+it.ry||0).toFixed(2),fz:it.ort==='quad'||it.fz?(it.fz||'quad'):undefined});
function collect(){return {v:1,ware:K.ware.map(pick),carry:K.carry?pick(K.carry):null,ql:K.ql.map(pick),qs:K.qs,trog:K.trog.map(p=>({art:p.art,menge:+p.menge.toFixed(3),bis:p.bis,ein:p.ein==null?null:p.ein})),salz:!!K.salz,last:K.last,stellen:K.stellen.map(st=>({id:st.id,trog:st.trog.map(p=>({art:p.art,menge:+p.menge.toFixed(3),bis:p.bis,ein:p.ein==null?null:p.ein})),salz:!!st.salz,salzBis:st.salzBis==null?null:st.salzBis,last:st.last}))}}
// Säcke von der alten Ablage-Palette an der Kirrung (bis 08.12. abends, Höhe > 0) auf den Boden neben der Schale stellen – einmal nach dem Laden, sobald die Insel steht
function bodenAblage(){if(K.bodenOk)return;try{if(!ISLE||!ISLE.kanz||!ISLE.kanz[K.kanzel])return;const A=K.ablage,c=kw(A.x,A.z),alt=K.ware.filter(w=>w.h>0&&Math.hypot(w.x-c.x,w.z-c.z)<2);
  for(const w of alt)K.ware.splice(K.ware.indexOf(w),1);for(const w of alt){const p=ablagePlatz(w);if(p){w.x=p.x;w.z=p.z;w.ry=p.ry}w.h=0;K.ware.push(w)}if(alt.length)K.dirty=true;K.bodenOk=true}catch(e){}}
function apply(d){const ok=x=>x&&ARTEN[x.art]&&isFinite(x.menge);const mk=x=>Object.assign({id:'f'+(K.next++)},x,{menge:+x.menge,bis:x.bis==null?null:+x.bis});
  K.ware=[];K.carry=null;K.ql=[];K.trog=[];K.salz=false;K.last=null;K.stellenDaten={};for(const st of K.stellen){st.trog=[];st.salz=false;st.salzBis=null;st.last=null}
  if(d&&typeof d==='object'){if(Array.isArray(d.ware))K.ware=d.ware.filter(ok).map(mk);if(ok(d.carry))K.carry=mk(d.carry);if(Array.isArray(d.ql)){K.ql=d.ql.filter(ok).map(mk).slice(0,24);for(const it of K.ql){it.ort='quad';if(!it.fz||(typeof FZT!=='undefined'&&!FZT[it.fz]))it.fz='quad'}}
    if(Array.isArray(d.trog))K.trog=d.trog.filter(ok).map(p=>({art:p.art,menge:Math.max(0,+p.menge),bis:p.bis==null?null:+p.bis,ein:isFinite(p.ein)&&p.ein!==null?+p.ein:null}));K.salz=!!d.salz;K.last=isFinite(d.last)?+d.last:null;K.qs=d.qs==='v'?'v':'h';
    if(Array.isArray(d.stellen))for(const x of d.stellen){if(!x||typeof x!=='object'||!x.id)continue;K.stellenDaten[x.id]={trog:Array.isArray(x.trog)?x.trog.filter(ok).map(p=>({art:p.art,menge:Math.max(0,+p.menge),bis:p.bis==null?null:+p.bis,ein:isFinite(p.ein)&&p.ein!==null?+p.ein:null})):[],salz:!!x.salz,salzBis:isFinite(x.salzBis)&&x.salzBis!==null?+x.salzBis:null,last:isFinite(x.last)&&x.last!==null?+x.last:null}}
    for(const st of K.stellen){const x=K.stellenDaten[st.id];if(x)Object.assign(st,x)}}
  // Ware von den alten Plätzen (flach im Gras hinter der Hütte, Stand bis 08.12.) auf die Palette umziehen
  if(ISLE&&ISLE.lodge)for(const w of K.ware){if(w.h)continue;const i=K.altPlaetze.findIndex(([lx,lz])=>{const p=lw(lx,lz);return Math.hypot(p.x-w.x,p.z-w.z)<.4});if(i<0)continue;
    const p=lw(K.plaetze[i][0],K.plaetze[i][1]);w.x=p.x;w.z=p.z;w.h=K.lager.h;w.ry=Math.PI/2}
  K.bodenOk=false;bodenAblage();
  K.dirty=true;hud()}
{const _c=saveCollect;saveCollect=function(){const s=_c.apply(this,arguments);try{s.kirrung=collect()}catch(e){}return s}}
{const _a=saveApply;saveApply=function(s){const r=_a.apply(this,arguments);try{apply((SAVE.base&&SAVE.base.kirrung)||(s&&s.kirrung))}catch(e){console.warn('Kirrung laden',e)}return r}}
if(typeof grassFilter==='function'){const _gf=grassFilter;grassFilter=function(x,z){try{if(isIsle()&&ISLE.lodge){const p=lw(K.lager.x,K.lager.z);if(Math.abs(x-p.x)<K.lager.w/2+1.2&&Math.abs(z-p.z)<K.lager.d/2+1.2)return 0;
  const st=stelle();if(Math.hypot(x-st.x,z-st.z)<4.6)return 0}}catch(e){}return _gf.apply(this,arguments)}}
// an die Hauptschleife hängen (über updateAnimals, wie die anderen Erweiterungen)
if(typeof updateAnimals==='function'){const _ua=updateAnimals;updateAnimals=function(dt){const r=_ua.apply(this,arguments);try{tick(dt)}catch(e){console.warn('Kirrung',e)}return r}}
// Gebaute Stelle anmelden: def={id,typ:'schale'|'salz',name,x,z,yaw,g (Gruppe des fertigen Objekts)}. Inhalt aus dem Spielstand (stellenDaten) kommt dazu.
function stelleNeu(def,neu){let st=K.stellen.find(s=>s.id===def.id);
  if(!st){st={id:def.id,typ:def.typ,name:def.name,x:def.x,z:def.z,yaw:def.yaw,trog:[],salz:false,salzBis:null,last:null,S:{},trogM:null};const x=K.stellenDaten[def.id];if(x)Object.assign(st,x);
    K.stellen.push(st)}   // Salzlecke wird ohne Salzleckstein gebaut (Liste 3) – den Stein setzt man selbst auf
  Object.assign(st,{name:def.name,x:def.x,z:def.z,yaw:def.yaw});
  const G=def.g;if(G&&st.S.kir!==G){st.S={kir:G};
    if(def.typ==='schale'){const b=new THREE.Box3().setFromObject(G);st.trogM=def.trogM||{hl:Math.max(.4,(b.max.x-b.min.x)/2),hw:Math.max(.15,(b.max.z-b.min.z)/2),top:Math.max(.2,b.max.y-b.min.y)};
      if(!def.trogM&&Math.abs(Math.sin(def.yaw))>.7)st.trogM={hl:Math.max(.4,(b.max.z-b.min.z)/2),hw:Math.max(.15,(b.max.x-b.min.x)/2),top:st.trogM.top};const T=st.trogM;
      st.S.inhalt=new THREE.Mesh(new THREE.BoxGeometry(Math.max(.5,T.hl*2-.3),1,Math.max(.2,T.hw*2-.26)),new THREE.MeshStandardMaterial({color:0xe3b11f,roughness:.9}));st.S.inhalt.visible=false;G.add(st.S.inhalt);
      st.S.reste=new THREE.Group();G.add(st.S.reste)}
    else{st.S.salzM=new THREE.Mesh(new THREE.BoxGeometry(.24,.14,.18),new THREE.MeshStandardMaterial({color:0xece6e1,roughness:.7}));st.S.salzM.position.set(0,1.32,0);G.add(st.S.salzM)}
    K.dirty=true}
  return st}
// ---------- Liste 3: „Ladung ablegen?“ – Futter vom Fahrzeug in die nächste Kirrung/Futterstelle füllen oder neben das Fahrzeug legen ----------
function stelleNah(x,z,d){let best=null,bd=d;const b=stelle();if(S.kir&&Math.hypot(b.x-x,b.z-z)<bd){bd=Math.hypot(b.x-x,b.z-z);best={st:null,d:bd}}
  for(const q of K.stellen){if(!q.S.kir)continue;const e=Math.hypot(q.x-x,q.z-z);if(e<bd){bd=e;best={st:q,d:e}}}return best}
const fzFutter=fid=>K.ql.filter(i=>(i.fz||'quad')===fid);
function fzPasst(fid,st){return mit(st,()=>fzFutter(fid).filter(it=>!passtHin(it)).length)}
function fzEinfuellen(st){const vor=K.ql.length;let m0=0;mit(st,()=>{m0=menge();fuellenQuad()});return K.ql.length!==vor||mit(st,menge)!==m0}
function fzAblegen(f){const L=fzFutter(f.id);if(!L.length)return 0;const t=f.t,hl=(t&&t.hl)||1.1;let i=0;
  for(const it of L){K.ql.splice(K.ql.indexOf(it),1);const lx=-.8+(i%3)*.8,lz=hl+1.1+Math.floor(i/3)*.8;i++;
    it.x=f.x+Math.cos(f.h)*lx+Math.sin(f.h)*lz;it.z=f.z-Math.sin(f.h)*lx+Math.cos(f.h)*lz;it.h=0;it.ry=f.h+Math.PI/2+R(-.1,.1);delete it.fz;it.ort='ware';K.ware.push(it)}
  K.dirty=true;hud();saveSoon('ablegen');return i}
Object.assign(K,{stelleNeu,stelleNah,fzFutter,fzPasst,fzEinfuellen,fzAblegen,mit,paletteMesh:palette,ARTEN,kw,plaetzeF,resteMenge,kippen,quadSeite,ablagePlatz,lagerPlatz,stelle,wirkung,menge,bestellen,aufnehmen,ablegen,aufsQuad,vomQuad,einfuellen,fuellenHand,fuellenQuad,panel,zu,sync,artOf,amSitz,collect,apply,quadPasst,itName,restTage});
return K;
})();
