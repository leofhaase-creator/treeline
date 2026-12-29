'use strict';
// ===================== Handy-Apps: Wind, Wetter, Jagdzeiten =====================
(()=>{
const H=HANDY,Q=H.quellen,I=H.zeichen;
// ---------- Wind: dunkle Karte, feine Striche ziehen mit dem Wind (Richtung = Windrichtung, Tempo = Stärke) ----------
const WAHL=[['jetzt','Jetzt'],['dieser','Dieser Monat'],['naechster','Nächster Monat']];
let wahl='jetzt',sitz=null,karte=null,lauf=0,ansicht=null;
let striche=null;
const neueStriche=()=>Array.from({length:22},(_,i)=>({x:Math.random(),y:Math.random(),l:.7+Math.random()*.6}));
function malen(x,P,z){const W=x.canvas.width,Hh=x.canvas.height,w=Q.wind(wahl),dx=Math.sin(w.d),dy=Math.cos(w.d),len=14+w.v*9;
  x.save();x.lineCap='round';x.lineWidth=1.6;
  for(const s of striche){const a=s.x*W,b=s.y*Hh,l=len*s.l;const g=x.createLinearGradient(a,b,a+dx*l,b+dy*l);g.addColorStop(0,'rgba(214,232,255,0)');g.addColorStop(1,'rgba(214,232,255,.7)');x.strokeStyle=g;x.beginPath();x.moveTo(a,b);x.lineTo(a+dx*l,b+dy*l);x.stroke()}
  // Hochsitze mit Namen (Namen weichen sich aus, der angetippte steht immer da)
  const L=Q.sitze(),belegt=[];x.font='500 14px system-ui,sans-serif';x.textAlign='center';x.textBaseline='middle';
  const reihe=L.slice().sort((a,b)=>(b.name===sitz)-(a.name===sitz)||a.fremd-b.fremd);
  for(const s of reihe){const [a,b]=P(s.x,s.z),an=s.name===sitz;x.fillStyle=s.fremd?'#8b8f92':'#f0e6d2';x.strokeStyle='rgba(8,10,12,.9)';x.lineWidth=2;x.beginPath();x.arc(a,b,an?7:5,0,6.3);x.fill();x.stroke();
    const br=x.measureText(s.name).width+8,k=[a-br/2,b+9,a+br/2,b+27];if(!an&&belegt.some(q=>k[0]<q[2]&&k[2]>q[0]&&k[1]<q[3]&&k[3]>q[1]))continue;belegt.push(k);
    x.lineWidth=3;x.strokeText(s.name,a,b+18);x.fillStyle=s.fremd?'#a7abae':'#e8e2d4';x.fillText(s.name,a,b+18)}
  const s=L.find(s=>s.name===sitz);
  if(s){const gut=Q.sitzGut(s,w.d),t=gut?'guter Wind':'schlechter Wind',[a,b]=P(s.x,s.z);x.font='600 17px system-ui,sans-serif';const br=x.measureText(t).width+22,px=Math.max(br/2+4,Math.min(W-br/2-4,a)),py=Math.max(20,b-27);
    x.fillStyle=gut?'rgba(58,104,62,.95)':'rgba(140,58,44,.95)';x.fillRect(px-br/2,py-15,br,30);x.fillStyle='#fff';x.fillText(t,px,py+1)}
  x.restore()}
function stopp(){if(lauf)cancelAnimationFrame(lauf);lauf=0}
function laufen(){stopp();let t0=performance.now();const tick=t=>{const cv=karte&&karte.cv;if(!cv||!cv.isConnected||!H.ui.offen){lauf=0;return}lauf=requestAnimationFrame(tick);
    const dt=(t-t0)/1000;if(dt<.05)return;t0=t;const w=Q.wind(wahl),v=(18+w.v*26)*Math.min(dt,.1),dx=Math.sin(w.d)*v,dy=Math.cos(w.d)*v;
    for(const s of striche){s.x=(s.x+dx/cv.width+1.1)%1.1-.0;s.y=(s.y+dy/cv.height+1.15)%1.15-.0}karte.zeichne()};lauf=requestAnimationFrame(tick)}
H.apps.wind={zeige(){const w=Q.wind(wahl);
    return {titel:'Wind',kopf:'<span class="hInfo">aus '+Q.windAus(w.d)+'</span>',html:'<div class="hKarteBox"><canvas class="hKarte hKeinWisch" width="720" height="228"></canvas></div><div class="hUnten">'+
      WAHL.map(([k,n])=>'<button class="hKnopf'+(wahl===k?' an':'')+'" data-a="wahl" data-k="'+k+'">'+n+'</button>').join('')+'</div>'}},
  danach(el){const cv=el.querySelector('.hKarte');if(!cv)return;striche=striche||neueStriche();
    // beim ersten Öffnen alle Hochsitze und dich selbst ins Bild nehmen
    let mitte=null,zoom=null;if(!ansicht){const L=Q.sitze().filter(s=>!s.fremd).concat([{x:PL.x,z:PL.z}]),xs=L.map(s=>s.x),zs=L.map(s=>s.z),x0=Math.min(...xs),x1=Math.max(...xs),z0=Math.min(...zs),z1=Math.max(...zs);mitte=[(x0+x1)/2,(z0+z1)/2];zoom=Math.min(1.2,cv.width/(x1-x0+120),cv.height/(z1-z0+90))}
    const k=HANDY.karte(cv,{ansicht,mitte,zoom,malen,tipp(wx,wz,p){let best=null,bd=34;for(const s of Q.sitze()){const [a,b]=k.P(s.x,s.z),d=Math.hypot(a-p[0],b-p[1]);if(d<bd){bd=d;best=s.name}}sitz=best;k.zeichne()}});
    ansicht=k.ansicht;karte=Object.assign(k,{cv});laufen()},
  aktion(a,d){if(a==='wahl'){wahl=d.k;H.neu()}},weg(){stopp();wahl='jetzt';sitz=null;ansicht=null;karte=null}};
// ---------- Wetter: dieser und nächster Monat ----------
H.apps.wetter={zeige(){const karten=[0,1].map(i=>{const w=Q.wetter(i);
    const symbol=w.schnee.startsWith('ja')?'schnee':WETTER.plan(i).nebel>=.55?'nebel':'sonne';
    return '<section class="hWMonat"><h3>'+(i?'Nächster Monat':'Dieser Monat')+'<small>'+Q.MON[w.monat-1]+'</small></h3><div class="hWKopf">'+I(symbol)+'<strong>'+w.tag+'°</strong><i>'+w.nacht+'°</i></div>'+
      '<div class="hZeile"><span>Bei Tag / bei Nacht</span><b>'+w.tag+'° / '+w.nacht+'°</b></div><div class="hZeile"><span>Nebel</span><b>'+w.nebel+'</b></div><div class="hZeile"><span>Schnee</span><b>'+w.schnee+'</b></div>'+
      '<div class="hZeile"><span>Sonnenaufgang</span><b>'+Q.uhr(w.auf)+'</b></div><div class="hZeile"><span>Sonnenuntergang</span><b>'+Q.uhr(w.unter)+'</b></div></section>'}).join('');
  return {titel:'Wetter',kopf:'<span class="hInfo">Jetzt '+Q.temperatur()+' °C</span>',html:'<div class="hWetter2" data-scroll="wet">'+karten+'</div>'}}};
// ---------- Jagdzeiten (Tabelle und Regeln nur aus js/jagdzeiten.js, hier nichts abgeschrieben) ----------
let jm=0,jahres=false;
H.apps.jagd={zeige(){const JZ=Q.jagdzeiten(),mo=((Q.zeit.monat-1+jm+12)%12)+1;
  const kopf='<button class="hKnopf rund" data-a="m" data-n="-1" aria-label="Monat zurück">'+I('zurueck')+'</button><span class="hMonatName">'+Q.MON[mo-1]+(jm===0?' <small>jetzt</small>':'')+'</span><button class="hKnopf rund" data-a="m" data-n="1" aria-label="Monat weiter">'+I('weiter')+'</button><button class="hKnopf'+(jahres?' an':'')+'" data-a="jahr">Jahr</button>';
  if(jahres){let t='<table><tr><th></th>'+Q.MON.map((m,i)=>'<th class="'+(i+1===mo?'cur':'')+'">'+m.slice(0,1)+'</th>').join('')+'</tr>';
    for(const T of JZ.TAB)for(const r of T.rows)t+='<tr><td>'+(T.rows.length>1?T.art+' · ':'')+r[1].replace('alle Klassen¹','Schwarzwild¹')+'</td>'+Q.MON.map((m,i)=>'<td class="'+(i+1===mo?'cur':'')+'"><i class="'+(JZ.offen(r[0],i+1)?'f':'')+'"></i></td>').join('')+'</tr>';
    return {titel:'Jagdzeiten',kopf,html:'<div class="hJahr" data-scroll="jahr">'+t+'</table><p>Grün = Jagdzeit. ¹ Führende Bachen sind immer geschont.</p></div>'}}
  const karten=JZ.TAB.map(T=>{const n=T.rows.filter(r=>JZ.offen(r[0],mo)).length;return '<section class="'+(n?'':'zu')+'"><h3>'+T.art+'<small>'+(n===T.rows.length?'alles frei':n?n+' von '+T.rows.length+' frei':'Schonzeit')+'</small></h3>'+
    T.rows.map(r=>{const f=JZ.offen(r[0],mo);return '<div class="hZeile"><span>'+r[1]+'</span><small>'+JZ.zeitText(r[2])+'</small><b class="'+(f?'gut':'schlecht')+'">'+(f?'frei':'Schonzeit')+'</b></div>'}).join('')+'</section>'}).join('');
  return {titel:'Jagdzeiten',kopf,html:'<div class="hJagd" data-scroll="jagd">'+karten+'<p>¹ Führende Bachen sind immer geschont.</p></div>'}},
  aktion(a,d){if(a==='m')jm=Math.max(-11,Math.min(11,jm+ +d.n));else if(a==='jahr')jahres=!jahres;H.neu()},
  wisch(r){if(jm===0&&r<0)return false;jm=Math.max(-11,Math.min(11,jm+r));H.neu();return true},weg(){jm=0;jahres=false}};
})();
