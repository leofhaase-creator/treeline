'use strict';
// ===================== Aufbrechen, Teil 2: Formen der Organe (erweitert AUFBRUCH) =====================
(()=>{
const {V,kl,mix,weich,zuf,rausch,roh,dazu,mitteVon,stern,zug,kurve,ball,fm,ringe}=AUFBRUCH._;
// Farben (gedeckt, wie frisch aufgebrochen)
const F={fett:[.90,.83,.69],fettg:[.88,.77,.58],herz:[.42,.125,.115],herzd:[.27,.06,.065],lunge:[.80,.53,.49],lunged:[.62,.33,.32],leber:[.27,.092,.075],leberd:[.17,.05,.046],milzR:[.36,.25,.33],milzS:[.40,.10,.11],niere:[.40,.13,.10],pansen:[.60,.58,.47],pansend:[.42,.41,.33],haube:[.55,.49,.40],magen:[.76,.58,.51],magend:[.60,.38,.34],darm:[.75,.57,.48],darmg:[.55,.54,.43],drossel:[.88,.78,.70],drosseld:[.72,.45,.41],muskel:[.43,.155,.13],sehne:[.86,.80,.76],hirn:[.84,.67,.62],hirnd:[.62,.36,.34]};
const max=(g,ax)=>{const p=g.attributes.position;let a=1e9,b=-1e9;for(let i=0;i<p.count;i++){const v=p.getComponent?p.getComponent(i,ax):p.array[i*3+ax];if(v<a)a=v;if(v>b)b=v}return [a,b]};
const pol=(g)=>{const p=g.attributes.position;return [V(0,0,0).fromBufferAttribute(p,0),V(0,0,0).fromBufferAttribute(p,p.count-1)]};
AUFBRUCH._.F=F;
AUFBRUCH._.organeBauen=(T,setz)=>{const {Lb,rumi}=T,sau=T.src==='boar',R=(p,m,s)=>rausch(p.x*m+s,p.y*m+s*2,p.z*m+s*3);
  // Herz: Kegel mit Fettkranz, Längsfurche und Gefäßstümpfen
  {const A=T.von('herz'),c=mitteVon(A.g),[o,u]=pol(A.g),ax=o.clone().sub(u),L=ax.length()/2;ax.normalize();const quer=V(1,0,0),vor=ax.clone().cross(quer).normalize();
    const g=stern(A.g,10,(d,r)=>{const h=d.dot(ax),a=Math.atan2(d.dot(quer),d.dot(vor)),kranz=Math.exp(-(((h-.30)/.10)**2)),naht=Math.exp(-(((a-.5+h*.35)/.16)**2))*weich(.4,.1,h)*weich(-.97,-.6,h),n=rausch(d.x*4+3,d.y*4,d.z*4);
      let k=1-.05*kranz+.06*weich(.35,.6,h)*(a>0?1:.4)-.10*Math.abs(Math.sin(a*1.5+.4))*weich(-.2,-.9,h)-.05*naht;let col=fm(F.herz,F.herzd,weich(.2,-.9,h)*.6+n*.4);const fe=kl(kranz*1.25*(.55+n*.8)+naht*.75*n*1.6,0,1);col=fm(col,F.fett,fe);if(h>.45)col=fm(col,[.62,.30,.27],.55);return [r*k*(1+fe*.035),col]},{glatt:2});
    const top=c.clone().addScaledVector(ax,L*.72);for(const [x,z,r,l,co] of [[.10,.10,.26,.62,F.drossel],[-.30,.16,.21,.5,[.70,.42,.40]],[.30,-.2,.17,.42,[.55,.25,.27]]]){const a=top.clone().addScaledVector(quer,x*L).addScaledVector(vor,z*L),b=a.clone().addScaledVector(ax,l*L).addScaledVector(quer,x*L*.5),m=a.clone().lerp(b,.5).addScaledVector(vor,.08*L);dazu(g,zug(kurve([a,m,b],4),t=>[r*L*(.95+.14*t),r*L*(.95+.14*t)],quer,8,(t)=>t>.98?[.34,.10,.10]:co))}
    setz('herz',A,g,'herz')}
  // Lunge: Lappen mit Einschnitten, Läppchen-Zeichnung, dünner unterer Rand
  for(const s of [1,-1]){const A=T.von(s>0?'lungeL':'lungeR'),[z0,z1]=max(A.g,2),[y0,y1]=max(A.g,1),c=mitteVon(A.g);
    const g=stern(A.g,10,(d,r)=>{const p=c.clone().addScaledVector(d,r),u=(p.z-z0)/(z1-z0),v=(p.y-y0)/(y1-y0),spalt=(x,b)=>Math.exp(-(((u-x-(v-.4)*.16)/b)**2))*weich(.72,.25,v),sp=Math.max(spalt(.60,.035),spalt(.80,.03)*(s<0?1:.8)),n=R(p,26/Lb*.6,2),nf=rausch(d.x*5,d.y*5,d.z*5+s);
      let k=1-.30*sp-.035*n;let col=fm(F.lunge,F.lunged,kl(weich(.55,.05,v)*.5+(n-.45)*.7+sp*.8,0,1));col=fm(col,[.93,.70,.66],weich(.6,.95,v)*.45*nf);return [r*k*.99,col]},{glatt:3});setz('lunge'+(s>0?'L':'R'),A,g,'lunge')}
  // Drossel: Kehlkopf, Knorpelringe, Teilung zu den Lungen
  {const A=T.von('drossel'),P=ringe(A.g,41,8),p0=V(0,0,0).fromBufferAttribute(A.g.attributes.position,0),r=Lb*.0165,N=96,cv=new THREE.CatmullRomCurve3(P.filter((_,i)=>i%4===0||i===40)),L=cv.getLength(),pts=cv.getSpacedPoints(N),ri=Math.round(Math.min(24,L/(Lb*.0125)));
    const g=zug(pts,t=>{const w=Math.sin(t*ri*Math.PI*2)*.5+.5,k=t<.09?1.5+.45*Math.sin(t/.09*Math.PI):1;return [r*k*(.94+.12*w),r*k*(.86+.12*w)]},V(1,0,0),8,t=>{const w=Math.sin(t*ri*Math.PI*2)*.5+.5;return t<.09?fm(F.drossel,[.80,.62,.52],.35):fm(F.drosseld,F.drossel,w)});
    for(let s=0;s<2;s++){const Q=ringe(A.g,9,6,41*9+s*63);dazu(g,zug(kurve(Q.filter((_,i)=>i%2===0),14),t=>[r*mix(.74,.5,t)*(1+.07*Math.sin(t*50)),r*mix(.74,.5,t)*(1+.07*Math.sin(t*50))],V(1,0,0),7,t=>fm(F.drossel,F.drosseld,.5+.4*Math.sin(t*50))))}
    // Schlund (Speiseröhre) dicht an der Drossel
    dazu(g,zug(pts.filter((_,i)=>i%5===0&&i>8).map((p,i)=>p.clone().add(V(-.7*r,r*1.35,0))),t=>[r*.62*(1+.1*Math.sin(t*23)),r*.42],V(1,0,0),6,fm(F.muskel,F.drosseld,.5)));g.linie=pts;setz('drossel',A,g,'drossel',{linie:pts,r})}
  // Zwerchfell: Muskel am Rand, Sehnenspiegel in der Mitte, feine Falten
  {const A=T.von('zwerch'),P=A.g.attributes.position,NU=10,NV=16,at=(a,b)=>{const x=kl(a,0,1)*NU,y=((b%1)+1)%1*NV,i=Math.min(NU-1,Math.floor(x)),j=Math.floor(y),q=(i,j)=>V(0,0,0).fromBufferAttribute(P,i*(NV+1)+j);return q(i,j).lerp(q(i,j+1),y-j).lerp(q(i+1,j).lerp(q(i+1,j+1),y-j),x-i)};
    const g=roh(),nu=9,nv=44,c=at(0,0),n1=at(.5,0).sub(c).cross(at(.5,.25).sub(c)).normalize();for(let i=0;i<=nu;i++)for(let j=0;j<=nv;j++){const u=i/nu,b=j/nv,p=at(u*u,b),fa=Math.sin(b*Math.PI*2*22)*weich(.35,.9,u)*Lb*.0022;p.addScaledVector(n1,fa);g.p.push(p.x,p.y,p.z);const n=rausch(Math.cos(b*6.283)*u*5+9,Math.sin(b*6.283)*u*5,1),m=weich(.42,.62,u+(n-.5)*.22);g.c.push(...fm(fm(F.sehne,[.80,.62,.60],n*.6),fm(F.muskel,[.34,.10,.09],.5+.5*Math.sin(b*Math.PI*2*44)),m))}
    for(let i=0;i<nu;i++)for(let j=0;j<nv;j++){const a=i*(nv+1)+j,b=a+1,d=a+nv+1,e=d+1;g.i.push(a,d,b,b,d,e)}setz('zwerch',A,g,'zwerch')}
  // Leber: Lappen mit Einschnitten, scharfer Rand
  {const A=T.von('leber'),[o,u]=pol(A.g),ax=o.clone().sub(u).normalize(),c=mitteVon(A.g),quer=V(1,0,0),dick=ax.clone().cross(quer).normalize();
    const g=stern(A.g,12,(d,r)=>{const h=d.dot(ax),x=d.dot(quer),q=d.dot(dick),a=Math.atan2(h,x),rand=1-Math.abs(q),ke=(w,b,t)=>t*Math.exp(-(((((a-w+Math.PI*3)%(Math.PI*2))-Math.PI)/b)**2))*weich(.25,.75,rand),sp=sau?ke(-1.0,.13,.42)+ke(-2.0,.13,.44)+ke(-2.75,.12,.3):ke(-1.45,.15,.42)+ke(.5,.14,.26)+ke(-2.6,.12,.2),n=rausch(d.x*3+5,d.y*3,d.z*3);
      return [r*(1-sp)*(1-.10*n)*(1+.05*weich(.75,1,rand)),fm(fm(F.leber,F.leberd,n*.9),[.40,.15,.11],weich(.72,.98,rand)*.45+sp*.3),dick.clone().multiplyScalar(-q*r*.34+(rand*rand-.4)*Lb*.012)]},{glatt:2});
    // Gallenblase nur bei der Sau
    if(sau){const p=c.clone().addScaledVector(dick,-Lb*.03).addScaledVector(ax,-Lb*.05);dazu(g,ball(p,V(Lb*.018,Lb*.032,Lb*.018),3,[.33,.36,.16]))}setz('leber',A,g,'leber')}
  // Pansen mit Haube (Wiederkäuer) oder einfacher Magen (Sau, Fuchs)
  {const A=T.von('magen'),c=mitteVon(A.g),[y0,y1]=max(A.g,1),[z0,z1]=max(A.g,2);
    if(rumi){const g=stern(A.g,13,(d,r)=>{const p=c.clone().addScaledVector(d,r),u=(p.z-z0)/(z1-z0),v=(p.y-y0)/(y1-y0),fu=Math.exp(-(((v-.50-.10*Math.sin(u*4))/.05)**2))*weich(.98,.7,u),hk=Math.exp(-(((u-.24-(v-.5)*.10)/.045)**2)),ha=Math.exp(-(((u-.79+(v-.5)*.2)/.045)**2)),n=rausch(d.x*4,d.y*4+7,d.z*4),n2=rausch(d.x*11,d.y*11+7,d.z*11),f1=Math.max(fu,hk*.8,ha);
        let col=fm(F.pansen,F.pansend,kl(n*1.1-.1,0,1));if(u>.8)col=fm(col,F.haube,.7);const fe=kl(f1*1.1*(.35+n2)+weich(.62,.8,n2)*.35,0,1);col=fm(col,F.fettg,fe*.85);return [r*(1-.115*f1)*(1-.03*n2),col]},{glatt:2});
      // Schleier (Netzfett) als feiner Überzug steckt in der Farbe; dazu das Schlundende
      const t=c.clone().add(V(0,(y1-y0)*.26,(z1-z0)*.44));dazu(g,zug(kurve([t.clone().lerp(c,.45),t,t.clone().add(V(-.01*Lb,.03*Lb,.035*Lb)),t.clone().add(V(-.02*Lb,.035*Lb,.075*Lb))],4),q=>[Lb*mix(.02,.013,q),Lb*mix(.018,.011,q)],V(1,0,0),8,fm(F.muskel,F.drosseld,.6)));setz('magen',A,g,'magen')}
    else{const g=stern(A.g,12,(d,r)=>{const p=c.clone().addScaledVector(d,r),u=(p.z-z0)/(z1-z0),n=rausch(d.x*4,d.y*4+7,d.z*4),n2=rausch(d.x*9,d.y*9+7,d.z*9),bucht=Math.exp(-((d.z*.9-.15)**2)/.07)*weich(.1,.8,d.y),gross=Math.exp(-(((d.y+.55+.35*d.z*d.z)/.12)**2));
        return [r*(1-.26*bucht)*(1-.03*n2)*(1+.06*weich(.2,.9,-d.z)),fm(fm(F.magen,F.magend,kl(n*1.2-.15,0,1)),F.fettg,kl(gross*(.3+n2),0,1)*.8+bucht*.35)]},{glatt:2});
      const t=c.clone().add(V(0,(y1-y0)*.34,(z1-z0)*.12));dazu(g,zug(kurve([t.clone().add(V(0,-.03*Lb,0)),t.clone().add(V(-.01*Lb,.012*Lb,.02*Lb)),t.clone().add(V(-.015*Lb,.02*Lb,.05*Lb))],4),q=>[Lb*mix(.019,.012,q),Lb*mix(.019,.012,q)],V(1,0,0),8,fm(F.muskel,F.drosseld,.6)));setz('magen',A,g,'magen')}}
  // Milz: Wiederkäuer blaugrau und flach, Sau lange dunkelrote Zunge
  {const A=T.von('milz'),g=stern(A.g,8,(d,r)=>{const n=rausch(d.x*4,d.y*4,d.z*4),e=Math.abs(d.y);return [r*(1-.06*n)*(sau?1-.10*Math.cos(d.y*3.1):1),fm(sau?F.milzS:F.milzR,sau?[.24,.05,.07]:[.27,.15,.23],n*.8+e*.2),V(d.x*Lb*.006,0,0)]},{glatt:sau?2:5});setz('milz',A,g,'milz')}
  // Nieren: Bohnen, etwa zur Hälfte im Nierenfett
  for(const s of [-1,1]){const A=T.von('niere',s),c=mitteVon(A.g);const g=stern(A.g,7,(d,r)=>{const bu=Math.exp(-((d.z/.42)**2))*weich(.45,1,-d.x*s),n=rausch(d.x*3,d.y*3,d.z*3+s);return [r*.86*(1-.42*bu),fm(F.niere,[.27,.07,.06],n*.8+bu*.4)]},{glatt:1});
    setz('niere',A,g,'niere');const h=stern(A.g,8,(d,r)=>{const n=rausch(d.x*5+s,d.y*5,d.z*5),w=weich(-.30,.45,d.y+(n-.5)*.45+d.x*-s*.35);return [r*mix(.66,1.0+.10*n,w),fm(F.fett,F.fettg,n)]},{glatt:1});setz('nierenfett',A,h,'fett')}
  // Gescheide: Schlingen auf einem Kern aus Gekrösefett
  {const A=T.von('gescheide'),c=mitteVon(A.g),K=stern(A.g,7,(d,r)=>{const n=rausch(d.x*4,d.y*4,d.z*4);return [r*.84,fm(rumi?F.fettg:[.80,.62,.50],[.76,.48,.42],n*.9)]},{glatt:3}),D=K.K.P,wert=d=>{let b=0,bi=0;for(let i=0;i<D.length;i++){const q=D[i].dot(d);if(q>b){b=q;bi=i}}let s=0,w=0;for(const i of [bi,...K.K.nb[bi]]){const q=Math.max(0,D[i].dot(d)-.93);s+=K.R[i]*q;w+=q}return s/w};
    const W1=rumi?.95:.985,g=K,z=zuf(11),fein=Lb*(rumi?.0165:.0185),N=360,pts=[],rei=rumi?8:9,rd=t=>1+.10*Math.sin(t*170)+.07*Math.sin(t*61);
    for(let i=0;i<=N;i++){const t=i/N,x=t*rei,k=Math.floor(Math.min(x,rei-1e-6)),f=x-k,br=Math.asin(mix(-W1,W1,(k+.5)/rei)),hin=k%2?1-f:f,la=hin*Math.PI*1.93,wo=Math.sin(la*(11*Math.cos(br)+2)+k*1.7),lat=br+wo*.15+Math.sin(la*3.3+k)*.06;const d=V(Math.cos(lat)*Math.cos(la),Math.sin(lat),Math.cos(lat)*Math.sin(la)).normalize(),r=wert(d);pts.push(c.clone().addScaledVector(d,Math.max(r*.5,r-fein*(.75-.35*Math.sin(t*90)))))}
    // Übergänge glätten
    for(let q=0;q<2;q++)for(let i=1;i<N;i++)pts[i].lerp(pts[i-1].clone().add(pts[i+1]).multiplyScalar(.5),.4);
    const cv=new THREE.CatmullRomCurve3(pts),fp=cv.getPoints(410);dazu(g,zug(fp,t=>[fein*rd(t)*(rumi&&t>.78?1.35:1),fein*rd(t)*(rumi&&t>.78?1.35:1)],V(1,0,0),6,(t,a)=>{const n=rausch(t*40,2,3);return fm(rumi&&t>.78||!rumi&&t>.8?F.darmg:F.darm,[.70,.40,.36],n*.55+.12*Math.sin(a))},{mit:1}));setz('gescheide',A,g,'gescheide')}
  // Gehirn: Windungen
  {const A=T.von('gehirn'),g=stern(A.g,9,(d,r)=>{const w=Math.abs(Math.sin(rausch(d.x*3.2,d.y*3.2,d.z*3.2)*22)),m=Math.exp(-((d.x/.07)**2))*weich(-.1,.4,d.y);return [r*(.93+.07*w-.12*m),fm(F.hirnd,F.hirn,kl(w*1.2-m*.6,0,1))]},{glatt:1});setz('gehirn',A,g,'gehirn')}
};
})();
