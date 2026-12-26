'use strict';
// ===================== Geländelaster: Formen (gerundete Kanten) und Sammler – alles landet in EINER Fläche mit Knochen =====================
// LASTER.form: kb (Kasten), rkb (stark gerundet), zyl, stab, kugel, rohr, dreh, platte, prisma, ring, tafel (Bild aus dem Blatt), sammler(stufe)
// Kanten: die Ecken tragen die Richtung der großen Nachbarflächen – dadurch wirkt eine gebrochene Kante rund und fängt Licht.
// Sonderfeld g.kante (je Eckpunkt 0/1): dort scheuert der Lack ab.
LASTER.form=(()=>{
const V=(x,y,z)=>new THREE.Vector3(x,y,z),PI=Math.PI,F={V};
function roh(P,N,I,E,U){const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));if(I)g.setIndex(I);if(N)g.setAttribute('normal',new THREE.Float32BufferAttribute(N,3));else g.computeVertexNormals();if(U){g.setAttribute('uv',new THREE.Float32BufferAttribute(U,2));g.eigen=true}g.kante=E||null;return g}
F.roh=roh;F.grob=false;   // grob = mittlere Stufe: einfache Kästen, weniger Ecken
// Kasten, 44 Dreiecke (grob 12)
F.kb=(w,h,d,r)=>{r=Math.min(r==null?.01:r,w*.45,h*.45,d*.45);const H=[w/2,h/2,d/2],P=[],N=[],E=[],I=[];if(F.grob||Math.max(w,h,d)<.062||r<.0021)r=0;   // ganz Kleines ohne gebrochene Kante
  const id={},ecke=(a,s,k)=>{const key=a+s.join()+k;if(id[key]!=null)return id[key];const n=[0,0,0];n[a]=s[a];P.push(...[0,1,2].map(i=>s[i]*(i===a?H[i]:H[i]-r)));N.push(...n);E.push(k);return id[key]=E.length-1},p=i=>V(P[i*3],P[i*3+1],P[i*3+2]);
  const fl=L=>{const a=p(L[0]),n=p(L[1]).sub(a).cross(p(L[2]).sub(a)),m=L.reduce((q,i)=>q.add(p(i)),V(0,0,0));if(n.dot(m)<0)L.reverse();for(let i=1;i<L.length-1;i++)I.push(L[0],L[i],L[i+1])};
  for(let a=0;a<3;a++)for(const s of [-1,1]){const b=(a+1)%3,c=(a+2)%3;fl([[-1,-1],[1,-1],[1,1],[-1,1]].map(([i,j])=>{const q=[0,0,0];q[a]=s;q[b]=i;q[c]=j;return ecke(a,q,0)}));
    if(r)for(const t of [-1,1]){const K=[-1,1].map(k=>{const q=[0,0,0];q[a]=s;q[b]=t;q[c]=k;return q});fl([ecke(a,K[0],1),ecke(a,K[1],1),ecke(b,K[1],1),ecke(b,K[0],1)])}}
  if(r)for(const x of [-1,1])for(const y of [-1,1])for(const z of [-1,1])fl([0,1,2].map(a=>ecke(a,[x,y,z],1)));return roh(P,N,I,E)};
// Stark gerundeter Kasten (Polster, Dach, Tank): n Stufen je Rundung
F.rkb=(w,h,d,r,n,woelb)=>{n=F.grob||r<.016?1:r<.04?Math.min(n||2,2):n||3;r=Math.min(r,w*.499,h*.499,d*.499);const H=[w/2,h/2,d/2],P=[],N=[],I=[],g=h=>{const L=[];for(let i=0;i<=n;i++)L.push(-h+r-r*Math.cos(i/n*PI/2)*1);const o=L.slice();if(woelb&&!F.grob)for(const t of [-.5,0,.5])o.push((h-r)*t);for(let i=n;i>=0;i--)o.push(h-r+r*Math.cos(i/n*PI/2));return o};
  for(let a=0;a<3;a++)for(const s of [-1,1]){const b=(a+1)%3,c=(a+2)%3,A=g(H[b]),B=g(H[c]),o=P.length/3;for(const v of B)for(const u of A){const q=[0,0,0];q[a]=s*H[a];q[b]=u;q[c]=v;const k=q.map((x,i)=>Math.max(-H[i]+r,Math.min(H[i]-r,x))),n=V(q[0]-k[0],q[1]-k[1],q[2]-k[2]).normalize();const w=woelb?woelb*(1-Math.pow(Math.abs(u/H[b]),2))*(1-Math.pow(Math.abs(v/H[c]),2)):0,W=[0,0,0];W[a]=s*w;P.push(k[0]+n.x*r+W[0],k[1]+n.y*r+W[1],k[2]+n.z*r+W[2]);N.push(n.x,n.y,n.z)}
    const m=A.length;for(let j=0;j<B.length-1;j++)for(let i=0;i<m-1;i++){const q=o+j*m+i;s>0?I.push(q,q+1,q+m+1,q,q+m+1,q+m):I.push(q,q+m+1,q+1,q,q+m,q+m+1)}}
  const q=roh(P,N,I);if(woelb)glatt(q);return q};
function glatt(g){const n0=g.attributes.normal.clone();g.computeVertexNormals();const n=g.attributes.normal;for(let i=0;i<n.count;i++){const a=V().fromBufferAttribute(n,i),b=V().fromBufferAttribute(n0,i);if(a.lengthSq()<.1)a.copy(b);a.lerp(b,.35).normalize();n.setXYZ(i,a.x,a.y,a.z)}}
// Drehkörper: Umriss [[r,h]…] um y; Ecken schärfer als 35° bekommen getrennte Richtungen, sonst rund. kante = Stellen, die blank sind
F.dreh=(L,n,kante)=>{n=Math.max(5,Math.round((n||24)*(F.grob?.5:1)));const P=[],N=[],I=[],E=[],m=L.length,nr=[];for(let i=1;i<m;i++){const a=L[i-1],b=L[i],l=Math.hypot(b[0]-a[0],b[1]-a[1])||1;nr.push([(b[1]-a[1])/l,-(b[0]-a[0])/l])}
  for(let i=0;i<m-1;i++){const q=nr[i],mi=(o)=>{if(!o||q[0]*o[0]+q[1]*o[1]<.8)return q;const l=Math.hypot(q[0]+o[0],q[1]+o[1]);return [(q[0]+o[0])/l,(q[1]+o[1])/l]},n0=mi(nr[i-1]),n1=mi(nr[i+1]),o=P.length/3;
    for(let k=0;k<=n;k++){const w=k/n*2*PI,s=Math.sin(w),c=Math.cos(w);for(const [p,nn] of [[L[i],n0],[L[i+1],n1]]){P.push(p[0]*s,p[1],p[0]*c);N.push(nn[0]*s,nn[1],nn[0]*c);E.push(kante&&kante.includes(i)?1:0)}}
    for(let k=0;k<n;k++){const a=o+k*2;if(L[i][0]>1e-6)I.push(a,a+2,a+1);if(L[i+1][0]>1e-6)I.push(a+1,a+2,a+3)}}
  return roh(P,N,I,E)};
// Zylinder mit gebrochener Kante; stab = ohne Kante
F.zyl=(r,h,n,f)=>{if(!F.grob&&r<.021){n=Math.min(n||8,8);f=0}else if(r<.06)n=Math.min(n||12,14);f=F.grob?0:Math.min(f==null?.006:f,r*.4,h*.4);return F.dreh(f>.0011?[[0,-h/2],[r-f,-h/2],[r,-h/2+f],[r,h/2-f],[r-f,h/2],[0,h/2]]:[[0,-h/2],[r,-h/2],[r,h/2],[0,h/2]],n||14,f?[1,3]:null)};
F.stab=(r,h,n)=>F.dreh([[r,-h/2],[r,h/2]],n||8);
F.kegel=(r1,r2,h,n)=>F.dreh([[r1,-h/2],[r2,h/2],[0,h/2]],n||12);
F.kugel=(r,n,m)=>{const g=new THREE.SphereGeometry(r,F.grob?6:n||12,F.grob?4:m||8);g.kante=null;return g};
F.ring=(R,r,n,m,bogen)=>new THREE.TorusGeometry(R,r,F.grob?4:n||6,F.grob?Math.ceil((m||20)/2):m||20,bogen||2*PI);
F.rohr=(L,r,n,seg)=>new THREE.TubeGeometry(new THREE.CatmullRomCurve3(L.map(p=>V(...p)),false,'catmullrom',.12),F.grob?Math.ceil((seg||L.length*4)/2):seg||L.length*4,r,F.grob?4:n||7,false);
// ---------- Umrisse ----------
const flaeche=P=>{let f=0;P.forEach((p,i)=>{const q=P[(i+1)%P.length];f+=p[0]*q[1]-q[0]*p[1]});return f/2};
F.versatz=(P,a)=>{const s=flaeche(P)>0?1:-1,n=P.length;return P.map((p,i)=>{const o=P[(i+n-1)%n],q=P[(i+1)%n],e1=[p[0]-o[0],p[1]-o[1]],e2=[q[0]-p[0],q[1]-p[1]],l1=Math.hypot(...e1),l2=Math.hypot(...e2),n1=[-e1[1]/l1*s,e1[0]/l1*s],n2=[-e2[1]/l2*s,e2[0]/l2*s],k=Math.max(.3,1+n1[0]*n2[0]+n1[1]*n2[1]);return [p[0]+(n1[0]+n2[0])/k*a,p[1]+(n1[1]+n2[1])/k*a]})};
// Ecken eines Umrisses abrunden
F.rund=(P,r,n)=>{n=F.grob?1:n||4;const o=[],m=P.length;P.forEach((p,i)=>{const a=P[(i+m-1)%m],b=P[(i+1)%m],R=Array.isArray(r)?r[i]:r;if(!R){o.push(p);return}const u=[a[0]-p[0],a[1]-p[1]],v=[b[0]-p[0],b[1]-p[1]],lu=Math.hypot(...u),lv=Math.hypot(...v),c=(u[0]*v[0]+u[1]*v[1])/lu/lv,w=Math.acos(Math.max(-1,Math.min(1,c)));if(w>PI*.985){o.push(p);return}const t=Math.min(R/Math.tan(w/2),lu*.48,lv*.48),A=[p[0]+u[0]/lu*t,p[1]+u[1]/lu*t],B=[p[0]+v[0]/lv*t,p[1]+v[1]/lv*t];
  for(let k=0;k<=n;k++){const q=k/n,x=1-q;o.push([x*x*A[0]+2*x*q*p[0]+q*q*B[0],x*x*A[1]+2*x*q*p[1]+q*q*B[1]])}});return o};
// Platte: Umriss (x,y) mit Löchern, Dicke d nach +z. f = Rundung vorn (z=d), h = hinten; n Stufen; Löcher runden mit fl
F.platte=(P,L,d,o)=>{o=Object.assign({f:.006,h:.003,n:1,fl:null},o||{});if(F.grob){o.f=o.h=0;o.fl=0}if(o.fl==null)o.fl=Math.min(o.f,.006);const Q=[],N=[],I=[],E=[],add=(x,y,z,n,e)=>{Q.push(x,y,z);N.push(n[0],n[1],n[2]);E.push(e);return E.length-1};
  const wand=(P,f,h,innen)=>{if((flaeche(P)>0)===!!innen)P=P.slice().reverse();const s=innen?-1:1,prof=[];const k=o.n;   // [Einzug, z, Anteil nach vorn/hinten]
    if(h>0)for(let i=0;i<=k;i++){const w=PI/2*(1-i/k);prof.push([h*(1-Math.cos(w)),h*(1-Math.sin(w)),-Math.sin(w),1])}else prof.push([0,0,0,0]);if(f>0)for(let i=0;i<=k;i++){const w=PI/2*i/k;prof.push([f*(1-Math.cos(w)),d-f*(1-Math.sin(w)),Math.sin(w),1])}else prof.push([0,d,0,0]);
    const m=P.length,en=P.map((p,i)=>{const q=P[(i+1)%m],l=Math.hypot(q[0]-p[0],q[1]-p[1])||1;return [(q[1]-p[1])/l,-(q[0]-p[0])/l]}),R=prof.map(q=>F.versatz(P,q[0]*(innen?-1:1)));
    const mi=(a,b)=>{const c=a[0]*b[0]+a[1]*b[1];if(c<.72)return a;const l=Math.hypot(a[0]+b[0],a[1]+b[1]);return [(a[0]+b[0])/l,(a[1]+b[1])/l]};
    for(let i=0;i<m;i++){const j=(i+1)%m,n0=mi(en[i],en[(i+m-1)%m]),n1=mi(en[i],en[j]);let alt=null;prof.forEach((q,z)=>{const t=q[2],c=Math.sqrt(1-t*t),a=()=>[add(R[z][i][0],R[z][i][1],q[1],[n0[0]*c,n0[1]*c,t],q[3]),add(R[z][j][0],R[z][j][1],q[1],[n1[0]*c,n1[1]*c,t],q[3])];const b=a();if(alt){I.push(alt[0],alt[1],b[1],alt[0],b[1],b[0]);const dz=prof[z][1]-prof[z-1][1];if(dz>o.f*1.2&&prof[z][0]===prof[z-1][0])for(const e of [...alt,...b])E[e]=0}
      alt=q[3]&&prof[z+1]&&prof[z+1][0]===q[0]&&prof[z+1][1]>q[1]+1e-6&&Math.abs(t)<1e-6?a():b})}
    return [R[0],R[R.length-1]]};
  const A=wand(P,o.f,o.h,false),B=(L||[]).map(l=>wand(l,o.fl,Math.min(o.h,o.fl),true));
  for(const [k,z,nz] of [[1,d,1],[0,0,-1]]){let c=A[k].slice();if(flaeche(c)<0)c.reverse();const H=B.map(b=>{const l=b[k].slice();if(flaeche(l)>0)l.reverse();return l}),v2=l=>l.map(p=>new THREE.Vector2(p[0],p[1])),T=THREE.ShapeUtils.triangulateShape(v2(c),H.map(v2)),al=c.concat(...H),b=al.map(p=>add(p[0],p[1],z,[0,0,nz],0));for(const [i,j,l] of T){const p=al[i],q=al[j],r=al[l],kr=(q[0]-p[0])*(r[1]-p[1])-(q[1]-p[1])*(r[0]-p[0]);kr*nz>0?I.push(b[i],b[j],b[l]):I.push(b[i],b[l],b[j])}}
  return roh(Q,N,I,E)};
// Körper aus Querschnitten [[z,[[x,y]…]]…] mit weichen Übergängen; Ecken schärfer als grenz (Kosinus) bleiben Kante
F.haut=(S,grenz,deckel)=>{grenz=grenz==null?.8:grenz;const T=[],c=V(0,0,0);let nn=0;for(const [z,L] of S)for(const p of L){c.add(V(p[0],p[1],z));nn++}c.divideScalar(nn);const m=S[0][1].length,at=(i,k)=>V(S[i][1][(k+m)%m][0],S[i][1][(k+m)%m][1],S[i][0]);
  const tri=(a,b,d,pa,pb,pd)=>{const n=b.clone().sub(a).cross(d.clone().sub(a));if(n.lengthSq()<1e-14)return;const q=a.clone().add(b).add(d).divideScalar(3);const mz=V(c.x,c.y,q.z);if(n.dot(q.clone().sub(Math.abs(n.z)>n.length()*.98?c:mz))<0){n.negate();T.push([a,d,b,n,[pa,pd,pb]])}else T.push([a,b,d,n,[pa,pb,pd]])};
  for(let i=1;i<S.length;i++)for(let k=0;k<m;k++){const a=at(i-1,k),b=at(i-1,k+1),d=at(i,k+1),e=at(i,k),A=(i-1)*m+k,B=(i-1)*m+(k+1)%m,D=i*m+(k+1)%m,G=i*m+k;tri(a,b,d,A,B,D);tri(a,d,e,A,D,G)}
  if(deckel!==false)for(const i of [0,S.length-1]){const v=S[i][1].map(p=>new THREE.Vector2(p[0],p[1]));for(const [a,b,d] of THREE.ShapeUtils.triangulateShape(v,[]))tri(at(i,a),at(i,b),at(i,d),i*m+a,i*m+b,i*m+d)}
  const an={};T.forEach(t=>{t.u=t[3].clone().normalize();t[4].forEach(i=>(an[i]=an[i]||[]).push(t))});const P=[],N=[];T.forEach(t=>{for(let k=0;k<3;k++){const p=t[k],n=V(0,0,0);for(const o of an[t[4][k]])if(o.u.dot(t.u)>grenz)n.add(o[3]);n.normalize();P.push(p.x,p.y,p.z);N.push(n.x,n.y,n.z)}});return roh(P,N)};
// Tafel mit Bild aus dem Blatt (Feld [x,y,b,h] in Bildpunkten von 1024), schaut nach +z
F.tafel=(w,h,f,seg)=>{const [x,y,b,k]=f,P=[],N=[],U=[],I=[];const a=[[-1,-1],[1,-1],[1,1],[-1,1]];for(const [i,j] of a){P.push(i*w/2,j*h/2,0);N.push(0,0,1);U.push((x+(i+1)/2*b)/1024,(y+(1-j)/2*k)/1024)}I.push(0,1,2,0,2,3);const g=roh(P,N,I,null,U);g.blatt=true;return g};
F.YZ=new THREE.Matrix4().set(0,0,1,0, 0,1,0,0, 1,0,0,0, 0,0,0,1);   // (z,y,Dicke) → (x,y,z)

// ---------- Sammler ----------
// add(form, stoff, farbe, ort, drehung, größe, matrix, {lampe, dreh, sauber}); teil(name) = Knochen
F.sammler=(ST,knochen)=>{const D={P:[],N:[],U:[],Q:[],C:[],M:[],E:[],B:[],I:[]},c=new THREE.Color(),v=V(),n=V(),nm=new THREE.Matrix3(),o=new THREE.Object3D();let kn=0,cnt=0,lauf=0;
  const S={form:null,frei:false,D,teil(name){kn=knochen.index[name];if(kn==null)throw Error('Knochen '+name);return S},
    add(g,stoff,farbe,p,r,s,mat,x){x=x||{};const st=ST[stoff];if(!st)throw Error('Stoff '+stoff);o.position.set(...(p||[0,0,0]));o.rotation.set(...(r||[0,0,0]));o.scale.set(...(s||[1,1,1]));o.updateMatrix();const m=mat?mat.clone().multiply(o.matrix):o.matrix,neg=m.determinant()<0,pa=g.attributes.position,na=g.attributes.normal,ua=g.eigen?g.attributes.uv:null,ka=g.kante;nm.getNormalMatrix(m);c.set(farbe==null?st.farbe:farbe);
      const sk=[o.scale.x,o.scale.y,o.scale.z],ix=g.index,z=ix?ix.count:pa.count,neu=new Map(),v0=((lauf*.377)%1),v1=((lauf++*.619)%1),sl=st.je,A=V(),B=V(),C=V();
      const punkt=(i,a)=>{const key=i*3+a;let q=neu.get(key);if(q!=null)return q;q=cnt++;neu.set(key,q);v.fromBufferAttribute(pa,i);let u,w;if(ua){u=ua.getX(i);w=ua.getY(i)}else{const X=v.x*sk[0],Y=v.y*sk[1],Z=v.z*sk[2];if(a===0){u=Z;w=Y}else if(a===1){u=Z;w=X}else{u=X;w=Y}if(x.dreh){const t=u;u=w;w=t}u=u*sl+(x.fest?0:v0);w=w*sl+(x.fest?.5:v1)}
        v.applyMatrix4(m);if(S.form)S.form(v);n.fromBufferAttribute(na,i).applyMatrix3(nm).normalize();D.P.push(v.x,v.y,v.z);D.N.push(n.x,n.y,n.z);D.U.push(u,w);D.C.push(c.r*255,c.g*255,c.b*255,(x.sauber!=null?x.sauber:st.sauber||0)*255);D.M.push(g.blatt?20:st.lage,st.rau*255,st.metall*255,ka?ka[i]*255:0);D.E.push(x.lampe||0,st.art||0,S.frei===2?2:S.frei?1:0,0);D.B.push(kn);return q};
      for(let i=0;i<z;i+=3){const a=ix?ix.getX(i):i,b=ix?ix.getX(i+1):i+1,d=ix?ix.getX(i+2):i+2;let ax=0;if(!ua){A.fromBufferAttribute(pa,a);B.fromBufferAttribute(pa,b).sub(A);C.fromBufferAttribute(pa,d).sub(A);B.cross(C);const q=[Math.abs(B.x/sk[0]),Math.abs(B.y/sk[1]),Math.abs(B.z/sk[2])];ax=q[0]>q[1]&&q[0]>q[2]?0:q[1]>q[2]?1:2}const i0=punkt(a,ax),i1=punkt(b,ax),i2=punkt(d,ax);neg?D.I.push(i0,i2,i1):D.I.push(i0,i1,i2)}
      return S},
    spiegel(fn){for(const s of [-1,1]){const M=new THREE.Matrix4().makeScale(s,1,1);fn(s,(g,st,f,p,r,k,m,x)=>S.add(g,st,f,p,r,k,m?M.clone().multiply(m):M,x))}},
    get punkte(){return cnt},
    // Abschnitt noch einmal an einen anderen Knochen (vier gleiche Räder)
    kopiere(a,b,k){const d=cnt-a.p,n=b.p-a.p;for(const [q,w] of [['P',3],['N',3],['U',2],['C',4],['M',4],['E',4]])for(let i=a.p*w;i<b.p*w;i++)D[q].push(D[q][i]);for(let i=0;i<n;i++)D.B.push(k);for(let i=a.i;i<b.i;i++)D.I.push(D.I[i]+d);cnt+=n},
    // Knochen in Ruhelage einrechnen (die Formen der Achsen, Räder, Kranteile sind um ihr Gelenk herum gebaut) → danach sind alle Punkte Fahrzeug-Koordinaten
    fertig(){const p=D.P,m=knochen.ort,q=new THREE.Matrix3();const nmat=m.map(x=>new THREE.Matrix3().getNormalMatrix(x));for(let i=0;i<cnt;i++){const b=D.B[i];if(!knochen.gelenk[b])continue;v.set(p[i*3],p[i*3+1],p[i*3+2]).applyMatrix4(m[b]);p[i*3]=v.x;p[i*3+1]=v.y;p[i*3+2]=v.z;n.set(D.N[i*3],D.N[i*3+1],D.N[i*3+2]).applyMatrix3(nmat[b]).normalize();D.N[i*3]=n.x;D.N[i*3+1]=n.y;D.N[i*3+2]=n.z}
      const g=new THREE.BufferGeometry(),N8=new Int8Array(cnt*4);for(let i=0;i<cnt;i++)for(let k=0;k<3;k++)N8[i*4+k]=Math.round(D.N[i*3+k]*127);
      g.setAttribute('position',new THREE.BufferAttribute(new Float32Array(p),3));g.setAttribute('normal',new THREE.BufferAttribute(N8,4,true));g.setAttribute('uv',new THREE.BufferAttribute(new Float32Array(D.U),2));g.setAttribute('aC',new THREE.BufferAttribute(new Uint8Array(D.C.map(x=>Math.round(Math.max(0,Math.min(255,x))))),4,true));g.setAttribute('aM',new THREE.BufferAttribute(new Uint8Array(D.M.map(Math.round)),4));g.setAttribute('aE',new THREE.BufferAttribute(new Uint8Array(D.E),4));g.setAttribute('aB',new THREE.BufferAttribute(new Uint8Array(D.B),1));
      g.setIndex(new THREE.BufferAttribute(cnt>65535?new Uint32Array(D.I):new Uint16Array(D.I),1));g.boundingSphere=new THREE.Sphere(V(0,1.6,.3),6.2);return g}};return S};
return F})();
