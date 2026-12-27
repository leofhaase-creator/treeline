// Prüfung der Testseite Aufbrechen: node pruefen.js <Adresse der Seite> [arten] [breite höhe] [hang] [abend]
// Läuft ohne Zeichnen (nur Rechenzeit): drei Abläufe, „Schnell“, Abbrechen in jedem Schritt, haufen(), Sprünge der Hände, Trefferformen unverändert.
const {chromium}=require('playwright');(async()=>{const [,,url,arten='rehbock,hirsch,keiler,kitz',w='1180',h='820',grad='0',ab='']=process.argv;
const b=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']}),p=await b.newPage({viewport:{width:+w,height:+h}});let f=0;const schlecht=(t)=>{f++;console.log('FEHLER',t)};
p.on('console',m=>{if(/error|warning/.test(m.type())&&!/GPU stall|GroupMarker/.test(m.text()))schlecht(m.text().slice(0,300))});p.on('pageerror',e=>schlecht(e.message));p.on('response',r=>{if(r.status()>=400&&!/favicon/.test(r.url()))schlecht(r.status()+' '+r.url())});
await p.goto(url);await p.waitForFunction(()=>typeof SEITE!=='undefined'&&SEITE.bereit,null,{timeout:120000});
for(const art of arten.split(',')){const o=await p.evaluate(async([art,grad,ab])=>{SEITE.halt=true;const Z=SEITE.Z,_=AUFBRUCH._,dt=1/60,o={art,f:[]};Z.art=art;Z.grad=+grad;Z.abend=!!ab;
  const summe=()=>{let s=0;for(const e of ANA.kindData(art).entries){const a=e.geo.attributes.position.array;for(let i=0;i<a.length;i++)s=(s*31+Math.round(a[i]*1e6))%2147483647}return s},s0=summe();await AUFBRUCH.vorbauen(art);const rr=renderer.render;renderer.render=()=>{};
  const W=new THREE.Vector3();const fahre=(abl,extra)=>{Z.ablauf=abl;SEITE.zeigen();SEITE.los();let t=0,mx=0,sp=0,wo='',alt=null;while(AUFBRUCH.laeuft&&t<60){SEITE.bild(dt);mx=Math.max(mx,SEITE.ms);const L=_.lauf();if(L&&!L.R)continue;t+=dt;if(L){const H=_.HAND.H,q=['L','R'].map(S=>new THREE.Vector3().setFromMatrixPosition(H.B[H.seite[S].i.wri].matrixWorld));if(alt)for(let i=0;i<2;i++){const d=q[i].distanceTo(alt[i])/L.R.M;if(d>sp){sp=d;wo=L.i+':'+L.u.toFixed(2)}}alt=q;if(extra)extra(L,t)}}
    if(!SEITE.tier.aufgebrochen||SEITE.ende!==true)o.f.push(abl+' nicht fertig');return {s:+t.toFixed(1),max:+mx.toFixed(1),sprung:+sp.toFixed(3)+' bei '+wo}};
  o.B=fahre('B');o.A=fahre('A',L=>{if(L.wartet)_.tippen()});
  const ev=(n,x,y)=>(n==='pointermove'?window:document.querySelector('#game')).dispatchEvent(new PointerEvent(n,{pointerId:5,clientX:x,clientY:y,bubbles:true,buttons:1}));let an=false;
  o.C=fahre('C',(L,t)=>{if(L.kern>=0){const x=innerWidth*(.5+.2*Math.cos(t*3)),y=innerHeight*(.4+.2*Math.sin(t*3));if(!an){ev('pointerdown',x,y);an=true}ev('pointermove',x,y)}else if(an){window.dispatchEvent(new PointerEvent('pointerup',{pointerId:5}));an=false}});
  let s=null;const S=fahre('A',(L,t)=>{if(L.wartet&&L.i<2)_.tippen();if(L.i===2&&s===null){s=t;AUFBRUCH.schnell()}});o.schnell=+(S.s-s).toFixed(1);
  for(let k=0;k<7;k++){Z.ablauf='B';SEITE.zeigen();const T=SEITE.tier,L=()=>[...T.g.position.toArray(),...T.g.quaternion.toArray()],v=L(),n=SEITE.S.children.length;SEITE.los();_.rechnen(1e9);_.setze(k,.5);AUFBRUCH.abbrechen();if(L().some((x,i)=>Math.abs(x-v[i])>1e-6)||SEITE.S.children.length!==n||T.aufgebrochen||AUFBRUCH.laeuft)o.f.push('Abbrechen in Schritt '+k)}
  SEITE.zeigen();const H=AUFBRUCH.haufen(SEITE.tier,{boden:SEITE.boden});if(!H||H!==AUFBRUCH.haufen(SEITE.tier))o.f.push('haufen');
  // tiefster und höchster Punkt des Haufens über dem Boden
  let lo=9,hi=-9;for(const m of H.children){if(!m.userData.organ)continue;let u=9;const P=m.geometry.attributes.position;for(let i=0;i<P.count;i++){W.fromBufferAttribute(P,i).add(H.position);const d=W.y-SEITE.boden(W.x,W.z);u=Math.min(u,d);hi=Math.max(hi,d)}lo=Math.min(lo,u)}o.haufen=[+lo.toFixed(3),+hi.toFixed(3)];if(lo<-.03)o.f.push('Haufen im Boden');
  o.dreiecke=_.bauen(art).dreiecke;if(o.dreiecke>60000)o.f.push('Dreiecke');if(summe()!==s0)o.f.push('Trefferformen verändert');renderer.render=rr;return o},[art,grad,ab]);
  for(const x of o.f)schlecht(art+': '+x);delete o.f;console.log(JSON.stringify(o))}
console.log(f?f+' Fehler':'alles in Ordnung');await b.close();process.exit(f?1:0)})();
