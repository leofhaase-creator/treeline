'use strict';
// ===================== Revier (Test) 5/6: Flurschaden – Reifenspuren in Feldern und Abrechnung bei der Ernte. NUR im Testordner bei test/?revier=1 =====================
// Raster 0,25 m je Feld (erst angelegt, wenn dort jemand fährt): 0 = steht, 1–254 = platt mit Fahrtrichtung, 255 = platt, Richtung noch unbekannt (nach dem Laden).
// Zählt auf eigenen und fremden Feldern, jede Stelle nur einmal. Fahrgassen, Feldränder, Stoppeln, kahler Acker und Wiesen zählen nicht. Zu Fuß und durch Wild kein Schaden.
REVIER.FLUR=(()=>{
// ---------- Preise (ändern in revier_preise.js) ----------
const FREI_PROZENT=REVIER_PREISE.flurFrei;                                                      // bis zu diesem Anteil platter Fläche kostet es nichts
const STAFFEL=REVIER_PREISE.flurStaffel;                                      // darüber: bis 5 % 1 $ je m², bis 10 % 2 $, darüber 4 $ (je Stufe nur die Quadratmeter dieser Stufe)
const ZELLE=.25,ZM2=ZELLE*ZELLE,MAX_BYTE=280000;                            // Zellgröße, Platz im Spielstand für alle Felder zusammen
const R0=REVIER,B=R0.WELTB,BC=R0.BC,FR=R0.FRUCHT,$=id=>document.getElementById(id);
const F={felder:{},schuld:0,abr:[],offen:[],hinweis:false,stat:{}};
let alt=null;   // zuletzt gesehener Monat (fortlaufend)
const usd=n=>typeof fmtD==='function'?fmtD(n):Math.round(n)+' $';
// ---------- Raster ----------
function feldR(nr){let e=F.felder[nr];if(!e){const f=R0.NR[nr],x0=Math.floor(f.b.x0/ZELLE)-40,z0=Math.floor(f.b.z0/ZELLE)-40,w=Math.ceil(f.b.x1/ZELLE)+40-x0,h=Math.ceil(f.b.z1/ZELLE)+40-z0;e=F.felder[nr]={nr,x0,z0,w,h,a:new Uint8Array(w*h),n:0,bild:null}}return e}
const wert=(ix,iz)=>{const id=B.MASKE.id;if(!id)return 0;const o=R0.oBE((ix+.5)*ZELLE,(iz+.5)*ZELLE);if(o<0)return 0;const e=F.felder[id[o]];if(!e)return 0;const i=ix-e.x0,j=iz-e.z0;return i<0||j<0||i>=e.w||j>=e.h?0:e.a[j*e.w+i]};
F.platt=(x,z)=>wert(Math.floor(x/ZELLE),Math.floor(z/ZELLE))>0;
// Richtung einer platten Zelle in Bogenmaß (false = steht). Nach dem Laden aus der Form der Spur berechnet.
F.richtung=function(ix,iz){const v=wert(ix,iz);if(!v)return false;if(v<255)return (v-1)/253*6.2832;let xx=0,zz=0,xz=0;for(let j=-6;j<=6;j++)for(let i=-6;i<=6;i++)if(wert(ix+i,iz+j)){xx+=i*i;zz+=j*j;xz+=i*j}let r=.5*Math.atan2(2*xz,xx-zz);if(r<0)r+=6.2832;
  const e=F.felder[B.MASKE.id[R0.oBE((ix+.5)*ZELLE,(iz+.5)*ZELLE)]];e.a[(iz-e.z0)*e.w+ix-e.x0]=1+Math.round(r/6.2832*253);return r};
// Bodenbild (1 m): wie viel davon platt ist
let schmutz=null;
function boden(ix,iz){const i=Math.floor((ix+.5)*ZELLE-R0.BE.x0),j=Math.floor((iz+.5)*ZELLE-R0.BE.z0),x=(R0.BE.x0+i)/ZELLE,z=(R0.BE.z0+j)/ZELLE;let n=0;for(let a=0;a<4;a++)for(let b=0;b<4;b++)if(wert(x+a,z+b))n++;B.MASKE.a[(j*R0.BE.w+i)*4+3]=n?Math.min(255,50+n*17):0;
  if(!schmutz)schmutz=[i,j,i,j];else{schmutz[0]=Math.min(schmutz[0],i);schmutz[1]=Math.min(schmutz[1],j);schmutz[2]=Math.max(schmutz[2],i);schmutz[3]=Math.max(schmutz[3],j)}}
F.flush=function(){if(!schmutz)return;const s=schmutz;schmutz=null;if((s[2]-s[0])*(s[3]-s[1])>400*400){if(B.MASKE.t)B.MASKE.t.needsUpdate=true}else B.maskeTeil(...s)};
const steht=f=>B.fruchtStand(f,JL.monat).voll;
// Zählt diese Stelle? (stehende Frucht, nicht Fahrgasse, nicht Feldrand)
F.zaehlt=function(x,z){const f=R0.ackerAn(x,z);return f&&steht(f)&&!R0.gasseAn(f,x,z)&&R0.FS[R0.oBE(x,z)]>=150?f:null};
// Eine Zelle umlegen; true = neu platt
F.druecken=function(x,z,r,still){const f=F.zaehlt(x,z);if(!f)return false;const e=feldR(f.nr),ix=Math.floor(x/ZELLE),iz=Math.floor(z/ZELLE),o=(iz-e.z0)*e.w+ix-e.x0;if(e.a[o])return false;r=((r%6.2832)+6.2832)%6.2832;e.a[o]=1+Math.round(r/6.2832*253);e.n++;e.bild=null;if(!still){boden(ix,iz);B.fensterZelle(ix,iz)}F.neu=true;return true};
// ---------- Reifen ----------
const REIFEN=[-.13,0,.13];   // Breite einer Reifenspur: Mitte und je 13 cm nach außen
function spur(f,p,q){const t=f.t,L=Math.hypot(q.x-p.x,q.z-p.z);if(L<.001||L>12)return;const n=Math.ceil(L/.12),vor=(q.x-p.x)*-Math.sin(q.h)+(q.z-p.z)*-Math.cos(q.h)>=0,dh=Math.atan2(Math.sin(q.h-p.h),Math.cos(q.h-p.h)),r=Math.atan2(q.z-p.z,q.x-p.x);let neu=0;
  for(let k=1;k<=n;k++){const s=k/n,x=p.x+(q.x-p.x)*s,z=p.z+(q.z-p.z)*s,h=p.h+dh*s,c=Math.cos(h),si=Math.sin(h);if(!R0.oBE(x,z)||!nahFeld(x,z))continue;for(const lz of [t.fz,t.rz])for(const sx of [-1,1])for(const b of REIFEN){const lx=sx*t.track/2+b;if(F.druecken(x+c*lx+si*lz,z-si*lx+c*lz,r))neu++}}
  return neu}
const nahFeld=(x,z)=>{const id=B.MASKE.id,w=R0.BE.w,o=R0.oBE(x,z);if(o<w*3||o>w*(w-3))return false;return id[o]||id[o+3]||id[o-3]||id[o+3*w]||id[o-3*w]};
let vor=null;
{const _v=vehStep;vehStep=function(dt){const r=_v.apply(this,arguments),f=FZ.driving;if(!isIsle()||!f||!B.fertig){vor=null;return r}const q={x:f.x,z:f.z,h:f.h,id:f.id};if(vor&&vor.id===q.id){const n=spur(f,vor,q);if(n){if(!F.hinweis){F.hinweis=true;msg('Du fährst durch ein Feld – der Bauer rechnet Schäden bei der Ernte ab.',6);saveSoon('flur')}else if(Math.abs(f.v)>1&&time-(F.ton||0)>.32){F.ton=time;try{stepSound(.5,true)}catch(e){}}}}vor=q;return r}}
let fT=0;
F.takt=function(dt){if((fT+=dt)>.2){fT=0;F.flush();fensterZeigen()}};
// ---------- Spielstand: je Feld Läufe (platt/steht) als kurze Zahlen, base64 ----------
const B64='ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789-_';
function lauf(e,k){const w=Math.ceil(e.w/k),h=Math.ceil(e.h/k),o=[];let an=0,n=0;const zahl=v=>{do{o.push((v&31)|(v>31?32:0));v>>=5}while(v)};for(let j=0;j<h;j++)for(let i=0;i<w;i++){let p=0;if(k===1)p=e.a[j*w+i]?1:0;else{for(let b=0;b<k&&!p;b++)for(let a=0;a<k;a++)if(i*k+a<e.w&&j*k+b<e.h&&e.a[(j*k+b)*e.w+i*k+a]){p=1;break}}if(p===an)n++;else{zahl(n);n=1;an=p}}zahl(n);return o.map(v=>B64[v]).join('')}
function packen(){let k=1,o;for(;;){o={};let s=0;for(const nr in F.felder){const e=F.felder[nr];if(!e.n)continue;if(e.pk!==k||e.pn!==e.n){e.ps=lauf(e,k);e.pk=k;e.pn=e.n}o[R0.NR[nr].id]=[k,e.n,e.ps];s+=e.ps.length+20}if(s<MAX_BYTE||k>=4)break;k*=2}return o}
function entpacken(o){for(const id in o||{}){const f=R0.FELDER.find(q=>q.id===id),d=o[id];if(!f||!Array.isArray(d)||typeof d[2]!=='string')continue;const k=d[0]|0||1,e=feldR(f.nr),w=Math.ceil(e.w/k),N=w*Math.ceil(e.h/k);let p=0,an=0,v=0,sh=0;for(const c of d[2]){const q=B64.indexOf(c);if(q<0)break;v|=(q&31)<<sh;if(q&32){sh+=5;continue}if(an)for(let i=0;i<v&&p+i<N;i++){const x=(p+i)%w,z=Math.floor((p+i)/w);for(let b=0;b<k;b++)for(let a=0;a<k;a++)if(x*k+a<e.w&&z*k+b<e.h&&(k===1||F.zelleGilt(e,x*k+a,z*k+b)))e.a[(z*k+b)*e.w+x*k+a]=255}p+=v;an^=1;v=0;sh=0}
    let n=0;for(let i=0;i<e.a.length;i++)if(e.a[i])n++;e.n=k===1?n:Math.max(d[1]|0,0)||n}}
F.zelleGilt=(e,i,j)=>B.MASKE.id[R0.oBE((e.x0+i+.5)*ZELLE,(e.z0+j+.5)*ZELLE)]===e.nr;
// Solange die gespeicherten Spuren noch auf das Bodenbild warten, werden sie unverändert weitergereicht (sonst gingen sie beim Speichern im Ladebild verloren)
F.packen=()=>({f:F.warten?F.roh:packen(),s:Math.round(F.schuld),a:F.abr.slice(-40),o:F.offen.slice(-24),h:F.hinweis?1:0});
const gueltig=a=>Array.isArray(a)&&R0.FELDER.some(f=>f.id===a[1])&&[a[0],a[2],a[3],a[4]].every(Number.isFinite);
F.laden=function(d){alleWeg();F.warten=null;F.schuld=0;F.abr=[];F.offen=[];F.hinweis=false;if(d&&typeof d==='object'){F.schuld=Math.max(0,+d.s||0);F.abr=Array.isArray(d.a)?d.a.filter(gueltig):[];F.offen=Array.isArray(d.o)?d.o.filter(gueltig):[];F.hinweis=!!d.h;const los=()=>{entpacken(d.f);allesMalen()};if(B.MASKE.id)los();else{F.roh=d.f||{};F.warten=los}}alt=JL.abs();vor=null};
// nach dem Aufbau der Welt nachholen (beim Laden steht das Bodenbild evtl. noch nicht)
F.bereit=()=>{if(F.warten&&B.MASKE.id){const w=F.warten;F.warten=null;w()}};
function allesMalen(){const A=B.MASKE.a;if(!A)return;for(const nr in F.felder){const e=F.felder[nr];for(let j=0;j<e.h;j++)for(let i=0;i<e.w;i++)if(e.a[j*e.w+i])boden(e.x0+i,e.z0+j)}schmutz=null;if(B.MASKE.t)B.MASKE.t.needsUpdate=true;B.fensterNeu()}
function weg(nr){const e=F.felder[nr];if(!e)return;if(B.MASKE.a){const f=R0.NR[nr];for(let j=Math.floor(e.z0*ZELLE-R0.BE.z0);j<=Math.ceil((e.z0+e.h)*ZELLE-R0.BE.z0);j++)for(let i=Math.floor(e.x0*ZELLE-R0.BE.x0);i<=Math.ceil((e.x0+e.w)*ZELLE-R0.BE.x0);i++){const o=j*R0.BE.w+i;if(B.MASKE.id[o]===f.nr)B.MASKE.a[o*4+3]=0}}delete F.felder[nr]}
function alleWeg(){for(const nr in F.felder)weg(nr);if(B.MASKE.t){B.MASKE.t.needsUpdate=true;B.fensterNeu()}}
// ---------- Abrechnung ----------
F.betrag=function(m2,feld){const p=m2/feld*100;let $=0,u=FREI_PROZENT;for(const [bis,preis] of STAFFEL){if(p<=u)break;$+=(Math.min(p,bis)-u)/100*feld*preis;u=bis}return Math.round($)};
F.anteil=nr=>{const e=F.felder[nr],f=R0.NR[nr],m=e?Math.min(f.m2,e.n*ZM2):0;return {m2:Math.round(m),prozent:m/f.m2*100,betrag:F.betrag(m,f.m2)}};
function ernte(monat,abs){let da=false;for(const f of R0.FELDER){if(FR.ernte[f.art]!==monat||F.abr.some(a=>a[0]===abs&&a[1]===f.id))continue;const q=F.anteil(f.nr);da=true;F.abr.push([abs,f.id,q.m2,+q.prozent.toFixed(2),q.betrag]);F.offen.push([abs,f.id,q.m2,+q.prozent.toFixed(2),q.betrag]);if(F.felder[f.nr])weg(f.nr);
    if(q.betrag>0){shopLoad();const z=Math.min(Math.max(0,SH.money),q.betrag);SH.money-=z;shopSave();F.schuld+=q.betrag-z}}
  if(da){if(B.MASKE.t)B.MASKE.t.needsUpdate=true;B.fensterNeu();F.abr=F.abr.slice(-60);try{renderHud()}catch(e){}saveSoon('ernte')}}
JL.onMonat(art=>{const neu=JL.abs();if(alt==null||F.laedt){alt=neu;return}
  // jeden Monat dazwischen einzeln (auch wenn das Test-Menü mehrere Monate springt); zurückspringen rechnet nichts ab
  if(neu>alt&&neu-alt<=24)for(let a=alt+1;a<=neu;a++)ernte(a%12+1,a);else if(neu!==alt){let w=0;for(const f of R0.FELDER)if(F.felder[f.nr]&&!steht(f)){weg(f.nr);w=1}if(w){B.MASKE.t.needsUpdate=true;B.fensterNeu()}}alt=neu});
// Einnahmen: zuerst die offene Schuld abziehen
{const _e=earn;earn=function(d){if(isIsle()&&d>0&&F.schuld>0){const z=Math.min(d,F.schuld);F.schuld-=z;const r=_e.call(this,d-z);setTimeout(()=>msg(F.schuld>0?usd(z)+' gehen an den Bauern – noch '+usd(F.schuld)+' Schulden':'Deine Schulden beim Bauern sind bezahlt ('+usd(z)+')',4),1800);return r}return _e.apply(this,arguments)}}
// ---------- Fenster ----------
let pauseVor=false;
const ruhig=()=>started&&!ended&&!paused&&isIsle()&&!FZ.driving&&!['sleepOv','mapOv','rvOv','setOv'].some(i=>{const e=$(i);return e&&e.style.display&&e.style.display!=='none'});
function fensterZeigen(){if(!F.offen.length||!ruhig())return;const L=F.offen.splice(0),S=L.filter(a=>a[4]>0||a[2]>0);if(!S.some(a=>a[4]>0)){saveSoon('ernte');msg(S.length?'Ernte: Der Bauer ist zufrieden. Die paar platten Halme kosten nichts.':'Ernte: Kein Flurschaden – der Bauer bedankt sich bei dir.',5);return}
  let o=$('fsOv');if(!o){o=document.createElement('div');o.id='fsOv';o.innerHTML='<div id="fsBox"><h2>Flurschaden – Abrechnung des Bauern</h2><p id="fsT"></p><div id="fsL"></div><div id="fsS"></div><button id="fsOk">Verstanden</button></div>';document.body.appendChild(o);$('fsOk').addEventListener('click',F.zuMachen);for(const ev of ['pointerdown','mousedown','touchstart','wheel'])o.addEventListener(ev,e=>e.stopPropagation(),{passive:true});
    const c=document.createElement('style');c.textContent=`#fsOv{position:fixed;inset:0;z-index:9000;display:none;align-items:center;justify-content:center;background:rgba(8,10,8,.45);font-family:'Barlow Condensed',sans-serif;color:#f3efe4}
#fsBox{width:min(660px,94vw);max-height:92vh;display:flex;flex-direction:column;gap:10px;padding:18px 22px;border-radius:18px;background:rgba(24,28,22,.8);border:1px solid rgba(255,255,255,.2);-webkit-backdrop-filter:blur(16px);backdrop-filter:blur(16px)}#fsBox h2{margin:0;font-size:27px;font-weight:600}#fsT{margin:0;font-size:18px;line-height:1.3;opacity:.9}
#fsL{overflow:auto;min-height:44px;-webkit-overflow-scrolling:touch}#fsL table{width:100%;border-collapse:collapse;font-size:19px}#fsL th{text-align:right;font-weight:500;font-size:16px;opacity:.7;padding:3px 6px}#fsL td{text-align:right;padding:6px;border-top:1px solid rgba(255,255,255,.12)}#fsL th:first-child,#fsL td:first-child{text-align:left}
#fsS{font-size:20px;line-height:1.35;border-top:1px solid rgba(255,255,255,.3);padding-top:9px}#fsS b{font-size:24px;color:#ffc27a}#fsOk{min-height:50px;border-radius:12px;background:rgba(200,120,40,.8);border:1px solid rgba(255,214,150,.6);color:#fff6ea;font:700 20px 'Barlow Condensed',sans-serif;cursor:pointer}
@media(max-height:480px){#fsBox{padding:10px 16px;gap:6px}#fsBox h2{font-size:22px}#fsT{font-size:15px}#fsL table{font-size:16px}#fsL td{padding:3px 6px}#fsS{font-size:17px}#fsOk{min-height:42px}}`;document.head.appendChild(c)}
  const sum=L.reduce((s,a)=>s+a[4],0),zahl=n=>Math.round(n).toLocaleString('de-DE'),st=S.filter(a=>a[2]>0);
  $('fsT').textContent='Die Ernte ist da. Wo du mit dem Fahrzeug durch das Korn gefahren bist, liegt es platt und kann nicht geerntet werden. Bis '+FREI_PROZENT+' % eines Feldes sind frei, den Rest musst du bezahlen.';
  $('fsL').innerHTML='<table><tr><th>Feld</th><th>platt gefahren</th><th>Anteil</th><th>Betrag</th></tr>'+st.map(a=>{const f=R0.FELDER.find(q=>q.id===a[1]);return '<tr><td>'+f.name+' <span style="opacity:.65">('+({mais:'Mais',weizen:'Weizen',raps:'Raps',rueben:'Zuckerrüben'}[f.art])+')</span></td><td>'+zahl(a[2])+' m²</td><td>'+a[3].toFixed(1).replace('.',',')+' %</td><td>'+(a[4]?usd(a[4]):'frei')+'</td></tr>'}).join('')+'</table>';
  $('fsS').innerHTML='Summe: <b>'+usd(sum)+'</b><br>'+(F.schuld>0?'Dein Geld hat nicht gereicht. Offene Schuld: '+usd(F.schuld)+'. Sie wird von deinen nächsten Einnahmen abgezogen.':'Bezahlt. Du hast jetzt noch '+usd(SH.money)+'.');
  pauseVor=paused;paused=true;F.auf=true;o.style.display='flex';try{if(document.body.classList.contains('pc')&&typeof pcUnlock==='function')pcUnlock(true)}catch(e){}}
F.zuMachen=function(){const o=$('fsOv');if(o&&F.auf){o.style.display='none';F.auf=false;paused=pauseVor;saveSoon('ernte')}};
if(typeof pcEscape==='function'){const _e=pcEscape;pcEscape=function(){if(F.auf){F.zuMachen();return}return _e.apply(this,arguments)}}
// ---------- Spuren als kleines Bild für die große Karte (1 Bildpunkt = 0,25 m) ----------
F.bild=function(e){if(!e.bild){const c=document.createElement('canvas');c.width=e.w;c.height=e.h;const x=c.getContext('2d'),im=x.createImageData(e.w,e.h);for(let i=0;i<e.a.length;i++)if(e.a[i]){im.data[i*4]=92;im.data[i*4+1]=52;im.data[i*4+2]=24;im.data[i*4+3]=255}x.putImageData(im,0,0);e.bild=c}return e.bild};
F.zeichnen=function(x,P,z){x.save();x.imageSmoothingEnabled=true;for(const nr in F.felder){const e=F.felder[nr];if(!e.n)continue;const [a,b]=P(e.x0*ZELLE,e.z0*ZELLE),im=F.bild(e);for(const d of z<1.2?[-.6,0,.6]:[0])x.drawImage(im,a+d,b+d*.5,e.w*ZELLE*z,e.h*ZELLE*z)}x.restore()};
Object.assign(F,{ZELLE,FREI_PROZENT,STAFFEL,spur,ernte});
return F})();
