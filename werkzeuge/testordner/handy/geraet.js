'use strict';
// ===================== Handy: 3D-Gerät, Hände (models/arms.json) und Bewegung =====================
// Gerät: 3 Zeichenaufrufe (Gehäuse, Bildschirm, Glas), Arme: 1. Eigene Szene, wird über die Welt gezeichnet. Geschlossen: nichts.
HANDY.geraet=(()=>{
const H=HANDY,Q=H.quellen,V=(x,y,z)=>new THREE.Vector3(x,y,z),QU=()=>new THREE.Quaternion(),G=Math.PI/180;
let renderer,welt,kamera,szene,cam,dev,rig,arme=null,glasM,schirmT,schirmC,hemi,sonne,schein,weltSchein,bereit=false;
const M={aktiv:false,lage:'weg',tw:null,dreck:true,lh:0,zeit:0};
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
  x.font='600 15px system-ui,sans-serif';x.fillText(D.uhr,20,19);x.textAlign='right';x.fillText(D.akku+' %',700,19);const bx=700-x.measureText(D.akku+' %').width-34;x.strokeStyle=f;x.lineWidth=1.5;x.strokeRect(bx,8,22,12);x.fillStyle=f;x.fillRect(bx+23,11,2.5,6);x.fillRect(bx+2,10,18*D.akku/100,8);for(let i=0;i<4;i++){x.globalAlpha=i<D.empfang?1:.3;x.fillRect(bx-44+i*8,20-(4+i*3),5,4+i*3)}x.globalAlpha=1;x.textAlign='left';
  x.font='200 104px system-ui,sans-serif';x.fillText(D.uhr,22,186);x.font='500 19px system-ui,sans-serif';x.fillText(D.datum,24,224);
  x.fillStyle=n?'rgba(200,60,40,.13)':'rgba(255,244,226,.085)';x.fillRect(24,244,240,46);x.fillStyle=f;x.textAlign='center';x.font='500 16px system-ui,sans-serif';x.fillText('Entsperren',144,273);x.textAlign='left';
  if(D.anruf){x.fillStyle=n?'#3a120e':'#2f5a46';x.fillRect(372,120,326,150);x.fillStyle=f;x.textAlign='center';x.font='600 26px system-ui,sans-serif';x.fillText(D.anruf,535,180);x.font='500 19px system-ui,sans-serif';x.fillText('ruft an – antippen',535,222);x.textAlign='left'}
  else if(!D.meld.length){x.fillStyle=n?'#b0685a':'#c4beb0';x.textAlign='center';x.fillText('Keine Meldungen',536,196);x.textAlign='left'}
  if(!D.anruf)D.meld.forEach((t,i)=>{const y=196-D.meld.length*32+i*64;x.fillStyle=n?'rgba(200,60,40,.13)':'rgba(255,244,226,.085)';x.fillRect(372,y,326,58);x.fillStyle=f;x.font='500 15px system-ui,sans-serif';x.fillText(t.length>40?t.slice(0,39)+'…':t,386,y+35)});
  schirmT.needsUpdate=true}
function glasBild(){const c=document.createElement('canvas');c.width=256;c.height=128;const x=c.getContext('2d');x.fillStyle='#000';x.fillRect(0,0,256,128);
  const g=x.createLinearGradient(0,0,256,128);g.addColorStop(0,'#000');g.addColorStop(.28,'#000');g.addColorStop(.40,'#6f7f8c');g.addColorStop(.47,'#111');g.addColorStop(.52,'#39434c');g.addColorStop(.58,'#000');g.addColorStop(1,'#1a2228');x.fillStyle=g;x.fillRect(0,0,256,128);
  return new THREE.CanvasTexture(c)}
// ---------- Hände: Ruhepose der Arme, Hand ans Gerät, Finger beugen bis sie anliegen ----------
const HALB=[8.6,4.6,.85];   // Gerät in cm (halbe Maße)
function armeBauen(a){
  const dec=(t,T)=>{const b=atob(t),u=new Uint8Array(b.length);for(let i=0;i<b.length;i++)u[i]=b.charCodeAt(i);return new T(u.buffer)};
  const TL=new THREE.TextureLoader(),tx=f=>{const t=TL.load('models/'+f,()=>{M.dreck=true});t.flipY=false;return t};
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.BufferAttribute(dec(a.pos,Float32Array),3));g.setAttribute('normal',new THREE.BufferAttribute(dec(a.nrm,Int8Array),3,true));g.setAttribute('uv',new THREE.BufferAttribute(dec(a.uv,Float32Array),2));
  const ji=dec(a.ji,Uint8Array),si=new Uint16Array(ji.length);si.set(ji);g.setAttribute('skinIndex',new THREE.BufferAttribute(si,4));g.setAttribute('skinWeight',new THREE.BufferAttribute(dec(a.jw,Float32Array),4));g.setIndex(new THREE.BufferAttribute(dec(a.idx,Uint32Array),1));
  const mat=new THREE.MeshStandardMaterial({map:tx(a.map),roughness:.85,metalness:0,skinning:true,side:THREE.DoubleSide});if(a.nrmMap)mat.normalMap=tx(a.nrmMap);
  const ibm=dec(a.ibm,Float32Array),inv=[],bind=[];const bones=a.joints.map(n=>{const b=new THREE.Bone();b.name=n;return b});
  for(let k=0;k<bones.length;k++){const m=new THREE.Matrix4().fromArray(ibm,k*16);inv.push(m);bind.push(m.clone().invert())}
  const R=new THREE.Group(),root=new THREE.Group();R.scale.setScalar(.01);R.add(root);
  a.parent.forEach((p,k)=>(p<0?root:bones[p]).add(bones[k]));
  const mesh=new THREE.SkinnedMesh(g,mat);mesh.frustumCulled=false;R.add(mesh);mesh.bind(new THREE.Skeleton(bones,inv),new THREE.Matrix4());
  const idx=n=>a.joints.findIndex(j=>j.startsWith(n));
  return {bones,bind,parent:a.parent,idx,gruppe:R,mesh,welt:bind.map(m=>m.clone())}}
const pos=m=>V(0,0,0).setFromMatrixPosition(m);
function zerlege(m){const p=V(0,0,0),q=QU(),s=V(0,0,0);m.decompose(p,q,s);return {p,q,s}}
// im Gehäuse? (mit Zuschlag r für die Fingerdicke)
const drin=(p,r)=>Math.abs(p.x)<HALB[0]+r&&Math.abs(p.y)<HALB[1]+r&&Math.abs(p.z)<HALB[2]+r;
// Finger außer dem Daumen bleiben hinter dem Gerät: nichts davon darf vor die Bildschirm-Ebene
const vorne=p=>(p.y>-5.4&&p.z>.2)||p.z>2.2||drin(p,.85);
function rahmenQ(f,n){const z=n.clone().normalize(),y=f.clone().addScaledVector(z,-f.dot(z)).normalize(),x=y.clone().cross(z);return QU().setFromRotationMatrix(new THREE.Matrix4().makeBasis(x,y,z))}
// Pose einer Seite: W = Welt-Matrizen der Knochen (Raum des Geräts in cm)
function handPose(s,ziel){const A=arme,i=n=>A.idx(s+'_'+n),bp=n=>pos(A.bind[i(n)]);
  const wr=bp('wrist'),f0=bp('middle1').sub(wr).normalize(),quer=bp('point1').sub(bp('pink1')).normalize(),n0=s==='R'?quer.clone().cross(f0):f0.clone().cross(quer);n0.normalize();
  const Rh=rahmenQ(ziel.f,ziel.n).multiply(rahmenQ(f0,n0).invert()),W=ziel.hand.clone(),n=V(0,0,1).applyQuaternion(rahmenQ(ziel.f,ziel.n));
  const starr=(k,neuP,R,altP)=>{const b=zerlege(A.bind[k]);const p=b.p.sub(altP).applyQuaternion(R).add(neuP);A.welt[k].compose(p,R.clone().multiply(b.q),b.s)};
  // Hand starr ans Ziel, Unterarm zeigt zum Ellbogen, Oberarm weiter aus dem Bild
  const unter=(k)=>{let p=A.parent[k];while(p>=0){if(p===i('wrist'))return true;p=A.parent[p]}return false};
  starr(i('wrist'),W,Rh,wr);for(let k=0;k<A.bones.length;k++)if(unter(k))starr(k,W,Rh,wr);
  const el=bp('elbow'),vor=wr.clone().sub(el),len=vor.length(),richt=W.clone().sub(ziel.ellbogen).normalize();
  const Ru=QU().setFromUnitVectors(vor.clone().normalize().applyQuaternion(Rh),richt).multiply(Rh),E=W.clone().addScaledVector(richt,-len);
  starr(i('elbow'),E,Ru,el);const sh=bp('arm'),ob=el.clone().sub(sh),r2=richt.clone().add(V(0,.5,-.5)).normalize(),Ro=QU().setFromUnitVectors(ob.clone().normalize().applyQuaternion(Ru),r2).multiply(Ru);
  starr(i('arm'),E.clone().addScaledVector(r2,-ob.length()),Ro,sh);
  // Finger: Gelenk für Gelenk zur Handfläche beugen, bis etwas das Gerät berührt
  const kette=(namen)=>namen.map(x=>i(x));
  const dreh=(ks,j,q)=>{const um=pos(A.welt[ks[j]]);for(let k=j;k<ks.length;k++){const b=zerlege(A.welt[ks[k]]);const p=b.p.sub(um).applyQuaternion(q).add(um);A.welt[ks[k]].compose(p,q.clone().multiply(b.q),b.s)}};
  // Die Endknochen im Modell haben keine brauchbare Ruhelage: Fingerspitze aus den letzten zwei Gliedern berechnen
  const spitze=ks=>{const a=pos(A.welt[ks[1]]),b=pos(A.welt[ks[2]]),m=A.welt[ks[2]].clone();m.setPosition(b.clone().add(b.clone().sub(a).multiplyScalar(.85)));A.welt.push(m);return A.welt.length-1};
  for(const fn of ['point','middle','ring','pink']){const ks=kette([fn+'1',fn+'2',fn+'3']);ks.push(spitze(ks));
    const steckt=j=>{for(let k=j+1;k<ks.length;k++){const a=pos(A.welt[ks[k-1]]),b=pos(A.welt[ks[k]]);if(vorne(b)||drin(a.lerp(b,.5),.8))return true}return false};
    const achse=j=>pos(A.welt[ks[j+1]]).sub(pos(A.welt[ks[j]])).normalize().cross(n).normalize();
    for(let j=0;j<3;j++){const ax=achse(j);
      for(let w=0;w<30&&steckt(j);w++)dreh(ks,j,QU().setFromAxisAngle(ax,-3*G));          // erst frei strecken
      for(let w=0;w<(ziel.max||24)&&!steckt(j);w++){const vorher=ks.map(k=>A.welt[k].clone());dreh(ks,j,QU().setFromAxisAngle(ax,3*G));
        if(steckt(j)){ks.forEach((k,x)=>A.welt[k].copy(vorher[x]));break}}}}
  // Daumen: Gelenke nacheinander auf den Zielpunkt am Rand drehen (um das Gerät herum, nie hinein)
  const ks=kette(['thumb1','thumb2','thumb3']);ks.push(spitze(ks));
  for(let w=0;w<14;w++)for(let j=2;j>=0;j--){const um=pos(A.welt[ks[j]]),a=pos(A.welt[ks[3]]).sub(um).normalize(),b=ziel.daumen.clone().sub(um).normalize();
    const q=QU().setFromUnitVectors(a,b);q.slerp(QU(),1-.45);const vorher=ks.map(k=>A.welt[k].clone());dreh(ks,j,q);
    let stoss=false;for(let k=j+1;k<4;k++){const u=pos(A.welt[ks[k-1]]),v=pos(A.welt[ks[k]]);if(drin(v,.6)||drin(u.lerp(v,.5),.7))stoss=true}if(stoss)ks.forEach((k,x)=>A.welt[k].copy(vorher[x]))}}
const ZIEL={
  R:{hand:V(11.9,-6.5,-4.2),f:V(-.82,.55,.02),n:V(-.05,0,1),ellbogen:V(30,-26,2),daumen:V(9.9,-2.4,1.3),max:20},
  L:{hand:V(-11.9,-6.5,-4.2),f:V(.82,.55,.02),n:V(.05,0,1),ellbogen:V(-30,-26,2),daumen:V(-9.9,-2.4,1.3),max:20}};
const LOKAL={};
function haltung(){handPose('R',ZIEL.R);handPose('L',ZIEL.L);const A=arme;
  // Welt-Matrizen in lokale Knochenwerte umrechnen (Eltern zuerst)
  A.welt.length=A.bones.length;
  A.parent.forEach((p,k)=>{const m=p<0?A.welt[k].clone():A.welt[p].clone().invert().multiply(A.welt[k]);m.decompose(A.bones[k].position,A.bones[k].quaternion,A.bones[k].scale)});
  for(const s of ['L','R']){const k=A.idx(s+'_arm');LOKAL[s]={k,p:A.bones[k].position.clone(),s:A.bones[k].scale.clone()}}}
// linke Hand kommt erst dazu, wenn das Gerät näher kommt
function linke(f){if(!arme||!LOKAL.L)return;M.lh=f;const b=arme.bones[LOKAL.L.k],par=arme.parent[LOKAL.L.k];
  b.scale.copy(LOKAL.L.s).multiplyScalar(f<.02?1e-4:1);
  // Versatz im Raum der Kamera (nach unten links), damit die Hand nie von oben ins Bild dreht
  const v=V(-16,-30,6).multiplyScalar(1-f).applyQuaternion(dev.quaternion.clone().invert());
  if(par>=0){const m=new THREE.Matrix4().extractRotation(arme.welt[par]).invert();v.applyMatrix4(m).divideScalar(zerlege(arme.welt[par]).s.x)}
  b.position.copy(LOKAL.L.p).add(v)}
// ---------- Lagen (Raum der Geräte-Kamera, Meter) ----------
const pose=(x,y,z,rx,ry,rz)=>({p:V(x,y,z),q:QU().setFromEuler(new THREE.Euler(rx,ry,rz))});
const TASCHE=()=>pose(.24,-.34,-.34,.55,-.45,.55);
const HALTEN=()=>pose(.035*Math.min(1.6,cam.aspect)/1.4,-.036,-.345,-.20,-.16,.035);
function NAH(){const L=H.lage(),t=Math.tan(cam.fov/2*G),d=.150*innerHeight/(2*t*L.w),dy=-((L.t+L.h/2)-innerHeight/2)/innerHeight*2*d*t,dx=((L.l+L.w/2)-innerWidth/2)/innerHeight*2*d*t;
  return pose(dx,dy,-d-.0078,0,0,0)}
function fahr(nach,dauer,lhZiel,cb,bogen){M.tw={von:{p:dev.position.clone(),q:dev.quaternion.clone()},nach,t:0,dauer,lh0:M.lh,lh1:lhZiel,cb,bogen};M.aktiv=true}
function setze(p){dev.position.copy(p.p);dev.quaternion.copy(p.q)}
const api={
  get aktiv(){return M.aktiv},get lage(){return M.lage},get bereit(){return bereit},dbg:()=>({arme,dev,cam,szene,M}),
  async init(o){renderer=o.renderer;welt=o.scene;kamera=o.camera;
    szene=new THREE.Scene();cam=new THREE.PerspectiveCamera(42,innerWidth/innerHeight,.02,4);
    hemi=new THREE.HemisphereLight(0xffffff,0x556044,.85);sonne=new THREE.DirectionalLight(0xfff0d8,.7);sonne.position.set(-.5,.8,.6);schein=new THREE.PointLight(0xbfd8ff,0,.6,1.6);szene.add(hemi,sonne,schein);
    dev=new THREE.Group();szene.add(dev);const koerper=gehaeuse();koerper.name='koerper';dev.add(koerper);
    schirmC=document.createElement('canvas');schirmC.width=720;schirmC.height=360;schirmT=new THREE.CanvasTexture(schirmC);schirmT.anisotropy=4;
    const sm=new THREE.Mesh(new THREE.PlaneGeometry(.150,.075),new THREE.MeshBasicMaterial({map:schirmT}));sm.position.z=.0077;sm.name='schirm';dev.add(sm);
    glasM=new THREE.Mesh(new THREE.PlaneGeometry(.1575,.0812),new THREE.MeshBasicMaterial({map:glasBild(),transparent:true,opacity:.20,blending:THREE.AdditiveBlending,depthWrite:false}));glasM.position.z=.0080;glasM.name='glas';dev.add(glasM);
    weltSchein=new THREE.PointLight(0xa9c6ff,0,6,1.5);weltSchein.visible=false;welt.add(weltSchein);
    setze(TASCHE());schein.position.set(0,0,0);
    const a=await fetch('models/arms.json').then(r=>{if(!r.ok)throw new Error('arms.json');return r.json()});arme=armeBauen(a);haltung();dev.add(arme.gruppe);linke(0);bereit=true;
    // beide Licht-Varianten vorab übersetzen, damit das erste Öffnen nicht hängt
    weltSchein.visible=true;renderer.compile(welt,kamera);weltSchein.visible=false;renderer.compile(szene,cam);zeichneSchirm()},
  holen(cb){M.lage='holt';M.dreck=true;if(!M.aktiv)setze(TASCHE());fahr(HALTEN(),.8,1,()=>{M.lage='haelt';M.warte={t:.45,cb}},true)},
  nah(cb){M.warte=null;M.lage='kommt';fahr(NAH(),.42,1,()=>{M.lage='nah';cb&&cb()})},
  fern(){M.dreck=true;M.lage='geht';fahr(HALTEN(),.36,1,()=>{M.lage='haelt'})},
  weg(){M.warte=null;M.dreck=true;M.lage='steckt';fahr(TASCHE(),.6,0,()=>{M.lage='weg';M.aktiv=false;if(weltSchein)weltSchein.visible=false},true)},
  neuLage(){if(!cam)return;cam.aspect=innerWidth/innerHeight;cam.updateProjectionMatrix();if(M.lage==='nah')setze(NAH());else if(M.lage==='kommt'&&M.tw)M.tw.nach=NAH()},
  schirmNeu(){M.dreck=true},
  trifft(x,y){if(!M.aktiv||M.lage!=='haelt')return false;const r=new THREE.Raycaster();r.setFromCamera({x:x/innerWidth*2-1,y:1-y/innerHeight*2},cam);return r.intersectObjects(dev.children.filter(c=>c.name),false).length>0},
  takt(dt){if(!M.aktiv)return;M.zeit+=dt;
    if(cam.aspect!==innerWidth/innerHeight)api.neuLage();
    const t=M.tw;if(t){t.t=Math.min(1,t.t+dt/t.dauer);const e=t.t*t.t*(3-2*t.t);dev.position.lerpVectors(t.von.p,t.nach.p,e);if(t.bogen)dev.position.x+=Math.sin(e*Math.PI)*.035;dev.quaternion.slerpQuaternions(t.von.q,t.nach.q,e);
      linke(t.lh0+(t.lh1-t.lh0)*e);if(t.t>=1){M.tw=null;t.cb&&t.cb()}}
    else if(M.lage==='haelt'){const p=HALTEN();dev.position.copy(p.p);dev.position.y+=Math.sin(M.zeit*1.7)*.0012;dev.position.x+=Math.sin(M.zeit*.9)*.0008;dev.quaternion.copy(p.q)}
    if(M.warte&&!M.tw&&(M.warte.t-=dt)<=0){const c=M.warte.cb;M.warte=null;c&&c()}
    if(M.dreck&&M.lage!=='nah')zeichneSchirm();
    // Licht der Welt und Schein des Bildschirms
    const L=Q.welt.licht(),dunkel=Math.max(0,Math.min(1,(.6-L.hell)/.5)),nacht=H.nachtAn();
    hemi.intensity=.12+.78*L.hell;hemi.color.set(L.farbe);sonne.intensity=.06+.66*L.hell;sonne.color.set(L.farbe);
    schein.color.set(nacht?0xff5a3c:0xbfd8ff);schein.intensity=dunkel*(nacht?1.25:1.6);schein.position.copy(V(0,.01,.09).applyQuaternion(dev.quaternion).add(dev.position));
    weltSchein.visible=dunkel>.02&&M.lage!=='steckt';weltSchein.color.copy(schein.color);weltSchein.intensity=dunkel*(nacht?1.1:1.4);kamera.getWorldDirection(weltSchein.position).multiplyScalar(.45).add(kamera.position);weltSchein.position.y-=.2},
  zeichnen(){if(!M.aktiv||!bereit)return;renderer.clearDepth();renderer.render(szene,cam)},
  dreiecke(){let g=0,a=0;dev.traverse(o=>{if(!o.isMesh)return;const n=(o.geometry.index?o.geometry.index.count:o.geometry.attributes.position.count)/3;if(o.isSkinnedMesh)a+=n;else g+=n});return {geraet:g,arme:a}}};
return api;
})();
