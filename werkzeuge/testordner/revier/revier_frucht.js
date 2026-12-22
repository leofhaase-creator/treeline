'use strict';
// ===================== Revier (Test) 3/6: Feldfrüchte und Wildpflanzen – NUR im Testordner bei test/?revier=1 =====================
// Eigene Modelle aus Formen im Code: Mais, Weizen, Raps, Zuckerrüben, Stoppeln (je 3 Varianten, Wuchsstufe je Monat), dazu Klatschmohn, Distel, Brennnessel,
// Schafgarbe, Schilf, Wollgras, Binse und Moor-Birke. Vier Stufen je Feld, damit es flüssig bleibt:
//   nah A (volle Pflanzen) → nah B (dieselben Pflanzen, weniger Dreiecke) → Karten (Bild aus dem echten Modell) → Bestandsdecke (ein Netz für alle Felder, mit Reihen und Fahrgassen).
// Platt gefahrene Stellen: Fenster-Bild „uFl“ (256 × 256 Zellen je 0,5 m um den Spieler) → jede Pflanze legt sich im Grafikprogramm in Fahrtrichtung um.
REVIER.FRUCHT=(()=>{
const R0=REVIER,M=R0.M,F={h:{},ernte:{weizen:8,raps:8,mais:10,rueben:11}};
const rgb=h=>[(h>>16&255)/255,(h>>8&255)/255,(h&255)/255],mix=(a,b,t)=>a.map((v,i)=>v+(b[i]-v)*t),dun=(c,k)=>c.map(v=>v*k);
// ---------- Baukasten: Dreiecke mit Normale, Farbe und Fußpunkt der Pflanze ----------
function bau(){const P=[],N=[],C=[],W=[];let fx=0,fz=0;
  const tri=(a,b,c,ca,cb,cc,n)=>{let nx=n&&n[0],ny=n&&n[1],nz=n&&n[2];if(!n){const ux=b[0]-a[0],uy=b[1]-a[1],uz=b[2]-a[2],vx=c[0]-a[0],vy=c[1]-a[1],vz=c[2]-a[2];nx=uy*vz-uz*vy;ny=uz*vx-ux*vz;nz=ux*vy-uy*vx;const l=Math.hypot(nx,ny,nz)||1;nx/=l;ny/=l;nz/=l;if(ny<0){nx=-nx;ny=-ny;nz=-nz}nx*=.8;nz*=.8;ny=ny*.6+.55;const k=Math.hypot(nx,ny,nz);nx/=k;ny/=k;nz/=k}
    P.push(...a,...b,...c);C.push(...ca,...(cb||ca),...(cc||ca));for(let i=0;i<3;i++){N.push(nx,ny,nz);W.push(fx,fz)}};
  const o={P,N,C,W,tri,fuss(x,z){fx=x;fz=z},quad(a,b,c,d,ca,cb,n){tri(a,b,c,ca,ca,cb||ca,n);tri(a,c,d,ca,cb||ca,cb||ca,n)},
    // Stängel von a nach b, unten r0, oben r1, n Seiten
    stab(a,b,r0,r1,c0,c1,n){n=n||3;const dx=b[0]-a[0],dy=b[1]-a[1],dz=b[2]-a[2],L=Math.hypot(dx,dy,dz)||1,ux=dy/L,uy=-dx/L,l=Math.hypot(ux,uy)||1,U=Math.abs(dy)>.2*L?[ux/l,uy/l,0]:[0,1,0],V=[(dy*U[2]-dz*U[1])/L,(dz*U[0]-dx*U[2])/L,(dx*U[1]-dy*U[0])/L],q=(p,w,r)=>[p[0]+(U[0]*Math.cos(w)+V[0]*Math.sin(w))*r,p[1]+(U[1]*Math.cos(w)+V[1]*Math.sin(w))*r,p[2]+(U[2]*Math.cos(w)+V[2]*Math.sin(w))*r];
      for(let i=0;i<n;i++){const w=i/n*6.2832,v=(i+1)/n*6.2832,m=(w+v)/2,nn=[U[0]*Math.cos(m)+V[0]*Math.sin(m),.35+U[1]*Math.cos(m)+V[1]*Math.sin(m),U[2]*Math.cos(m)+V[2]*Math.sin(m)];o.quad(q(a,w,r0),q(a,v,r0),q(b,v,r1),q(b,w,r1),c0,c1||c0,nn)}},
    // flacher Halm (2 Dreiecke, Breite b)
    halm(a,b,br,c0,c1,w){const cx=Math.cos(w)*br,cz=Math.sin(w)*br;o.quad([a[0]-cx,a[1],a[2]-cz],[a[0]+cx,a[1],a[2]+cz],[b[0]+cx*.7,b[1],b[2]+cz*.7],[b[0]-cx*.7,b[1],b[2]-cz*.7],c0,c1||c0,[cz/br*.5,.8,-cx/br*.5])},
    // Blatt: gebogen, mit eingesenkter Mittelrippe (heller) und welligem Rand
    blatt(x,y,z,an,l,w,hub,fall,c,seg,op){op=op||{};const dx=Math.cos(an),dz=Math.sin(an),R=[],rip=op.rippe||mix(c,[.82,.86,.62],.42),sp=op.spitze||c;for(let i=0;i<=seg;i++){const t=i/seg,q=l*t*(1-.16*t*t),h=y+hub*Math.sin(Math.min(1,t*1.25)*1.45)-fall*t*t*(1+.5*t),b=w*.5*(op.rund?Math.pow(Math.sin(Math.min(1,.1+t*.92)*3.1),.75)*.98+.02:Math.min(1,.45+t*3)*(1-Math.pow(t,2.2)))+.0015,we=op.wellig?Math.sin(t*op.wellig+an*3)*w*.16:0,dreh=(op.dreh||0)*t,k=(op.falz==null?.26:op.falz)*w*.5;
        R.push([[x+dx*q-dz*b*Math.cos(dreh),h+k+we+b*Math.sin(dreh),z+dz*q+dx*b*Math.cos(dreh)],[x+dx*q,h,z+dz*q],[x+dx*q+dz*b*Math.cos(dreh),h+k-we-b*Math.sin(dreh),z+dz*q-dx*b*Math.cos(dreh)],mix(c,sp,t*t)])}
      if(op.flach){for(let i=0;i<seg;i++){const A=R[i],B=R[i+1],q=mix(A[3],rip,.35),e=mix(B[3],rip,.2);tri(A[0],A[2],B[2],q,q,e);if(i<seg-1)tri(A[0],B[2],B[0],q,e,e)}return}
      for(let i=0;i<seg;i++){const A=R[i],B=R[i+1],s0=dun(A[3],.86),s1=B[3];tri(A[0],A[1],B[1],s0,rip,rip);tri(A[0],B[1],B[0],s0,rip,s1);tri(A[1],A[2],B[2],rip,s0,s1);tri(A[1],B[2],B[1],rip,s1,rip)}},
    geo(aoH){const n=P.length/3;if(aoH)for(let i=0;i<n;i++){const k=.5+.5*Math.min(1,P[i*3+1]/aoH*1.25);C[i*3]*=k;C[i*3+1]*=k;C[i*3+2]*=k}const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));g.setAttribute('normal',new THREE.Float32BufferAttribute(N,3));g.setAttribute('color',new THREE.Float32BufferAttribute(C,3));g.setAttribute('fuss',new THREE.Float32BufferAttribute(W,2));g.computeBoundingSphere();return g}};
  return o}
// ---------- Wuchshöhe je Monat (Index 1–12), 0 = nichts auf dem Feld ----------
const HOCH={mais:[0,0,0,0,0,.24,.85,1.95,2.4,2.36,0,0,0],weizen:[0,.1,.11,.17,.34,.66,.9,.86,0,0,.07,.09,.1],raps:[0,.15,.16,.3,.92,1.3,1.36,1.26,0,.12,.17,.17,.16],rueben:[0,0,0,0,.06,.15,.34,.46,.52,.54,.5,0,0]};
const STOPPEL={mais:[10,11,12],weizen:[8,9],raps:[8],rueben:[11]};
F.hoehe=(art,mo)=>(HOCH[art]||HOCH.mais)[mo]||0;F.stoppel=(art,mo)=>(STOPPEL[art]||[]).includes(mo);
// Patch je Frucht: L entlang der Reihe, T quer dazu, A/B = Reichweite voll/einfach
const MASS={mais:{L:2.4,T:.75,A:8,B:29},weizen:{L:1.2,T:.6,A:5.5,B:20},raps:{L:1.5,T:.75,A:5.5,B:22},rueben:{L:1.8,T:.45,A:8,B:27}};F.MASS=MASS;
// ---------- Modelle: patch(art, Monat, Variante, fein) ----------
function mais(b,mo,v,fein){let r=R0.zufall(3100+v*17+mo),H0=HOCH.mais[mo],n=10,L=2.4,reif=mo===9?.55:mo===8?.12:0,G1=rgb(0x3f6f2a),G2=rgb(0x5d8d38),ST=rgb(0x86a351),GE=rgb(0xc3a75c),BR=rgb(0x94713d);
  for(let i=0;i<n;i++){r=R0.zufall(3100+v*17+mo+i*977);const q=[...Array(14)].map(()=>r()),x=-L/2+(i+.5)*L/n+(q[0]-.5)*.09,z=(q[1]-.5)*.09,H=H0*(.88+q[2]*.2),nei=(q[3]-.5)*.16,nz=(q[4]-.5)*.16,c=mix(G1,G2,q[5]),a0=q[6]*3.14;b.fuss(x,z);const an=t=>[x+nei*t*t*H,H*t,z+nz*t*t*H];
    if(mo===5){const m=fein?5:3;for(let k=0;k<m;k++)b.blatt(x,.02+k*.02,z,a0+(k%2)*3.14+(r()-.5)*.6,.2+r()*.08,.05,H*.75,.1,c,fein?4:2);continue}
    const s1=mix(c,ST,.55);if(fein){b.stab(an(0),an(.5),.017,.014,mix(s1,GE,reif),s1,5);b.stab(an(.5),an(.97),.014,.007,s1,mix(s1,GE,.3),5)}else b.stab(an(0),an(.97),.018,.008,s1,s1,3);
    const m=mo===6?7:11;for(let k=0;k<m;k++){const t=(k+.6)/(m+.4),R=[r(),r(),r(),r()],p=an(t*.93),lang=(mo===6?.55:.66+.3*Math.sin(Math.min(1,t*1.15)*3))*(.88+R[0]*.24),alt=k<2+reif*5,cc=alt?mix(c,k%2?GE:BR,.55+R[1]*.35):mix(mix(c,G2,R[1]*.5),GE,reif*.5*R[2]);
      const w=a0+(k%2)*3.14+(R[3]-.5)*.95;b.blatt(p[0],p[1],p[2],w,lang,.082+.028*Math.sin(t*3),lang*(alt?.12:.34-.1*t+R[2]*.1),lang*(alt?.95:.52+R[0]*.34),cc,fein?7:2,{flach:!fein,wellig:fein?11:0,dreh:(R[1]-.5)*1.1,spitze:mix(cc,GE,.25+reif*.6)})}
    if(mo>=7){// Fahne: Mitteltrieb und hängende Seitenäste
      const p=an(.96),fa=mo===7?rgb(0xa9a662):rgb(0xb39c66),fb=dun(fa,.82),m=fein?9:4;b.stab(p,[p[0]+nei*.1,H+.24,p[2]+nz*.1],.006,.003,s1,fa,3);for(let k=0;k<m;k++){const w=k*2.4+q[7]*6,h=H-.05+k*.018,l=.17+r()*.08,s=[p[0]+Math.cos(w)*l*.5,h+.13,p[2]+Math.sin(w)*l*.5],e=[p[0]+Math.cos(w)*l,h+.1-r()*.05,p[2]+Math.sin(w)*l];b.halm([p[0],h,p[2]],s,fein?.0055:.012,fa,fa,w+1.57);b.halm(s,e,fein?.0065:.012,fa,fb,w+1.57);if(fein)b.halm([s[0],s[1]-.008,s[2]],[e[0],e[1]-.012,e[2]],.005,fb,fa,w+.4)}}
    if(mo>=8&&q[8]<.86){// Kolben in Blattachsel: Hüllblätter, Spitze mit Narbenfäden
      const t=.42+q[9]*.07,p=an(t),w=a0+1.45+(q[10]-.5)*.5,dx=Math.cos(w),dz=Math.sin(w),hu=mix(rgb(0x7f9f4c),GE,reif*.95),hd=mix(rgb(0x5f8438),BR,reif*.5),P0=(s,h)=>[p[0]+dx*(.02+s),p[1]+h,p[2]+dz*(.02+s)],k=fein?7:4,pr=fein?[[0,.014],[.06,.034],[.15,.04],[.24,.028],[.3,.008]]:[[0,.016],[.12,.042],[.3,.009]];
      for(let e=0;e+1<pr.length;e++){const [h0,r0]=pr[e],[h1,r1]=pr[e+1];b.stab(P0(h0*.42,h0),P0(h1*.42,h1),r0,r1,e%2?hu:hd,hu,k)}
      if(fein)for(let j=0;j<4;j++){const ww=w+(j-1.5)*1.5,q0=P0(.03,.07);b.blatt(q0[0]+Math.cos(ww)*.033,q0[1],q0[2]+Math.sin(ww)*.033,ww,.09,.05,.21,.0,mix(hu,GE,.2),3,{falz:.1})}
      const s0=P0(.128,.3),sf=mo===8?rgb(0x9a4a2a):rgb(0x5a3420);for(let j=0;j<(fein?8:2);j++){const ww=j*.9+q[11]*6,l=.035+r()*.03;b.halm(s0,[s0[0]+Math.cos(ww)*l,s0[1]+.045-r()*.06,s0[2]+Math.sin(ww)*l],fein?.0022:.007,mix(sf,GE,.3),sf,ww)}}}
  return H0*1.05}
function weizen(b,mo,v,fein){let r=R0.zufall(5200+v*13+mo),H0=HOCH.weizen[mo],L=1.2,T=.6,G1=rgb(0x4d7f34),G2=rgb(0x7ba049),RE=rgb(0xd6b160),RD=rgb(0xb98f42),reif=mo===7?1:mo===6?.28:0,jung=H0<.4,N=jung?(fein?64:26):fein?76:36;
  for(let i=0;i<N;i++){r=R0.zufall(5200+v*13+mo+i*977);const q=[...Array(8)].map(()=>r()),x=-L/2+q[0]*L,row=Math.floor(q[1]*4),z=(row+.5)/4*T-T/2+(q[2]-.5)*.055,H=H0*(.84+q[3]*.28),w=q[4]*6.28,g=Math.min(1,reif*(.75+q[5]*.5)),c=mix(mix(G1,G2,q[5]),mix(RE,RD,q[6]*.6),g);b.fuss(x,z);
    if(jung){const m=fein?4:2;for(let k=0;k<m;k++)b.blatt(x,.0,z,w+k*1.7,H*.55,fein?.011:.02,H*1.05,H*.35,mix(c,G2,k*.15),fein?3:1,{falz:.4});continue}
    const nx=Math.cos(w),nz=Math.sin(w),lean=.05+reif*.09*q[7],A=[x,0,z],B=[x+nx*lean*.35,H*.55,z+nz*lean*.35],D=[x+nx*lean,H*.89,z+nz*lean],hd=dun(c,.9);
    if(fein){b.stab(A,B,.0027,.0023,hd,c,3);b.stab(B,D,.0023,.0016,c,mix(c,RE,.3),3)}else{b.halm(A,D,.0062,hd,c,w+.8)}
    const m=fein?2:1;for(let k=0;k<m;k++){const t=.35+k*.28,wl=w+2+k*2.6;b.blatt(x+nx*lean*t*.6,H*t,z+nz*lean*t*.6,wl,.15+q[6]*.07,fein?.012:.018,.07-g*.05,.1+g*.12,mix(c,g>.5?RD:G2,.4),fein?3:1,{falz:.35})}
    if(mo>=5){// Ähre: reif geneigt, Körner in zwei Zeilen, Grannen
      const nick=.18+g*(.55+q[7]*.75),el=.088+q[3]*.02,p=t=>{const a=nick*t;return [D[0]+nx*el*t*Math.sin(a+.12),D[1]+el*t*Math.cos(a),D[2]+nz*el*t*Math.sin(a+.12)]},ea=mix(mix(c,G2,.4),mix(RE,RD,q[5]*.4),g),eb=dun(ea,.82);
      if(fein){for(let k=0;k<5;k++){const a=p(k/5),e=p((k+1.25)/5),s=k%2?1:-1,kx=-nz*.0062*s,kz=nx*.0062*s;b.stab([a[0]+kx,a[1],a[2]+kz],[e[0]+kx*.4,e[1],e[2]+kz*.4],.0062,.0028,k%2?ea:eb,ea,3)}
        for(let k=0;k<5;k++){const a=p(.25+k*.17),s=k%2?1:-1,l=.055+q[k]*.025,e=p(1);b.tri([a[0]-.0009,a[1],a[2]],[a[0]+.0009,a[1],a[2]],[e[0]+(e[0]-D[0])*.35-nz*.028*s+(k-2)*.004,e[1]+l*Math.cos(nick)*.8,e[2]+(e[2]-D[2])*.35+nx*.028*s],mix(ea,[1,.92,.66],.35))}}
      else{const e=p(1),w2=w+1.2;b.halm(D,e,.0105,eb,ea,w2);b.tri([e[0]-.008,e[1]-.03,e[2]],[e[0]+.008,e[1]-.03,e[2]],[e[0]+nx*.03*g,e[1]+.055,e[2]+nz*.03*g],mix(ea,[1,.92,.66],.25))}}}
  return H0*1.1}
function raps(b,mo,v,fein){let r=R0.zufall(6400+v*19+mo),H0=HOCH.raps[mo],L=1.5,T=.75,n=mo<4||mo>8?9:8,G1=rgb(0x476f3c),G2=rgb(0x6f9a58),BL=rgb(0xf0d91e),B2=rgb(0xe2c40e),GE=rgb(0xb79a5a),reif=mo===7?.75:0;
  for(let i=0;i<n;i++){r=R0.zufall(6400+v*19+mo+i*977);const q=[...Array(8)].map(()=>r()),x=-L/2+(i+.5)*L/n+(q[0]-.5)*.12,z=(i%2?.18:-.18)+(q[1]-.5)*.2,H=H0*(.86+q[2]*.24),w0=q[3]*6.28,c=mix(mix(G1,G2,q[4]),GE,reif);b.fuss(x,z);
    if(H0<.4){const m=fein?7:4;for(let k=0;k<m;k++)b.blatt(x,.015,z,w0+k*2.4,.1+H*.55,.055+H*.12,H*.75,.06+H*.25,mix(c,rgb(0x6e8f7a),.35),fein?4:2,{rund:1,wellig:fein?7:0,rippe:rgb(0xa9bf92)});continue}
    const top=[x+(q[5]-.5)*.12,H,z+(q[6]-.5)*.12],am=t=>[x+(top[0]-x)*t,H*t,z+(top[2]-z)*t];b.stab([x,0,z],am(.55),.0085,.0065,dun(c,.85),c,fein?5:3);b.stab(am(.55),top,.0065,.003,c,c,3);
    if(mo<=6)for(let k=0,m=fein?8:5;k<m;k++){const t=.08+k*.08;b.blatt(...am(t),w0+k*2.4,.24-k*.015,.085-k*.006,.07,.12,mix(c,rgb(0x6e8f7a),.3),fein?4:2,{flach:!fein,rund:1,wellig:fein?6:0,rippe:rgb(0x9fb887)})}
    const m=fein?8:5;for(let k=0;k<=m;k++){const t=k===m?1:.4+k*(fein?.07:.105),w=w0+k*2.4,p=am(t),l=k===m?0:.36-k*.022,e=k===m?[top[0],H+.1,top[2]]:[p[0]+Math.cos(w)*l*.62,Math.min(H*1.06,p[1]+l*1.35),p[2]+Math.sin(w)*l*.62];b.stab(p,e,.004,.0024,c,mix(c,G2,.4),3);
      const blu=mo===5?1:mo===4?.55:mo===6?.12:0;
      if(blu>0){const nb=fein?13:4;for(let j=0;j<nb;j++){const u=j/nb,ww=j*2.4,rr=(1-u*.75)*.05+.006,cx=e[0]+Math.cos(ww)*rr,cz=e[2]+Math.sin(ww)*rr,cy=e[1]-.07+u*.11,col=r()<blu?(r()<.6?BL:B2):mix(c,G2,.6),s=fein?.0165:.043;
          if(fein){// vier Blütenblätter als Kreuz, leicht nach oben gewölbt
            const y1=cy+.005,d0=ww+.4,A=a=>[cx+Math.cos(a)*s,y1,cz+Math.sin(a)*s],Z=[cx,cy,cz],dc=dun(col,.93);for(let a=0;a<4;a++){const f=d0+a*1.571;b.tri(Z,A(f-.6),A(f+.6),dc,col,col)}}
          else{const a=ww;b.tri([cx+Math.cos(a)*s,cy-.004,cz+Math.sin(a)*s],[cx+Math.cos(a+2.1)*s,cy+.012,cz+Math.sin(a+2.1)*s],[cx+Math.cos(a+4.2)*s,cy,cz+Math.sin(a+4.2)*s],col)}}}
      if(mo>=5){const np=(mo===5?.4:1)*(fein?8:2),pc=mix(mix(G2,rgb(0x8fae5c),q[7]),rgb(0xc2a25a),reif*1.15);for(let j=0;j<np;j++){const u=.12+.8*j/np*(mo===5?.55:1),s=[p[0]+(e[0]-p[0])*u,p[1]+(e[1]-p[1])*u,p[2]+(e[2]-p[2])*u],a=j*2.4+k,l=.062+r()*.018;b.halm(s,[s[0]+Math.cos(a)*l*.72,s[1]+l*.72,s[2]+Math.sin(a)*l*.72],fein?.0026:.0065,dun(pc,.85),pc,a+1.57)}}}}
  return H0*1.12}
function rueben(b,mo,v,fein){let r=R0.zufall(7300+v*11+mo),H0=HOCH.rueben[mo],L=1.8,n=7;const G1=rgb(0x2f6a2a),G2=rgb(0x4f8d34);
  for(let i=0;i<n;i++){r=R0.zufall(7300+v*11+mo+i*977);const q=[r(),r(),r(),r()],x=-L/2+(i+.5)*L/n+(q[0]-.5)*.05,z=(q[1]-.5)*.05,H=H0*(.85+q[2]*.3);b.fuss(x,z);const m=mo<=5?5:fein?11:7,w0=q[3]*6.28;
    if(mo>=7){const o=[x,.055+q[0]*.03,z];if(fein)b.stab([x,-.02,z],o,.055,.042,rgb(0xb7a98a),rgb(0xc9c0a2),7);b.stab(o,[x,o[1]+.03,z],.042,.01,rgb(0x9fa77a),rgb(0x8fa765),fein?7:4)}
    for(let k=0;k<m;k++){const u=k/m,auss=1-u,ww=w0+k*2.4,R=r(),c=mix(mix(G1,G2,R),rgb(0xb9ad4d),mo>=10&&auss>.6?.5:0),sl=H*(.42+.22*auss),e=[x+Math.cos(ww)*sl*(.25+.5*auss),.05+H*(.42-.14*auss),z+Math.sin(ww)*sl*(.25+.5*auss)];
      b.halm([x,.04,z],e,.0085,rgb(0xa5bd7a),rgb(0x9cb86c),ww+1.57);b.blatt(e[0],e[1],e[2],ww,H*(.56+.12*R),H*.27+.01,H*(.5-.2*auss),H*(.06+.26*auss),c,fein?5:3,{flach:!fein,rund:1,wellig:fein?10:0,rippe:mix(c,rgb(0xb5cc92),.5),falz:.2,dreh:(R-.5)*.7})}}
  return H0*1.05}
function stoppeln(b,art,v,fein){const r=R0.zufall(8100+v*7+art.length*31),me=MASS[art],L=me.L,T=me.T;
  if(art==='mais'){for(let i=0;i<10;i++){const x=-L/2+(i+.5)*L/10+(r()-.5)*.09,z=(r()-.5)*.08,h=.12+r()*.13,c=mix(rgb(0xc7ab70),rgb(0x9c8450),r());b.fuss(x,z);b.stab([x,0,z],[x+(r()-.5)*.06,h,z+(r()-.5)*.06],.015,.0135,dun(c,.8),c,fein?6:3);if(fein)b.blatt(x,.03,z,r()*6.3,.2+r()*.25,.055,.05,.05,mix(c,rgb(0xe0cf9b),r()*.6),3,{wellig:5,dreh:1})}
    for(let i=0;i<(fein?10:3);i++){const x=(r()-.5)*L,z=(r()-.5)*T,w=r()*6.3;b.fuss(x,z);b.blatt(x,.025,z,w,.25+r()*.3,.05,.03,.02,mix(rgb(0xcbb47f),rgb(0x9b8352),r()),fein?3:1,{wellig:4,dreh:.6})}return .24}
  const N=fein?96:34,hell=art==='raps'?rgb(0xb59d6a):art==='rueben'?rgb(0x7d8f4a):rgb(0xd9bd78),dk=art==='raps'?rgb(0x7f6d45):art==='rueben'?rgb(0x5c6a38):rgb(0xb0904f);
  if(art!=='rueben')for(let i=0;i<N;i++){const x=(r()-.5)*L,row=Math.floor(r()*4),z=(row+.5)/4*T-T/2+(r()-.5)*.045,h=.09+r()*.07,c=mix(dk,hell,r());b.fuss(x,z);b.halm([x,0,z],[x+(r()-.5)*.03,h,z+(r()-.5)*.03],art==='raps'?.0062:fein?.0032:.0065,dun(c,.72),c,r()*6.3)}
  for(let i=0;i<(fein?40:10);i++){const x=(r()-.5)*L,z=(r()-.5)*T,w=r()*6.3,l=.05+r()*.12,y=.01+r()*.025;b.fuss(x,z);b.halm([x,y,z],[x+Math.cos(w)*l,y+r()*.03,z+Math.sin(w)*l],.0042,mix(dk,hell,r()),hell,w+1.57)}
  if(art==='rueben'&&fein)for(let i=0;i<5;i++){const x=(r()-.5)*L,z=(r()-.5)*T;b.fuss(x,z);b.blatt(x,.02,z,r()*6.3,.16,.09,.03,.03,mix(rgb(0x7a8a3c),rgb(0x9a8a4a),r()),3,{rund:1,wellig:6})}
  return .16}
const BAUEN={mais,weizen,raps,rueben},LAGER=new Map();
// Alle Stufen einer Frucht im Monat mo (Generator, damit kein Bild lange rechnet)
F.patch=function(art,mo,v,fein){const st=F.stoppel(art,mo);if(!st&&!F.hoehe(art,mo))return null;const k=[art,mo,v,fein?1:0].join();let e=LAGER.get(k);if(e)return e;const b=bau(),h=st?stoppeln(b,art,v,fein):BAUEN[art](b,mo,v,fein);e={geo:b.geo(st?.1:Math.max(.12,h*.75)),h,st};LAGER.set(k,e);return e};
F.raeumen=mo=>{for(const [k,e] of LAGER)if(+k.split(',')[1]!==mo){e.geo.dispose();LAGER.delete(k)}};
// ---------- Material mit Wind, Umlegen und Stufen ----------
const flArr=new Uint8Array(256*256*4),flT=new THREE.DataTexture(flArr,256,256,THREE.RGBAFormat);flT.wrapS=flT.wrapT=THREE.RepeatWrapping;flT.magFilter=flT.minFilter=THREE.NearestFilter;flT.generateMipmaps=false;flT.needsUpdate=true;
const U=F.U={uTime:windU,uFl:{value:flT},uSp:{value:new THREE.Vector2()},uAuto:{value:new THREE.Vector4(0,0,0,1)},uAutoM:{value:new THREE.Vector4(0,0,0,0)}};F.flT=flT;F.flArr=flArr;
const rueck=sh=>{sh.fragmentShader=sh.fragmentShader.split(': vLightBack').join(': vLightFront').split(': vIndirectBack').join(': vIndirectFront')};
// stufe: x = ab, y = bis (Meter), z = Auslaufbreite
F.material=function(ab,bis,aus,stoppel){const m=new THREE.MeshLambertMaterial({vertexColors:true,side:THREE.DoubleSide,color:0xc2c4b4}),st={value:new THREE.Vector3(ab,bis,aus)};m.userData.stufe=st;
  m.onBeforeCompile=sh=>{Object.assign(sh.uniforms,U,{uStufe:st});rueck(sh);
    sh.vertexShader='attribute vec2 fuss;uniform float uTime;uniform sampler2D uFl;uniform vec2 uSp;uniform vec3 uStufe;uniform vec4 uAuto,uAutoM;varying float vFl;float fH(vec2 p){return fract(sin(dot(floor(p*37.),vec2(12.9898,78.233)))*43758.5453);}\n'+sh.vertexShader.replace('#include <project_vertex>',`
      vec4 wp4=instanceMatrix*vec4(transformed,1.);vec4 wf=instanceMatrix*vec4(fuss.x,0.,fuss.y,1.);float zu=fH(wf.xz),zv=fH(wf.zx+7.3);
      vec4 fl=texture2D(uFl,(wf.xz+(vec2(zu,zv)-.5)*.14)/64.);float d0=distance(wf.xz,uSp);
      float da=step(.5,fl.a)*step(uStufe.x,d0)*step(d0,uStufe.y-uStufe.z*zu);
      vec3 of=wp4.xyz-wf.xyz;float hy=max(of.y,0.);
      ${stoppel?'':`float wk=hy*hy*.03;vec2 wi=vec2(sin(uTime*1.35+wf.x*.32+wf.z*.2)+.45*sin(uTime*3.3+wf.x*1.7+zu*6.),cos(uTime*1.1+wf.x*.16-wf.z*.27)*.7+.3*sin(uTime*4.1+zv*6.));of.xz+=wi*wk*(.6+.6*sin(uTime*.23+wf.x*.021+wf.z*.013));`}
      float pl=step(.5,fl.b);vec2 ri=normalize(fl.rg*2.-1.+vec2(.001,0.)+(vec2(zu,zv)-.5)*.75);
      // unter dem Wagen streift hoher Bestand: vor dem Bug nach vorn gedrückt, dahinter richtet er sich wieder auf
      if(uAutoM.w>.5){vec2 q=wf.xz-uAuto.xy;float laeng=dot(q,uAuto.zw),quer=abs(dot(q,vec2(uAuto.w,-uAuto.z)));if(quer<uAutoM.x+.2&&laeng<uAutoM.y+.25&&laeng>-uAutoM.y-.1){float dr=1.-smoothstep(uAutoM.x,uAutoM.x+.2,quer);float hm=.34;float k=min(1.,hm/max(hy,.01));of.xz=mix(of.xz,of.xz*.6+uAuto.zw*hy*.75,dr*(1.-k));of.y=mix(of.y,of.y*k,dr);}}
      if(pl>.5){of=vec3(ri*hy*.95+of.xz*.5,.025+.05*zu+length(of.xz)*.13+hy*.012).xzy;}
      // Blätter von Pflanzen neben dem Wagen werden zur Seite gedrückt (sonst ragen sie durch Tür und Kabine)
      if(uAutoM.w>.5&&of.y>.36){vec2 qu=vec2(uAuto.w,-uAuto.z),q=wf.xz+of.xz-uAuto.xy;float qs=dot(q,qu),la=abs(dot(q,uAuto.zw));if(la<uAutoM.y+.1&&abs(qs)<uAutoM.x)of.xz+=qu*((dot(wf.xz-uAuto.xy,qu)>0.?1.:-1.)*uAutoM.x-qs);}
      vFl=pl;wp4.xyz=wf.xyz+of*da;if(da<.5)wp4.y-=2.;
      vec4 mvPosition=viewMatrix*modelMatrix*wp4;gl_Position=projectionMatrix*mvPosition;`).replace('#include <worldpos_vertex>',`
      #if defined( USE_ENVMAP ) || defined( DISTANCE ) || defined ( USE_SHADOWMAP )
      vec4 worldPosition=modelMatrix*wp4;
      #endif`);
    sh.fragmentShader='varying float vFl;\n'+sh.fragmentShader.replace('#include <color_fragment>','#include <color_fragment>\ndiffuseColor.rgb=mix(diffuseColor.rgb,diffuseColor.rgb*vec3(.86,.78,.58)+vec3(.05,.04,.01),vFl*.75);')};
  m.customProgramCacheKey=()=>'revier-frucht'+(stoppel?'s':'');return m};
// Material zum Abzeichnen der Karten (ohne Fenster-Bild)
F.BILDMAT=new THREE.MeshLambertMaterial({vertexColors:true,side:THREE.DoubleSide,color:0xc2c4b4});F.BILDMAT.onBeforeCompile=rueck;F.BILDMAT.customProgramCacheKey=()=>'revier-fruchtbild';
// ---------- Wildpflanzen am Weg, am Feldrand und im Moor ----------
const PF={};
function pflanze(name,fn,vars){PF[name]=[];for(let v=0;v<vars;v++){const b=bau();const h=fn(b,R0.zufall(9000+v*31+name.length*7));PF[name].push(b.geo(h))}}
F.pflanzenBauen=function(){
  const GR=rgb(0x55803a),GD=rgb(0x36602c);
  pflanze('mohn',(b,r)=>{for(let i=0;i<5;i++){const x=(r()-.5)*.4,z=(r()-.5)*.4,h=.34+r()*.28,e=[x+(r()-.5)*.1,h,z+(r()-.5)*.1];b.stab([x,0,z],e,.0028,.002,GR,GR,3);for(let k=0;k<4;k++)b.blatt(x,.02+k*.03,z,r()*6.3,.13,.022,.07,.04,GR,2);
      if(i===4){b.stab(e,[e[0],e[1]+.022,e[2]],.007,.009,rgb(0x8a9a5a),rgb(0x8a9a5a),5);continue}const R=rgb(r()<.7?0xd42a18:0xc21f14),D=dun(R,.62),w0=r()*6;for(let k=0;k<6;k++){const a=w0+k*1.047,s=.037+r()*.008,A=q=>[e[0]+Math.cos(q)*s,e[1]+.017+(k%2)*.005,e[2]+Math.sin(q)*s];b.tri(e,A(a-.6),A(a+.6),D,R,R)}b.stab([e[0],e[1]+.004,e[2]],[e[0],e[1]+.016,e[2]],.006,.007,rgb(0x1c1a14),rgb(0x3a3a20),5)}return .5},2);
  // Hahnenfuß: fünf runde Blütenblätter als Schale · Löwenzahn: Blattrosette, Körbchen aus schmalen Zungen
  pflanze('hahnenfuss',(b,r)=>{for(let i=0;i<7;i++){const x=(r()-.5)*.5,z=(r()-.5)*.5,h=.2+r()*.2,e=[x+(r()-.5)*.07,h,z+(r()-.5)*.07],G=rgb(0xe9c61c),D=dun(G,.72),w0=r()*6,nx=(r()-.5)*.5,nz=(r()-.5)*.5;b.stab([x,0,z],e,.0024,.0016,GR,GR,3);for(let k=0;k<3;k++)b.blatt(x,.01+k*.02,z,r()*6.3,.1,.03,.05,.04,GR,2);
      const P=(a,s,y)=>[e[0]+Math.cos(a)*s,e[1]+y+(Math.cos(a)*nx+Math.sin(a)*nz)*s,e[2]+Math.sin(a)*s];for(let k=0;k<5;k++){const a=w0+k*1.2566,m=P(a,.017,.011),l=P(a-.42,.0145,.009),q=P(a+.42,.0145,.009);b.tri(e,l,m,D,G,G);b.tri(e,m,q,D,G,G)}b.stab([e[0],e[1]+.001,e[2]],[e[0],e[1]+.006,e[2]],.0042,.003,rgb(0x9a9a2c),rgb(0xc2b42e),5)}return .3},2);
  pflanze('loewe',(b,r)=>{for(let k=0;k<8;k++)b.blatt(0,.01,0,k*2.4,.13+r()*.06,.032,.05,.035,GR,3,{wellig:14});for(let i=0;i<3;i++){const a=r()*6.3,h=.09+r()*.11,e=[Math.cos(a)*.05,h,Math.sin(a)*.05],G=rgb(0xe8bd16),D=rgb(0xc4920e);b.stab([0,0,0],e,.0034,.0028,rgb(0x9aa66a),rgb(0x9a9a62),3);
      for(const [n,s,y,o] of [[11,.021,.004,0],[8,.013,.0095,.3]])for(let k=0;k<n;k++){const w=o+k/n*6.2832,g=.23;b.tri(e,[e[0]+Math.cos(w-g)*s,e[1]+y,e[2]+Math.sin(w-g)*s],[e[0]+Math.cos(w+g)*s,e[1]+y,e[2]+Math.sin(w+g)*s],D,G,G)}}return .25},2);
  const HA=[[0x5f8238,0x93ad55],[0x6c8a3c,0xa3b264],[0x7c8b45,0xb5ab6c]];for(let g=0;g<3;g++)pflanze('halm'+g+'_',(b,r)=>{const n=[30,26,20][g],H=[.4,.6,.8][g];for(let i=0;i<n;i++){const a=r()*6.283,d=Math.sqrt(r())*.3,x=Math.cos(a)*d,z=Math.sin(a)*d,w=a+(r()-.5)*1.4,h=H*(.55+r()*.6),l=h*(.2+r()*.5),c=mix(rgb(HA[g][0]),rgb(HA[g][1]),r()),m=[x+Math.cos(w)*l*.35,h*.62,z+Math.sin(w)*l*.35],e=[x+Math.cos(w)*l,h*(.86+r()*.14),z+Math.sin(w)*l],br=.0125,cx=-Math.sin(w)*br,cz=Math.cos(w)*br,N=[Math.cos(w)*.25,.95,Math.sin(w)*.25];
      b.quad([x-cx,0,z-cz],[x+cx,0,z+cz],[m[0]+cx,m[1],m[2]+cz],[m[0]-cx,m[1],m[2]-cz],dun(c,.62),c,N);b.tri([m[0]-cx,m[1],m[2]-cz],[m[0]+cx,m[1],m[2]+cz],e,c,c,mix(c,[.86,.84,.6],.35),N);
      if(g===2&&i<6){const t=[e[0]+Math.cos(w)*.02,e[1]+.12,e[2]+Math.sin(w)*.02];b.halm(e,t,.007,rgb(0xa99a66),rgb(0xcbbb88),w+1.57)}}return .2},3);
  pflanze('distel',(b,r)=>{const h=.95+r()*.25,am=t=>[Math.sin(t*2)*.04,h*t,Math.cos(t*3)*.03];b.stab(am(0),am(.5),.011,.009,GR,GR,5);b.stab(am(.5),am(1),.009,.005,GR,GR,4);for(let k=0;k<11;k++){const t=.03+k*.072,p=am(t);b.blatt(...p,k*2.4,.27-k*.012,.075,.08,.1,mix(GD,rgb(0x7f9a72),.4),5,{wellig:16,rippe:rgb(0xb8c6a0)})}
      for(let k=0;k<6;k++){const p=am(.66+k*.06),a=k*2.4,l=.17-k*.02,e=[p[0]+Math.cos(a)*l*.7,p[1]+l*.9,p[2]+Math.sin(a)*l*.7];b.stab(p,e,.004,.0035,GR,GR,3);b.stab(e,[e[0],e[1]+.022,e[2]],.012,.015,rgb(0x5f7d4c),rgb(0x748f5a),6);for(let j=0;j<9;j++){const w=j*.7;b.halm([e[0],e[1]+.02,e[2]],[e[0]+Math.cos(w)*.021,e[1]+.047,e[2]+Math.sin(w)*.021],.004,rgb(0x8e3f8e),rgb(0xb667b0),w)}}return .9},2);
  pflanze('brennnessel',(b,r)=>{for(let i=0;i<7;i++){const x=(r()-.5)*.6,z=(r()-.5)*.6,h=.6+r()*.5,nx=(r()-.5)*.16,nz=(r()-.5)*.16;b.stab([x,0,z],[x+nx,h,z+nz],.004,.002,rgb(0x6c7a44),GR,3);for(let k=0;k<7;k++){const t=.2+k*.12,a=(k%2)*1.57+i;for(const s of [0,3.14])b.blatt(x+nx*t,h*t,z+nz*t,a+s,.12-k*.009,.055-k*.004,.012,.05,mix(GD,GR,r()),2,{falz:.3})}}return .8},2);
  pflanze('schafgarbe',(b,r)=>{for(let i=0;i<6;i++){const x=(r()-.5)*.4,z=(r()-.5)*.4,h=.38+r()*.3,e=[x+(r()-.5)*.08,h,z+(r()-.5)*.08],W=rgb(r()<.75?0xecebdd:0xe6d0d4);b.stab([x,0,z],e,.003,.002,GR,rgb(0x7f9460),3);for(let k=0;k<4;k++)b.blatt(x,.03+k*.06,z,r()*6.3,.12,.02,.05,.04,GR,2);for(let k=0;k<9;k++){const a=k*2.4,s=.012+k*.0052,cx=e[0]+Math.cos(a)*s,cz=e[2]+Math.sin(a)*s,y=e[1]+.02-k*.0012;b.halm([e[0],e[1]-.03,e[2]],[cx,y,cz],.0012,GR,GR,a);b.quad([cx-.01,y,cz-.01],[cx+.01,y,cz-.01],[cx+.01,y+.002,cz+.01],[cx-.01,y+.002,cz+.01],W)}}return .4},2);
  pflanze('schilf',(b,r)=>{for(let i=0;i<13;i++){const x=(r()-.5)*.9,z=(r()-.5)*.9,h=1.5+r()*.85,w=r()*6.3,le=.12+r()*.2,c=mix(rgb(0x6f8a45),rgb(0x9a9a5a),r()),e=[x+Math.cos(w)*le,h,z+Math.sin(w)*le];b.halm([x,0,z],[x+Math.cos(w)*le*.35,h*.55,z+Math.sin(w)*le*.35],.006,dun(c,.7),c,w+1);b.halm([x+Math.cos(w)*le*.35,h*.55,z+Math.sin(w)*le*.35],e,.0045,c,c,w+1);
      for(let k=0;k<5;k++){const t=.25+k*.14;b.blatt(x+Math.cos(w)*le*t*t,h*t,z+Math.sin(w)*le*t*t,w+k*2.7,.42-k*.03,.026,.16,.2,c,3,{falz:.3})}if(i<8){const br=rgb(0x7a5a46),f=rgb(0xa58a6e);for(let k=0;k<6;k++){const a=w+(k-2.5)*.35,l=.13+r()*.09;b.halm([e[0],e[1]-.05+k*.016,e[2]],[e[0]+Math.cos(a)*l*.7,e[1]+l*.75-.03,e[2]+Math.sin(a)*l*.7],.014,br,f,a+1.57)}}}return 1.8},3);
  pflanze('wollgras',(b,r)=>{for(let i=0;i<26;i++){const x=(r()-.5)*.5,z=(r()-.5)*.5,w=r()*6.3,h=.2+r()*.25;b.halm([x,0,z],[x+Math.cos(w)*h*.4,h,z+Math.sin(w)*h*.4],.0035,rgb(0x6d7c40),rgb(0xa39a58),w+1.57)}
      for(let i=0;i<9;i++){const x=(r()-.5)*.45,z=(r()-.5)*.45,w=r()*6.3,h=.36+r()*.2,e=[x+Math.cos(w)*.07,h,z+Math.sin(w)*.07],W=rgb(0xf4f2ea);b.halm([x,0,z],e,.0022,rgb(0x74803f),rgb(0x8f9355),w);for(let k=0;k<6;k++){const a=k*1.05;b.tri([e[0],e[1]+.012,e[2]],[e[0]+Math.cos(a)*.021,e[1]-.012-(k%2)*.012,e[2]+Math.sin(a)*.021],[e[0]+Math.cos(a+1.05)*.021,e[1]-.014,e[2]+Math.sin(a+1.05)*.021],W,dun(W,.9),W)}}return .3},2);
  pflanze('binse',(b,r)=>{for(let i=0;i<34;i++){const x=(r()-.5)*.35,z=(r()-.5)*.35,w=r()*6.3,h=.45+r()*.4,l=h*.35*r(),c=mix(rgb(0x4d6b30),rgb(0x8a8a4a),r());b.halm([x,0,z],[x+Math.cos(w)*l,h,z+Math.sin(w)*l],.0045,dun(c,.7),c,r()*6.3)}return .6},2);
  return PF};
F.pflanzenMat=function(){const m=new THREE.MeshLambertMaterial({vertexColors:true,side:THREE.DoubleSide,color:0xc2c4b4});m.onBeforeCompile=sh=>{sh.uniforms.uTime=windU;rueck(sh);sh.vertexShader='uniform float uTime;\n'+sh.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nvec2 ip=vec2(instanceMatrix[3].x,instanceMatrix[3].z);float wk=position.y*position.y*.035;transformed.x+=(sin(uTime*1.3+ip.x*.4+ip.y*.2)+.4*sin(uTime*3.2+ip.x+position.x*3.))*wk;transformed.z+=cos(uTime*1.1+ip.x*.2-ip.y*.3)*wk*.7;')};m.customProgramCacheKey=()=>'revier-pflanze';return m};
// ---------- Moor-Birke: weißer Stamm mit dunklen Rissen, hängende Zweige, kleine Blätter ----------
F.birke=function(v){const r=R0.zufall(700+v*13),b=bau(),W=rgb(0xe6e3da),D=rgb(0x4a443c),H=6.6+v*.7,am=t=>[Math.sin(t*2.6+v)*.28*t,H*t,Math.cos(t*2.1+v*2)*.22*t];const n=9;for(let i=0;i<n;i++){const a=i/n,e=(i+1)/n,ra=t=>.115*(1-t)+.014;b.stab(am(a),am(e),ra(a),ra(e),i<1?D:dun(W,.9+r()*.12),dun(W,.9+r()*.12),7);if(i<7)for(let k=0;k<3;k++){const t=a+r()/n,p=am(t),w=r()*6.3,q=ra(t)*1.015,h=.02+r()*.045,s=.35+r()*.4;const Z=(u,y)=>[p[0]+Math.cos(w+u)*q,p[1]+y,p[2]+Math.sin(w+u)*q];b.quad(Z(-s,0),Z(s,.01),Z(s*.7,h),Z(-s*.7,h),D,D)}}
  const holz=b.geo(),l=bau();for(let i=0;i<34;i++){const t=.3+.68*Math.pow(i/33,.85),p=am(t),w=i*2.4+r(),L=(1.75*(1-t)+.55)*(.8+r()*.4),e=[p[0]+Math.cos(w)*L*.72,p[1]+L*.52,p[2]+Math.sin(w)*L*.72];l.stab(p,e,.016*(1.2-t),.005,rgb(0x5d5046),rgb(0x54483e),3);
    for(let k=0;k<4;k++){const u=.4+k*.2,s=[p[0]+(e[0]-p[0])*u,p[1]+(e[1]-p[1])*u,p[2]+(e[2]-p[2])*u],a=w+(r()-.5)*2.4,hl=.42+r()*.5;l.halm(s,[s[0]+Math.cos(a)*.22,s[1]-hl,s[2]+Math.sin(a)*.22],.004,rgb(0x5d5046),rgb(0x5d5046),a);
      for(let j=0;j<12;j++){const q=(j+r())/12,x=s[0]+Math.cos(a)*.22*q+(r()-.5)*.26,y=s[1]-hl*q+(r()-.5)*.16,z=s[2]+Math.sin(a)*.22*q+(r()-.5)*.26,g=r()*6.3,m=.052+r()*.03,c=mix(rgb(0x5f8a3a),rgb(0x8caa4c),r());l.fuss(1,0);l.tri([x-Math.cos(g)*m,y+.01,z-Math.sin(g)*m],[x+Math.cos(g)*m,y+m*.35,z+Math.sin(g)*m],[x+Math.sin(g)*m*.4,y-m*1.5,z-Math.cos(g)*m*.4],c);l.fuss(0,0)}}}
  return {holz,laub:l.geo()}};
return F})();
