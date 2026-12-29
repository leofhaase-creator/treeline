'use strict';
// ===================== Handy: ruhige, dunkle Karte von oben (für Wind und Bestellen) =====================
// HANDY.karte(leinwand, {mitte:[x,z], zoom, tipp(x,z), malen(ctx,P,z), stand}) → {zeichne(), P(x,z), welt(px,py), ansicht}
// Ausrichtung wie die große Karte im Spiel (x nach rechts, z nach unten). Ziehen: Der Inhalt folgt dem Finger. Keine Farbflächen.
HANDY.karte=(()=>{
const Q=HANDY.quellen;
let grund=null;   // {bild, x0,z0, g (Meter je Punkt)}
function masse(){if(Q.revier()){let x0=1e9,z0=1e9,x1=-1e9,z1=-1e9;for(const [x,z] of REVIER.KARTE){x0=Math.min(x0,x);x1=Math.max(x1,x);z0=Math.min(z0,z);z1=Math.max(z1,z)}return {x0:x0-30,z0:z0-30,x1:x1+30,z1:z1+30}}
  return {x0:-ISL,z0:-ISL,x1:ISL,z1:ISL}}
function bauen(){const M=masse(),key=Q.revier()+'|'+M.x0+'|'+M.z0;if(grund&&grund.key===key)return grund;
  const g=Math.max(M.x1-M.x0,M.z1-M.z0)/300,w=Math.ceil((M.x1-M.x0)/g),h=Math.ceil((M.z1-M.z0)/g),c=document.createElement('canvas');c.width=w;c.height=h;const x=c.getContext('2d'),im=x.createImageData(w,h),d=im.data,R=Q.revier(),C=R&&REVIER.BC;
  for(let j=0;j<h;j++)for(let i=0;i<w;i++){const wx=M.x0+(i+.5)*g,wz=M.z0+(j+.5)*g,o=(j*w+i)*4;let v;
    const hoehe=heightAt(wx,wz),b=R?REVIER.belag(wx,wz):0;
    if(hoehe<.8||R&&b===C.WASSER)v=[12,17,21];else{const f=typeof forestD==='function'?forestD(wx,wz):0,k=Math.max(0,Math.min(8,hoehe*.12));v=f>.5?[31,37,33]:[38+k,42+k,43+k]}
    d[o]=v[0];d[o+1]=v[1];d[o+2]=v[2];d[o+3]=255}
  x.putImageData(im,0,0);return grund={key,bild:c,g,x0:M.x0,z0:M.z0,x1:M.x1,z1:M.z1}}
function linien(x,P){x.save();x.lineCap='round';x.lineJoin='round';
  const zug=(l,zu)=>{x.beginPath();l.forEach((q,i)=>{const [a,b]=P(q[0],q[1]);i?x.lineTo(a,b):x.moveTo(a,b)});if(zu)x.closePath();x.stroke()};
  if(Q.revier()){x.strokeStyle='rgba(208,200,180,.28)';x.lineWidth=1.2;for(const w of REVIER.WEGE)zug(w.l);x.strokeStyle='rgba(220,222,224,.45)';x.lineWidth=2.6;zug(REVIER.STR.l);
    for(const f of REVIER.FL){const mein=REVIER.besitz.has(f.id);x.strokeStyle=mein?'rgba(255,178,104,.75)':'rgba(190,194,198,.25)';x.lineWidth=mein?1.6:1;x.setLineDash(mein?[]:[4,5]);zug(f.poly,true)}x.setLineDash([])}
  x.restore()}
return function(cv,o){const G=bauen(),x=cv.getContext('2d'),W=cv.width,H=cv.height;
  const fit=Math.min(W/(G.x1-G.x0),H/(G.z1-G.z0));
  const A=o.ansicht||{cx:o.mitte?o.mitte[0]:(G.x0+G.x1)/2,cz:o.mitte?o.mitte[1]:(G.z0+G.z1)/2,z:o.zoom||fit};
  const klemmen=()=>{A.z=Math.max(fit*.8,Math.min(6,A.z));A.cx=Math.max(G.x0,Math.min(G.x1,A.cx));A.cz=Math.max(G.z0,Math.min(G.z1,A.cz))};klemmen();cv._A=A;
  const P=(wx,wz)=>[W/2+(wx-A.cx)*A.z,H/2+(wz-A.cz)*A.z],welt=(px,py)=>[A.cx+(px-W/2)/A.z,A.cz+(py-H/2)/A.z];
  const hinten=document.createElement('canvas');hinten.width=W;hinten.height=H;const y=hinten.getContext('2d');let alt='';
  function grundbild(){const k=A.cx.toFixed(1)+'|'+A.cz.toFixed(1)+'|'+A.z.toFixed(4);if(k===alt)return;alt=k;y.fillStyle='#0c1114';y.fillRect(0,0,W,H);
    const [ax,ay]=P(G.x0,G.z0);y.imageSmoothingEnabled=true;y.drawImage(G.bild,ax,ay,G.bild.width*G.g*A.z,G.bild.height*G.g*A.z);linien(y,P);
    const L=ISLE.lodge;if(L){const [a,b]=P(L.x,L.z);y.fillStyle='rgba(236,226,204,.9)';y.beginPath();y.moveTo(a-7,b);y.lineTo(a,b-7);y.lineTo(a+7,b);y.lineTo(a+5,b);y.lineTo(a+5,b+6);y.lineTo(a-5,b+6);y.lineTo(a-5,b);y.fill()}}
  function zeichne(){grundbild();x.drawImage(hinten,0,0);o.malen&&o.malen(x,P,A.z)}
  // Finger: ziehen (Inhalt folgt), zwei Finger oder Mausrad zoomen, kurzer Tipp wählt
  const pkt=e=>{const r=cv.getBoundingClientRect();return [(e.clientX-r.left)*W/r.width,(e.clientY-r.top)*H/r.height]};
  const F=new Map();let weg=0,abstand=0;
  cv.onpointerdown=e=>{e.stopPropagation();try{cv.setPointerCapture(e.pointerId)}catch(x){}F.set(e.pointerId,pkt(e));if(F.size===1)weg=0;abstand=0};
  cv.onpointermove=e=>{const p=F.get(e.pointerId);if(!p)return;const q=pkt(e),dx=q[0]-p[0],dy=q[1]-p[1];F.set(e.pointerId,q);weg+=Math.abs(dx)+Math.abs(dy);
    if(F.size===1){A.cx-=dx/A.z;A.cz-=dy/A.z}else{const [a,b]=[...F.values()],d=Math.hypot(a[0]-b[0],a[1]-b[1]);if(abstand)A.z*=d/abstand;abstand=d;weg+=20}klemmen();zeichne()};
  cv.onpointerup=cv.onpointercancel=e=>{const p=F.get(e.pointerId);if(!p)return;F.delete(e.pointerId);abstand=0;if(e.type==='pointerup'&&!F.size&&weg<10&&o.tipp){const [wx,wz]=welt(p[0],p[1]);o.tipp(wx,wz,p)}};
  cv.onwheel=e=>{e.preventDefault();e.stopPropagation();A.z*=Math.exp(-e.deltaY*.0012);klemmen();zeichne()};
  zeichne();return {zeichne,P,welt,ansicht:A}};
})();
