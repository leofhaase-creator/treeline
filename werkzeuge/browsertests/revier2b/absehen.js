// Absehen: alle Typen in Spiel (js/ui.js) und Laden (shop.html) vor hellem und dunklem Grund. Aufruf: node absehen.js <Bilderordner>
// Prüft je Linie: volle Deckung (reines Schwarz) und mindestens 2 echte Bildpunkte Breite; Balken bis zum Rand des Sehfelds.
const {chromium}=require('playwright'),fs=require('fs'),path=require('path');const R=path.join(__dirname,'../../..'),ZIEL=process.argv[2]||'.';
const ui=fs.readFileSync(R+'/js/ui.js','utf8'),sh=fs.readFileSync(R+'/shop.html','utf8');const f=(s,n)=>{const a=s.indexOf('function '+n);let i=s.indexOf('{',a),t=0;for(;;i++){if(s[i]==='{')t++;if(s[i]==='}'&&--t===0)break}return s.slice(a,i+1)};
(async()=>{const b=await chromium.launch();let schlecht=0;for(const [w,h,d] of [[1180,820,2],[844,390,3],[1440,900,1]]){const p=await b.newPage({viewport:{width:w,height:h},deviceScaleFactor:d});
 for(const [g,bg] of [['hell','#dfe9f2'],['dunkel','#33402a']]){const T=['a1','a4','a40','a6','a8','a60','a43','rp','duplex','bdc','punkt'];
  for(const t of T){await p.setContent('<style>body{margin:0;background:'+bg+'}svg.ret{position:fixed}</style><div id=s></div>');await p.addScriptTag({content:f(ui,'gameReticle')+';document.getElementById("s").innerHTML=gameReticle("'+t+'")'});
   const f1=ZIEL+'/abs_'+w+'_'+g+'_'+t+'.png';const k=Math.min(w,h)*.9;await p.screenshot({path:f1,clip:{x:Math.floor((w-k)/2),y:Math.floor((h-k)/2),width:Math.floor(k),height:Math.floor(k)}});
   // Farben zählen: nur Grund, Schwarz und (beim Leuchtpunkt) Rot, keine Zwischentöne an den geraden Linien
   const r=await p.evaluate(async src=>{const i=new Image();i.src=src;await i.decode();const c=document.createElement('canvas');c.width=i.width;c.height=i.height;const x=c.getContext('2d');x.drawImage(i,0,0);const D=x.getImageData(0,0,c.width,c.height).data,bg=[D[0],D[1],D[2]];let schwarz=0,grau=0,min=1e9;const W=c.width,H=c.height,iss=(a,b)=>{const o=(b*W+a)*4;return D[o]+D[o+1]+D[o+2]===0};
     for(let o=0;o<D.length;o+=4){const s=D[o]+D[o+1]+D[o+2];if(s===0)schwarz++;else if(D[o]!==bg[0]&&!(D[o]>D[o+1]*1.6))grau++}
     for(const q of [.12,.3,.44,.56,.7,.88]){for(const quer of [0,1]){const L=Math.round((quer?H:W)*q);let n=0,best=0;for(let k=0;k<(quer?W:H);k++){if(quer?iss(k,L):iss(L,k)){n++}else{if(n&&n<min)min=n;n=0}}}}
     const r=[];for(const [dx,dy] of [[-1,0],[1,0],[0,1],[0,-1]]){let a=0;for(let k=Math.min(W,H)/2|0;k>0;k--){const X=(W/2+dx*k-(dx>0?1:0))|0,Y=(H/2+dy*k-(dy>0?1:0))|0;if([0,-1,1,-2,2].some(e=>dx?iss(X,Y+e):iss(X+e,Y))){a=k;break}}r.push(+(a/(Math.min(W,H)/.9*.85/2)).toFixed(3))}return {schwarz,grau,min:min===1e9?null:min,rand:r}},'data:image/png;base64,'+fs.readFileSync(f1).toString('base64'));
   const ok=t==='rp'||(r.min>=2&&r.grau<=(t==='a1'?4000*d:130*d));if(!ok)schlecht++;if(g==='hell')console.log(w+'x'+h+'@'+d,t,JSON.stringify(r),ok?'':'<<<')}}
  await p.close()}
 // Laden: gleiche Bilder in Kartengröße (96 Bildpunkte)
 {const p=await b.newPage({viewport:{width:900,height:140},deviceScaleFactor:2});await p.setContent('<style>body{margin:8px;background:#26241f;display:flex;gap:12px}svg{width:96px;height:96px}</style>');await p.addScriptTag({content:f(sh,'reticle')+";for(const t of ['a1','a4','a40','a6','a8','a60','a43','rp'])document.body.appendChild(reticle(t))"});await p.screenshot({path:ZIEL+'/abs_laden.png'})}
 await b.close();console.log(schlecht?'FEHLER '+schlecht:'alle in Ordnung')})();
