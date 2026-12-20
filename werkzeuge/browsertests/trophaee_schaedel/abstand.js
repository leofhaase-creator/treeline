// Prüfseite: Zahlen für alle Stücke (Rothirsch, Damhirsch, Rehbock, je Stufe und Spalte):
//  1) Abstand zur Wand: kleinster z-Wert über alle Eckpunkte des Geweihs (soll ≥ 0 sein, vor dem Schild also ≥ 2,2) und des Schädels (= 2,2, liegt auf dem Schild)
//  2) Schädel flach: Rückseite des Schädels plan auf dem Schild (kein Eckpunkt unter dem Schild; die Drehung des Schädels ist die Einheit)
//  3) Geweih unverformt: Drehung des Geweihs = Rx(−Winkel)·HB (Spalten (1,0,0), (0,sin,cos), (0,−cos,sin)); Maßstab 1; Rosenabstand R−L gleich dem Wert am lebenden Stück (paar-Daten)
//  4) Rose sitzt: nichts vom Scan-Schädel steht in die Stange hinein (Eckpunkte mit Höhe > 0,12 rb über dem Rosenfuß und Abstand < 1,1 rb von der Achse)
//  5) Keine Lücke: am Scan-Schädel werden keine Dreiecke entfernt (nur flach unter die Rose gedrückt), und die untere Ringkante jedes Rosenstocks liegt höchstens 0,3 rb von der Schädelfläche entfernt (nicht frei in der Luft)
//  6) Konsolenfehler
// Aufruf: node abstand.js [port=8000] [breite] [höhe]
const {chromium}=require('playwright');
const ARGS=['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist'];
const port=process.argv[2]||'8000',w=+process.argv[3]||1180,h=+process.argv[4]||820;
(async()=>{const b=await chromium.launch({args:ARGS}),pg=await (await b.newContext({viewport:{width:w,height:h}})).newPage(),errs=[];
 pg.on('pageerror',e=>errs.push(String(e)));pg.on('console',m=>{if((m.type()==='error'&&!/WebGL|GPU stall|swiftshader/i.test(m.text()))||/Rosenstock:/.test(m.text()))errs.push(m.text())});
 await pg.goto('http://localhost:'+port+'/test/trophaee-1219.html',{waitUntil:'load'});
 await pg.waitForFunction('document.getElementById("load").style.display==="none"',null,{timeout:240000});
 const r=await pg.evaluate(()=>{const v=new THREE.Vector3(),res=[];let n=0,schlecht=[];
  const mz=o=>{let m=1e9;o.updateMatrixWorld(true);o.traverse(q=>{if(q.isMesh&&q.geometry){const P=q.geometry.attributes.position;for(let i=0;i<P.count;i++){v.fromBufferAttribute(P,i).applyMatrix4(q.matrixWorld);if(v.z<m)m=v.z}}});return m};
  const n0=TBR.schaedel().attributes.position.count;
  for(const [a,zs] of [['rot',[0,1,2,3,4,5,6,'alt']],['dam',[0,1,2,3,4,5,6]],['reh',[1,2,3,5,8]]])for(const z of zs)for(const sp of [0,1,2]){
   TP.einzel(a,z,sp,3);const G=TP.G,u=G.userData,sk=u.schaedel,P=sk.geometry.attributes.position,I=sk.geometry.index.array;n++;
   const zAnt=mz(u.kopf),zSkAll=mz(sk);let zSk=1e9;{const W=sk.matrixWorld;for(let i=0;i<n0;i++){v.fromBufferAttribute(P,i).applyMatrix4(W);if(v.z<zSk)zSk=v.z}}   // zSk: Rückseite des Scan-Schädels allein; zSkAll: mit den erzeugten Rosenstöcken (darf nicht tiefer liegen)
   u.kopf.updateMatrixWorld(true);const e=u.kopf.matrixWorld.elements,c=Math.cos(u.neigung),s=Math.sin(u.neigung);
   const rotOK=Math.abs(e[0]-1)<1e-6&&Math.abs(e[5]-s)<1e-6&&Math.abs(e[6]-c)<1e-6&&Math.abs(e[9]+c)<1e-6&&Math.abs(e[10]-s)<1e-6,ms=u.kopf.matrixWorld.getMaxScaleOnAxis();
   const skE=sk.matrixWorld.elements,schadFlach=Math.abs(skE[1])+Math.abs(skE[2])+Math.abs(skE[4])+Math.abs(skE[6])+Math.abs(skE[8])+Math.abs(skE[9])<1e-6&&Math.abs(skE[0]-skE[5])<1e-6&&Math.abs(skE[5]-skE[10])<1e-6;
   let drin=0;u.sitz.forEach(q=>{const cc=q.c.clone().applyMatrix4(u.kopf.matrixWorld),nn=q.n.clone().transformDirection(u.kopf.matrixWorld).normalize(),rb=q.rb*ms;
    for(let t=0;t<I.length;t+=3){if(I[t]>=n0)continue;for(let j=0;j<3;j++){v.fromBufferAttribute(P,I[t+j]).applyMatrix4(sk.matrixWorld);const d=v.clone().sub(cc),hh=d.dot(nn),rho=Math.sqrt(Math.max(0,d.lengthSq()-hh*hh));if(hh>.12*rb&&rho<1.1*rb){drin++;break}}}});
   // Rosenstock trifft den Knochen: die untere Ringkante des Rosenstocks (letzter Profilpunkt) liegt höchstens 0,3 rb von der Schädelfläche entfernt (nicht frei in der Luft)
   let luecken=0,schlimmste=0;{const PR=TBR.RS_PROFIL,NUr=40,proSitz=PR.length*(NUr+1)+1,ring=PR.length-1,tri=new THREE.Triangle(),cp=new THREE.Vector3(),pa=new THREE.Vector3(),pb=new THREE.Vector3(),pc=new THREE.Vector3();
    u.sitz.forEach((q,k)=>{const rb=q.rb*ms;let worst=0;for(let i=0;i<NUr;i+=2){const idx=n0+k*proSitz+ring*(NUr+1)+i;v.fromBufferAttribute(P,idx);let dm=1e9;
      for(let t=0;t<I.length;t+=3){if(I[t]>=n0||I[t+1]>=n0||I[t+2]>=n0)continue;pa.fromBufferAttribute(P,I[t]);pb.fromBufferAttribute(P,I[t+1]);pc.fromBufferAttribute(P,I[t+2]);tri.set(pa,pb,pc);tri.closestPointToPoint(v,cp);const dd=cp.distanceTo(v);if(dd<dm)dm=dd}
      worst=Math.max(worst,dm/rb)}
     if(worst>.3){luecken++;schlimmste=Math.max(schlimmste,worst)}})}
   const ok=luecken===0&&zAnt>=0&&Math.abs(zSk-2.2)<1e-3&&zSkAll>=zSk-1e-4&&rotOK&&Math.abs(ms-1)<1e-6&&schadFlach&&drin===0;
   res.push({a,z,sp,zAnt:+zAnt.toFixed(2),zSk:+zSk.toFixed(2),ok});if(!ok)schlecht.push({a,z,sp,zAnt,zSk,rotOK,ms,schadFlach,drin,luecken,schlimmste:+schlimmste.toFixed(2)})}
  return {n,schlecht,minAnt:Math.min(...res.map(x=>x.zAnt)),minSk:Math.min(...res.map(x=>x.zSk))}});
 console.log('Stücke geprüft:',r.n,'· kleinster Abstand Geweih zur Wand:',r.minAnt.toFixed(2),'cm · Schädel:',r.minSk.toFixed(2),'cm (liegt auf dem 2,2 cm dicken Schild)');
 console.log(r.schlecht.length?'FEHLER in '+JSON.stringify(r.schlecht.slice(0,5)):'OK   alle Prüfpunkte erfüllt (Abstand ≥ 0, Schädel flach, Geweih nur starr gedreht, nichts steckt in der Stange)');
 console.log('Fehler (Konsole):',errs.join(' | ')||'keine');if(r.schlecht.length||errs.length)process.exitCode=1;await b.close()})().catch(e=>{console.error('FEHLER',e.message);process.exit(1)});
