// Waffen, Optik, Dämpfer, Zubehör, Munition, Magazine – in test/shop.html
const O='/tmp/claude-0/s/527047625353/scratchpad/out/bild/';S.fs.mkdirSync(O,{recursive:true});
const s=S.shop;await s.setViewportSize({width:1180,height:820});await s.addScriptTag({content:S.fs.readFileSync('/tmp/claude-0/s/527047625353/scratchpad/h/snap.js','utf8')});
const save=(id,r)=>{S.url(O+id+'.webp',r.still);if(r.sprite)S.url(O+id+'_d.webp',r.sprite)};
for(const id of ['w65','r308','r93','m300','r222','r3006']){save(id,await s.evaluate(async id=>{await SHOP3D.load(id);const g=SHOP3D.build(id,null,null,'holz');return __snap(g,640,240,{ry:-90,el:6,pad:1.0})},id))}
save('kipp',await s.evaluate(()=>{const g=new THREE.Group(),S0=new THREE.Shape();const P=[[8,58],[70,46],[120,44],[132,52],[150,52],[158,40],[250,38],[250,47],[240,54],[175,56],[165,74],[150,74],[148,60],[120,62],[70,72],[10,78]];
 P.forEach(([x,y],i)=>S0[i?'lineTo':'moveTo']((x-200)/300,(56-y)/300));const holz=__M(0x6e3c1c,.55),stahl=__M(0x35373b,.35,.7),dunkel=__M(0x17181a,.45,.5);
 const e=new THREE.ExtrudeGeometry(S0,{depth:.022,bevelEnabled:true,bevelSize:.006,bevelThickness:.007,bevelSegments:3});e.translate(0,0,-.011);g.add(new THREE.Mesh(e,holz));
 __box(g,.16,.04,.05,.13,.043,0,stahl);__cyl(g,.0125,.0105,.55,.48,.052,0,stahl,'x');__box(g,.012,.012,.012,.745,.068,0,dunkel);
 __cyl(g,.019,.019,.27,.17,.11,0,dunkel,'x');__cyl(g,.028,.019,.06,.33,.11,0,dunkel,'x');__cyl(g,.023,.019,.045,.02,.11,0,dunkel,'x');__cyl(g,.012,.012,.02,.16,.135,0,dunkel);__box(g,.02,.04,.02,.1,.078,0,dunkel);__box(g,.02,.04,.02,.23,.078,0,dunkel);
 return __snap(g,640,240,{ry:0,el:6,pad:1.0})}));
for(const id of ['rd1','z624','z28','z312','z416','z212','z2515','z318'])save(id,await s.evaluate(async id=>{await ZF.load(id);const g=ZF.preview(id);return __snap(g,440,280,{ry:-70,el:12,pad:1.14})},id));
save('th15',await s.evaluate(async()=>{await SHOP3D.load('__th');return __snap(SHOP3D.thGroup(),440,280,{ry:-60,el:12})}));
for(const id of ['g8','g12','th','k45','ob60','hl200','hl93','lampe'])save(id,await s.evaluate(async id=>{await SHOPOBJ.load(id);const g=await SHOPOBJ.model(id),d=SHOPOBJ.DEF[id],h=new THREE.Group(),i=new THREE.Group();i.add(g);i.rotation.order='YXZ';i.rotation.set((d.rx||0)*Math.PI/180,d.ry*Math.PI/180,0);h.add(i);return __snap(h,440,280,{el:4})},id));
for(const [t,name,col,tip] of [['tm','Teilmantel','#7a3b22',0xb06a3a],['bf','Bleifrei','#2f4a2c',0x9aa0a4],['kz','Kupfer','#23333f',0xc8743a]])save(t,await s.evaluate(([name,col,tip])=>{const g=new THREE.Group(),pappe=__M(col,.8),lab=__text([name,'20 Schuss'],512,300,col,'#f0e6d2');
 const b=new THREE.Mesh(new THREE.BoxGeometry(.11,.065,.05),[pappe,pappe,pappe,pappe,lab,lab]);b.position.set(-.01,.0325,-.02);g.add(b);
 const ms=__M(0xc09a52,.35,.75),sp=__M(tip,.3,.7);for(let i=0;i<4;i++){const x=.062+(i%2)*.016,z=-.028+i*.02;__cyl(g,.0062,.0066,.052,x,.026,z,ms);__cyl(g,.0046,.0062,.008,x,.056,z,ms);__cyl(g,.0007,.0046,.022,x,.071,z,sp)}
 return __snap(g,440,280,{ry:-14,el:18})},[name,col,tip]));
for(const [t,h] of [['kurz',.045],['lang',.12]])save('mag_'+t,await s.evaluate(h=>{const g=new THREE.Group(),m=__M(0x26282b,.4,.6),d=__M(0x141516,.5,.4),ms=__M(0xc09a52,.35,.75);__box(g,.075,h,.022,0,0,0,m);__box(g,.085,.01,.028,0,-h/2-.005,0,d);for(let i=0;i<3;i++)__box(g,.004,h*.8,.0235,-.02+i*.02,0,0,d);__cyl(g,.0062,.0062,.055,-.006,h/2+.006,0,ms,'x');__cyl(g,.001,.0055,.018,.031,h/2+.006,0,__M(0xb06a3a,.3,.7),'x').rotation.z=-Math.PI/2;
 return __snap(g,440,280,{ry:-28,el:14,pad:h<.1?1.6:1.15})},h));
save('winde',await s.evaluate(()=>{const g=new THREE.Group(),st=__M(0x2c2f33,.4,.6),rot=__M(0xa93a22,.45,.3),seil=__M(0x9aa0a6,.35,.8),gelb=__M(0xd9a21b,.5,.3);__box(g,.5,.025,.2,0,-.1,0,st);for(const x of [-.17,.17]){__box(g,.07,.17,.17,x,-.005,0,rot);__cyl(g,.085,.085,.015,x*.7,0,0,st,'x')}__cyl(g,.05,.05,.24,0,0,0,st,'x');for(let i=0;i<22;i++){const t=new THREE.Mesh(new THREE.TorusGeometry(.056,.0055,8,30),seil);t.rotation.y=Math.PI/2;t.position.x=-.105+i*.01;g.add(t)}__cyl(g,.055,.055,.09,.25,0,0,st,'x');__box(g,.012,.012,.14,0,-.04,.12,seil);const h=new THREE.Mesh(new THREE.TorusGeometry(.028,.009,8,24,4.6),gelb);h.position.set(0,-.06,.2);h.rotation.y=Math.PI/2;g.add(h);return __snap(g,440,280,{ry:-32,el:20})}));
return s.errs.slice(0,6)
