// Seite-Hilfe: misst, wie weit Knochen/Organe/Muskeln über die Trefferkörper (Ellipsoide) hinausragen. Gibt je Gruppe {n, aus, max} zurück.
window.messeAuswertung=function(grenze){
  const r=RL()[revI],g=r.g;g.updateMatrixWorld(true);const H=MUSI.hullen(g),out={};
  const v=new THREE.Vector3(),l=new THREE.Vector3();
  g.traverse(o=>{if(!(o.isMesh&&o.userData&&o.userData.ana)||!o.geometry)return;
    const grp=o.userData.mus?'mus':(PARTG(o.userData.part)==='bone'&&window.TEIL?o.userData.part+(o.userData.side||''):PARTG(o.userData.part)),pa=o.geometry.attributes.position;if(!out[grp])out[grp]={n:0,aus:0,max:0,sicht:o.visible};
    for(let i=0;i<pa.count;i++){v.fromBufferAttribute(pa,i).applyMatrix4(o.matrixWorld);let best=1e9;
      for(const q of H){l.copy(v).applyMatrix4(q.inv).sub(q.c);const rr=(l.x/q.h.x)**2+(l.y/q.h.y)**2+(l.z/q.h.z)**2;if(rr<best)best=rr}
      const s=Math.sqrt(best);out[grp].n++;if(s>grenze)out[grp].aus++;if(s>out[grp].max)out[grp].max=s}});
  return JSON.stringify(out)};
function PARTG(k){return (typeof ANA!=='undefined'&&ANA.PART&&ANA.PART[k]?ANA.PART[k].g:'bone')}
