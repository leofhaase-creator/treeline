'use strict';
// ===================== Handy: 3D-Gerät und Bewegung =====================
// 3 Zeichenaufrufe (Gehäuse, Bildschirm, Glas). Eigene Szene, wird über die Welt gezeichnet. Geschlossen: nichts.
// Ohne sichtbare Hände: Das Gerät kommt von unten ins Bild und wird unten vom Bildrand angeschnitten (keine berechneten Finger).
HANDY.geraet=(()=>{
const H=HANDY,Q=H.quellen,V=(x,y,z)=>new THREE.Vector3(x,y,z),QU=()=>new THREE.Quaternion(),G=Math.PI/180;
let renderer,szene,cam,dev,glasM,schirmT,schirmC,hemi,sonne,schein,bereit=false;
const M={aktiv:false,lage:'weg',tw:null,dreck:true,zeit:0};
// ---------- Gehäuse: alles in ein Netz mit Farbe je Ecke ----------
function rund(w,h,r){const s=new THREE.Shape(),x=-w/2,y=-h/2;s.moveTo(x+r,y);s.lineTo(x+w-r,y);s.quadraticCurveTo(x+w,y,x+w,y+r);s.lineTo(x+w,y+h-r);s.quadraticCurveTo(x+w,y+h,x+w-r,y+h);
  s.lineTo(x+r,y+h);s.quadraticCurveTo(x,y+h,x,y+h-r);s.lineTo(x,y+r);s.quadraticCurveTo(x,y,x+r,y);return s}
const platte=(w,h,d,r,fase,loch)=>{const s=rund(w-2*fase,h-2*fase,r);if(loch)s.holes.push(rund(loch[0],loch[1],loch[2]));
  const g=new THREE.ExtrudeGeometry(s,{depth:d-2*fase,bevelEnabled:fase>0,bevelThickness:fase,bevelSize:fase,bevelSegments:2,curveSegments:5});g.translate(0,0,-(d-2*fase)/2);return g};
function gehaeuse(){const P=[],N=[],C=[];const col=new THREE.Color();
  const dazu=(g,farbe,x,y,z,rx,ry)=>{let q=g.index?g.toNonIndexed():g;const m=new THREE.Matrix4().makeRotationFromEuler(new THREE.Euler(rx||0,ry||0,0));m.setPosition(x||0,y||0,z||0);q.applyMatrix4(m);
    col.set(farbe);const p=q.attributes.position,n=q.attributes.normal;for(let i=0;i<p.count;i++){P.push(p.getX(i),p.getY(i),p.getZ(i));N.push(n.getX(i),n.getY(i),n.getZ(i));C.push(col.r,col.g,col.b)}};
  const oliv=0x39402f,gummi=0x1b1d18,orange=0xc87a2c,schwarz=0x07080a,metall=0x767a76;
  dazu(platte(.170,.090,.0130,.011,.0016),oliv);                                    // Rückschale
  dazu(platte(.1745,.0945,.0168,.012,.0022,[.158,.0815,.006]),gummi);               // Gummikante, steht über das Glas
  dazu(platte(.1575,.0812,.0012,.006,0),schwarz,0,0,.0068);                          // Glasrand unter dem Bildschirm
  for(const sx of [-1,1])for(const sy of [-1,1]){dazu(platte(.022,.0075,.0182,.0034,.0012),gummi,sx*.0765,sy*.0448,0);dazu(platte(.0075,.022,.0182,.0034,.0012),gummi,sx*.0848,sy*.037,0);
    dazu(new THREE.CylinderGeometry(.0017,.0017,.0004,8),metall,sx*.0765,sy*.0448,-.0093,Math.PI/2)}                   // Stoßecken mit Schraube
  for(const [x,w] of [[-.052,.017],[-.031,.012]])dazu(platte(w,.0035,.0022,.0012,.0005),orange,x,.0475,0,Math.PI/2);   // Tasten oben
  dazu(platte(.020,.0040,.0022,.0014,.0006),gummi,.030,-.0476,0,Math.PI/2);          // Klappe Ladebuchse
  // Rückseite: Kamerablock mit zwei Linsen und Blitz (vom Spieler aus oben links hinten)
  dazu(platte(.044,.027,.0042,.008,.0010),gummi,.048,.022,-.0075);
  for(const x of [.038,.057]){dazu(new THREE.CylinderGeometry(.0078,.0078,.0026,18),metall,x,.022,-.0100,Math.PI/2);dazu(new THREE.CylinderGeometry(.0058,.0058,.0030,18),schwarz,x,.022,-.0102,Math.PI/2);
    dazu(new THREE.SphereGeometry(.0034,12,6,0,Math.PI*2,0,.9),0x223a55,x,.022,-.0090,-Math.PI/2);dazu(new THREE.CircleGeometry(.0009,8),0xbfd6ee,x-.0012,.0234,-.01185,0,Math.PI)}
  dazu(new THREE.CylinderGeometry(.0022,.0022,.0014,10),0xe9dca8,.0475,.0325,-.0092,Math.PI/2);
  for(let i=0;i<6;i++)dazu(platte(.0026,.040,.0014,.001,0),gummi,-.040+i*.0075,-.006,-.0068);                        // Griffrippen
  for(let i=0;i<5;i++)dazu(platte(.0012,.010,.0006,.0005,0),schwarz,.0870,-.008+0*i,-.004+i*.0021,0,Math.PI/2);        // Lautsprecher seitlich
  dazu(new THREE.TorusGeometry(.0045,.0013,6,14),orange,-.0868,-.040,-.002);          // Öse für die Schlaufe
  dazu(platte(.030,.0028,.0012,.001,0),orange,-.045,-.0335,-.0071);
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));g.setAttribute('normal',new THREE.Float32BufferAttribute(N,3));g.setAttribute('color',new THREE.Float32BufferAttribute(C,3));
  return new THREE.Mesh(g,new THREE.MeshStandardMaterial({vertexColors:true,roughness:.78,metalness:.05}))}
// ---------- Bildschirm in der Hand (gezeichnet nur bei Änderung) ----------
function zeichneSchirm(){M.dreck=false;const x=schirmC.getContext('2d'),D=H.sperrDaten(),n=D.nacht;
  const g=x.createLinearGradient(0,0,60,360);g.addColorStop(0,n?'#1c0806':'#1f2a20');g.addColorStop(1,n?'#0b0302':'#141a14');x.fillStyle=g;x.fillRect(0,0,720,360);
  x.fillStyle=n?'rgba(150,50,35,.16)':'rgba(120,160,110,.10)';for(let i=0;i<19;i++){const px=i*40,h=46+((i*47)%58);x.beginPath();x.moveTo(px-30,360);x.lineTo(px,360-h);x.lineTo(px+30,360);x.fill()}
  const f=n?'#e08070':'#f4efe6';x.fillStyle=f;x.textAlign='left';x.textBaseline='alphabetic';
  x.font='600 15px system-ui,sans-serif';x.fillText(D.uhr,20,19);for(let i=0;i<4;i++){x.globalAlpha=i<D.empfang?1:.3;x.fillRect(668+i*8,20-(4+i*3),5,4+i*3)}x.globalAlpha=1;x.textAlign='left';
  x.font='200 104px system-ui,sans-serif';x.fillText(D.uhr,22,186);x.font='500 19px system-ui,sans-serif';x.fillText(D.datum,24,224);
  x.fillStyle=n?'rgba(200,60,40,.13)':'rgba(255,244,226,.085)';x.fillRect(24,244,240,46);x.fillStyle=f;x.textAlign='center';x.font='500 16px system-ui,sans-serif';x.fillText('Entsperren',144,273);x.textAlign='left';
  if(!D.meld.length){x.fillStyle=n?'#b0685a':'#c4beb0';x.textAlign='center';x.fillText('Keine Meldungen',536,196);x.textAlign='left'}
  D.meld.forEach((t,i)=>{const y=196-D.meld.length*32+i*64;x.fillStyle=n?'rgba(200,60,40,.13)':'rgba(255,244,226,.085)';x.fillRect(372,y,326,58);x.fillStyle=f;x.font='500 15px system-ui,sans-serif';x.fillText(t.length>40?t.slice(0,39)+'…':t,386,y+35)});
  schirmT.needsUpdate=true}
function glasBild(){const c=document.createElement('canvas');c.width=256;c.height=128;const x=c.getContext('2d');x.fillStyle='#000';x.fillRect(0,0,256,128);
  const g=x.createLinearGradient(0,0,256,128);g.addColorStop(0,'#000');g.addColorStop(.28,'#000');g.addColorStop(.40,'#6f7f8c');g.addColorStop(.47,'#111');g.addColorStop(.52,'#39434c');g.addColorStop(.58,'#000');g.addColorStop(1,'#1a2228');x.fillStyle=g;x.fillRect(0,0,256,128);
  return new THREE.CanvasTexture(c)}
// ---------- Lagen (Raum der Geräte-Kamera, Meter) ----------
const pose=(x,y,z,rx,ry,rz)=>({p:V(x,y,z),q:QU().setFromEuler(new THREE.Euler(rx,ry,rz))});
const TASCHE=()=>pose(.24,-.34,-.34,.55,-.45,.55);
const HALTEN=()=>pose(.045*Math.min(1.6,cam.aspect)/1.4,-.104,-.345,-.34,-.16,.035);
function NAH(){const L=H.lage(),t=Math.tan(cam.fov/2*G),d=.150*innerHeight/(2*t*L.w),dy=-((L.t+L.h/2)-innerHeight/2)/innerHeight*2*d*t,dx=((L.l+L.w/2)-innerWidth/2)/innerHeight*2*d*t;
  return pose(dx,dy,-d-.0078,0,0,0)}
function fahr(nach,dauer,cb,bogen){M.tw={von:{p:dev.position.clone(),q:dev.quaternion.clone()},nach,t:0,dauer,cb,bogen};M.aktiv=true}
function setze(p){dev.position.copy(p.p);dev.quaternion.copy(p.q)}
const api={
  get aktiv(){return M.aktiv},get lage(){return M.lage},get bereit(){return bereit},
  init(o){renderer=o.renderer;
    szene=new THREE.Scene();cam=new THREE.PerspectiveCamera(42,innerWidth/innerHeight,.02,4);
    hemi=new THREE.HemisphereLight(0xffffff,0x556044,.85);sonne=new THREE.DirectionalLight(0xfff0d8,.7);sonne.position.set(-.5,.8,.6);schein=new THREE.PointLight(0xbfd8ff,0,.6,1.6);szene.add(hemi,sonne,schein);
    dev=new THREE.Group();szene.add(dev);const koerper=gehaeuse();koerper.name='koerper';dev.add(koerper);
    schirmC=document.createElement('canvas');schirmC.width=720;schirmC.height=360;schirmT=new THREE.CanvasTexture(schirmC);schirmT.anisotropy=4;
    const sm=new THREE.Mesh(new THREE.PlaneGeometry(.150,.075),new THREE.MeshBasicMaterial({map:schirmT}));sm.position.z=.0077;sm.name='schirm';dev.add(sm);
    glasM=new THREE.Mesh(new THREE.PlaneGeometry(.1575,.0812),new THREE.MeshBasicMaterial({map:glasBild(),transparent:true,opacity:.20,blending:THREE.AdditiveBlending,depthWrite:false}));glasM.position.z=.0080;glasM.name='glas';dev.add(glasM);
    setze(TASCHE());bereit=true;renderer.compile(szene,cam);zeichneSchirm()},
  holen(cb){M.lage='holt';M.dreck=true;if(!M.aktiv)setze(TASCHE());fahr(HALTEN(),.8,()=>{M.lage='haelt';M.warte={t:.45,cb}},true)},
  nah(cb){M.warte=null;M.lage='kommt';fahr(NAH(),.42,()=>{M.lage='nah';cb&&cb()})},
  fern(){M.dreck=true;M.lage='geht';fahr(HALTEN(),.36,()=>{M.lage='haelt'})},
  weg(){M.warte=null;M.dreck=true;M.lage='steckt';fahr(TASCHE(),.6,()=>{M.lage='weg';M.aktiv=false},true)},
  neuLage(){if(!cam)return;cam.aspect=innerWidth/innerHeight;cam.updateProjectionMatrix();if(M.lage==='nah')setze(NAH());else if(M.lage==='kommt'&&M.tw)M.tw.nach=NAH()},
  schirmNeu(){M.dreck=true},
  trifft(x,y){if(!M.aktiv||M.lage!=='haelt')return false;const r=new THREE.Raycaster();r.setFromCamera({x:x/innerWidth*2-1,y:1-y/innerHeight*2},cam);return r.intersectObjects(dev.children.filter(c=>c.name),false).length>0},
  takt(dt){if(!M.aktiv)return;M.zeit+=dt;
    if(cam.aspect!==innerWidth/innerHeight)api.neuLage();
    const t=M.tw;if(t){t.t=Math.min(1,t.t+dt/t.dauer);const e=t.t*t.t*(3-2*t.t);dev.position.lerpVectors(t.von.p,t.nach.p,e);if(t.bogen)dev.position.x+=Math.sin(e*Math.PI)*.035;dev.quaternion.slerpQuaternions(t.von.q,t.nach.q,e);
      if(t.t>=1){M.tw=null;t.cb&&t.cb()}}
    else if(M.lage==='haelt'){const p=HALTEN();dev.position.copy(p.p);dev.position.y+=Math.sin(M.zeit*1.7)*.0012;dev.position.x+=Math.sin(M.zeit*.9)*.0008;dev.quaternion.copy(p.q)}
    if(M.warte&&!M.tw&&(M.warte.t-=dt)<=0){const c=M.warte.cb;M.warte=null;c&&c()}
    if(M.dreck&&M.lage!=='nah')zeichneSchirm();
    // Licht wie draußen, dazu der Schein des Bildschirms
    const L=Q.welt.licht(),dunkel=Math.max(0,Math.min(1,(.6-L.hell)/.5)),nacht=H.nachtAn();
    hemi.intensity=.12+.78*L.hell;hemi.color.set(L.farbe);sonne.intensity=.06+.66*L.hell;sonne.color.set(L.farbe);
    schein.color.set(nacht?0xff5a3c:0xbfd8ff);schein.intensity=dunkel*(nacht?1.25:1.6);schein.position.copy(V(0,.01,.09).applyQuaternion(dev.quaternion).add(dev.position));
    },
  zeichnen(){if(!M.aktiv||!bereit)return;renderer.clearDepth();renderer.render(szene,cam)},
};
return api;
})();
