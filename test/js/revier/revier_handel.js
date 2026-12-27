'use strict';
// ===================== Revier: Metzger, Werkstoffhof, eigenes Schlachthaus – nur im Revier =====================
// Metzger in Haasenbrück: Wild nur abgeben, 75 % vom vollen Wert sofort. Schlachtreste gibt es an jeder Schlachterei gratis. Werkstoffhof: Gekauftes steht auf dem Hof und wird hier verladen; gekauft wird nur an der Kasse im Büro (revier_kasse.js).
// Eigenes Schlachthaus: Bauplan einmal, 30 Pakete je Haus (je 10 Steine, Balken, Dachziegel), höchstens 3 Häuser, jedes mit eigenen Haken und eigenem Lager (die Fenster und das Zerwirken kommen aus js/wildkammer.js).
// Spielstand: Feld revier.h (siehe packen()). Preise: revier_preise.js. Kein eigener globaler Name: REVIER.HANDEL.
REVIER.HANDEL=(()=>{
const R0=REVIER,H=R0.HAUS,B=R0.WELTB,BC=R0.BC,PR=REVIER_PREISE,D={},fmt=n=>fmtD(Math.round(n)),frei=H.frei,TYP='schlachthaus',BEDARF=10,MAXH=3;
const ART=[['Steine','Paket Steine',PR.steine],['Balken','Paket Balken',PR.balken],['Dachziegel','Paket Dachziegel',PR.ziegel]];   // Reihenfolge überall: [Steine, Balken, Ziegel]
const CAP={carry:12,truck:9,quad:5},KG=22,HOFMAX=60,HOLZMAX=120,summe=m=>m[0]+m[1]+m[2];                                      // Pakete je Fahrt, Gewicht je Paket, Lagerplatz auf dem Hof
D.mehr=[];                                                                     // weitere Baustellen (Lodge): Funktion → [Steine, Balken, Ziegel], die noch fehlen, oder null
const S=D.S={plan:false,holz:0,mat:[0,0,0],lad:{},haus:[],zettel:null,next:1};
// Holz: gleiche Pakete je Fahrt wie Baumaterial, kleiner Sitz 9, großer Sitz 18 (nur im Revier; js/bauen.js bleibt unverändert)
Object.assign(BAU.LAD,CAP);const HOLZ_NEU={salzlecke:2,schale:4,hs_wellblech:9,hs_spitzdach:9,turm:18,turm_hoch:18};for(const t in HOLZ_NEU)BAU.TYP[t].holz=HOLZ_NEU[t];
const lad=id=>S.lad[id]||(S.lad[id]=[0,0,0]),geladen=id=>S.lad[id]?summe(S.lad[id]):0,rest=h=>h.m.map(n=>BEDARF-n),dirty=()=>{D.neu=true};
const punkt=(p,u,v)=>{const c=Math.cos(p.dreh),s=Math.sin(p.dreh);return {x:p.x+u*c-v*s,z:p.z+u*s+v*c}},PM=R0.PLAETZE.find(p=>p.id==='schlachthaus'),PH=R0.PLAETZE.find(p=>p.id==='handel');
// ---------- Die beiden Gebäude in Haasenbrück ----------
const metzger=H.neu(Object.assign({id:'metzger',typ:'schlachthaus',name:'Metzger',ry:Math.PI-PM.dreh,tore:{tor_links:1,tor_rechts:1},innen:[-10,10,-4.3,3.9]},punkt(PM,0,8.6)));
const handel=H.neu(Object.assign({id:'handel',typ:'handel',name:'Werkstoffhof',ry:-PH.dreh,tore:{buero_tuer:1},innen:[6.76,11.64,-8.04,-3.96]},{x:PH.x,z:PH.z}));D.metzger=metzger;D.handel=handel;
// Hof vor dem Metzger: Pflaster bis zur Straße, zum Vorfahren und Wenden
H.pflaster=(x,z)=>{const dx=x-PM.x,dz=z-PM.z;if(Math.abs(dx)>22||Math.abs(dz)>22)return false;const c=Math.cos(PM.dreh),s=Math.sin(PM.dreh),u=dx*c+dz*s,v=dz*c-dx*s;return Math.abs(u)<14.6&&v>-14.7&&v<3.6};
function hofBauen(){const c=document.createElement('canvas');c.width=c.height=256;const x=c.getContext('2d'),r=R0.zufall(91);x.fillStyle='#6d6a64';x.fillRect(0,0,256,256);for(let j=0;j<8;j++)for(let i=-1;i<8;i++){const g=128+r()*34;x.fillStyle='rgb('+(g+4|0)+','+(g|0)+','+(g-8|0)+')';x.fillRect(i*32+(j%2?16:0)+1.5,j*32+1.5,29,29)}
  const t=new THREE.CanvasTexture(c);t.wrapS=t.wrapT=THREE.RepeatWrapping;t.encoding=THREE.sRGBEncoding;t.anisotropy=8;const g=new THREE.PlaneGeometry(29,18,29,18);g.rotateX(-Math.PI/2);const P=g.attributes.position,U=g.attributes.uv;
  for(let i=0;i<P.count;i++){const u=P.getX(i),v=P.getZ(i)-5.6,q=punkt(PM,u,v);P.setXYZ(i,q.x,heightAt(q.x,q.z)+.045,q.z);U.setXY(i,u/2.2,v/2.2)}g.computeVertexNormals();
  const m=new THREE.Mesh(g,new THREE.MeshStandardMaterial({map:t,roughness:.95,metalness:0,polygonOffset:true,polygonOffsetFactor:-1,polygonOffsetUnits:-1}));m.receiveShadow=true;m.name='rv_hof';isleG.add(m);return m}
// ===================== Metzger =====================
const TOR=()=>metzger.welt(1,6.5),vorMetzger=()=>Math.hypot(PL.x-TOR().x,PL.z-TOR().z)<11||H.drin===metzger;
// alle Stücke, die man hier abgeben kann: getragen, auf Fahrzeugen im Hof, im Hof abgelegt
function stuecke(){const T=TOR(),L=[];if(WK.carry)L.push({it:WK.carry,wo:'getragen'});for(const it of WK.ql){const f=FZ.by[it.fz||'quad'];if(f&&f.ready&&fzDist(f,T.x,T.z)<17)L.push({it,wo:f.t.name,f})}
  for(const a of animals)if(a.wkDropped&&a.wkItem&&!a.removed&&Math.hypot(a.g.position.x-T.x,a.g.position.z-T.z)<17)L.push({it:a.wkItem,wo:'liegt im Hof',a});return L}
const wertMetzger=D.wertMetzger=it=>Math.round(wkItemVal(it)*PR.metzger),wertHaendler=D.wertHaendler=it=>it.kk==='fuchs'?0:Math.round(wkStageVal(it,WK_F.revier));
const aus=new Set();
function abgeben(){const L=stuecke().filter(q=>!aus.has(q.it.id));if(!L.length)return;let s=0;for(const q of L){s+=wertMetzger(q.it);if(q.a)wkTake(q.a);else if(WK.carry===q.it)WK.carry=null;else WK.ql.splice(WK.ql.indexOf(q.it),1);const j=WK.items.indexOf(q.it);if(j>=0)WK.items.splice(j,1)}
  if(s>0)earn(s);wkHud();wkQuadLook();aus.clear();D.quittung={n:L.length,s};msg(L.length+(L.length>1?' Stücke':' Stück')+' beim Metzger abgegeben · +'+fmt(s),3);saveSoon('verkauf')}
// Schlachtreste: gratis, jederzeit, an jeder Schlachterei – immer eine Bütt auf einmal, direkt in die Hand
function buett(){const K=KIRRUNG;if(K.carry||WK.carry){msg('Du trägst schon etwas – erst ablegen',2.4);return false}const t=wkNow();K.aufnehmen({id:'f'+Date.now().toString(36)+(K.next++),art:'reste',menge:4,kauf:t,bis:t+K.ARTEN.reste.tage*1440,x:PL.x,z:PL.z,h:0,ry:0});msg('Bütt Schlachtreste genommen – trag sie zur Kirrung oder lade sie auf ein Fahrzeug',3);return true}
const reste={label:'Schlachtreste nehmen',tun:buett};
function metzgerFenster(){aus.clear();D.quittung=null;H.auf(()=>{if(!vorMetzger())return null;const L=stuecke();let h='<div class="row"><h2>Metzger Haasenbrück</h2><button class="x" data-a="zu">✕ Schließen</button></div>';
    if(D.quittung)h+='<div class="it"><div class="t"><b>'+D.quittung.n+(D.quittung.n>1?' Stücke':' Stück')+' abgegeben</b><div class="sub">Danke! Das Geld ist schon auf deinem Konto.</div></div><b class="geld">+'+fmt(D.quittung.s)+'</b></div>';
    if(L.length){let s=0,w=0,n=0;h+='<div class="sub">Der Metzger zahlt '+Math.round(PR.metzger*100)+' % vom höchsten Ertrag, der Wildhändler '+WK_F.revier*100+' %. Kein Zerwirken, kein Warten.</div>';
      for(const {it,wo} of L){const q=wkFresh(it),m=wertMetzger(it),v=wertHaendler(it),ab=aus.has(it.id);if(!ab){s+=m;w+=v;n++}
        h+='<div class="it"'+(ab?' style="opacity:.5"':'')+'><div class="t"><b>'+it.name+'</b><div class="sub">'+it.kg+' kg · '+(q<WK_VERDORBEN?'verdorben':'Frische '+Math.round(q*100)+' %')+' · '+wo+'</div></div><div class="geld"><b>'+fmt(m)+'</b><div class="sub">Wildhändler '+fmt(v)+'</div></div>'+(L.length>1?'<button data-a="aus" data-k="'+it.id+'">'+(ab?'Doch abgeben':'Behalten')+'</button>':'')+'</div>'}
      h+='<button class="big" data-a="ab"'+(n?'':' disabled')+'>'+(n>1?n+' Stücke abgeben':'Wild abgeben')+' · '+fmt(s)+'</button><div class="sub" style="margin-top:4px">Beim Wildhändler wären es '+fmt(w)+'.</div>'}
    else if(!D.quittung)h+='<div class="sub">Du hast kein Wild dabei. Fahr mit dem beladenen Fahrzeug in den Hof oder trag ein Stück ans Tor.</div>';
    return h+'<div class="it"><div class="t"><b>Schlachtreste für die Kirrung</b><div class="sub">kostenlos, immer eine Bütt auf einmal</div></div><button class="buy" data-a="reste"'+(WK.carry?' disabled':'')+'>Mitnehmen</button></div>'},
  (a,k)=>{if(a==='aus'){aus.has(k)?aus.delete(k):aus.add(k)}else if(a==='ab')abgeben();else if(a==='reste'&&buett())H.zu()})}
H.ziele.push(()=>{if(!vorMetzger()||KIRRUNG.carry)return [];const n=stuecke().length;const L=[{label:n?'Wild abgeben ('+n+')':'Metzger',tun:metzgerFenster}];if(!WK.carry)L.push(reste);return L});
{const _d=vehDismount;vehDismount=function(){const f=FZ.driving,r=_d.apply(this,arguments);if(f&&!FZ.driving&&isIsle()&&!LODGE.in)setTimeout(()=>{if(!frei()||FZ.driving||H.offen())return;if(vorMetzger()&&stuecke().length)metzgerFenster()},380);return r}}
// ---------- Beide Preise überall nennen ----------
{const _o=wkOptionen;wkOptionen=function(a,go){const L=_o.apply(this,arguments);if(!isIsle())return L;const it=wkFieldItem(a),m=wertMetzger(it),z=ziel();return L.filter(o=>o.label!=='Wildhändler bringt es'||z).map(o=>{if(o.label==='Wildhändler bringt es')return Object.assign({},o,{sub:'in dein Schlachthaus · −25 %'});
    if(o.label==='An Wildhändler verkaufen')return Object.assign({},o,{sub:it.kk==='fuchs'?'Fuchs: 0 $ · Metzger '+m+' $':wertHaendler(it)+' $ sofort · Metzger '+m+' $'});return o})}}
{const _h=wkHud;wkHud=function(){const r=_h.apply(this,arguments),it=WK.carry;if(it&&isIsle()){const b=$('wkSellB');if(b)b.textContent='Wildhändler +'+wertHaendler(it)+' $';$('wkCarryT').textContent+=' · Metzger '+wertMetzger(it)+' $'}return r}}
{const _b=bagIt;bagIt=function(a){let r=_b.apply(this,arguments);if(typeof r==='string'&&isIsle()&&a&&a.musVal){const v=n=>fmt(Math.round(n/10)*10),g=a.musVal.got;if(a.musVal.grp==='fuchs')r=r.replace(/ · Fuchs: Geld[^·\n]*/,' · Fuchs: Metzger ca. '+v(g*PR.metzger)+', eigenes Schlachthaus bis '+v(g));else r=r.replace(/ · Wert ganz ca\.[^·\n]*/,' · Wildhändler ca. '+v(g*WK_F.revier)+', Metzger ca. '+v(g*PR.metzger)+', eigenes Schlachthaus bis '+v(g))}return r}}
// ===================== Fahrzeuge: Baumaterial geladen =====================
H.material=()=>{const f=fzCur();return !!f&&geladen(f.id)>0};
{const _h=BAU.holzAuf;BAU.holzAuf=id=>_h(id)||geladen(id)>0}
{const _p=fzPlatz;fzPlatz=function(f){if(f&&geladen(f.id))return false;return _p.apply(this,arguments)}}
{const _q=wkQuadFit;wkQuadFit=function(){if(geladen(wkFz().id))return null;return _q.apply(this,arguments)}}
{const _k=fzLoadKg;fzLoadKg=function(f){return _k.apply(this,arguments)+(f?geladen(f.id)*KG:0)}}
const andere=f=>{const L=fzLadung(f);return L.w.length?'Wild':L.k.length?'Futter':BAU.ladung(f.id)?'Holz':''};
// Nur Holz: das Fenster vom Bauen fragt nicht nach Baumaterial
{const _d=doAct;doAct=function(){const t=actTarget;if(t&&t.k==='bau_auf'&&geladen(t.f.id)){msg(t.f.t.der+' hat Baumaterial geladen – Holz geht nur auf eine leere Ladefläche',3);return}return _d.apply(this,arguments)}}
// Pakete auf der Ladefläche: je Paket ein Platz, zwei Reihen, zwei Lagen (Quad: hinten vier, vorn eins)
const PLATZ={carry:[],truck:[],quad:[[-.25,.95,.52],[.25,.95,.52],[-.25,.95,.98],[.25,.95,.98],[0,.88,-.78]]};
for(let y=0;y<2;y++)for(let r=0;r<3;r++)for(const s of [-1,1]){PLATZ.carry.push([s*.27,.57+y*.33,-.05+r*.56]);PLATZ.truck.push([s*.3,.74+y*.33,.98+r*.56])}
let PG=null;function paketTeile(){if(PG)return PG;if(!D.paketeDa)return null;const teil=n=>{const L=[];GEBAEUDE[n].bauen({schatten:true}).traverse(o=>{if(o.isMesh)L.push([o.geometry,o.material])});return L},b=R0.M.kasten();   // Balken: kleines Bündel Kanthölzer mit zwei Bändern
  for(let i=0;i<3;i++)for(let j=0;j<2;j++)b.box('holz',.135,.125,.5,-.15+i*.15,.07+j*.14,0,(i+j)%2?0xd9b47a:0xc9a066);for(const z of [-.15,.15])b.box('matt',.45,.29,.025,0,.14,z,0x2b2f33);const g=b.geos();
  return PG=[teil('paket_steine'),Object.keys(g).map(k=>[g[k],R0.M.MAT[k]]),teil('paket_ziegel')]}
function ladungZeigen(){for(const f of FZ.list){if(!f.g)continue;const g=fzLadeGruppe(f,'material'),m=S.lad[f.id]||[0,0,0],key=m.join()+'|'+!!D.paketeDa;if(g.userData.key===key)continue;const T=summe(m)?paketTeile():[];if(!T)continue;g.userData.key=key;while(g.children.length)g.remove(g.children[0]);
    let p=0;const P=PLATZ[f.id],q=new THREE.Object3D();T.forEach((teile,k)=>{const n=m[k];if(!n)return;for(const [geo,mat] of teile){const im=new THREE.InstancedMesh(geo,mat,n);for(let i=0;i<n;i++){const o=P[(p+i)%P.length];q.position.set(o[0],o[1],o[2]);q.rotation.y=(i*7%5-2)*.03;q.updateMatrix();im.setMatrixAt(i,q.matrix)}im.castShadow=im.receiveShadow=true;im.frustumCulled=false;g.add(im)}p+=n})}}
// ===================== Werkstoffhof =====================
// Plätze für die gekauften Paletten auf dem Hof (Hof-Koordinaten): Steine, Balken, Ziegel je 3, Holz 2
const HP=[[[4.7,7.9],[6.05,7.9],[7.4,7.9]],[[5.0,6.75],[7.2,6.75],[9.4,6.75]],[[8.75,7.9],[10.1,7.9],[11.45,7.9]],[[11.2,5.75],[6.2,5.65]]],HM=['palette_steine','palette_holz','palette_ziegel','palette_holz'],HG=[[.62,.42],[1.04,.42],[.62,.42],[1.04,.42]];
let palG=null;function palettenZeigen(){if(!handel.A||!D.paketeDa)return;if(!palG){palG=new THREE.Group();palG.name='rv_paletten';handel.G.add(palG)}const key=S.mat.join()+'|'+S.holz;if(palG.userData.k===key)return;palG.userData.k=key;for(const c of palG.children.slice())c.userData.gebaeude.weg();handel.extra=(handel.extra0||[]).slice();
  [S.mat[0],S.mat[1],S.mat[2],S.holz].forEach((n,k)=>{for(let i=0;n>0&&i<HP[k].length;i++,n-=20){const G=GEBAEUDE[HM[k]+(n<=10?'_teil':'')].bauen({schatten:!!sun.castShadow}),[x,z]=HP[k][i],[w,d]=HG[k];G.position.set(x,.06,z);palG.add(G);handel.extra.push({x0:x-w,x1:x+w,z0:z-d,z1:z+d,y0:0,y1:1})}});palG.updateMatrixWorld(true)}
const imHof=()=>{const p=handel.lokal(PL.x,PL.z);return Math.abs(p.x)<13.5&&Math.abs(p.z)<10.5};
const hofFz=()=>FZ.list.filter(f=>{if(!f.ready||!f.owned||f.driving)return false;const p=handel.lokal(f.x,f.z);return Math.abs(p.x)<14&&p.z>-10&&p.z<14}).sort((a,b)=>fzDist(a,PL.x,PL.z)-fzDist(b,PL.x,PL.z));
const baustelle=()=>S.haus.filter(h=>!h.f&&summe(rest(h))>0).sort((a,b)=>summe(rest(a))-summe(rest(b)))[0]||null;
// Was den Baustellen noch fehlt, ohne das, was schon auf Fahrzeugen liegt
function offen(){const m=[0,0,0];for(const h of S.haus)if(!h.f)rest(h).forEach((n,k)=>m[k]+=n);for(const f of D.mehr){const q=f();if(q)q.forEach((n,k)=>m[k]+=n)}for(const id in S.lad)S.lad[id].forEach((n,k)=>m[k]=Math.max(0,m[k]-n));return m}
const fehlt=()=>offen().map((n,k)=>Math.max(0,n-S.mat[k]));
function zahlen(p){shopLoad();if(SH.money<p){msg('Nicht genug Geld ('+fmt(p)+')',2.4);return false}earn(-p);return true}
const platzMat=k=>Math.max(0,HOFMAX-S.mat[k]),platzHolz=()=>Math.max(0,HOLZMAX-S.holz);
// Fahrzeug frei für diese Ladung? Futter kann man auf Nachfrage ablegen
function darf(f,holz,dann){const a=andere(f),mein=holz?a==='Holz':!a;if(mein||!a&&!geladen(f.id))return true;if(a==='Futter'){STEU.frage('Ladung ablegen?',f.t.der+' hat Futter geladen. '+(holz?'Holz':'Baumaterial')+' geht nur auf eine leere Ladefläche.',[['Nein',null],['Futter ablegen',()=>{KIRRUNG.fzAblegen(f);dann();H.neuZeichnen()}]]);return false}
  msg(f.t.der+' hat '+(a||'Baumaterial')+' geladen – '+(a==='Wild'?'erst beim Metzger oder am eigenen Schlachthaus abladen':'erst abladen'),3);return false}
function ladeMat(f,k,n){if(n<0){const l=lad(f.id),q=Math.min(-n,l[k],HOFMAX-S.mat[k]);if(q<=0)return 0;l[k]-=q;S.mat[k]+=q;dirty();saveSoon('material zurück');return q}
  if(!darf(f,false,()=>ladeMat(f,k,n)))return 0;const q=Math.min(n,S.mat[k],CAP[f.id]-geladen(f.id));if(q<=0){msg(S.mat[k]?f.t.der+' ist voll ('+CAP[f.id]+' Pakete)':'Davon steht nichts auf dem Hof – erst kaufen',2.4);return 0}lad(f.id)[k]+=q;S.mat[k]-=q;dirty();saveSoon('material laden');return q}
function vollLaden(f){if(!darf(f,false,()=>vollLaden(f)))return;let n=0;const o=offen(),bau=S.haus.some(h=>!h.f)||D.mehr.some(q=>q());for(let k=0;k<3;k++){const q=Math.min(bau?o[k]:99,S.mat[k],CAP[f.id]-geladen(f.id));if(q>0)n+=ladeMat(f,k,q)}
  msg(n?n+' Pakete '+f.t.auf+' geladen ('+geladen(f.id)+'/'+CAP[f.id]+') – fahr zur Baustelle':geladen(f.id)>=CAP[f.id]?f.t.der+' ist voll':bau&&!summe(o)?'Für die Baustelle ist schon alles unterwegs':'Es fehlt Material auf dem Hof – erst kaufen',2.8)}
function ladeHolz(f){if(!darf(f,true,()=>ladeHolz(f)))return;const q=Math.min(S.holz,BAU.LAD[f.id]-(BAU.lad[f.id]||0));if(q<=0){msg(S.holz?f.t.der+' ist voll ('+BAU.LAD[f.id]+' Holz)':'Kein Holz auf dem Hof – erst kaufen',2.4);return}BAU.lad[f.id]=(BAU.lad[f.id]||0)+q;S.holz-=q;BAU.dirty=true;dirty();msg(q+' Holz '+f.t.auf+' geladen ('+BAU.lad[f.id]+'/'+BAU.LAD[f.id]+')',2.4);saveSoon('holz laden')}
function holzZurueck(f){const q=Math.min(BAU.lad[f.id]||0,HOLZMAX-S.holz);if(q<=0)return;BAU.lad[f.id]-=q;if(!BAU.lad[f.id])delete BAU.lad[f.id];S.holz+=q;BAU.dirty=true;dirty();saveSoon('holz zurück')}
const nenn=n=>n===1?'1 Fahrt':n+' Fahrten',dem=f=>f.t.auf.replace(/^aufs /,'mit dem ').replace(/^auf den /,'mit dem ');
function fahrtText(n,f){if(!n)return 'Alle Pakete sind da';f=f||bestesFz();return 'Noch '+n+' von '+BEDARF*3+' Paketen'+(f?', etwa '+nenn(Math.ceil(n/CAP[f.id]))+' '+dem(f):'')}
function bestesFz(){const L=FZ.list.filter(f=>f.owned&&f.ready);if(!L.length)return null;const c=fzCur();return c&&c.owned&&fzDist(c,PL.x,PL.z)<30?c:L.sort((a,b)=>CAP[b.id]-CAP[a.id])[0]}
const balken=(n,v)=>'<div class="bar"><b style="width:'+Math.round(n/v*100)+'%"></b></div>';
let fzW=null;
// Hof: nur verladen. Gekauft wird an der Kasse im Büro (revier_kasse.js)
const hofFutter=()=>KIRRUNG.ware.filter(w=>{const p=handel.lokal(w.x,w.z);return Math.abs(p.x)<13&&Math.abs(p.z)<9.5});
function hofFenster(){fzW=null;H.auf(()=>{if(!imHof())return null;const L=hofFz(),f=L.find(q=>q.id===fzW)||L[0]||null,FU=hofFutter(),g=f?geladen(f.id):0,hn=f?BAU.lad[f.id]||0:0;
    let h='<div class="row"><h2>Hof · Ware verladen</h2><button class="x" data-a="zu">✕ Schließen</button></div>';
    if(L.length>1)h+='<div class="row">'+L.map(q=>'<button data-a="fz" data-k="'+q.id+'"'+(q===f?' style="border-color:#e8c070"':'')+'>'+q.t.name+'</button>').join('')+'</div>';
    h+='<div class="sub">'+(f?f.t.name+': <b>'+(hn?hn+' von '+CAP[f.id]+' Holz':g+' von '+CAP[f.id]+' Paketen')+'</b>. ':'Zum Abholen mit einem Fahrzeug auf den Hof fahren. ')+'Je Fahrt: Carry '+CAP.carry+', Truck '+CAP.truck+', Quad '+CAP.quad+' Pakete.</div>';
    if(!S.holz&&!summe(S.mat)&&!FU.length&&!g&&!hn)return h+'<div class="it"><div class="t">Auf dem Hof steht nichts für dich bereit. Gekauft wird an der Kasse im Büro (Schild „KASSE“).</div></div>';
    if(S.holz||hn)h+='<div class="it"><div class="t"><b>Holz</b><div class="sub">auf dem Hof '+S.holz+(f?' · '+f.t.name+' '+hn:'')+'</div></div>'+(hn?'<button data-a="holzweg">Zurück auf den Hof</button>':'')+(f?'<button class="buy" data-a="holzauf"'+(S.holz&&hn<CAP[f.id]?'':' disabled')+'>Holz laden</button>':'')+'</div>';
    if(summe(S.mat)||g){ART.forEach(([n],k)=>{const l=f?lad(f.id)[k]:0;h+='<div class="it"><div class="t"><b>'+n+'</b><div class="sub">auf dem Hof '+S.mat[k]+(f?' · '+f.t.name+' '+l:'')+'</div></div>'+(f?'<button data-a="minus" data-k="'+k+'"'+(l?'':' disabled')+' aria-label="ein Paket abladen">−</button><button data-a="plus" data-k="'+k+'"'+(S.mat[k]&&g<CAP[f.id]?'':' disabled')+' aria-label="ein Paket laden">+</button>':'')+'</div>'});
      if(f)h+=(g?'<div class="row"><button data-a="zurueck">Alles zurück auf den Hof</button></div>':'')+'<button class="big" data-a="voll"'+(summe(S.mat)&&g<CAP[f.id]?'':' disabled')+'>Baumaterial voll laden</button>'}
    if(FU.length)h+='<div class="it"><div class="t"><b>Futter und Salz</b><div class="sub">'+FU.map(w=>KIRRUNG.itName(w)).join(' · ')+'</div></div>'+(f?'<button class="buy" data-a="futter">Futter laden</button>':'')+'</div>';return h},
  (a,k)=>{const L=hofFz(),f=L.find(q=>q.id===fzW)||L[0];if(a==='fz')fzW=k;else if(f){if(a==='plus')ladeMat(f,+k,1);else if(a==='minus')ladeMat(f,+k,-1);else if(a==='voll')vollLaden(f);else if(a==='zurueck')for(let i=0;i<3;i++)ladeMat(f,i,-99);else if(a==='holzauf')ladeHolz(f);else if(a==='holzweg')holzZurueck(f);else if(a==='futter')futterLaden(f)}})}
// Futter vom Hof: so viel, wie auf dieses Fahrzeug passt (die Regeln für Säcke und Bütt stehen in js/kirrung.js und fragen nach dem nächsten Fahrzeug)
function futterLaden(f){const _c=fzCur;let n=0;fzCur=()=>f;try{for(const w of hofFutter().sort((a,b)=>(a.art==='reste')-(b.art==='reste'))){if(KIRRUNG.quadPasst(w)){if(!n)KIRRUNG.aufsQuad(w,false);break}if(KIRRUNG.aufsQuad(w,false))n++}}finally{fzCur=_c}if(n)msg(n+' × Futter '+f.t.auf+' geladen',2.4)}
H.ziele.push(()=>imHof()&&H.drin!==handel&&!WK.carry&&!KIRRUNG.carry?[{label:'Ware verladen',tun:hofFenster}]:[]);
// ===================== Eigenes Schlachthaus =====================
Object.assign(BAU.TYP,{[TYP]:{name:'Schlachthaus',kurz:'eigene Wildkammer mit 4 Haken und Kühlung – 100 % Erlös',art:'haus',holz:BEDARF*3,plan:PR.bauplanHaus,mat:BEDARF*3+' Pakete Baumaterial',steil:1.25}});if(!BAU.REIHE.includes(TYP))BAU.REIHE.push(TYP);
// einfache Form für die blaue Vorschau: Wände, Dach, Tor nach vorn (+z)
{const g=new THREE.Group(),m=new THREE.MeshBasicMaterial(),bx=(w,h,d,x,y,z)=>{const o=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),m);o.position.set(x,y,z);g.add(o)};bx(7.2,2.6,5.1,0,1.3,0);bx(2.2,.12,1.3,-.9,.06,3.3);bx(2.2,2.3,.12,-.9,1.15,2.62);
  const d=new THREE.BufferGeometry(),a=3.88,b=2.99,P=[-a,2.6,b,a,2.6,b,a,2.6,-b,-a,2.6,-b,-a,3.97,0,a,3.97,0];d.setAttribute('position',new THREE.Float32BufferAttribute(P,3));d.setIndex([0,1,5,0,5,4,2,3,4,2,4,5,3,0,4,1,2,5]);d.computeVertexNormals();g.add(new THREE.Mesh(d,m));g.updateMatrixWorld(true);BAU.M[TYP]={ready:true,scene:g,hx:3.88,hz:3.3,h:3.97,r:4.4}}
// Kommt ein Fahrzeug bis ans Tor? Suche auf einem 2-m-Gitter vom Tor weg, bis ein Weg erreicht ist oder es 30 m weit geht
const zf=new Map();function zufahrt(x,z,ry){const key=Math.round(x*2)+','+Math.round(z*2)+','+Math.round(ry*20)+','+S.haus.length;if(zf.has(key))return zf.get(key);const s=Math.sin(ry),c=Math.cos(ry),W=(a,b)=>[x+a*c+b*s,z-a*s+b*c],im=(px,pz)=>{const dx=px-x,dz=pz-z,a=dx*c-dz*s,b=dx*s+dz*c;return Math.abs(a)<4.6&&b>-3.9&&b<4.3},
    ok=(px,pz)=>!im(px,pz)&&!vehTree(px,pz,.85)&&!vehBlocked(px,pz),T=W(-.9,6.2);let gut=false;
  if(ok(T[0],T[1])&&ok(...W(-.9,8))){const L=[[0,0,0]],da=new Set(['0,0']);let n=0;while(L.length&&n++<700){let b=0;for(let i=1;i<L.length;i++)if(L[i][2]>L[b][2])b=i;const [i,j]=L.splice(b,1)[0],px=T[0]+i*2,pz=T[1]+j*2;if(i*i+j*j>225||R0.wegAn(px,pz,0)){gut=true;break}
      for(const [a,d] of [[1,0],[-1,0],[0,1],[0,-1]]){const k=(i+a)+','+(j+d);if(da.has(k))continue;da.add(k);if(ok(px+a*2,pz+d*2)&&ok(px+a,pz+d))L.push([i+a,j+d,(i+a)*(i+a)+(j+d)*(j+d)])}}}
  if(zf.size>300)zf.clear();zf.set(key,gut);return gut}
function platzHaus(x,z,P){if(S.haus.length>=MAXH)return 'Du hast schon '+MAXH+' Schlachthäuser – mehr gehen nicht';const ry=Math.atan2(P[6].x-P[0].x,P[6].z-P[0].z),s=Math.sin(ry),c=Math.cos(ry),Q=[];for(let a=-4;a<=4;a+=2)for(let b=-3.2;b<=5.2;b+=2.1)Q.push({x:x+a*c+b*s,z:z-a*s+b*c});
  for(const p of Q){if(!R0.eigen(p.x,p.z))return 'Nachbarrevier – nur auf eigenen Flächen bauen';const b=R0.belag(p.x,p.z);if(b===BC.WASSER)return 'Im Wasser kannst du nicht bauen';if(R0.imMoor(p.x,p.z))return 'Moor – der Boden ist zu weich';if(R0.ackerAn(p.x,p.z))return 'Auf dem Acker nicht erlaubt';if(R0.lotAn(p.x,p.z,1))return 'Grundstück – hier darfst du nicht bauen';if(R0.strasseAn(p.x,p.z,1))return 'Straße – hier darfst du nicht bauen';if(R0.wegAn(p.x,p.z,.3))return 'Weg im Weg – bitte daneben bauen';
    const pl=R0.platzAn(p.x,p.z,.5);if(pl&&pl.id!=='bauplatz')return 'Dieser Platz ist für ein Gebäude freigehalten'}
  if(B.tafelPos&&Math.hypot(x-B.tafelPos.x,z-B.tafelPos.z)<8)return 'Reviertafel im Weg';for(const f of FZ.list)if(f.ready&&f.owned&&Q.some(p=>fzDist(f,p.x,p.z)<2))return f.t.name+' steht im Weg';
  let lo=1e9,hi=-1e9;for(const p of Q){const h=heightAt(p.x,p.z);lo=Math.min(lo,h);hi=Math.max(hi,h)}if(hi-lo>1.35)return 'Zu steil';if(Q.some(p=>vehTree(p.x,p.z,1.3)))return 'Bäume im Weg';return zufahrt(x,z,ry)?'':'Kein Fahrzeug kommt bis ans Tor'}
// für alle Bauten: Abstand zu den Häusern, die Einfahrt am Tor bleibt frei
{const _b=window.REVIER_BAU;window.REVIER_BAU=function(typ,x,z,P){for(const p of P){const e=H.grundAn(p.x,p.z,typ===TYP?2.5:1.2);if(e)return e.name+' im Weg'}for(const h of S.haus)for(const p of P){const q=h.e.lokal(p.x,p.z);if(q.x>-3&&q.x<1.2&&q.z>3&&q.z<9)return 'Einfahrt vom Schlachthaus freihalten'}return typ===TYP?platzHaus(x,z,P):_b.apply(this,arguments)}}
D.platzHaus=platzHaus;D.zufahrt=zufahrt;
// Haus aufstellen: höchster Punkt des Bodens bestimmt die Höhe, darunter ein Sockel, vorn eine Rampe
const HK=[-2.3,-1.35,-.4,.55],HKY=2.2,HKZ=-.55;
function aufstellen(h){const e=h.e=H.neu({id:'haus_'+h.id,typ:'eigenes',name:'Schlachthaus',x:h.x,z:h.z,ry:h.r,festY:true,tore:{tor_links:1,tor_rechts:1},innen:[-3.3,3.3,-2.4,2.3]});let hi=-1e9,lo=1e9;for(let a=-3.7;a<=3.7;a+=1.85)for(let b=-2.8;b<=3.4;b+=1.55){const p=e.welt(a,b),y=heightAt(p.x,p.z);hi=Math.max(hi,y);lo=Math.min(lo,y)}
  e.y=hi-.02;H.stellen(e);h.pv=h.m.slice();e.fort=()=>h.pv.map(n=>n/BEDARF);e.beiNah=()=>hakenBauen(h);const s=new THREE.Group();s.name='rv_sockel';e.G.add(s);h.sockel=s;
  // Sockel aus Beton und Rampe bis auf den Boden
  const t=hi-lo+.25,geo=new THREE.BoxGeometry(7.3,t,5.3),mat=new THREE.MeshStandardMaterial({color:0x8d8a84,roughness:.95,metalness:0});if(hi-lo>.08){const m=new THREE.Mesh(geo,mat);m.position.set(0,-t/2+.03,0);m.castShadow=m.receiveShadow=true;s.add(m)}
  const v=e.welt(-.9,4.6),ab=heightAt(v.x,v.z)-e.y;if(ab<-.1){let l=Math.min(4,Math.max(1.2,-ab*3.2));const w=e.welt(-.9,3.38+l),yb=heightAt(w.x,w.z)-e.y;e.rampe={x0:-2,x1:.2,z0:3.3,z1:3.38+l,y0:.02,y1:yb+.02};const q=new THREE.BufferGeometry(),x0=-2,x1=.2,z0=2.9,z1=3.38+l,u=Math.min(yb,0)-.3;
      q.setAttribute('position',new THREE.Float32BufferAttribute([x0,.03,z0,x1,.03,z0,x1,yb+.02,z1,x0,yb+.02,z1,x0,u,z0,x1,u,z0,x1,u,z1,x0,u,z1],3));q.setIndex([0,3,2,0,2,1,0,4,7,0,7,3,1,2,6,1,6,5]);const n=q.toNonIndexed();n.computeVertexNormals();const m=new THREE.Mesh(n,mat);m.receiveShadow=true;s.add(m)}
  // solange gebaut wird: Pflöcke mit rot-weißem Band und ein Schild
  if(!h.f){const b=R0.M.kasten(),X=[-4.1,4.1],Z=[-3.1,3.2];for(const x of X)for(const z of Z)b.box('holz',.07,1.1,.07,x,.4,z,0xb48a58);for(let i=0;i<20;i++){const f=i%2?0xf1efe8:0xc62a20;for(const z of Z)if(z<0||i<5||i>12)b.box('matt',.41,.07,.012,-3.895+i*.41,.78,z,f);if(i<15)for(const x of X)b.box('matt',.012,.07,.42,x,.78,-2.89+i*.42,f)}
    b.box('holz',.08,1.5,.08,2.4,.6,3.5,0xa87c4c);b.box('holz',1.5,.55,.04,2.4,1.25,3.55,0xc8a06a);h.band=b.gruppe(true);const t=new THREE.Mesh(new THREE.PlaneGeometry(1.4,.46),new THREE.MeshLambertMaterial({map:signTex(['BAUSTELLE','Schlachthaus'],384,126,'#c8a06a','#2a1d12')}));t.position.set(2.4,1.25,3.575);h.band.add(t);s.add(h.band)}
  e.G.updateMatrixWorld(true);zf.clear();if(B.fertig)B.bodenNeu(h.x,h.z,8);try{scatterGrass(PL.x,PL.z,52,grassFilter)}catch(x){}return h}
{const _g=grassFilter;grassFilter=function(x,z){if(isIsle()&&(H.grundAn(x,z,.35)||H.pflaster(x,z)))return 0;return _g.apply(this,arguments)}}
// „Bauen“ in js/bauen.js legt die Baustelle in BAU.obj an – hier wird daraus ein Haus im Feld revier
function uebernehmen(){let da=null;for(let i=BAU.obj.length-1;i>=0;i--){const o=BAU.obj[i];if(o.typ!==TYP)continue;BAU.obj.splice(i,1);if(S.haus.length>=MAXH)continue;da={id:S.next++,x:o.x,z:o.z,r:o.yaw,m:[0,0,0],f:false,hooks:[null,null,null,null],lager:[],abf:0};S.haus.push(da);aufstellen(da)}return da}
{const _s=saveSoon;saveSoon=function(w){if(w==='baustelle'&&isIsle()&&uebernehmen())setTimeout(()=>msg('Baustelle angelegt – Baumaterial gibt es im Werkstoffhof Haasenbrück ('+BEDARF*3+' Pakete)',4.5),0);return _s.apply(this,arguments)}}
const nahHaus=(r,f)=>{let b=null,bd=r;for(const h of S.haus){if(f&&!f(h))continue;const d=Math.hypot(PL.x-h.x,PL.z-h.z);if(d<bd){bd=d;b=h}}return b};
const bauFz=h=>FZ.list.filter(f=>f.ready&&f.owned&&!f.driving&&geladen(f.id)&&fzDist(f,h.x,h.z)<14);
function abladen(h){let n=0;for(const f of bauFz(h)){const l=S.lad[f.id];for(let k=0;k<3;k++){const q=Math.min(l[k],BEDARF-h.m[k]);l[k]-=q;h.m[k]+=q;n+=q}}if(!n){msg('Kein passendes Material hier – fahr mit dem beladenen Fahrzeug an die Baustelle',3);return 0}
  h.wuchs=true;dirty();const r=summe(rest(h));msg(n+' Pakete abgeladen – '+(r?fahrtText(r):'das Schlachthaus wird fertig!'),3.4);saveSoon('verbauen');return n}
// Wachsen: die Anzeige läuft dem Material in etwa zwei Sekunden hinterher
function wachsen(dt){for(const h of S.haus){if(!h.wuchs)continue;let an=false;for(let k=0;k<3;k++)if(h.pv[k]<h.m[k]){h.pv[k]=Math.min(h.m[k],h.pv[k]+dt*5);an=true}if(h.e.A)h.e.A.fortschritt(...h.e.fort());
    if(!an){h.wuchs=false;if(!h.f&&summe(h.m)>=BEDARF*3){h.f=true;if(h.band){h.sockel.remove(h.band);h.band=null}aktivieren(true);msg('Dein Schlachthaus ist fertig! Häng dein Wild an die Haken – zerwirkt bringt es 100 %.',5);saveSoon('fertig')}}}}
function abreissen(h){if(h.hooks.some(Boolean)){msg('Erst das Wild von den Haken nehmen (zerwirken oder verkaufen)',3);return}if(h.lager.length){msg('Erst das Kühlhaus leeren (Teile verkaufen)',3);return}const z=h.m.map(n=>Math.floor(n/2));if(z.some((n,k)=>S.mat[k]+n>HOFMAX)){msg('Der Hof vom Werkstoffhof ist voll – erst Material abholen',3);return}
  STEU.frage(h.f?'Schlachthaus abreißen?':'Baustelle aufgeben?','Die Hälfte des Materials kommt zurück und steht im Werkstoffhof bereit ('+z[0]+' Steine, '+z[1]+' Balken, '+z[2]+' Dachziegel).',[['Nein',null],['Ja, abreißen',()=>{const i=S.haus.indexOf(h);if(i<0||h.hooks.some(Boolean)||h.lager.length)return;S.haus.splice(i,1);z.forEach((n,k)=>S.mat[k]+=n);if(akt===h)akt=null;H.weg(h.e);zf.clear();aktivieren(true);B.bodenNeu(h.x,h.z,8);dirty();H.zu();msg('Abgerissen – '+summe(z)+' Pakete stehen im Werkstoffhof bereit',3.4);saveSoon('abriss')}]])}
function bauFenster(h){H.auf(()=>{if(!S.haus.includes(h))return null;if(h.f&&!h.wuchs){return '<div class="row"><h2>Schlachthaus</h2><button class="x" data-a="zu">✕ Schließen</button></div><div class="sub">'+h.hooks.filter(Boolean).length+' von 4 Haken belegt · '+h.lager.length+' Teile im Kühlhaus</div><button class="big rot" data-a="weg">Schlachthaus abreißen</button>'}
    const r=summe(rest(h)),L=bauFz(h),n=L.reduce((s,f)=>s+S.lad[f.id].reduce((a,q,k)=>a+Math.min(q,BEDARF-h.m[k]),0),0);let t='<div class="row"><h2>Baustelle · Schlachthaus</h2><button class="x" data-a="zu">✕ Schließen</button></div><div class="sub"><b>'+fahrtText(r)+'</b></div>';
    ART.forEach(([q],k)=>t+='<div class="it"><div style="width:92px">'+q+'</div>'+balken(h.m[k],BEDARF)+'<div>'+h.m[k]+'/'+BEDARF+'</div></div>');t+='<button class="big" data-a="ab"'+(n?'':' disabled')+'>'+(n?'Alles abladen ('+n+' Pakete)':'Alles abladen')+'</button>'+(n?'':'<div class="sub">Kein Material hier. Es steht im Werkstoffhof Haasenbrück.</div>')+'<div class="row" style="margin-top:8px"><button data-a="weg">Baustelle aufgeben</button></div>';return t},
  a=>{if(a==='ab')abladen(h);else if(a==='weg')abreissen(h)})}
H.ziele.push(()=>{const h=nahHaus(11,q=>!q.f);if(!h||WK.carry||KIRRUNG.carry)return [];const n=bauFz(h).reduce((s,f)=>s+geladen(f.id),0),L=[{label:'Baustelle ansehen',tun:()=>bauFenster(h)}];if(n&&summe(rest(h)))L.unshift({label:'Alles abladen ('+n+' Pakete)',tun:()=>abladen(h)});return L});
// ---------- Fertiges Haus: Haken und Kühlhaus. js/wildkammer.js arbeitet immer mit WK.hooks und WK.lager – das nächste Haus wird eingesetzt ----------
let akt=null;const LEER={hooks:WK.hooks,lager:WK.lager},arbeitet=()=>!!(WK.job||WK.jobs.length);D.aktiv=()=>akt;
function aktivieren(sofort){if(altWild||!sofort&&(arbeitet()||WK.ov))return akt;let h=nahHaus(60,q=>q.f)||(akt&&S.haus.includes(akt)?akt:null)||S.haus.find(q=>q.f)||null;if(arbeitet()&&akt&&S.haus.includes(akt))h=akt;akt=h;WK.hooks=h?h.hooks:LEER.hooks;WK.lager=h?h.lager:LEER.lager;WK.models=h&&h.models||[];return h}
const ziel=()=>S.haus.filter(h=>h.f&&h.hooks.includes(null)).sort((a,b)=>Math.hypot(PL.x-a.x,PL.z-a.z)-Math.hypot(PL.x-b.x,PL.z-b.z))[0]||null;
function hakenBauen(h){if(!h.e||!h.e.A||!h.f)return;if(!h.hg){h.hg=new THREE.Group();h.hg.name='rv_haken';h.e.G.add(h.hg)}while(h.hg.children.length)h.hg.remove(h.hg.children[0]);h.models=[];
  h.hooks.forEach((it,i)=>{if(!it)return;const m=wkModel(it,'haken');if(!m)return;h.hg.add(m.g);h.e.G.updateMatrixWorld(true);
    if(typeof HALTUNG!=='undefined'&&HALTUNG.anHaken)try{if(HALTUNG.anHaken(m,it,{x:HK[i],y:HKY,z:HKZ,ry:0},.02,.95)){m.g.updateMatrixWorld(true);h.models[i]={m,it,bb:wkBox(m.g)};return}}catch(e){console.warn('Haltung Haken',e)}
    wkLook(m,it);h.e.G.updateMatrixWorld(true);let bb=wkBox(m.g);const hoch=bb.max.y-bb.min.y;if(hoch>1.72){m.g.scale.multiplyScalar(1.72/hoch);m.g.updateMatrixWorld(true);bb=wkBox(m.g)}   // sehr lange Stücke etwas kleiner, damit sie nicht auf dem Boden liegen
    m.g.position.set(HK[i]-(bb.min.x+bb.max.x)/2,HKY-.05-bb.max.y,HKZ-(bb.min.z+bb.max.z)/2);m.g.updateMatrixWorld(true);h.models[i]={m,it,bb:wkBox(m.g)}});if(h===akt)WK.models=h.models}
wkHooksBuild=function(){if(akt)hakenBauen(akt)};
// Das Fenster öffnet dort, wo man steht: zum Haken drehen, das Stück links im Bild
{const _o=wkOvOpen;wkOvOpen=function(i){if(!akt||!isIsle())return _o.apply(this,arguments);WK.ov=true;WK.sel=i;document.body.classList.add('wkov');$('wkOv').style.display='block';try{if(typeof pcUnlock==='function')pcUnlock(true)}catch(e){}WK.view={x:PL.x,z:PL.z};
  if(i>=0&&H.drin===akt.e){const e=akt.e,p={x:Math.min(2.4,HK[i]+.75),z:1.75},w=e.welt(p.x,p.z),k=e.welt(HK[i],HKZ);PL.x=w.x;PL.z=w.z;cam.position.x=w.x;cam.position.z=w.z;yaw=Math.atan2(-(k.x-w.x),-(k.z-w.z))-.32;pitch=-.16;WK.view=w}wkOvRender()}}
{const _p=wkPickup;wkPickup=function(a,how){if(how!=='haendler'||!isIsle())return _p.apply(this,arguments);if(wkPflicht(a))return;const h=ziel();if(!h){msg('Dafür brauchst du ein eigenes Schlachthaus mit freiem Haken – sonst direkt an den Wildhändler verkaufen',3.4);return}
  const it=wkTake(a);it.abzug=WK_ABHOL;anHaken(h,it);saveSoon('wildhaendler');msg('Der Wildhändler bringt '+it.name+' in dein Schlachthaus (−25 % für die Abholung)',3.6)}}
function anHaken(h,it){const i=h.hooks.indexOf(null);if(i<0)return -1;it.ort='haken';it.haken=i;if(it.kuehl==null)it.kuehl=wkNow();h.hooks[i]=it;hakenBauen(h);return i}
const hausFz=h=>FZ.list.filter(f=>f.ready&&f.owned&&!f.driving&&wkAufQ(f.id).length&&fzDist(f,h.x,h.z)<14);
function aufhaengen(h){let n=0,voll=false;if(WK.carry){const it=WK.carry,i=anHaken(h,it);if(i<0)voll=true;else{WK.carry=null;wkHud();n++}}for(const f of hausFz(h))for(const it of wkAufQ(f.id)){if(anHaken(h,it)<0){voll=true;break}WK.ql.splice(WK.ql.indexOf(it),1);n++}
  wkQuadLook();if(n){msg(n+(n>1?' Stücke hängen':' Stück hängt')+' am Haken – ab jetzt gekühlt'+(voll?'. Alle Haken sind belegt, der Rest bleibt.':''),3.2);saveSoon('abladen')}else msg('Alle Haken belegt – erst zerwirken oder verkaufen',2.6)}
H.ziele.push(()=>{const h=nahHaus(9,q=>q.f);if(!h||KIRRUNG.carry)return [];const L=[],n=(WK.carry?1:0)+hausFz(h).reduce((s,f)=>s+wkAufQ(f.id).length,0);if(!WK.carry&&H.drin===h.e)L.push(reste);if(n)L.unshift({label:n>1?'Wild aufhängen ('+n+')':(WK.carry||wkAufQ(hausFz(h)[0].id)[0]).name+' aufhängen',tun:()=>aufhaengen(h)});
  if(H.drin===h.e&&!WK.carry){if(akt!==h)aktivieren();if(akt===h){const s=H.stelle(h.e,HK.map((x,i)=>({x,z:HKZ,r:2.6,i})).filter(q=>h.hooks[q.i]).concat([{x:-2.75,z:-1.8,r:2.2,lager:1},{x:2.35,z:-.2,r:1.9,tisch:1}]));if(s&&s.i!=null)L.push({label:'Haken '+(s.i+1)+': '+h.hooks[s.i].name+' zerwirken',tun:()=>wkOvOpen(s.i)});else if(s&&s.tisch&&h.hooks.some(Boolean))L.push({label:'Zerwirken',tun:()=>wkOvOpen(h.hooks.findIndex(Boolean))});else if(s)L.push({label:'Kühlhaus: Lager und Verkauf',tun:()=>wkOvOpen(-1)})}
    else L.push({label:'Einen Moment – im anderen Haus wird noch zerwirkt',tun:()=>{}})}
  const p=h.e.lokal(PL.x,PL.z);if(!n&&H.drin!==h.e&&p.z>2&&p.z<7&&Math.abs(p.x+.9)<4)L.push({label:'Schlachthaus verwalten',tun:()=>bauFenster(h)},reste);return L});
// ===================== Alter Stand: Wild aus dem früheren Schlachthaus neben der Hütte =====================
let altWild=null;                                                             // {hooks, lager}: noch nicht ausgezahlt, wird bis dahin unverändert mitgespeichert
{const _t=wkTryRestore;wkTryRestore=function(){const vor=WK.restored,r=_t.apply(this,arguments);if(!vor&&WK.restored){if(WK.hooks.some(Boolean)||WK.lager.length)altWild={hooks:WK.hooks,lager:WK.lager};LEER.hooks=[null,null,null,null];LEER.lager=[];WK.hooks=LEER.hooks;WK.lager=LEER.lager;aktivieren(true)}return r}}
{const _c=wkCollect;const roh=(h,l)=>{const a=WK.hooks,b=WK.lager;WK.hooks=h;WK.lager=l;try{return _c()}finally{WK.hooks=a;WK.lager=b}};D.roh=roh;wkCollect=function(){return isIsle()||akt||altWild?roh(altWild?altWild.hooks:[null,null,null,null],altWild?altWild.lager:[]):roh([null,null,null,null],[])}}
function auszahlen(){if(!altWild||!frei()||!SAVE.gateDone)return;const L=[];for(const it of altWild.hooks)if(it)L.push([it.name+' · '+it.kg+' kg (am Haken)',Math.round(wkItemVal(it))]);const T={};for(const x of altWild.lager){const k=x.von||'Wildbret';(T[k]=T[k]||[0,0]);T[k][0]++;T[k][1]+=x.wert}for(const k in T)L.push([k+' · '+T[k][0]+(T[k][0]>1?' Teile':' Teil')+' (Kühlhaus)',Math.round(T[k][1])]);
  const s=L.reduce((a,q)=>a+q[1],0);altWild=null;WK.items=WK.items.filter(it=>it.ort!=='haken');aktivieren(true);if(s>0)earn(s);S.zettel={L,s};saveSoon('metzger')}
function zettel(){if(!S.zettel||!frei()||!SAVE.gateDone||H.offen()||FZ.driving||document.body.classList.contains('wkov'))return;const Z=S.zettel;H.auf(()=>S.zettel?'<div class="row"><h2>Der Metzger hat alles abgeholt</h2></div><div class="sub">Das alte Schlachthaus neben der Hütte gibt es nicht mehr. Was dort hing oder lag, hat der Metzger zum vollen Wert gekauft:</div>'+Z.L.map(q=>'<div class="it"><div class="t">'+q[0]+'</div><b class="geld">'+fmt(q[1])+'</b></div>').join('')+'<div class="it"><div class="t"><b>Zusammen</b></div><b class="geld">+'+fmt(Z.s)+'</b></div><button class="big" data-a="ok">Alles klar</button>':null,()=>{S.zettel=null;saveSoon('metzger')})}
// ===================== Spielstand (Feld revier.h) =====================
D.packen=()=>({v:1,plan:BAU.plaene.includes(TYP)?1:0,holz:S.holz,mat:S.mat.slice(),lad:Object.fromEntries(Object.entries(S.lad).filter(([,m])=>summe(m)).map(([k,m])=>[k,m.slice()])),next:S.next,zettel:S.zettel||undefined,
  haus:S.haus.map(h=>{const w=D.roh(h.hooks,h.lager);return {id:h.id,x:+h.x.toFixed(2),z:+h.z.toFixed(2),r:+h.r.toFixed(3),m:h.m.slice(),f:h.f||summe(h.m)>=BEDARF*3?1:0,items:w.items.filter(i=>i.ort==='haken'),lager:w.lager}})});
const ganz=(n,a,b)=>Number.isFinite(+n)?Math.max(a,Math.min(b,Math.round(+n))):a,drei=(m,b)=>[0,1,2].map(k=>ganz(Array.isArray(m)?m[k]:0,0,b));
D.laden=function(o){if(o&&(typeof o!=='object'||o.v!==1))o=null;for(const h of S.haus)if(h.e)H.weg(h.e);akt=null;WK.jobs=[];WK.job=null;S.haus=[];S.lad={};S.holz=ganz(o&&o.holz,0,9999);S.mat=drei(o&&o.mat,9999);S.next=ganz(o&&o.next,1,1e9);S.zettel=o&&o.zettel&&Array.isArray(o.zettel.L)?o.zettel:null;
  if(o&&o.lad)for(const id in CAP){const m=drei(o.lad[id],CAP[id]);if(summe(m)&&summe(m)<=CAP[id])S.lad[id]=m}const i=BAU.plaene.indexOf(TYP);if(o&&o.plan){if(i<0)BAU.plaene.push(TYP)}else if(i>=0)BAU.plaene.splice(i,1);
  if(o&&Array.isArray(o.haus))for(const q of o.haus){if(!q||![q.x,q.z,q.r].every(Number.isFinite)||S.haus.length>=MAXH)continue;const h={id:ganz(q.id,1,1e9),x:q.x,z:q.z,r:q.r,m:drei(q.m,99),f:false,hooks:[null,null,null,null],lager:(Array.isArray(q.lager)?q.lager:[]).map(x=>Object.assign({id:'l'+(WK.next++)},x)),abf:0};if(!q.f)h.m.forEach((n,k)=>S.mat[k]+=Math.max(0,n-BEDARF));h.m=h.m.map(n=>Math.min(n,BEDARF));h.f=summe(h.m)>=BEDARF*3;   // Stand mit 60 Paketen je Haus: zu viel Verbautes kommt auf den Hof zurück
    S.next=Math.max(S.next,h.id+1);
    for(const x of Array.isArray(q.items)?q.items:[]){let i=x&&x.haken;if(!x||!x.kk)continue;if(!(i>=0&&i<4)||h.hooks[i])i=h.hooks.indexOf(null);if(i>=0)h.hooks[i]=Object.assign({cuts:{},musLoss:{}},x,{haken:i,ort:'haken'})}S.haus.push(h);if(B.fertig)aufstellen(h)}
  aktivieren(true);dirty()};
{const _c=saveCollect;saveCollect=function(){const s=_c.apply(this,arguments);try{if(s.revier)s.revier.h=D.packen();if(s.bauen&&Array.isArray(s.bauen.plaene))s.bauen.plaene=s.bauen.plaene.filter(t=>t!==TYP)}catch(e){console.warn('Handel speichern',e)}return s}}
// Alte Baustellen und Ladungen mit mehr Holz als heute nötig: der Rest liegt auf dem Hof (js/bauen.js hat ihn beim Laden schon abgeschnitten)
function holzZuViel(b){if(!b)return;const n=x=>Number.isFinite(+x)?Math.max(0,Math.round(+x)):0;let z=0;for(const o of Array.isArray(b.obj)?b.obj:[]){const T=o&&BAU.TYP[o.typ];if(T&&o.typ!==TYP&&!o.fertig)z+=Math.max(0,n(o.holz)-T.holz)}for(const k in b.lad||{})if(CAP[k])z+=Math.max(0,n(b.lad[k])-CAP[k]);if(z){S.holz+=z;dirty()}}
{const _a=saveApply;saveApply=function(){altWild=null;const r=_a.apply(this,arguments);try{D.laden(SAVE.base&&SAVE.base.revier&&SAVE.base.revier.h);holzZuViel(SAVE.base&&SAVE.base.bauen);H.fahrzeugeFrei()}catch(e){console.error('Handel laden',e)}return r}}
{const _b=saveBegin;saveBegin=function(save){const r=_b.apply(this,arguments);if(!save)D.laden(null);return r}}
// ===================== Karte und laufende Arbeit =====================
{const _r=mapRender;mapRender=function(){const r=_r.apply(this,arguments);if(!isIsle())return r;const x=$('mapCv').getContext('2d'),z=MAPV.z,mal=(X,Z,t,c)=>{const [px,py]=mapW2S(X,Z);x.save();x.beginPath();x.arc(px,py,7,0,6.3);x.fillStyle=c;x.fill();x.lineWidth=1.5;x.strokeStyle='#fff6ea';x.stroke();if(z>.42){x.font='600 14px "Barlow Condensed",sans-serif';x.textAlign='center';x.lineWidth=3;x.strokeStyle='rgba(0,0,0,.75)';x.strokeText(t,px,py-11);x.fillStyle='#fff6ea';x.fillText(t,px,py-11)}x.restore();MAPV.pins.push({t:'haus',px,py,name:t,x:X,z:Z})};
  mal(metzger.x,metzger.z,'Metzger','#b0402c');mal(handel.x,handel.z,'Werkstoffhof','#3f7a8c');for(const h of S.haus)mal(h.x,h.z,h.f?'Schlachthaus':'Baustelle',h.f?'#b0402c':'#c79a3a');return r}}
let t=0,mat=false;D.takt=function(dt){if(!B.fertig)return;if(!D.hof)D.hof=hofBauen();for(const h of S.haus)if(!h.e)aufstellen(h);wachsen(dt);if((t-=dt)>0&&!D.neu)return;t=.4;D.neu=false;
  if(!mat&&(Object.keys(S.lad).some(geladen)||Math.hypot(cam.position.x-handel.x,cam.position.z-handel.z)<260)){mat=true;GEBAEUDE.laden(GEBAEUDE.materialListe).then(()=>{D.paketeDa=true;dirty()},()=>{mat=false})}
  ladungZeigen();palettenZeigen();if(palG)palG.visible=!!(handel.nah&&handel.nah.visible);aktivieren();if(altWild)auszahlen();else if(S.zettel)zettel();for(const h of S.haus){const an=!!(h.e.nah&&h.e.nah.visible);if(h.hg)h.hg.visible=an;h.sockel.visible=Math.hypot(cam.position.x-h.x,cam.position.z-h.z)<300}
  if(H.offen()&&!PL.onFoot)H.zu()};
{const _u=updateAnimals;updateAnimals=function(dt){const r=_u.apply(this,arguments);if(started&&isIsle())try{D.takt(dt)}catch(e){if(!D.fehler){D.fehler=e;console.error('Revier-Handel',e)}}return r}}
return Object.assign(D,{CAP,BEDARF,stuecke,abgeben,metzgerFenster,hofFenster,bauFenster,futterLaden,hofFutter,platzMat,platzHolz,zahlen,bestesFz,dem,nenn,imHof,rest,summe,dirty,ART,TYP,reste,ladeMat,vollLaden,ladeHolz,abladen,abreissen,aufhaengen,aktivieren,offen,fehlt,fahrtText,geladen,anHaken,ziel,buett})})();
