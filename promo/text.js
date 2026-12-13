'use strict';
// ===================== Treeline – Werbefilm: Texteinblendungen DE/EN =====================
// Nur Text, ohne Spiel: wird von promo/index.html (über der Szene) und von promo/textlage.html (Aufnahme der Textebene) geladen.
// Sprache: ?lang=de|en (sonst Sprache des Geräts). Alles hängt nur von der Filmzeit T ab (keine CSS-Übergänge) → Bild für Bild gleich.
// Sichere Zone für TikTok/Reels/Shorts: oben 12 %, unten 22 %, links 8 %, rechts 14 % frei.
// Einziger globaler Name: PROMO_TEXT.
const PROMO_TEXT=(()=>{
const q=new URLSearchParams(location.search);
const lang=(q.get('lang')||((navigator.language||'').slice(0,2)==='de'?'de':'en'))==='de'?'de':'en';
// *Wort* = Akzentfarbe
const TX={
  de:{schuss:'Du hast nur einen *Schuss.*',ansitz:'Abend*ansitz.*',arten:['Rotwild.','Damwild.','Schwarzwild.'],warte:'Warte …',
      bauen:['Bauen.','Kirren.','Jagen.'],tro:'Hol dir die *Trophäe.*',cic:'CIC-Punkte',med:{bronze:'Bronze',silber:'Silber',gold:'Gold',diamant:'Diamant'},frei:['Kostenlos im Browser spielen','Handy · iPad · PC']},
  en:{schuss:'You get one *shot.*',ansitz:'Evening *hunt.*',arten:['Red deer.','Fallow deer.','Wild boar.'],warte:'Wait …',
      bauen:['Build.','Bait.','Hunt.'],tro:'Claim your *trophy.*',cic:'CIC points',med:{bronze:'Bronze',silber:'Silver',gold:'Gold',diamant:'Diamond'},frei:['Play free in your browser','Phone · iPad · PC']}}[lang];
const clamp=(x,a,b)=>Math.max(a,Math.min(b,x)),ss=(a,b,x)=>{const t=clamp((x-a)/(b-a),0,1);return t*t*(3-2*t)};
const esc=s=>String(s).replace(/&/g,'&amp;').replace(/</g,'&lt;');
const md=s=>esc(s).replace(/\*(.+?)\*/g,'<em>$1</em>');
const st=document.createElement('style');
st.textContent=`
#prTxt{position:fixed;inset:0;z-index:60;pointer-events:none;font-family:'Barlow Condensed',system-ui,sans-serif;color:#fff8ee}
#prTxt .b{position:absolute;left:8%;width:78%;text-align:center;opacity:0;will-change:transform,opacity}
#prTxt .h{font-weight:900;text-transform:uppercase;font-size:12.2vw;line-height:.9;letter-spacing:.005em;
  text-shadow:0 .25vw 0 rgba(0,0,0,.35),0 .5vw 2.6vw rgba(0,0,0,.75),0 0 .9vw rgba(0,0,0,.5)}
#prTxt em{font-style:normal;color:#ff9a3c}
#prTxt .w{display:block}
#prTxt .s{font-weight:700;font-size:6.4vw;line-height:1.08;text-shadow:0 .3vw 1.6vw rgba(0,0,0,.85)}
#prTxt .n{font-weight:900;font-size:17vw;line-height:.9;color:#ffd08a;font-variant-numeric:tabular-nums;text-shadow:0 .4vw 2.6vw rgba(0,0,0,.8)}
#prTxt .m{display:inline-block;margin-top:1.6vw;padding:.6vw 3vw;border:.35vw solid #f3c25a;border-radius:9vw;color:#f3c25a;font-weight:800;font-size:5.4vw;letter-spacing:.06em;text-transform:uppercase;
  background:rgba(12,14,12,.42);-webkit-backdrop-filter:blur(8px);backdrop-filter:blur(8px)}
`;
document.head.appendChild(st);
const root=document.createElement('div');root.id='prTxt';
const add=(cls,top,html)=>{const d=document.createElement('div');d.className='b '+cls;d.style.top=top;d.innerHTML=html;root.appendChild(d);return d};
// Blöcke: [Element, ein, aus, Art]
const B=[];
B.push([add('h','17%',md(TX.schuss)),.12,1.92]);
B.push([add('h','17%',md(TX.ansitz)),2.2,3.92]);
const arten=add('h','15.5%','');const aw=TX.arten.map((w,i)=>{const s=document.createElement('span');s.className='w';s.innerHTML=md(w);arten.appendChild(s);return s});
B.push([arten,4.12,6.92,'stapel',aw,[4.12,4.62,5.12]]);
B.push([add('h','16%',md(TX.warte)),7.25,9.95]);
const bau=add('h','15.5%','');const bw=TX.bauen.map(w=>{const s=document.createElement('span');s.className='w';s.innerHTML=md(w);bau.appendChild(s);return s});
B.push([bau,11.02,13.98,'stapel',bw,[11.02,12.5,13.25]]);
B.push([add('h','15.5%',md(TX.tro)),14.2,16.95]);
const cic=add('','58%','<div class="n">0,00</div><div class="s">'+esc(TX.cic)+'</div><div class="m">'+esc(TX.gold)+'</div>');
B.push([cic,14.55,16.95]);
B.push([add('s','47.5%',esc(TX.frei[0])+'<br>'+esc(TX.frei[1])),17.45,20.5]);
const num=cic.querySelector('.n'),med=cic.querySelector('.m');
let PTS=+(q.get('pts')||0),MED='';
function setMed(m){MED=m||'';med.textContent=TX.med[MED]||'';med.style.display=TX.med[MED]?'inline-block':'none'}
setMed(q.get('medal')||'');
function pop(el,T,a,b){const k=ss(a,a+.2,T),o=T<a||T>b?0:k*(1-ss(b-.14,b,T));el.style.opacity=o.toFixed(3);
  const sc=.9+.1*k,y=(1-k)*2.4;el.style.transform='translateY('+y.toFixed(2)+'vw) scale('+sc.toFixed(3)+')';el.style.filter=k<1?'blur('+((1-k)*1.2).toFixed(2)+'vw)':''}
function at(T){
  for(const [el,a,b,art,ws,ts] of B){
    if(art==='stapel'){pop(el,T,a,b);ws.forEach((w,i)=>{const k=ss(ts[i],ts[i]+.18,T);w.style.opacity=(T<ts[i]?0:k*(i<ws.length-1&&T>ts[i+1]+.05&&el===bau?.45+.55*(1-ss(ts[i+1],ts[i+1]+.2,T)):1)).toFixed(3);
      w.style.transform='translateX('+((1-k)*-3).toFixed(2)+'vw)'})}
    else pop(el,T,a,b)}
  // CIC zählt hoch
  const k=ss(14.7,16.1,T),v=PTS*(1-Math.pow(1-k,2.2));
  num.textContent=v.toLocaleString(lang==='de'?'de-DE':'en-US',{minimumFractionDigits:2,maximumFractionDigits:2});
  med.style.opacity=ss(16.05,16.3,T).toFixed(3);med.style.transform='scale('+(.8+.2*ss(16.05,16.3,T)).toFixed(3)+')'}
function mount(){if(!root.parentNode)document.body.appendChild(root);at(0)}
if(document.body)mount();else addEventListener('DOMContentLoaded',mount);
return {lang,at,set pts(v){PTS=v||0},get pts(){return PTS},set medal(m){setMed(m)},get medal(){return MED},TX}})();
