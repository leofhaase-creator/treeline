// Ganzer Ablauf mit echter Eingabe und laufender Schleife; der Speicher des echten Spiels muss unberührt bleiben. node ablauf.js touch|pc
const {chromium}=require('playwright');(async()=>{const pc=process.argv[2]==='pc',b=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']});
const c=await b.newContext(pc?{viewport:{width:640,height:400}}:{viewport:{width:1180,height:820},hasTouch:true,isMobile:true}),p=await c.newPage(),fehler=[],o=[];const url=process.env.LASTER_URL||'http://localhost:8123/test/laster/';
p.on('console',m=>{if(m.type()==='error')fehler.push(m.text().slice(0,300))});p.on('pageerror',e=>fehler.push('Seite: '+e.message));p.on('response',r=>{if(r.status()>=400)fehler.push(r.status()+' '+r.url())});
const SP={'treeline-shop':'{"money":4242}','treeline-save':'{"v":12,"x":1}','treeline-gauto':'{"s":3}','treeline-ferne':'2','tltest:treeline-save':'{"v":12}','tlrevier:treeline-save':'{"v":12}','treeline-praep':'[1]'};
await p.addInitScript(SP=>{if(!sessionStorage.da){sessionStorage.da=1;for(const k in SP)localStorage.setItem(k,SP[k])}window.schreib=[];for(const n of ['setItem','removeItem','clear']){const q=Storage.prototype[n];Storage.prototype[n]=function(...a){if(this===localStorage&&window.LASTER_ZAEHLT!==0&&document.body)schreib.push(n+' '+a[0]);return q.apply(this,a)}}},SP);
await p.goto(url);const warte=(f,a,ms)=>p.waitForFunction(f,a,{timeout:ms||25000,polling:150});await warte(()=>typeof LASTER!=='undefined'&&LASTER.SEITE&&LASTER.SEITE.fertig&&LASTER.SEITE.bilder>1);
// schwache Grafik im Testbrowser: kleinere Bildschärfe, sonst nur Zeitlupe
await p.evaluate(()=>{renderer.setPixelRatio(.3);sun.castShadow=false});
const cdp=pc?null:await c.newCDPSession(p),lage=()=>p.evaluate(()=>{const f=LASTER.FAHRT.f;return {x:f.x,z:f.z,h:f.h,v:f.v*3.6,m:LASTER.SEITE.modus,px:PL.x,pz:PL.z}});
const kn=async t=>{const q=await p.evaluate(t=>{const e=[...document.querySelectorAll('button')].find(b=>b.textContent.startsWith(t)&&b.getBoundingClientRect().width);if(!e)return null;const r=e.getBoundingClientRect();return [r.x+r.width/2,r.y+r.height/2]},t);if(!q){o.push('BEFUND: Knopf fehlt '+t);return}pc?await p.mouse.click(...q):await p.touchscreen.tap(...q)};
const mitte=s=>p.evaluate(s=>{const r=document.querySelector(s).getBoundingClientRect();return [r.x+r.width/2,r.y+r.height/2,r.width]},s);
const T=new Map(),send=t=>cdp.send('Input.dispatchTouchEvent',{type:t,touchPoints:[...T].map(([id,q])=>({id,x:q[0],y:q[1]}))});const an=async(id,x,y)=>{const neu=!T.has(id);T.set(id,[x,y]);await send(neu?'touchStart':'touchMove')},ab=async id=>{T.delete(id);await send('touchEnd')};
await kn('Fahren');await warte(()=>LASTER.SEITE.modus==='fahren');const a=await lage();
if(pc)await p.keyboard.down('w');else{const g=await mitte('#drvGas');await an(1,g[0],g[1])}await warte(()=>LASTER.FAHRT.f.v*3.6>12);o.push('Gas: rollt');
if(pc)await p.keyboard.down('d');else{const w=await mitte('#drvWheelSvg');await an(2,w[0],w[1]-w[2]*.38);await an(2,w[0]+w[2]*.2,w[1]-w[2]*.3);await an(2,w[0]+w[2]*.36,w[1]-w[2]*.1)}
await warte(h=>Math.abs(LASTER.FAHRT.f.h-h)>.25,a.h);let l=await lage();o.push('Lenken nach rechts: '+(l.h<a.h?'gut':'BEFUND falsch herum'));
if(pc){await p.keyboard.up('d');await p.keyboard.up('w');await p.keyboard.down('s')}else{await ab(2);await ab(1);const g=await mitte('#drvBrake');await an(3,g[0],g[1])}await warte(()=>Math.abs(LASTER.FAHRT.f.v)<.12);if(pc)await p.keyboard.up('s');else await ab(3);o.push('Bremsen: steht');
await warte(()=>Math.abs(LASTER.FAHRT.f.v)<.05);
// auf den Hof, dort aussteigen und zum Kran laufen
await kn('Zurücksetzen');await kn('Ladung');await kn('Links');await kn('Gemischt');await warte(()=>LASTER.LAD.unten().length>2&&!LASTER.SEITE.holt);
if(pc)await p.keyboard.press('e');else{const g=await mitte('#drvOff');await p.touchscreen.tap(g[0],g[1])}await warte(()=>LASTER.SEITE.modus==='fuss');o.push('Aussteigen: gut');
const nah=()=>p.evaluate(()=>[...document.querySelectorAll('#tun button')].some(b=>b.textContent==='Kran benutzen'));
if(pc)await p.keyboard.down('d');let j;if(!pc){j=await mitte('#joy');await an(4,j[0],j[1]);}
const s0=await lage();
for(let i=0;i<60&&!(await nah());i++){const q=await p.evaluate(()=>{const l=LASTER.KRAN.lokal({x:PL.x,y:0,z:PL.z,ry:0}),s=Math.sign(l.x)||-1,zx=s*1.9-l.x,zz=-.2-l.z,h=LASTER.FAHRT.f.h,wx=zx*Math.cos(h)+zz*Math.sin(h),wz=-zx*Math.sin(h)+zz*Math.cos(h),c=Math.cos(yaw),si=Math.sin(yaw);return [wx*c-wz*si,wx*si+wz*c]}),n=Math.hypot(...q)||1;
  if(pc){for(const [t,w] of [['d',q[0]/n>.4],['a',q[0]/n<-.4],['s',q[1]/n>.4],['w',q[1]/n<-.4]])await (w?p.keyboard.down(t):p.keyboard.up(t))}else await an(4,j[0]+q[0]/n*j[2]*.45,j[1]+q[1]/n*j[2]*.45);await p.waitForTimeout(150)}
if(pc)for(const t of 'wasd')await p.keyboard.up(t);else await ab(4);l=await lage();o.push('Zu Fuß '+Math.hypot(l.px-s0.px,l.pz-s0.pz).toFixed(1)+' m bis zum Kran: '+(await nah()?'gut':'BEFUND nicht erreicht'));
await kn('Kran benutzen');await warte(()=>LASTER.KRAN.phase==='bereit');
const q=await p.evaluate(()=>{for(const it of LASTER.LAD.unten()){const v=new THREE.Vector3(0,it.F.hoehe*.6,0).applyMatrix4(it.g.matrixWorld).project(cam),x=(v.x+1)/2*innerWidth,y=(1-v.y)/2*innerHeight;if(document.elementFromPoint(x,y)===renderer.domElement&&LASTER.SEITE.treffer(x,y)===it)return [x,y,it.name]}});if(!q)o.push('BEFUND nichts antippbar');else{pc?await p.mouse.click(q[0],q[1]):await p.touchscreen.tap(q[0],q[1]);await warte(()=>LASTER.LAD.auf().length===1&&LASTER.KRAN.phase==='bereit',null,60000);o.push('Last angetippt ('+q[2]+'): liegt oben')}
await kn('Fertig');await warte(()=>LASTER.SEITE.modus==='fuss');await kn('Fahren');await warte(()=>LASTER.SEITE.modus==='fahren');await p.evaluate(()=>LASTER.LAD.unten().forEach(LASTER.LAD.weg));
if(pc)await p.keyboard.down('w');else{const g=await mitte('#drvGas');await an(5,g[0],g[1])}await warte(()=>LASTER.FAHRT.f.v*3.6>8);if(pc)await p.keyboard.up('w');else await ab(5);o.push('Wieder losgefahren, Last an Bord: '+await p.evaluate(()=>LASTER.LAD.auf().length));
await warte(()=>Math.abs(LASTER.FAHRT.f.v)<1.9);await kn('Truck fahren');await warte(()=>FZ.driving&&FZ.driving.id==='truck');o.push('Truck getauscht');
await p.evaluate(()=>{localStorage.setItem('treeline-quad','x');localStorage.removeItem('treeline-save')});const sch=await p.evaluate(()=>schreib),st=()=>p.evaluate(()=>JSON.stringify(Object.fromEntries(Object.keys(localStorage).sort().map(k=>[k,localStorage[k]]))));const soll=JSON.stringify(Object.fromEntries(Object.keys(SP).sort().map(k=>[k,SP[k]])));let i1=await st();await p.reload();await warte(()=>typeof LASTER!=='undefined'&&LASTER.SEITE&&LASTER.SEITE.fertig);let i2=await st();
o.push('Browser-Speicher: '+(i1===soll&&i2===soll?'unverändert':'BEFUND '+i2)+' (auch nach absichtlichem Schreiben und Löschen), durchgekommen '+JSON.stringify(sch));
console.log((pc?'PC':'Touch')+'\n '+o.join('\n ')+'\nFehler in der Konsole:',fehler.length,fehler.slice(0,4));await b.close()})().catch(e=>{console.log('ABBRUCH',e.message.slice(0,300),e.stack.split('\n').filter(l=>/ablauf/.test(l))[0]);process.exit(1)})
