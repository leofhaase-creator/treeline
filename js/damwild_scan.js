'use strict';
// ===================== Damhirsch-Schaufeln aus den Rotwild-Scan-Stangen (Runde 2, Claude-Code-Fassung) =====================
// Die Stangen werden offline gebaut (werkzeuge/damwild_code/export.py): Unterteil (Rose, Augspross, Mittelspross, Stange) aus
// der Rotwild-Scan-Stange (Sprossen weich gekürzt), darüber Stange → gewölbte Schaufel mit Daumen und runden, tief
// eingeschnittenen Enden. Alles ist EINE geschlossene Fläche (Abstandsfeld → Marching Cubes), ohne Nähte oder Löcher.
// Textur: Scan-Textur (hirsch_geweih.jpg) auf dem Scan-Teil, auf der Schaufel ein abgerollter Streifen echter Rotwild-Stange
// (schaufel_streifen.jpg, aus derselben Textur), weich überblendet. Farbe per Schema umschaltbar.
// Daten: <basis>schaufeln.json, schaufel_<stufe>.bin (je Stufe mehrere Fassungen), schaufel_streifen.jpg.
// Raum je Stange: cm, Ursprung = Ansatzpunkt (Mitte unter der Rose), rechte Stange (x < 0 = außen), wie Rotwild-Scan.
// Ansatz: {pos, dir} je Fassung (dir = Richtung in den Schädel). Einziger globaler Name: DSK.
// Lizenz der Geometrie/Textur-Grundlage: „Deer skull“ von Giebel (Sketchfab), CC BY-SA 4.0 – bearbeitet, gleiche Lizenz.
const DSK=(()=>{
const FARBEN=[
  {n:'Grau-braun',sat:.35,tint:[1.03,1.0,.86],hell:2.6,ende:[.84,.8,.72],es:.5},
  {n:'Hell',sat:.28,tint:[1.06,1.03,.9],hell:3.1,ende:[.92,.89,.82],es:.55},
  {n:'Dunkelbraun',sat:.55,tint:[1.02,.9,.72],hell:1.9,ende:[.78,.7,.58],es:.45}];
const STREIFEN=[6.9,25.5*824/1024];   // cm: Umfang und Länge des abgerollten Stangen-Streifens
let META=null,BASIS='',TEX=null,TEXB=null,loadP=null;const STUFE=[],MATS=[];
function load(basis,atlas){if(loadP)return loadP;BASIS=basis;
  const tl=url=>new Promise((res,rej)=>new THREE.TextureLoader().load(url,res,undefined,()=>rej(new Error(url))));
  loadP=Promise.all([fetch(basis+'schaufeln.json').then(r=>{if(!r.ok)throw new Error('schaufeln.json');return r.json()}),tl(atlas||'models/trophaeen/hirsch_geweih.jpg'),tl(basis+'schaufel_streifen.jpg')])
    .then(([m,a,b])=>{META=m;a.flipY=false;a.anisotropy=4;a.encoding=THREE.LinearEncoding;TEX=a;
      b.wrapS=b.wrapT=THREE.RepeatWrapping;b.anisotropy=4;b.encoding=THREE.LinearEncoding;TEXB=b;return m});
  return loadP}
// Eine Stufe laden (alle Fassungen)
function stufe(i){if(STUFE[i])return STUFE[i];const S=META.stufen[i];
  STUFE[i]=fetch(BASIS+S.datei).then(r=>{if(!r.ok)throw new Error(S.datei);return r.arrayBuffer()}).then(buf=>S.var.map(V=>parse(buf,V)));return STUFE[i]}
function parse(buf,V){let o=V.off;const dv=new DataView(buf),nV=dv.getUint32(o,true),nT=dv.getUint32(o+4,true);o+=8;
  const q=new Int16Array(buf,o,nV*3);o+=nV*6;const uu=new Uint16Array(buf,o,nV*2);o+=nV*4;const we=new Uint8Array(buf,o,nV*2);o+=nV*2;if(o%2)o++;
  const ix=new Uint16Array(buf.slice(o,o+nT*6));
  const sk=META.skal,pos=new Float32Array(nV*3),uv=new Float32Array(nV*2),w2=new Float32Array(nV*2);
  for(let i=0;i<nV*3;i++)pos[i]=q[i]*sk;for(let i=0;i<nV*2;i++){uv[i]=uu[i]/65535;w2[i]=we[i]/255}
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.BufferAttribute(pos,3));g.setAttribute('uv',new THREE.BufferAttribute(uv,2));
  g.setAttribute('we',new THREE.BufferAttribute(w2,2));g.setIndex(new THREE.BufferAttribute(ix,1));g.computeVertexNormals();
  // Lage im Schaufel-Raum (für die Streifen-Textur): u entlang, v quer, w Wölbung; dazu die Normale im selben Raum
  const F=V.frame,P0=F.Pp,E=[F.e1,F.e2,F.n],pp=new Float32Array(nV*3),pn=new Float32Array(nV*3),N=g.attributes.normal.array;
  for(let i=0;i<nV;i++){const x=pos[i*3]-P0[0],y=pos[i*3+1]-P0[1],z=pos[i*3+2]-P0[2];
    for(let k=0;k<3;k++){const e=E[k];pp[i*3+k]=x*e[0]+y*e[1]+z*e[2];pn[i*3+k]=N[i*3]*e[0]+N[i*3+1]*e[1]+N[i*3+2]*e[2]}}
  g.setAttribute('pp',new THREE.BufferAttribute(pp,3));g.setAttribute('pn',new THREE.BufferAttribute(pn,3));g.computeBoundingSphere();
  return {g,V}}
// Spiegeln (linke Stange): x → −x, Dreiecke umdrehen; Schaufel-Koordinaten bleiben
function spiegel(g){const o=g.clone(),p=o.attributes.position.array,n=o.attributes.normal.array;for(let i=0;i<p.length;i+=3){p[i]=-p[i];n[i]=-n[i]}
  const ix=o.index.array.slice();for(let i=0;i<ix.length;i+=3){const t=ix[i+1];ix[i+1]=ix[i+2];ix[i+2]=t}o.setIndex(new THREE.BufferAttribute(ix,1));o.computeBoundingSphere();return o}
// Material: Scan-Textur ↔ Streifen-Textur (dreiseitig projiziert) nach Gewicht, Farbschema, helle Enden
function mat(fi){if(MATS[fi])return MATS[fi];const F=FARBEN[fi];
  const m=new THREE.MeshStandardMaterial({map:TEX,roughness:.58,metalness:0});
  const U={mapB:{value:TEXB},uSat:{value:F.sat},uTint:{value:new THREE.Vector3(...F.tint)},uHell:{value:F.hell},uEnde:{value:new THREE.Vector3(...F.ende)},uEs:{value:F.es},uStr:{value:new THREE.Vector2(...STREIFEN)}};
  m.onBeforeCompile=sh=>{Object.assign(sh.uniforms,U);
    sh.vertexShader=sh.vertexShader.replace('#include <common>','#include <common>\nattribute vec3 pp;attribute vec3 pn;attribute vec2 we;varying vec3 vPp;varying vec3 vPn;varying vec2 vWe;')
      .replace('#include <begin_vertex>','#include <begin_vertex>\nvPp=pp;vPn=pn;vWe=we;');
    sh.fragmentShader=sh.fragmentShader.replace('#include <common>','#include <common>\nuniform sampler2D mapB;uniform float uSat,uHell,uEs;uniform vec3 uTint,uEnde;uniform vec2 uStr;varying vec3 vPp;varying vec3 vPn;varying vec2 vWe;')
      .replace('#include <map_fragment>',`
        vec4 tA=texture2D(map,vUv);
        vec3 bw=pow(abs(normalize(vPn)),vec3(4.0));bw/=(bw.x+bw.y+bw.z+1e-5);
        vec3 tB=texture2D(mapB,vec2(vPp.y/uStr.x,vPp.x/uStr.y)).rgb*bw.z+texture2D(mapB,vec2(vPp.z/uStr.x+.37,vPp.x/uStr.y+.21)).rgb*bw.y+texture2D(mapB,vec2(vPp.y/uStr.x+.61,vPp.z/uStr.x+.53)).rgb*bw.x;
        vec3 col=mix(tA.rgb,tB,clamp(vWe.x,0.0,1.0));
        float l=dot(col,vec3(.3,.59,.11));col=mix(vec3(l),col,uSat)*uTint*uHell;
        float ee=clamp(vWe.y*uEs,0.0,1.0);col=mix(col,uEnde*(0.75+0.5*l*uHell),ee);
        diffuseColor.rgb*=col;`)};
  m.customProgramCacheKey=()=>'dsk'+fi;MATS[fi]=m;return m}
// Orangener Fortsatz am Ansatz (kleiner Zapfen Richtung Schädel)
let ANS_M=null;function ansatz(V,s){ANS_M=ANS_M||new THREE.MeshStandardMaterial({color:0xff7a1a,emissive:0x7a2a00,roughness:.5});
  const L=3.4*s,r=.55*s,g=new THREE.CylinderGeometry(r*.7,r,L,14,1);g.translate(0,L/2,0);const m=new THREE.Mesh(g,ANS_M);
  const d=V.ansatz.dir;m.quaternion.setFromUnitVectors(new THREE.Vector3(0,1,0),new THREE.Vector3(d[0],d[1],d[2]).normalize());
  m.position.fromArray(V.ansatz.pos);m.name='ansatz';return m}
// Stange als Mesh-Gruppe (rechts/links), Größe s (Zufall je Stück), mit Ansatz
function stange(Fs,links,s,fi){const g=new THREE.Group(),geo=links?(Fs.gl||(Fs.gl=spiegel(Fs.g))):Fs.g,m=new THREE.Mesh(geo,mat(fi||0));
  m.castShadow=true;m.receiveShadow=true;g.add(m);const a=ansatz(Fs.V,1);if(links){a.position.x*=-1;const q=a.quaternion;a.quaternion.set(q.x,-q.y,-q.z,q.w)}g.add(a);
  g.scale.setScalar(s||1);g.userData={V:Fs.V,links,mesh:m,ans:a,tris:geo.index.count/3};return g}
// Ansatz in Welt-/Elternkoordinaten (für späteres Aufsetzen): {pos, dir}
function ansatzWelt(st){st.updateMatrixWorld(true);const V=st.userData.V,p=new THREE.Vector3().fromArray(V.ansatz.pos),d=new THREE.Vector3().fromArray(V.ansatz.dir);
  if(st.userData.links){p.x=-p.x;d.x=-d.x}return {pos:p.applyMatrix4(st.matrixWorld),dir:d.transformDirection(st.matrixWorld)}}
return {load,stufe,stange,mat,ansatzWelt,FARBEN,get meta(){return META}};
})();
