const {chromium}=require('playwright');(async()=>{const b=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']});
await Promise.all((process.argv[2]||'huette,schuppen,schlachthaus,eigenes,handel').split(',').map(async name=>{
const p=await b.newPage({viewport:{width:400,height:240}});p.on('pageerror',e=>console.log('FEHLER',name,e.message));p.on('console',m=>{if(m.type()==='error')console.log('KONSOLE',name,m.text())});
await p.goto('http://localhost:8123/werkzeuge/testordner/revier/gebaeude/seite/?foto=1&g='+name);await p.waitForFunction(()=>document.getElementById('lade').style.display==='none',null,{timeout:60000,polling:300});
console.log(name,JSON.stringify(await p.evaluate(()=>{ANSICHT.halt=true;const A=ANSICHT.A,g=ANSICHT.geh,out={};const alle=v=>{for(const n of A.tore)A.tor(n,v)};
const gang=(x,z,X,Z)=>{g.x=x;g.z=z;const f0=GEBAEUDE.bodenHoehe(A,x,z,.9);g.y=f0===null?0:f0;for(let i=0;i<200;i++){const dx=X-g.x,dz=Z-g.z,l=Math.hypot(dx,dz);if(l<.12)return {ok:1,y:+g.y.toFixed(2)};ANSICHT.schritt(dx/l*2,dz/l*2,.033)}return {ok:0,x:+g.x.toFixed(2),z:+g.z.toFixed(2)}};
for(const h of A.daten.hindernisse.filter(h=>h.tuer&&!h.offen)){const cx=(h.x0+h.x1)/2,cz=(h.z0+h.z1)/2,q=(h.x1-h.x0)>(h.z1-h.z0)?[0,1.2]:[1.2,0];const a=[cx-q[0],cz-q[1]],c=[cx+q[0],cz+q[1]];alle(1);const r=[gang(...a,...c),gang(...c,...a)];alle(0);r.push(gang(...a,...c));out[h.tuer]=r}
// Fluten: von außen erreichbar?
const flut=v=>{alle(v);const s=A.daten.box,x0=-34,S=.2,R=new Map(),m=GEBAEUDE[ANSICHT.name].masse,W=m.breite/2+3,D=m.tiefe/2+4;const st=[[Math.round(-W/S),Math.round(D/S),0]];R.set(st[0][0]+','+st[0][1],0);let inn={};
while(st.length){const [i,k,y]=st.pop();for(const [a,b] of [[1,0],[-1,0],[0,1],[0,-1]]){const I=i+a,K=k+b,key=I+','+K;if(R.has(key)||Math.abs(I*S)>W+1||Math.abs(K*S)>D+1)continue;const p={x:I*S,z:K*S};GEBAEUDE.schieben(A,p,.24,y);if(Math.hypot(p.x-I*S,p.z-K*S)>.09)continue;const f=GEBAEUDE.bodenHoehe(A,p.x,p.z,y);R.set(key,f||0);st.push([I,K,f||0])}}
A.daten.boeden.forEach((f,j)=>{let n=0,t=0;for(let x=f.x0+.3;x<f.x1-.2;x+=.2)for(let z=f.z0+.3;z<f.z1-.2;z+=.2){t++;if(R.has(Math.round(x/S)+','+Math.round(z/S)))n++}inn[j+':y'+f.y]=n+'/'+t});return inn};
out.offen=flut(1);out.zu=flut(0);out.stellen=Object.keys(A.daten.stellen).join(' ');return out})))}));await b.close()})()
