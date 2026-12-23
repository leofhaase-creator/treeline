// Erzeugt ../waren.js aus den Spieldateien und den im Spiel ausgelesenen Werten (daten.json).
// Aufruf: node bau/waren.js <daten.json>
const fs=require('fs'),vm=require('vm'),path=require('path'),W=path.join(__dirname,'..'),R=path.join(W,'..','..','..');
const lies=f=>fs.readFileSync(path.join(R,f),'utf8'),G=JSON.parse(fs.readFileSync(process.argv[2],'utf8')),D=G.d;
const sh=lies('shop.html');const stueck=(a,b)=>sh.slice(sh.indexOf(a),sh.indexOf(b));
const q={};vm.runInNewContext(stueck('const WEAPONS=[','const suppFits')+'\n'+stueck('const EXTRAS=[','addEventListener(\'keydown\'')+';o={WEAPONS,GLASSES,BINOS,AMMO_TYPES,AMMO_BASE,SUPPS,EXTRAS,VEHICLES}',q);const S=q.o;
const PR=vm.runInNewContext(lies('werkzeuge/testordner/revier/revier_preise.js')+';REVIER_PREISE');
const MAG=vm.runInNewContext('var applyShop;'+lies('js/magazine.js').split('// ---------- Im Spiel')[0]+';MAGZ');
// Anzeigenamen ohne echte Marken (ids und Preise wie im Spiel)
const NAME={r222:'Leichte Büchse .222 Rem',w65:'Repetierer 6,5 Creedmoor',r308:'Matchbüchse .308 Win',kipp:'Kipplaufbüchse 7×65 R',r93:'Großwildbüchse 9,3×62',r3006:'Allwetterbüchse .30-06',m300:'Jagdbüchse .300 Win Mag',quad:'Quad 4×4',carry:'Carry Kleinlaster',truck:'Pick-up 4×4'};
const KURZ={r222:'.222 Rem',w65:'6,5 Creedmoor',r308:'.308 Win',kipp:'7×65 R',r93:'9,3×62',r3006:'.30-06',m300:'.300 Win Mag'};
const lv=(art,id)=>{for(const k of D.knoten)if(k.dinge&&k.dinge[art]&&k.dinge[art].includes(id))return k.lv;return 0};
const knoten=id=>(D.knoten.find(k=>k.id===id)||{}).lv||0;
const L=[],w=o=>{L.push(o);return o},punkte=n=>n.toLocaleString('de-DE');
for(const x of S.WEAPONS)w({id:x.id,laden:'waffen',kat:'waffen',name:NAME[x.id],kurz:KURZ[x.id],unter:x.kind.replace(/, Leupold.*$/,'')+' · '+x.mag+' Schuss',text:x.desc,preis:x.price,lv:lv('weapons',x.id),bild:x.id,breit:1,
  werte:[['Kaliber',x.kal,10,x.kal+' von 10'],['Reichweite',x.reach,10,x.reach+' von 10'],['Rückstoß',x.recoil,10,x.recoil+' von 10'],['Magazin',x.mag,8,x.mag+' Schuss']]});
for(const x of S.GLASSES)w({id:x.id,laden:'waffen',kat:'optik',slot:'glass',name:x.thermal?x.name:'Zielfernrohr '+x.name.replace(/ mit .*/,''),kurz:x.zoom,unter:x.thermal?'Wärmebild-Zielfernrohr':x.name.replace(/^.*? mit /,'').replace(/^Rotpunktvisier.*/,'Rotpunktvisier'),text:x.desc,preis:x.price,lv:lv('glasses',x.id),bild:x.id,
  werte:[['Vergrößerung',x.max,18,x.zoom],['Objektiv',x.obj,56,x.obj?x.obj+' mm':'ohne'],['Leuchtpunkt',x.ill,1,x.ill?'ja':'nein']]});
for(const x of S.BINOS)w({id:x.id,laden:'waffen',kat:'optik',slot:'bino',name:x.name,kurz:x.zoom,unter:x.thermal?'Wärmebild-Fernglas':'Fernglas',text:x.desc,preis:x.price,lv:lv('binos',x.id),bild:x.id,
  werte:[['Vergrößerung',parseFloat(x.zoom),18,x.zoom],['Objektiv',x.obj||0,56,x.obj?x.obj+' mm':'ohne'],['Sehfeld',x.fov||0,128,x.fov?x.fov+' m':'klein']]});
for(const x of S.SUPPS)w({id:x.id,laden:'waffen',kat:'daempfer',slot:'supp',name:x.name,kurz:'−'+x.db+' dB',unter:x.kind+' · '+(x.big?'für 9,3 mm':'bis 7,8 mm'),text:x.desc,preis:x.price,lv:lv('supps',x.id),bild:x.id,gross:x.big,
  werte:[['Leiser',x.db,35,'−'+x.db+' dB'],['Länge',x.len,220,x.len/10+' cm'],['Weniger Rückstoß',x.recoil,35,x.recoil+' %']]});
for(const g of S.WEAPONS)for(const a of S.AMMO_TYPES)w({id:g.id+'_'+a.t,laden:'waffen',kat:'munition',waffe:g.id,name:a.name+' · '+KURZ[g.id],kurz:a.name,unter:'Packung mit 20 Schuss für: '+NAME[g.id],text:a.fx+'.',preis:Math.round(S.AMMO_BASE[g.id]*a.mul),lv:lv('ammo',g.id+'_'+a.t)||lv('ammo',a.t),bild:a.t,menge:20,einheit:'Schuss',braucht:[g.id]});
const VT={quad:['2 Ladeflächen',3],carry:['5 Ladeplätze',5],truck:['3 Ladeplätze',3]};
for(const x of S.VEHICLES)w({id:x.id,laden:'waffen',kat:'fahrzeuge',name:NAME[x.id],kurz:x.vmax+' km/h',unter:x.seats+(x.seats>1?' Sitze':' Sitz')+' · bis '+x.vmax+' km/h · '+VT[x.id][0],text:x.desc.replace(/\s*[\d.]+ \$ ·[^.]*\.\s*/,' '),preis:x.price,lv:knoten(x.id),bild:x.id,
  werte:[['Tempo',x.vmax,60,x.vmax+' km/h'],['Ladeplatz',VT[x.id][1],5,VT[x.id][1]+' Stücke'],['Lärm',x.noise,100,x.noise+' von 100']]});
for(const x of S.EXTRAS)w({id:x.id,laden:'waffen',kat:'extras',name:x.name,kurz:'800 Lumen',unter:x.kind,text:x.desc,preis:x.price,lv:lv('extras',x.id),bild:x.id,werte:[['Reichweite',40,60,'ca. 40 m']]});
for(const g of S.WEAPONS)if(MAG.geht(g.id))for(const t of ['kurz','lang']){const M=MAG.typen[t];w({id:g.id+'_'+t,laden:'waffen',kat:'extras',slot:'magazin',waffe:g.id,typ:t,name:M.name+' · '+KURZ[g.id],kurz:(g.mag+M.d)+' Schuss',unter:'für: '+NAME[g.id],text:M.text,preis:M.preis,lv:knoten('magazine'),bild:'mag_'+t,braucht:[g.id],werte:[['Patronen',g.mag+M.d,8,(g.mag+M.d)+' Schuss'],['Nachladezeit',M.rel*10,14,t==='kurz'?'15 % schneller':'30 % länger']]})}
for(const [v,n] of [['quad','Quad'],['carry','Carry'],['truck','Pick-up']])w({id:'winde_'+v,laden:'waffen',kat:'extras',name:'Seilwinde für '+n,kurz:'40 m Seil',unter:'vorne am Fahrzeug',text:'Zieht dein Fahrzeug aus dem Moor: Seil an Baum oder Pfosten festmachen und Winde an.',preis:PR.winde,lv:0,bild:'winde',braucht:[v],werte:[['Seillänge',40,60,'40 m']]});
// Werkstoffhof
for(const n of [2,4,9,18])w({id:'holz_'+n,laden:'hof',kat:'holz',name:n+' Holz',kurz:n+' Stück',unter:PR.holz+' $ je Holz',text:'Liegt danach auf dem Hof und wird mit dem Fahrzeug abgeholt.',preis:n*PR.holz,bild:'holz',menge:n,lager:'holz',einheit:'Holz'});
for(const [t,n,p] of [['steine','Steine',PR.steine],['balken','Balken',PR.balken],['ziegel','Dachziegel',PR.ziegel]])for(const k of [1,5,10])w({id:t+'_'+k,laden:'hof',kat:'material',name:k+(k>1?' Pakete ':' Paket ')+n,kurz:k+' × '+n,unter:p+' $ je Paket',text:'Baumaterial für Schlachthaus und Jagdlodge. Steht danach auf dem Hof bereit.',preis:k*p,bild:t,menge:k,lager:t,einheit:'Pakete'});
const WT={mais:'mais',rueben:'rueben',trester:'trester',heu:'heu',salz:'salz'};
for(const f of D.futter)w({id:'futter_'+f.id,laden:'hof',kat:'futter',name:f.name,kurz:f.monate+' Monate',unter:(f.id==='salz'?'Leckstein':'Sack')+' · hält '+f.monate+' Monate',text:'Lockt: '+f.wirkt.join(', ')+'. Steht danach auf der Palette im Hof.',preis:f.preis,bild:'futter_'+WT[f.id],menge:1,lager:'futter_'+f.id,einheit:f.id==='salz'?'Stück':'Säcke',werte:[['Hält',f.monate,14,f.monate+' Monate']]});
const bauLv=id=>{for(const k of D.knoten)if(k.dinge&&k.dinge.bauplan&&k.dinge.bauplan.includes(id))return k.lv;return 0};
for(const b of D.bauten)w({id:'plan_'+b.id,laden:'hof',kat:'plaene',name:'Bauplan '+b.name,kurz:b.name,unter:b.mat?b.mat:'braucht '+b.holz+' Holz',text:b.text.charAt(0).toUpperCase()+b.text.slice(1)+'. Ein Plan gilt für beliebig viele Bauten.',preis:b.preis,lv:bauLv(b.id),bild:'plan_'+b.id});
['Sockel','Wände','Dach','Innenausbau'].forEach((n,i)=>w({id:'lodge_'+(i+1),laden:'hof',kat:'plaene',name:'Jagdlodge '+(i+1)+': '+n,kurz:'Lodge: '+n,unter:['15 Steine','15 Balken','15 Dachziegel','5 Steine, 5 Balken, 5 Dachziegel'][i],text:'Großes Haus auf den Gutsfeldern, Bauplan '+(i+1)+' von 4.',preis:PR.lodgePlan,lv:bauLv('lodge'),bild:'plan_lodge',braucht:i?['lodge_'+i]:['flaeche_guts']}));
// Land
for(const f of D.flaechen)w({id:'flaeche_'+f.id,laden:'land',kat:'flaechen',name:f.name,kurz:f.ha+' Hektar',unter:f.ha+' Hektar',text:f.text+' Besonders: '+f.bes+'.',viel:f.viel,wenig:f.wenig,preis:f.preis,bild:'karte_'+f.id,karte:1,nachbarn:f.nachbarn.map(x=>'flaeche_'+x),werte:[['Größe',f.ha,40,f.ha+' ha']]});
// Metzger: Beispielstücke, Werte im Spiel gerechnet
const WB={rehbock:'wild_rehbock',keiler:'wild_keiler',bache:'wild_bache',hirsch:'wild_hirsch',frischling:'wild_frischling',fuchs:'wild_fuchs'};
D.wild.forEach((t,i)=>w({id:'wild_'+i,laden:'metzger',kat:'wild',abgabe:1,name:t.name,kurz:t.kg+' kg',unter:t.kg+' kg · '+(t.frische<20?'verdorben':'Frische '+t.frische+' %')+' · '+t.wo,text:'Der Metzger zahlt '+Math.round(PR.metzger*100)+' % vom höchsten Ertrag, sofort. Beim Wildhändler wären es '+punkte(t.haendler)+' $.',preis:t.metzger,haendler:t.haendler,bild:WB[t.kk]||'wild_rehbock',werte:[['Frische',t.frische,100,t.frische+' %'],['Gewicht',t.kg,150,t.kg+' kg']]}));
const KAL={r222:'.222',w65:'6,5',r308:'.308',kipp:'7×65',r93:'9,3',r3006:'.30-06',m300:'.300'};
for(const x of L)x.titel=x.kat==='munition'?x.kurz.replace('Deformation','').replace('-Zerlegung','')+' '+KAL[x.waffe]:x.slot==='magazin'?'Magazin '+(x.typ==='kurz'?'kurz':'lang')+' '+KAL[x.waffe]:x.slot==='glass'?(x.id==='th15'?'Wärmebild-Glas':x.id==='rd1'?'Rotpunkt 1×':x.name.replace('Zielfernrohr ','Glas ')):x.slot==='bino'?(x.id==='th'?'Wärmebild-Fernglas':x.name):x.kat==='plaene'?x.kurz:x.kat==='material'?x.name.replace('Pakete','Pak.').replace('Paket','Pak.'):x.name;
const LAEDEN={waffen:{name:'Waffenschrank',kats:[['waffen','Waffen'],['optik','Optik'],['daempfer','Schalldämpfer'],['munition','Munition'],['fahrzeuge','Fahrzeuge'],['extras','Extras'],['ruesten','Ausrüsten']]},
  hof:{name:'Werkstoffhof',kats:[['liste','Einkaufsliste'],['holz','Holz'],['material','Baumaterial'],['futter','Futter'],['plaene','Baupläne']]},
  metzger:{name:'Metzger',kats:[['wild','Wild abgeben']]},land:{name:'Land kaufen',kats:[['flaechen','Flächen']]}};
// Beispiel-Baustellen für die Einkaufsliste (Bedarf wie im Spiel: Holz je Bau, Schlachthaus 10/10/10)
const BAUSTELLEN=[{name:D.bauten.find(b=>b.id==='hs_spitzdach').name,holz:D.bauten.find(b=>b.id==='hs_spitzdach').holz},{name:'Schlachthaus',steine:6,balken:10,ziegel:10}];
const preise={holz:PR.holz,steine:PR.steine,balken:PR.balken,ziegel:PR.ziegel};
fs.writeFileSync(path.join(W,'waren.js'),'// ERZEUGT von bau/waren.js – nicht von Hand ändern. Waren und Preise aus shop.html, revier_preise.js, magazine.js und dem laufenden Spiel.\nwindow.WAREN='+JSON.stringify({laeden:LAEDEN,waren:L,baustellen:BAUSTELLEN,preise,karte:G.karte})+';\n');
console.log(L.length,'Waren')
