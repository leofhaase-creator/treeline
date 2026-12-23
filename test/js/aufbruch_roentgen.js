'use strict';
// ===================== Neue Organe und Knochen in der Röntgen-Ansicht (nur Testordner, Insel und Revier) =====================
// Die Auswertung zeigt eine Kopie des Stücks. Nur in dieser Kopie werden die alten Formen aus js/anatomie.js gegen die neuen getauscht (gleicher Knochen, gleiche Stelle).
// Trefferberechnung, Wildbret-Werte und Muskeln bleiben, wie sie sind: am Stück selbst hängen weiter die alten Formen. Lädt nach js/muskeln_innen.js, damit auch die neuen Formen hinter die Haut gesetzt werden.
if(typeof AUFBRUCH!=='undefined'&&typeof ANA!=='undefined'){(()=>{
const _=AUFBRUCH._;const FERTIG=new WeakMap();let letzte=null,schaedelMat=null;
// Schädel leicht durchsichtig wie bisher, damit das Gehirn zu sehen ist
function schaedel(){if(schaedelMat)return schaedelMat;const o=_.stoff('knochen'),m=o.clone();m.onBeforeCompile=o.onBeforeCompile;m.customProgramCacheKey=o.customProgramCacheKey;m.extensions=o.extensions;m.transparent=true;m.opacity=.62;m.side=THREE.FrontSide;return schaedelMat=m}
const artVon=geo=>{for(const kk in ANA.CACHE){const D=ANA.CACHE[kk];if(D&&D.entries.some(e=>e.geo===geo))return kk}return null};
function tauschen(g){const alt=[];g.traverse(o=>{if(o.isMesh&&o.userData&&o.userData.ana&&!o.userData.mus&&!o.userData.neu)alt.push(o)});if(!alt.length)return null;
  const kk=artVon(alt[0].geometry),T=kk&&_.bauen(kk);if(!T)return null;const neu=[];
  for(const e of [...T.organe,...T.knochen]){const key=e.key==='nierenfett'?'niere':e.key,o=alt.find(m=>m.userData.part===key&&(m.userData.side||0)===(e.side||0)&&(!e.bone||m.parent.name===e.bone));if(!o)return null;neu.push([o.parent,e,key])}   // passt etwas nicht, bleibt alles beim Alten
  for(const o of alt)o.parent.remove(o);
  for(const [p,e,key] of neu){const m=new THREE.Mesh(e.geo,key==='schaedel'?schaedel():e.mat);m.userData={part:key,side:e.side,ana:1,neu:1};m.visible=false;m.layers.set(5);m.frustumCulled=false;if(key==='schaedel')m.renderOrder=2;p.add(m)}
  g.updateMatrixWorld(true);return T}
{const _r=ANA.review;ANA.review=function(g,rec,H,opt){
  if(!(opt&&opt.fur==='an'))try{if(!FERTIG.has(g))FERTIG.set(g,AUFBRUCH._.roentgen.aus?null:tauschen(g))}catch(e){console.warn('Röntgen',e);FERTIG.set(g,null)}
  letzte=FERTIG.get(g)||null;AUFBRUCH.hell(.55);return _r.apply(this,arguments)}}
{const _c=closeReview;closeReview=function(){AUFBRUCH.hell(Math.max(.25,1-Math.min(1,dayT)*.8));return _c.apply(this,arguments)}}
// Legende: Farben der neuen Organe (Mittel der Eckpunkt-Farben)
function farbe(T,k){const e=T.organe.find(x=>x.key===k);if(!e)return null;const a=e.geo.attributes.color.array,c=[0,0,0];for(let i=0;i<a.length;i++)c[i%3]+=a[i];return '#'+c.map(x=>Math.round(Math.min(1,x/(a.length/3))*255).toString(16).padStart(2,'0')).join('')}
{const _l=ANA.legendHTML;ANA.legendHTML=function(src){let h=_l.apply(this,arguments);if(!letzte)return h;for(const k of ANA.PART_ORDER){const P=ANA.PART[k];if(P.g!=='org')continue;const f=farbe(letzte,k),n=k==='magen'&&src!=='deer'?'Magen':P.n;if(f)h=h.replace(new RegExp('background:#[0-9a-f]{6}("></i>'+n.replace(/[()]/g,'\\$&')+'</div>)'),'background:'+f+'$1')}return h}}
AUFBRUCH._.roentgen={tauschen,artVon,aus:false};
})()}
