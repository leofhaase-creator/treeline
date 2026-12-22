'use strict';
// ===================== Wild-Haltung, Teil 2: hängen am Spreizhaken, pendeln (erweitert HALTUNG) =====================
(()=>{
const {V,Q,GR,kl,X,Y,Z,weich,dreh,geruest,grund,basis,ast,ort,lauf,hals,ruecken,stelle,richt,winkelVon,weg,merken,MODELL,geweihPunkte}=HALTUNG._;
const STAHL=new THREE.MeshStandardMaterial({color:0xb9c0c4,roughness:.34,metalness:.55});
const rohr=(pts,r)=>new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts.map(p=>V(...p)),false,'catmullrom',.3),pts.length*7,r,8,false),STAHL);
// Spreizhaken: Stange quer, außen zwei aufgebogene Spitzen, in der Mitte Öse an kurzem Schaft. Ursprung = Aufhängepunkt (Öse), Stange liegt „hoch“ m darunter.
function spreizhaken(w,hoch,k){const g=new THREE.Group(),r=.0075*k,b=w/2;g.name='spreizhaken';
  g.add(rohr([[-b-.055*k,-hoch+.085*k,0],[-b-.05*k,-hoch+.03*k,0],[-b-.02*k,-hoch,0],[-b*.5,-hoch,0],[0,-hoch+.012*k,0],[b*.5,-hoch,0],[b+.02*k,-hoch,0],[b+.05*k,-hoch+.03*k,0],[b+.055*k,-hoch+.085*k,0]],r));
  for(const s of [-1,1]){const c=new THREE.Mesh(new THREE.ConeGeometry(r,.03*k,8),STAHL);c.position.set(s*(b+.0555*k),-hoch+.098*k,0);g.add(c)}
  g.add(rohr([[0,-hoch,0],[0,-hoch*.6,0],[0,-.035,0]],r*1.05));const o=new THREE.Mesh(new THREE.TorusGeometry(.022,.006,8,18),STAHL);o.scale.setScalar(kl(k*1.3,.45,1));o.position.y=-.013*o.scale.x;o.rotation.y=Math.PI/2;g.add(o);
  g.traverse(m=>{if(m.isMesh){m.castShadow=true;m.raycast=()=>{}}});return g}
// Rechnet die Haltung am Haken. haken = {x,y,z,ry}: Aufhängepunkt im Raum des Elternteils von tier.g, ry = wohin der Bauch zeigt (0 = +z)
function haengen(a,nummer,haken,opt){opt=opt||{};HALTUNG.wach(a);weg(a);const H=geruest(a);if(!H)return null;if(!H.geweih.length)geweihPunkte(H);
  const K=H.B,s=a.g.scale.x,z=HALTUNG.zufall('h'+nummer),j=n=>(z()*2-1)*n,rg=Object.assign({},HALTUNG.REGLER0,opt.regler),A=HALTUNG.HAENGEN,M=MODELL[H.src],sau=H.src==='boar',fuchs=H.src==='fox';
  const w={},pose={ru:(A.ruecken+j(3)+rg.ruecken)*GR,rs:j(3)*GR,ha:kl((sau?0:A.hals)+j(8)+rg.hals,...M.hals)*GR,ko:kl(A.haupt+(sau?-12:0)+j(8)+rg.haupt,...M.haupt)*GR,hl:j(5)*GR,kl:j(7)*GR,tau:j(8)*GR};
  const g=j(7);for(const S of ['L','R']){const e=j(5),kn=j(7);w['v'+S]=A.v.map((x,i)=>(x+g+e+(i>1?kn:0)+rg.vorn)*GR);w['h'+S]=A.h.map((x,i)=>(x+(i>1?j(4):0)+rg.hinten)*GR)}
  const phv={L:(3+j(3))*GR,R:(-3+j(3))*GR},fuss={L:.02,R:-.02};
  const spreiz=(fuchs?.11:sau?.40:.30)*s*(opt.spreiz||1);   // Abstand der Sprunggelenke an der Stange
  grund(H);ruecken(H,pose.ru,pose.rs);for(const S of ['L','R'])lauf(H,'v',S,w['v'+S],[phv[S],phv[S]*.4]);hals(H,{hals:pose.ha,haupt:pose.ko,hl:pose.hl,kl:pose.kl,tau:pose.tau});
  K.ohr.forEach((o,i)=>{if(o)stelle(H,o,dreh(X,(fuchs?.1:-.35)+j(.12)).multiply(dreh(Z,(i?1:-1)*(.12+j(.1)))))});   // Lauscher hängen
  // Hinterläufe: seitlich so weit, dass die Sprunggelenke an der Stange sitzen
  const P={},greif=S=>{const kn=K.h[S][2],sp=K.h[S][3],q=V(0,0,0).setFromMatrixPosition(sp.matrixWorld),st=V(0,0,0).setFromMatrixPosition(kn.matrixWorld),d=st.sub(q),L=d.length();d.normalize();
    // zwischen Achillessehne und Unterschenkel, kurz über dem Sprunggelenk; hinten = vom Bauch weg
    const hinten=V(0,1,0).addScaledVector(d,-d.y).normalize();return q.addScaledVector(d,L*(sau?.16:.17)).addScaledVector(hinten,L*(sau?.05:fuchs?.05:.06))};
  for(const [S,vz] of [['L',1],['R',-1]]){let lo=-25*GR,hi=35*GR;const f=q=>{lauf(H,'h',S,w['h'+S],[vz*q,vz*q*.3]);ast(K.h[S][0]||K.h[S][1])};basis(H);
    for(let i=0;i<14;i++){const m=(lo+hi)/2;f(m);if(greif(S).x*vz*s<spreiz/2)lo=m;else hi=m}f((lo+hi)/2);P[S]=greif(S)}
  basis(H);
  // Wedel/Lunte fällt nach unten (am Haken also zum Haupt hin, über den Rücken)
  if(K.wedel.length){const w0=K.wedel[0],e=K.wedel[K.wedel.length-1],rw=winkelVon(H,w0,e);let vor=null;K.wedel.forEach((b,i)=>{const D=richt((fuchs?-172-i*31:-176-i*34)*GR,rw.ph*.2,rw);stelle(H,b,D,vor);vor=D});ast(w0)}
  // Gleichgewicht: Schwerpunkt senkrecht unter dem Aufhängepunkt
  const m=P.L.clone().add(P.R).multiplyScalar(.5),c=V(0,0,0),t=V(0,0,0);let n=0;for(const [gk,ge] of [['t0',3],['t1',3.4],['hL1',.8],['hR1',.8],['n',.7],['k',.6],['vL2',.12],['vR2',.12],['vL3',.05],['vR3',.05]]){const l=H.G[gk]||[];if(!l.length)continue;const x=V(0,0,0);for(const q of l)x.add(ort(q,t));c.addScaledVector(x.divideScalar(l.length),ge);n+=ge}c.divideScalar(n);
  const hoch=.17*Math.max(.55,Math.min(1,s))+(fuchs?-.06:0),kS=fuchs?.3:kl(s*1.15,.6,1.25);
  const d=c.clone().sub(m),kipp=Math.atan2(d.y,d.z);   // Winkel, der den Schwerpunkt genau nach unten bringt
  const ry=(haken.ry||0)+Math.PI+j(9)*GR,ruheQ=dreh(Y,ry).multiply(dreh(X,Math.PI/2+kipp));
  const an=V(m.x,m.y,m.z).multiplyScalar(s),unten=V(0,0,0);   // Greifpunkt im Körper (skaliert)
  const T=merken(a,{art:'haengen',nummer,haken:{x:haken.x,y:haken.y,z:haken.z,ry:haken.ry||0},hoch,ruheQ,an,pose,w,phv,spreiz,H});
  // Der Haken gehört zum Raum des Elternteils und schwingt mit
  const ger=spreizhaken(spreiz,hoch,kS);T.geraet=ger;ger.userData.haltung=1;
  T.setzen=(qs)=>{const q=qs?qs.clone().multiply(ruheQ):ruheQ;a.g.quaternion.copy(q);const o=V(0,-hoch,0);if(qs)o.applyQuaternion(qs);unten.copy(an).applyQuaternion(q);a.g.position.set(haken.x,haken.y,haken.z).add(o).sub(unten);
    ger.position.set(haken.x,haken.y,haken.z);ger.quaternion.copy(dreh(Y,ry));if(qs)ger.quaternion.premultiply(qs);ger.updateMatrix();a._haltNeu=true};
  T.setzen();if(a.g.parent)a.g.parent.add(ger);
  // Platz messen (Meter, relativ zum Aufhängepunkt)
  const b=new THREE.Box3();for(const l of [H.satz,H.geweih])for(const x of l){ort(x,t).multiplyScalar(s).sub(an).applyQuaternion(dreh(Y,-(haken.ry||0)).multiply(ruheQ));t.y-=hoch;b.expandByPoint(t)}
  T.platz={unten:-b.min.y,oben:Math.max(0,b.max.y),links:-b.min.x,rechts:b.max.x,vorn:b.max.z,hinten:-b.min.z};
  HALTUNG.ruhe(a);if(opt.schwung)anstossen(a,opt.schwung);return T}
// Pendeln: schwingt um den Aufhängepunkt aus, Haupt und Vorderläufe kommen etwas später nach
function anstossen(a,kraft,richtung){const T=a.haltung;if(!T||T.art!=='haengen')return false;const H=T.H,K=H.B,k=kl(kraft==null||kraft===true?1:kraft,-2,2),z=Math.random,L=Math.max(.45,T.platz.unten*.62),om=Math.sqrt(9.81/L),tau=1.25,
    w=richtung!=null?richtung:(T.haken.ry||0)+(z()-.5)*.7,ax=V(Math.cos(w),0,-Math.sin(w)),A0=.13*k,dr=(z()<.5?-1:1)*.12*k;let t=0;HALTUNG.wach(a);
  const satz=(vv,nn)=>{const p=T.pose;for(const S of ['L','R'])lauf(H,'v',S,T.w['v'+S].map((x,i)=>x+vv*(i>1?1.5:1)),[T.phv[S],T.phv[S]*.4]);hals(H,{hals:p.ha+nn,haupt:p.ko+nn*1.5,hl:p.hl,kl:p.kl,tau:p.tau})};
  HALTUNG.aktiv.set(a,dt=>{t+=dt;const e=Math.exp(-t/tau)*(1-weich(3.6,4.6,t));if(t>=4.6){satz(0,0);T.setzen();HALTUNG.ruhe(a);return false}
    const s=A0*e*Math.sin(om*t),v=A0*e*Math.sin(om*t-.7)*weich(0,.5,t);T.setzen(dreh(ax,s).multiply(dreh(Y,dr*e*Math.sin(om*.62*t))));satz(-v*.9,v*.8);return true});return true}
// ---------- Platzbedarf je Wildart (Meter), gemessen an den stärksten Stücken über viele Nummern (pruefung/messen.js) ----------
// liegen: [lang, breit, hoch] mit Geweih · haken: [unter dem Haken, über dem Haken, links, rechts, zur Bauchseite, zur Rückenseite]
const MASSE={rehbock:[[1.50,.95,.30],[1.46,.22,.22,.23,.46,.45]],ricke:[[1.36,.93,.25],[1.41,.21,.19,.22,.44,.29]],kitz:[[.93,.60,.18],[.96,.12,.13,.15,.29,.19]],
  hirsch:[[2.61,2.18,1.13],[2.60,.42,.74,.84,.80,1.17]],alttier:[[2.28,1.48,.42],[2.23,.34,.30,.34,.70,.46]],kalb:[[1.55,1.02,.30],[1.55,.24,.20,.23,.49,.32]],
  damhirsch:[[2.06,1.48,.71],[2.03,.31,.38,.49,.64,.91]],damtier:[[1.64,1.11,.32],[1.68,.25,.22,.26,.52,.34]],
  keiler:[[1.99,1.06,.53],[2.03,.16,.29,.28,.62,.43]],bache:[[1.66,.92,.46],[1.78,.14,.27,.24,.55,.38]],frischling:[[.90,.48,.27],[.97,.04,.15,.14,.27,.19]],fuchs:[[.80,.47,.17],[.69,.04,.13,.11,.17,.28]]};
const WIE={ueberl:'bache',schmaltier:'alttier',schmalreh:'ricke',damschmaltier:'damtier',damkalb:'kalb'};   // übrige Altersklassen: nächstgrößere Art
function masse(art){const m=MASSE[art]||MASSE[WIE[art]];if(!m)return null;const [l,h]=m,r=x=>Math.round(x*100)/100;
  return {liegen:{lang:l[0],breit:l[1],hoch:l[2]},haken:{unten:h[0],oben:h[1],links:h[2],rechts:h[3],bauch:h[4],ruecken:h[5],
    hoehe:r(h[0]+.10),          // so hoch muss der Aufhängepunkt mindestens über dem Boden sein
    abstand:r(h[2]+h[3]+.12),   // so weit müssen gleich gerichtete Nachbarhaken auseinander sein
    wand:r(Math.max(h[4],h[5])+.08)}}}   // so viel Platz nach vorn und hinten
Object.assign(HALTUNG,{haengen,anstossen,spreizhaken,masse});
})();
