// Prüfung der Landschaftsdaten ohne Browser: node daten_test.js
// d) 200 zufällige Grenzpunkte: links und rechts gehört das Land zur richtigen Fläche · Wege: nie durch ein Feld, zusammenhängend · Plätze eben, frei, mit Zufahrt
const R=require('./daten.js');let ok=1;const p=(n,b,t)=>{if(!b)ok=0;console.log((b?'ok   ':'FEHLER ')+n+(t?' – '+t:''))};
const zf=R.zufall(4242),K=Object.values(R.KANTEN),fl=(x,z)=>{const f=R.flaeche(x,z);return f?f.id:'fremd'};
{let bad=[],n=0;for(const d of [.05,.5,2]){n=0;while(n<200){const k=K[Math.floor(zf()*K.length)],i=1+Math.floor(zf()*(k.l.length-1)),a=k.l[i-1],b=k.l[i],t=.2+zf()*.6,x=a[0]+(b[0]-a[0])*t,z=a[1]+(b[1]-a[1])*t,L=Math.hypot(b[0]-a[0],b[1]-a[1]),nx=-(b[1]-a[1])/L*d,nz=(b[0]-a[0])/L*d;
  if(d>1&&(i<4||i>k.l.length-4))continue;n++;const soll=R.FL.filter(f=>f.k.some(q=>q.replace('-','')===k.id)).map(f=>f.id);while(soll.length<2)soll.push('fremd');const ist=[fl(x+nx,z+nz),fl(x-nx,z-nz)];if(ist.slice().sort().join()!==soll.slice().sort().join())bad.push([k.id,x|0,z|0,ist,soll])}}
 p('Grenzpunkte (3 × 200, 5 cm / 50 cm / 2 m daneben)',!bad.length,JSON.stringify(bad.slice(0,3)))}
// je neuer Grenze 200 Punkte, 5 cm daneben, dazu Abstand der neuen Flächen zum Kartenrand
for(const k of K.filter(k=>k.neu)){let b=0,rd=1e9;for(let n=0;n<200;n++){const i=1+Math.floor(zf()*(k.l.length-1)),a=k.l[i-1],c=k.l[i],t=.2+zf()*.6,x=a[0]+(c[0]-a[0])*t,z=a[1]+(c[1]-a[1])*t,L=Math.hypot(c[0]-a[0],c[1]-a[1]),nx=-(c[1]-a[1])/L*.05,nz=(c[0]-a[0])/L*.05;const soll=R.FL.filter(f=>f.k.some(q=>q.replace('-','')===k.id)).map(f=>f.id);while(soll.length<2)soll.push('fremd');if([fl(x+nx,z+nz),fl(x-nx,z-nz)].sort().join()!==soll.sort().join())b++;const W=R.WELT;rd=Math.min(rd,x-W.x0,W.x1-x,z-W.z0,W.z1-z)}p('neue Grenze '+k.id+' (200 Punkte)',!b&&rd>=60,b+' falsch, Kartenrand '+Math.round(rd)+' m')}
{let b=0;for(let i=0;i<60000;i++){const x=-950+zf()*1900,z=-850+zf()*1750,n=R.FL.filter(f=>R.inPoly(f.poly,x,z)).length,f=R.flaecheNr(x,z);if(n>1||(n===1)!==(f>0&&f<9))b++}p('60.000 Zufallspunkte: Raster = Vieleck, keine Überlappung',!b,b+' falsch')}
p('Größe zusammen',Math.abs(R.FL.reduce((s,f)=>s+f.ha,0)-174.6)<6,R.FL.map(f=>f.id+' '+f.ha.toFixed(1)).join(', '));
{let feld=0,wasser=0,raus=0,steil=0,eng=0;for(const w of R.WEGE)for(let i=1;i<w.l.length;i++){const [x,z]=w.l[i],[a,c]=w.l[i-1],L=Math.hypot(x-a,z-c)||1,st=Math.abs(R.hoeheAn(x,z)-R.hoeheAn(a,c))/L;if(st>.3&&L>1)steil++;for(const s of [-1.5,0,1.5]){const X=x-(z-c)/L*s,Z=z+(x-a)/L*s;if(R.ackerAn(X,Z))feld++;if(R.belag(X,Z)===R.BC.WASSER)wasser++;if(!R.drin(X,Z))raus++}if(R.lotAn(x,z,0)&&!R.strasseAn(x,z,1))eng++}
 p('Wege ohne Feld, Wasser, Garten, Kartenrand',!feld&&!wasser&&!raus&&!eng,JSON.stringify({feld,wasser,raus,eng}));p('Wege nicht zu steil',!steil,steil+' steile Stücke')}
{// Netz: von der Hütte aus über Weg/Straße (1-m-Raster) alles erreichbar?
 const B=R.BE,weg=o=>{const v=B.a[o];return v===R.BC.WEG||v===R.BC.STR},da=new Uint8Array(B.w*B.h),q=[R.oBE(-35,116)];da[q[0]]=1;while(q.length){const o=q.pop();for(const d of [1,-1,B.w,-B.w])if(!da[o+d]&&weg(o+d)){da[o+d]=1;q.push(o+d)}}
 const nah=(x,z,r)=>{for(let i=-r;i<=r;i++)for(let j=-r;j<=r;j++)if(da[R.oBE(x+i,z+j)])return true;return false};
 for(const w of R.WEGE)p('Weg '+w.s+' angeschlossen',nah(w.l[0][0],w.l[0][1],2)&&nah(...w.l[w.l.length-1],2));
 for(const f of R.FL){let n=0;for(let o=0;o<da.length;o+=7)if(da[o]&&(R.FA[o]&127)===f.nr)n++;p('Fläche '+f.name+' über Wege erreichbar',n>5,n+'')}
 p('Hollerbrück erreichbar',nah(450,R.strZ(450),2));
 for(const q of R.PLAETZE){let h0=1e9,h1=-1e9,wald=0,feld=0,z=false;for(let u=-q.w/2;u<=q.w/2;u+=2)for(let v=-q.d/2;v<=q.d/2;v+=2){const c=Math.cos(q.dreh),s=Math.sin(q.dreh),X=q.x+u*c-v*s,Z=q.z+u*s+v*c,h=R.hoeheAn(X,Z);h0=Math.min(h0,h);h1=Math.max(h1,h);if(R.waldAn(X,Z)>.2)wald++;if(R.ackerAn(X,Z))feld++;if(nah(X,Z,2))z=true}
  p('Platz '+q.name,h1-h0<1.2&&!wald&&!feld&&z,`Unterschied ${(h1-h0).toFixed(2)} m, Fläche ${fl(q.x,q.z)}, Zufahrt ${z}`)}}
p('Eigener Punkt bleibt innen',(()=>{let b=0;for(let i=0;i<400;i++){const q=R.eigenPunkt(-400+zf()*900,-400+zf()*900);if(!R.eigen(...q))b++}return !b})());
{let b=0;for(const f of R.FELDER)if(!f.m2)b++;p('Felder',!b,R.FELDER.reduce((s,f)=>s+f.m2,0)/1e4+' ha Acker')}
{const t=process.hrtime.bigint();let s=0;for(let i=0;i<1e6;i++)s+=R.flaecheNr(-900+(i*7919%1800),-800+(i*104729%1700));p('Tempo Flächenprüfung',true,(Number(process.hrtime.bigint()-t)/1e6).toFixed(0)+' ms je Million')}
process.exit(ok?0:1);
