'use strict';
// ===================== Optik-Fenster im Laden (Zielfernrohre und Ferngläser) =====================
// Antippen einer Karte (oder „Durchschauen“ in „Ausrüsten“) öffnet ein Fenster:
// links das Glas als drehbares 3D-Modell mit Beschreibung, rechts der Blick hindurch auf die Wildscheibe vom Schießstand
// (models/wild_target.jpg, 1,6 × 1,2 m) – Vergrößerung und Entfernung verstellbar, Sehfeld wie in echt.
// Braucht: three.js, shopobj.js (SHOPOBJ), zielfernrohr.js (ZF), shop3d.js (SHOP3D, nur für das TH-15).
const OPTIK=(()=>{
  const ok3=typeof THREE!=='undefined';
  const DISTS=[25,50,75,100,150,200,250,300];
  const BOARD_W=1.6,BOARD_H=1.2,EYE=1.6;          // Scheibe (m), Augenhöhe über dem Boden
  let ov=null,st=null;
  // Wildscheibe und Wärmebild-Fassung (Wild weiß, Rest dunkel)
  const img={n:null,t:null,ready:false,cbs:[]};
  function loadImg(cb){if(img.ready){cb();return}img.cbs.push(cb);if(img.n)return;img.n=new Image();
    img.n.onload=()=>{const c=document.createElement('canvas');c.width=400;c.height=300;const x=c.getContext('2d');x.drawImage(img.n,0,0,400,300);
      const d=x.getImageData(0,0,400,300),p=d.data;for(let i=0;i<p.length;i+=4){const wild=p[i]<170&&p[i+1]<140&&p[i+2]<110;const v=wild?235+Math.random()*20:38+Math.random()*10;p[i]=p[i+1]=p[i+2]=v}
      x.putImageData(d,0,0);img.t=c;img.ready=true;for(const f of img.cbs.splice(0))f()};
    img.n.onerror=()=>{img.ready=true;for(const f of img.cbs.splice(0))f()};img.n.src='models/wild_target.jpg'}
  // Sehfeld in m auf 100 m
  function fov100(){const q=st.q;if(st.kind==='bino')return q.fov?q.fov/10:(q.thermal?7:10);if(q.ret==='rp')return 30;return Math.min(36,36/Math.max(1,st.mag))}
  const el=(t,c,txt)=>{const e=document.createElement(t);if(c)e.className=c;if(txt!=null)e.textContent=txt;return e};

  // ---------- Blick durchs Glas (Canvas 2D) ----------
  function drawView(){if(!st||!st.cv)return;const cv=st.cv,dpr=Math.min(2,window.devicePixelRatio||1),Wc=cv.clientWidth,Hc=cv.clientHeight;
    if(cv.width!==Math.round(Wc*dpr)||cv.height!==Math.round(Hc*dpr)){cv.width=Math.round(Wc*dpr);cv.height=Math.round(Hc*dpr)}
    const x=cv.getContext('2d');x.setTransform(dpr,0,0,dpr,0,0);x.clearRect(0,0,Wc,Hc);
    const bino=st.kind==='bino',th=!!st.q.thermal,cx=Wc/2,cy=Hc/2,R=Math.min(Hc,bino?Wc/1.62:Wc)/2*.96;
    const d=st.dist,Fw=fov100()*d/100,pxm=2*R/Fw,pxr=pxm*d;      // Pixel je Meter (in d) und je Radiant
    x.save();x.beginPath();
    if(bino){const o=R*.62;x.arc(cx-o,cy,R,0,7);x.moveTo(cx+o+R,cy);x.arc(cx+o,cy,R,0,7)}else x.arc(cx,cy,R,0,7);
    x.clip();
    // Himmel, Horizont auf Augenhöhe, Waldrand weit hinten, Boden
    const yH=cy-(EYE-BOARD_H/2)*pxm;
    let g=x.createLinearGradient(0,cy-R,0,yH);g.addColorStop(0,th?'#151515':'#9fb6c9');g.addColorStop(1,th?'#232323':'#e8d6b8');x.fillStyle=g;x.fillRect(0,0,Wc,Hc);
    // Waldrand ca. 400 m hinter der Scheibe: runde Kronen, 12–18 m hoch
    const tree=.018*pxr;x.fillStyle=th?'#2c2c2c':'#34422c';x.beginPath();x.moveTo(-10,yH);
    for(let i=-240;i<=240;i++){const ang=i*.0012,px=cx+ang*pxr;if(px<-20||px>Wc+20)continue;const h=tree*(.8+.13*Math.sin(i*.9)+.09*Math.sin(i*2.3+1)+.05*Math.sin(i*5.1));x.lineTo(px,yH-h)}
    x.lineTo(Wc+10,yH);x.closePath();x.fill();
    g=x.createLinearGradient(0,yH,0,cy+R);g.addColorStop(0,th?'#2a2a2a':'#7b8a4a');g.addColorStop(1,th?'#333':'#5d6e34');x.fillStyle=g;x.fillRect(0,yH,Wc,Hc);
    // Scheibe mit zwei Pfosten
    const bw=BOARD_W*pxm,bh=BOARD_H*pxm,bx=cx-bw/2,by=cy-bh/2,yG=cy+(BOARD_H/2+.25)*pxm;
    x.fillStyle=th?'#3d3d3d':'#6a4a2c';x.fillRect(bx+bw*.12,by+bh*.9,Math.max(1,.06*pxm),yG-by-bh*.9);x.fillRect(bx+bw*.82,by+bh*.9,Math.max(1,.06*pxm),yG-by-bh*.9);
    const im=th?img.t:img.n;if(im&&img.ready)x.drawImage(im,bx,by,bw,bh);else{x.fillStyle='#e9e4d6';x.fillRect(bx,by,bw,bh)}
    x.restore();
    // Rand (dunkler Ring) und Absehen (gleich groß bei jeder Vergrößerung)
    x.save();x.lineWidth=R*.05;x.strokeStyle='rgba(0,0,0,.85)';x.beginPath();
    if(bino){const o=R*.62;x.arc(cx-o,cy,R,0,7);x.moveTo(cx+o+R,cy);x.arc(cx+o,cy,R,0,7)}else x.arc(cx,cy,R,0,7);x.stroke();x.restore();
    if(bino){x.strokeStyle='#ffd21f';x.lineWidth=2;const k=R*.08;x.beginPath();x.moveTo(cx-k,cy);x.lineTo(cx+k,cy);x.moveTo(cx,cy-k);x.lineTo(cx,cy+k);x.stroke();
      x.fillStyle='#ffd21f';x.font='600 '+Math.round(R*.09)+'px "Barlow Condensed",sans-serif';x.textAlign='center';x.fillText(d.toFixed(2).replace('.',',')+' m',cx,cy+R*.25)}
    else if(st.retS){const N=2*Math.round(R*dpr);if(st.retN!==N){st.retN=N;st.ret=retImg(st.retS,N)}   // Bild genau in Bildschirmgröße, auf ganze Bildpunkte gelegt: Linien bleiben schwarz
      if(st.ret&&st.ret.complete&&st.ret.naturalWidth){x.save();x.setTransform(1,0,0,1,0,0);x.drawImage(st.ret,Math.round(cx*dpr)-N/2,Math.round(cy*dpr)-N/2,N,N);x.restore()}}
    if(!bino&&th){x.fillStyle='#ddd';x.font='600 '+Math.round(R*.07)+'px sans-serif';x.textAlign='center';x.fillText('WÄRMEBILD  '+String(st.mag).replace('.',',')+'×',cx,cy-R*.72)}
  }
  // Absehen als Bild (aus der Zeichnung im Laden, ohne den weißen Hintergrund)
  function retImg(svg,N){if(!svg)return null;const s=svg.cloneNode(true);const f=s.firstElementChild;if(f&&f.tagName==='circle')f.remove();s.setAttribute('width',N);s.setAttribute('height',N);
    for(const l of s.querySelectorAll('[vector-effect]'))l.setAttribute('stroke-width',2*Math.max(1,Math.round(N/200*.3)));
    if(!s.getAttribute('xmlns'))s.setAttribute('xmlns','http://www.w3.org/2000/svg');const i=new Image();i.onload=drawView;i.src='data:image/svg+xml;charset=utf-8,'+encodeURIComponent(new XMLSerializer().serializeToString(s));return i}

  // ---------- 3D-Modell, mit dem Finger drehbar ----------
  function model3d(box){if(!ok3||typeof SHOPOBJ==='undefined')return;const R3=SHOPOBJ.gl();R3.domElement.removeAttribute('style');R3.domElement.removeAttribute('class');R3.setPixelRatio(Math.min(2,window.devicePixelRatio||1));
    const sc=new THREE.Scene();sc.add(new THREE.HemisphereLight(0xfff4e6,0x3a342e,1.0));const k=new THREE.DirectionalLight(0xffffff,1.3);k.position.set(1.5,2,2.2);sc.add(k);const r=new THREE.DirectionalLight(0xbfd6ff,.6);r.position.set(-2,1,-1.5);sc.add(r);
    const cam=new THREE.PerspectiveCamera(28,1,.001,100),piv=new THREE.Group(),tilt=new THREE.Group();tilt.add(piv);sc.add(tilt);tilt.rotation.x=.22;
    box.appendChild(R3.domElement);st.r3=R3;let yaw=-1.25,auto=true,drag=null,dist=1;
    const setObj=o=>{if(!o||!st)return;const bb=new THREE.Box3().setFromObject(o),c=bb.getCenter(new THREE.Vector3());o.position.sub(c);piv.add(o);
      const rad=bb.getSize(new THREE.Vector3()).length()/2;dist=rad/Math.sin(THREE.MathUtils.degToRad(cam.fov/2))*1.02;box.classList.add('real')};
    const q=st.q;
    if(st.kind==='zf'){if(q.thermal){if(typeof SHOP3D!=='undefined')SHOP3D.load('__th').then(o=>o&&setObj(SHOP3D.thGroup()))}
      else if(typeof ZF!=='undefined'&&ZF.has(q.id))ZF.load(q.id).then(()=>setObj(ZF.preview(q.id)))}
    else if(typeof SHOPOBJ!=='undefined'&&SHOPOBJ.has(q.id))SHOPOBJ.load(q.id).then(()=>SHOPOBJ.model(q.id)).then(o=>{if(o){const g=new THREE.Group();g.add(o);setObj(g)}});
    const cv=R3.domElement;cv.style.touchAction='none';
    box.addEventListener('pointerdown',e=>{auto=false;drag={x:e.clientX,y:yaw};try{box.setPointerCapture(e.pointerId)}catch(x){}});
    box.addEventListener('pointermove',e=>{if(drag)yaw=drag.y+(e.clientX-drag.x)*.012});
    box.addEventListener('pointerup',()=>{drag=null});box.addEventListener('pointercancel',()=>{drag=null});
    const loop=()=>{if(!st||st.r3!==R3)return;st.raf=requestAnimationFrame(loop);const w=box.clientWidth,h=box.clientHeight;if(!w||!h)return;{const pr=Math.min(2,window.devicePixelRatio||1);if(R3.getPixelRatio()!==pr)R3.setPixelRatio(pr)}
      if(Math.abs(cv.width-w*R3.getPixelRatio())>1||Math.abs(cv.height-h*R3.getPixelRatio())>1)R3.setSize(w,h,false);cv.style.width=w+'px';cv.style.height=h+'px';
      if(auto)yaw+=.006;piv.rotation.y=yaw;cam.aspect=w/h;const dd=dist*Math.max(1,1/cam.aspect*1.05);cam.position.set(0,0,dd);cam.near=dd/60;cam.far=dd*4;cam.lookAt(0,0,0);cam.updateProjectionMatrix();R3.render(sc,cam)};loop()}

  // ---------- Fenster ----------
  function close(){if(!st)return;if(st.raf)cancelAnimationFrame(st.raf);if(st.r3)st.r3.domElement.remove();removeEventListener('resize',drawView);st=null;if(ov){ov.remove();ov=null}}
  // o = {kind:'zf'|'bino', item, reticle: SVG des Absehens, note: Zusatzzeile (z. B. „sitzt auf …“), lines: Liste „was es kann“}
  function open(o){close();const q=o.item;st={kind:o.kind,q,mag:o.kind==='zf'?(q.min||1):0,dist:100};
    ov=el('div');ov.id='optOv';const box=el('div','obox');ov.appendChild(box);
    const head=el('div','ohead');head.appendChild(el('h2',null,q.name));const cl=el('button','btn sec','✕ Zurück');cl.addEventListener('click',close);head.appendChild(cl);box.appendChild(head);
    const L=el('div','oleft'),M=el('div','om3');L.appendChild(M);M.appendChild(el('span','oload','Modell wird geladen …'));M.appendChild(el('span','ohint','Mit dem Finger drehen'));
    const tags=el('div','tags');const tg=(t,c)=>tags.appendChild(el('span','tag'+(c?' '+c:''),t));
    if(o.kind==='zf'){tg('Vergrößerung '+q.zoom);if(q.obj)tg('Objektiv '+q.obj+' mm');tg(q.ill?'beleuchtet':'unbeleuchtet',q.ill?'ill':'');if(q.thermal)tg('Wärmebild','ill')}
    else{tg('Vergrößerung '+q.zoom);if(q.obj)tg('Objektiv '+q.obj+' mm');if(q.fov)tg('Sehfeld '+q.fov+' m/1000 m');if(q.thermal)tg('Wärmebild','ill')}
    L.appendChild(tags);if(o.note)L.appendChild(el('p','onote',o.note));L.appendChild(el('p','desc',q.desc||''));
    const lines=o.lines||q.can||autoLines(o.kind,q);if(lines&&lines.length){const ul=el('ul','can');for(const t of lines)ul.appendChild(el('li',null,t));L.appendChild(ul)}
    const Rr=el('div','oright'),cv=el('canvas','oview');Rr.appendChild(cv);st.cv=cv;
    const ctl=el('div','octl');
    // Vergrößerung
    if(o.kind==='zf'&&q.max>q.min){const z=el('div','orow'),mn=el('button','btn sec','−'),pl=el('button','btn sec','+'),lab=el('b');
      const sl=el('input');sl.type='range';sl.min=q.min;sl.max=q.max;sl.step=.5;sl.value=q.min;sl.setAttribute('aria-label','Vergrößerung');
      const set=v=>{st.mag=Math.max(q.min,Math.min(q.max,Math.round(v*2)/2));sl.value=st.mag;lab.textContent=String(st.mag).replace('.',',')+'-fach';drawView()};
      mn.addEventListener('click',()=>set(st.mag-(q.max>8?1:.5)));pl.addEventListener('click',()=>set(st.mag+(q.max>8?1:.5)));sl.addEventListener('input',()=>set(+sl.value));
      cv.addEventListener('wheel',e=>{e.preventDefault();set(st.mag+(e.deltaY<0?.5:-.5))},{passive:false});
      z.appendChild(el('span','olab','Zoom'));z.appendChild(mn);z.appendChild(sl);z.appendChild(pl);z.appendChild(lab);ctl.appendChild(z);st.setMag=set;set(q.min)}
    else ctl.appendChild(el('div','orow ofix',o.kind==='zf'?(q.ret==='rp'?'Rotpunkt – keine Vergrößerung (1×)':'Feste Vergrößerung '+q.zoom):'Fernglas mit fester Vergrößerung '+q.zoom+' – gelbes Kreuz = Entfernungsmesser'));
    // Entfernung: antippen = nächste Stufe
    const dr=el('div','orow'),dm=el('button','btn sec','−'),dp=el('button','btn sec','+'),chip=el('button','chip sel odist');
    const setD=i=>{i=(i+DISTS.length)%DISTS.length;st.di=i;st.dist=DISTS[i];chip.textContent=DISTS[i]+' m';drawView()};
    dm.addEventListener('click',()=>setD(Math.max(0,st.di-1)));dp.addEventListener('click',()=>setD(Math.min(DISTS.length-1,st.di+1)));chip.addEventListener('click',()=>setD(st.di+1));
    dr.appendChild(el('span','olab','Entfernung'));dr.appendChild(dm);dr.appendChild(chip);dr.appendChild(dp);dr.appendChild(el('span','osub','Scheibe vom Schießstand, 1,6 m breit – antippen für die nächste Entfernung'));
    ctl.appendChild(dr);Rr.appendChild(ctl);
    const body=el('div','obody');body.appendChild(L);body.appendChild(Rr);box.appendChild(body);
    ov.addEventListener('click',e=>{if(e.target===ov)close()});document.body.appendChild(ov);
    st.ret=null;st.retN=0;st.retS=o.kind==='zf'?(q.ret==='rp'?rpSvg():o.reticle):null;
    setD(DISTS.indexOf(100));model3d(M);loadImg(drawView);addEventListener('resize',drawView);requestAnimationFrame(drawView)}
  function rpSvg(){const NS='http://www.w3.org/2000/svg',s=document.createElementNS(NS,'svg');s.setAttribute('viewBox','0 0 200 200');const c=document.createElementNS(NS,'circle');c.setAttribute('cx',100);c.setAttribute('cy',100);c.setAttribute('r',2.6);c.setAttribute('fill','#e0262a');s.appendChild(document.createElementNS(NS,'circle'));s.appendChild(c);return s}
  function autoLines(kind,q){if(kind!=='zf')return null;const L=[];
    if(q.ret==='rp')L.push('Roter Punkt, beide Augen offen – sehr schnell im Ziel, für Drückjagd und nahe Schüsse bis ca. 80 m');
    else L.push(q.zoom+' Vergrößerung – am Anfang weites Sehfeld zum Finden, dann heranzoomen');
    if(q.obj)L.push('Objektiv '+q.obj+' mm'+(q.obj>=56?' – sehr hell, gut für Abendansitz und Mondlicht':q.obj>=50?' – hell bis in die Dämmerung':q.obj<=24?' – klein und leicht, eher für den Tag':' – guter Allrounder'));
    if(q.ill&&q.ret!=='rp'&&!q.thermal)L.push('Leuchtpunkt in der Mitte – das Absehen bleibt auch vor dunklem Wild sichtbar');
    if(q.ret==='a43')L.push('Haltepunkte unter der Mitte für weite Schüsse (ballistisches Absehen)');
    if(q.thermal)L.push('Wärmebild: Wild leuchtet weiß, auch nachts – erlaubt nur auf Schwarzwild');
    L.push('Tipp: Entfernung antippen und vergleichen, wie groß das Stück bei 50, 100 und 200 m wirkt');return L}
  return {open,close,isOpen:()=>!!st};
})();
