'use strict';
// ===================== Handy-Apps: Wildkameras, Telefon, Bestellen (Kameras, Kontakte, Gespräche: BEISPIELDATEN) =====================
(()=>{
const H=HANDY,Q=H.quellen,I=H.zeichen,S=H.stand,E=H.esc;
// ====================== Wildkameras ======================
const KAMS=[
  {id:'k1',name:'Eichenlichtung',ort:'Waldstück, westlich der Kanzel',akku:82,arten:['hirsch','alttier','kalb','rehbock','ricke']},
  {id:'k2',name:'Suhle am Graben',ort:'Moorfelder, Nordrand',akku:54,arten:['bache','ueberl','frischling','keiler']},
  {id:'k3',name:'Salzlecke',ort:'Rotwild-Wald, am Weg',akku:31,arten:['hirsch','alttier','ricke','rehbock','fuchs']},
  {id:'k4',name:'Feldkante',ort:'Feldflur, Heckenecke',akku:17,arten:['rehbock','ricke','kitz','fuchs','bache']}];
const ARTNAME={hirsch:'Rothirsch',alttier:'Alttier',kalb:'Kalb',rehbock:'Rehbock',ricke:'Ricke',kitz:'Kitz',keiler:'Keiler',bache:'Bache',ueberl:'Überläufer',frischling:'Frischling',fuchs:'Fuchs'};
const GRUPPE={hirsch:'Rotwild',alttier:'Rotwild',kalb:'Rotwild',rehbock:'Rehwild',ricke:'Rehwild',kitz:'Rehwild',keiler:'Schwarzwild',bache:'Schwarzwild',ueberl:'Schwarzwild',frischling:'Schwarzwild',fuchs:'Fuchs'};
H.ARTNAME=ARTNAME;
function neuesBild(kam,absMin,leise){const K=S.kameras,k=KAMS.find(c=>c.id===kam),nr=K.nr++,r=Q.zufall('bild'+nr);
  const art=k.arten[Math.floor(r()*k.arten.length)],anz=r()<.3?2:1,arten=[art];
  if(anz>1)arten.push(art==='hirsch'?'alttier':art==='bache'?'frischling':art==='ricke'?'kitz':art);
  const a=Math.floor(absMin/1440),min=Math.floor(absMin-a*1440);
  const b={id:nr,kam,arten,abs:a,min,temp:Q.temperatur(a,min),seed:nr*977+13,neu:!leise};K.bilder.push(b);if(K.bilder.length>48)K.bilder.shift();
  if(!leise){H.meldung('Neues Bild: '+k.name+' – '+ARTNAME[art],'kameras',{kam,bild:b.id})}H.sichern();return b}
function start(){if(S.kameras&&S.kameras.bilder)return;S.kameras={nr:1,bilder:[],naechst:Q.absMin()+180};
  const jetzt=Q.absMin(),zeiten=[5*60+12,13*60+40,20*60+55,23*60+31,6*60+48,17*60+5];const L=[];
  for(let n=0;n<20;n++){const tag=Math.floor(jetzt/1440)-Math.floor((19-n)/5)-1;L.push([KAMS[(n+Math.floor(n/4))%4].id,tag*1440+zeiten[n%6]+(n*7)%23])}
  L.sort((a,b)=>a[1]-b[1]);for(const [k,t] of L)neuesBild(k,t,true);H.sichern()}
const nacht=b=>{const s=Q.sonne(Q.datum(b.abs).monat);return b.min<s.auf-20||b.min>s.unter+20};
const CACHE=new Map();
function bildUrl(b){const k=b.id+':'+b.seed;if(CACHE.has(k))return CACHE.get(k);const u=Q.welt.kamerabild?Q.welt.kamerabild(b,nacht(b),Q.datum(b.abs).monat):null;if(u)CACHE.set(k,u);return u}
H.kameraBild=bildUrl;
const MEHR={hirsch:'Rothirsche',alttier:'Alttiere',kalb:'Kälber',rehbock:'Rehböcke',ricke:'Ricken',kitz:'Kitze',keiler:'Keiler',bache:'Bachen',ueberl:'Überläufer',frischling:'Frischlinge',fuchs:'Füchse'};
const titel=b=>b.arten.length>1&&b.arten[0]===b.arten[1]?b.arten.length+' '+MEHR[b.arten[0]]:b.arten.map(a=>ARTNAME[a]).join(' und ');
const zeit=b=>Q.datumText(b.abs)+' · '+Q.uhr(b.min)+' · '+b.temp+' °C';
const akku=k=>Math.max(5,k.akku-Math.floor((S.kameras.bilder.filter(b=>b.kam===k.id).length-5)*1));
const akkuBild=n=>'<span class="hBat'+(n<25?' leer':'')+'"><i style="width:'+n+'%"></i></span> '+n+' %';
let filter='Alle',seit=0;
const liste=kam=>S.kameras.bilder.filter(b=>(kam==='alle'||b.kam===kam)&&(filter==='Alle'||b.arten.some(a=>GRUPPE[a]===filter))).reverse();
function thumb(b){const u=bildUrl(b);return '<button class="hFotoK'+(b.neu?' neu':'')+'" data-a="bild" data-id="'+b.id+'">'+(u?'<img src="'+u+'" alt="">':'<span class="hLaedt">lädt …</span>')+'<span>'+Q.datum(b.abs).tag+'. '+Q.uhr(b.min)+(b.neu?' · neu':'')+'</span></button>'}
H.apps.kameras={neuesBild(){start();const k=KAMS[Math.floor(Q.r1('k'+S.kameras.nr)*4)];return neuesBild(k.id,Q.absMin(),false)},
  zeit(t){if(!S.kameras)return;let n=0;while(S.kameras.naechst<=t&&n++<3){const k=KAMS[Math.floor(Q.r1('n'+S.kameras.naechst)*4)];neuesBild(k.id,S.kameras.naechst,false);S.kameras.naechst+=240+Math.floor(Q.r1('w'+S.kameras.nr)*360)}
    if(S.kameras.naechst<t)S.kameras.naechst=t+300},
  zeige(u){start();
    if(!u){const karten=KAMS.map(k=>{const L=S.kameras.bilder.filter(b=>b.kam===k.id),b=L[L.length-1],n=L.filter(x=>x.neu).length,url=b&&bildUrl(b);
        return '<button class="hKam" data-a="kam" data-k="'+k.id+'">'+(url?'<img src="'+url+'" alt="">':'<span class="hLaedt">lädt …</span>')+'<div><b>'+k.name+(n?' <em>'+n+' neu</em>':'')+'</b><span>'+k.ort+'</span><span>Akku '+akkuBild(akku(k))+'</span></div></button>'}).join('');
      return {titel:'Wildkameras',kopf:'<button class="hKnopf" data-a="kam" data-k="alle">Alle Bilder</button>',html:'<div class="hKams">'+karten+'</div>'}}
    if(u.bild){const L=liste(u.kam);let i=L.findIndex(b=>b.id===u.bild);if(i<0)i=0;const b=L[i];if(!b)return {titel:'Bild',html:'<p class="hLeer">Kein Bild</p>'};
      if(b.neu){b.neu=false;H.sichern()}const k=KAMS.find(c=>c.id===b.kam),url=bildUrl(b);
      return {titel:k.name,kopf:'<span class="hInfo">'+(i+1)+' von '+L.length+'</span>',html:'<div class="hAnsicht">'+(url?'<div class="hBildRahmen"><img src="'+url+'" alt=""><span class="hStempel">'+k.name+'  '+zeit(b)+'</span></div>':'<span class="hLaedt">lädt …</span>')+
        '<div class="hSeitlich"><b>'+titel(b)+'</b><span>'+zeit(b)+'</span><span>'+(nacht(b)?'Nachtaufnahme (Infrarot)':'Tagaufnahme')+'</span>'+
        '<button class="hKnopf breit" data-a="sichern" data-id="'+b.id+'"'+(b.inGalerie?' disabled':'')+'>'+(b.inGalerie?'In der Galerie ✓':'In Galerie sichern')+'</button>'+
        '<div class="hReihe"><button class="hKnopf rund" data-a="blatt" data-n="-1" aria-label="Voriges Bild"'+(i<=0?' disabled':'')+'>'+I('zurueck')+'</button><button class="hKnopf rund" data-a="blatt" data-n="1" aria-label="Nächstes Bild"'+(i>=L.length-1?' disabled':'')+'>'+I('weiter')+'</button></div></div></div>'}}
    const k=KAMS.find(c=>c.id===u.kam),L=liste(u.kam);
    const chips=['Alle','Rotwild','Rehwild','Schwarzwild','Fuchs'].map(f=>'<button class="hKnopf'+(filter===f?' an':'')+'" data-a="filter" data-f="'+f+'">'+f+'</button>').join('');
    return {titel:k?k.name:'Alle Bilder',kopf:k?'<span class="hInfo">Akku '+akkuBild(akku(k))+'</span>':'',html:'<div class="hChips">'+chips+'</div><div class="hRasterF" data-scroll="kam-'+u.kam+'">'+(L.length?L.map(thumb).join(''):'<p class="hLeer">Kein Bild mit '+filter+'.</p>')+'</div>'}},
  aktion(a,d){const u=H.ui.unter;
    if(a==='kam'){filter='Alle';H.unter({kam:d.k})}else if(a==='filter'){filter=d.f;H.neu()}else if(a==='bild')H.unter({kam:u.kam,bild:+d.id});
    else if(a==='blatt')this.wisch(+d.n);else if(a==='sichern'){const b=S.kameras.bilder.find(x=>x.id==d.id),url=b&&bildUrl(b);if(!url)return;
      H.apps.galerie.dazu(url,{quelle:'wildkamera',titel:KAMS.find(c=>c.id===b.kam).name+' · '+titel(b),abs:b.abs,min:b.min}).then(ok=>{if(ok){b.inGalerie=true;H.sichern()}H.neu()})}},
  wisch(n){const u=H.ui.unter;if(!u||!u.bild)return false;const L=liste(u.kam),i=L.findIndex(b=>b.id===u.bild),j=i+n;if(j<0)return false;if(j<L.length){u.bild=L[j].id;H.neu()}return true}};
// ====================== Telefon ======================
const KONTAKTE={bauer:{name:'Bauer Petersen',info:'Hof am Feldweg',farbe:'#7a5a2c'},haendler:{name:'Wildhändler Jansen',info:'Haasenbrück',farbe:'#8a3f37'},
  foerster:{name:'Förster Brandt',info:'Forstamt',farbe:'#3f6b45'},werkstatt:{name:'Werkstatt Clausen',info:'Fahrzeuge',farbe:'#44607a'}};
const PR=()=>REVIER_PREISE;
if(S.wildlager==null)S.wildlager=[{art:'Rehbock',kg:18},{art:'Frischling',kg:22}];
const termin=(typ,min,daten)=>{S.termine.push(Object.assign({typ,faellig:Q.absMin()+min},daten));H.sichern()};
const nachricht=(von,text,antworten,anruf)=>{S.nachrichten.push({id:S.nr++,von,text,antworten:antworten||null,absMin:Q.absMin(),neu:true});if(S.nachrichten.length>30)S.nachrichten.shift();H.sichern();H.meldung(KONTAKTE[von].name+': '+text,'telefon',{sms:S.nachrichten[S.nachrichten.length-1].id})};
const gute=()=>{const v=Q.windVorhersage(Q.heute());const L=Q.sitze().filter(s=>Q.sitzUrteil(s,v.grad)==='gut').map(s=>s.name);return 'Wind aus '+Q.windName(v.grad)+'. Gut sitzt du heute: '+(L.slice(0,3).join(', ')||'nirgends richtig')+'.'};
const ende=['Danke, bis dann.',null];
// Knoten: {text (Anrufer), antworten:[[meine Antwort, nächster Knoten|null, Wirkung]]}
const DIALOG={
  bauer:{start:()=>({text:'Petersen. Moin! Was gibt’s?',antworten:[['Zieh mich aus dem Moor.','moor'],['Sind Sauen bei dir im Mais?','mais'],['Wollte nur Moin sagen.','tschuess']]}),
    moor:()=>({text:'Schon wieder? Mit dem Trecker kostet das '+H.fmt(PR().bauer)+'.',antworten:S.geld>=PR().bauer?[['Das ist mir zu teuer.','tschuess'],['Abgemacht, komm.','moorJa']]:[['So viel habe ich nicht.','tschuess']]}),
    moorJa:()=>{H.zahlen(PR().bauer);termin('bauer',45);return {text:'Bin in einer Dreiviertelstunde da. Rühr dich nicht.',antworten:[['Danke!',null]]}},
    mais:()=>({text:'Und ob. Die ganze Nordecke ist umgedreht. Setz dich abends an die Feldflur.',antworten:[['Ich kümmere mich.',null],['Mal sehen.',null]]}),
    tschuess:()=>({text:'Jo. Dann bis die Tage.',antworten:[['Tschüss.',null]]})},
  haendler:{start:()=>({text:'Jansen, Wildhandel. Hast du was für mich?',antworten:[['Hol das Wild ab.','holen'],['Was zahlst du gerade?','preis'],['Noch nicht.','tschuess']]}),
    holen:()=>S.wildlager.length?{text:'Im Kühlraum: '+S.wildlager.map(w=>w.art+' '+w.kg+' kg').join(', ')+'. Ich biete '+H.fmt(wert())+', Abholung in zwei Stunden.',antworten:[['Dann lieber nicht.','tschuess'],['Einverstanden.','holenJa']]}:{text:'Dein Kühlraum ist doch leer. Erst jagen, dann anrufen.',antworten:[['Stimmt.',null]]},
    holenJa:()=>{const n=S.wildlager.length,w=wert();S.wildlager=[];termin('abholen',120,{wert:w,anzahl:n});return {text:'Gut. Geld gibt’s bei der Abholung.',antworten:[['Bis gleich.',null]]}},
    preis:()=>({text:'Reh 6 $ das Kilo, Sau 4 $, Rot 5 $.',antworten:[['Dann hol das Wild ab.','holen'],['Danke.',null]]}),
    tschuess:()=>({text:'Meld dich, wenn was am Haken hängt.',antworten:[['Mach ich.',null]]})},
  foerster:{start:()=>({text:'Brandt, Forstamt. Womit kann ich helfen?',antworten:[['Was darf ich jetzt schießen?','frei'],['Wo passt der Wind heute?','wind'],['Alles gut, danke.',null]]}),
    frei:()=>({text:'Im '+Q.MON[Q.zeit.monat-1]+' frei: '+Q.jagdzeiten().jetztFrei(Q.zeit.monat).join('; ')+'.',antworten:[['Und der Wind?','wind'],['Danke.',null]]}),
    wind:()=>({text:gute(),antworten:[['Danke.',null],['Und die Jagdzeiten?','frei']]})},
  werkstatt:{start:()=>({text:'Clausen, Werkstatt. Was ist kaputt?',antworten:[['Ein Reifen ist platt.','reifen'],['Meine Winde klemmt.','winde'],['Nichts, alles läuft.',null]]}),
    reifen:()=>({text:'Neuer Reifen und Anfahrt: 260 $. In vier Stunden.',antworten:S.geld>=260?[['Ich überlege noch.',null],['Machen Sie das.','reifenJa']]:[['Dafür reicht es nicht.',null]]}),
    reifenJa:()=>{H.zahlen(260);termin('werkstatt',240,{was:'Der Reifen ist gewechselt.'});return {text:'Alles klar, ich komme raus.',antworten:[ende]}},
    winde:()=>({text:'Winde schmieren und Seil prüfen: 90 $. In zwei Stunden.',antworten:S.geld>=90?[['Ja, bitte.','windeJa'],['Lieber später.',null]]:[['Später.',null]]}),
    windeJa:()=>{H.zahlen(90);termin('werkstatt',120,{was:'Die Winde läuft wieder.'});return {text:'Wird erledigt.',antworten:[ende]}}}};
function wert(){return S.wildlager.reduce((s,w)=>s+w.kg*(w.art==='Rehbock'?6:4),0)}
const EINGEHEND=[
  {von:'bauer',start:{text:'Petersen hier. Die Sauen sind in meinem Mais! Kannst du heute Abend kommen?',antworten:[['Heute Abend bin ich da.','ja'],['Heute klappt es nicht.','nein']]},ja:{text:'Guter Mann – äh, gute Seele. Ich lass das Gatter auf.',antworten:[['Bis dann.',null]],sms:'Gatter an der Nordecke ist offen.'},nein:{text:'Schade. Dann bleibt der Mais wohl nicht stehen.',antworten:[['Morgen vielleicht.',null]]}},
  {von:'foerster',start:{text:'Brandt. Im Rotwild-Wald wurde ein starker Hirsch gesehen. Interesse an einem Foto für die Kartei?',antworten:[['Klar, ich schaue nach.','ja'],['Keine Zeit.','nein']]},ja:{text:'Schön. Die Kamera an der Salzlecke hilft dir dabei.',antworten:[['Alles klar.',null]],sms:'Zuletzt stand er in der Dämmerung an der Salzlecke.'},nein:{text:'In Ordnung, dann ein andermal.',antworten:[['Tschüss.',null]]}},
  {von:'haendler',start:{text:'Jansen. Ich fahre morgen an deiner Lodge vorbei. Soll ich Wild mitnehmen?',antworten:[['Ja, nimm alles mit.','ja'],['Diesmal nicht.','nein']]},ja:{text:'Notiert. Ich rechne es gleich ab.',antworten:[['Danke.',null]],holen:true},nein:{text:'Gut, dann nächste Woche.',antworten:[['Bis dann.',null]]}}];
let G=null,uhrZeit=0;   // laufendes Gespräch
function zeigeKnoten(k){gesperrtBis=performance.now()+600;G.blasen.push(['sie',k.text]);G.antworten=k.antworten;if(k.sms){const von=G.von;termin('sms',20,{von,text:k.sms})}
  if(k.holen){if(S.wildlager.length){const n=S.wildlager.length,w=wert();S.wildlager=[];termin('abholen',600,{wert:w,anzahl:n})}else G.blasen.push(['sie','Ach, dein Kühlraum ist ja leer. Dann lasse ich es.'])}}
function anrufen(von){H.apps.telefon.auflegen();G={von,blasen:[],antworten:[],baum:DIALOG[von],klingelt:true};H.unter({anruf:1});const g=G;uhrZeit=setTimeout(()=>{if(G!==g)return;g.klingelt=false;zeigeKnoten(g.baum.start());H.neu()},1100)}
let gesperrtBis=0;
// jeder zu frühe Tipp verlängert die Sperre, damit Weitertippen nie etwas kauft
const zuFrueh=()=>{const t=performance.now();if(t<gesperrtBis){gesperrtBis=t+600;return true}return false};
function antworte(i){if(!G||G.klingelt||zuFrueh())return;const [text,weiter]=G.antworten[i];G.blasen.push(['ich',text]);
  if(!weiter){G.antworten=[];G.vorbei=true;H.neu();const g=G;gesperrtBis=performance.now()+600;uhrZeit=setTimeout(()=>{if(G===g){G=null;gesperrtBis=performance.now()+900;if(H.ui.app==='telefon'&&H.ui.unter&&H.ui.unter.anruf)H.zurueck()}},900);return}
  const k=typeof G.baum[weiter]==='function'?G.baum[weiter]():G.baum[weiter];zeigeKnoten(k);H.sichern();H.neu()}
let tab='kontakte';
const wann=t=>{const a=Math.floor(t/1440);return (a===Q.heute()?'':Q.datum(a).tag+'. ')+Q.uhr(t)};
H.apps.telefon={imGespraech:()=>!!G&&!G.vorbei,auflegen(){clearTimeout(uhrZeit);G=null},
  annehmen(a){H.apps.telefon.auflegen();S.anrufe.push({von:a.von,absMin:Q.absMin(),ein:true});H.sichern();G={von:a.von,blasen:[],antworten:[],baum:a,klingelt:false};zeigeKnoten(a.start);H.ui.stapel=[null];H.ui.ansicht='app';H.ui.app='telefon';H.ui.unter={anruf:1};H.neu()},
  verpasst(a){S.anrufe.push({von:a.von,absMin:Q.absMin(),verpasst:true});H.sichern();H.meldung('Verpasster Anruf: '+a.name,'telefon',{anrufe:true})},
  eingehend(){const n=S.eingehNr||0;S.eingehNr=n+1;const e=EINGEHEND[n%EINGEHEND.length];H.klingeln(Object.assign({name:KONTAKTE[e.von].name},e))},
  zeit(t){const rest=[],faellig=[];for(const x of S.termine)(x.faellig<=t?faellig:rest).push(x);if(!faellig.length)return;S.termine=rest;
    for(const x of faellig){if(x.typ==='bauer')nachricht('bauer','Dein Wagen steht wieder auf festem Boden.');
      else if(x.typ==='abholen'){H.gutschreiben(x.wert);nachricht('haendler',x.anzahl+' Stück abgeholt, '+H.fmt(x.wert)+' sind überwiesen.')}
      else if(x.typ==='werkstatt')nachricht('werkstatt',x.was);else if(x.typ==='sms')nachricht(x.von,x.text)}},
  testNachricht(){nachricht('bauer','Kannst du morgen nach den Rüben sehen? Da stand Damwild.',['Mache ich.','Morgen nicht.'])},
  zeige(u){
    if(u&&u.anruf){if(!G)return {titel:'Telefon',html:'<p class="hLeer">Gespräch beendet.</p>'};const k=KONTAKTE[G.von];
      return {titel:k.name,kopf:'<button class="hKnopf rot" data-a="auflegen">Auflegen</button>',html:'<div class="hGespraech"><div class="hBlasen" data-scroll="g">'+(G.klingelt?'<p class="hLeer">Es klingelt …</p>':G.blasen.map(([w,t])=>'<p class="'+w+'">'+E(t)+'</p>').join(''))+'</div><div class="hAntworten">'+G.antworten.map((a,i)=>'<button class="hKnopf" data-a="antwort" data-i="'+i+'">'+E(a[0])+'</button>').join('')+'</div></div>'}}
    if(u&&u.anrufe){tab='verlauf';delete u.anrufe}
    if(u&&u.sms){const m=S.nachrichten.find(x=>x.id===u.sms);if(!m)return {titel:'Nachricht',html:'<p class="hLeer">Weg</p>'};m.neu=false;const k=KONTAKTE[m.von];
      return {titel:k.name,html:'<div class="hGespraech"><div class="hBlasen"><p class="sie">'+E(m.text)+'<small>'+wann(m.absMin)+'</small></p>'+(m.antwort?'<p class="ich">'+E(m.antwort)+'</p>':'')+'</div><div class="hAntworten">'+
        (m.antworten&&!m.antwort?m.antworten.map((a,i)=>'<button class="hKnopf" data-a="smsAntwort" data-i="'+i+'">'+E(a)+'</button>').join(''):'')+'<button class="hKnopf gruen" data-a="ruf" data-k="'+m.von+'">'+k.name.split(' ')[0]+' anrufen</button></div></div>'}}
    const neu=S.nachrichten.filter(m=>m.neu).length;
    const kopf=[['kontakte','Kontakte'],['sms','Nachrichten'+(neu?' ('+neu+')':'')],['verlauf','Anrufe']].map(([k,n])=>'<button class="hKnopf'+(tab===k?' an':'')+'" data-a="tab" data-k="'+k+'">'+n+'</button>').join('');
    let h;if(tab==='kontakte')h='<div class="hKontakte">'+Object.entries(KONTAKTE).map(([id,k])=>'<button class="hKontakt" data-a="ruf" data-k="'+id+'"><span class="hKreis" style="--f:'+k.farbe+'">'+k.name.split(' ').pop()[0]+'</span><span><b>'+k.name+'</b><small>'+k.info+'</small></span>'+I('telefon')+'</button>').join('')+'</div>';
    else if(tab==='sms')h='<div class="hZeilen" data-scroll="sms">'+(S.nachrichten.length?S.nachrichten.slice().reverse().map(m=>'<button class="hEintrag'+(m.neu?' neu':'')+'" data-a="sms" data-id="'+m.id+'"><b>'+KONTAKTE[m.von].name+'</b><span>'+E(m.text)+'</span><small>'+wann(m.absMin)+'</small></button>').join(''):'<p class="hLeer">Noch keine Nachrichten.</p>')+'</div>';
    else h='<div class="hZeilen" data-scroll="anr">'+(S.anrufe.length?S.anrufe.slice(-20).reverse().map(a=>'<button class="hEintrag'+(a.verpasst?' verpasst':'')+'" data-a="ruf" data-k="'+a.von+'"><b>'+KONTAKTE[a.von].name+'</b><span>'+(a.verpasst?'verpasst – zum Zurückrufen tippen':a.ein?'angenommen':'angerufen')+'</span><small>'+wann(a.absMin)+'</small></button>').join(''):'<p class="hLeer">Noch keine Anrufe.</p>')+'</div>';
    return {titel:'Telefon',kopf,html:h}},
  aktion(a,d){if(a==='tab'){tab=d.k;H.neu()}else if(a==='ruf'){if(zuFrueh())return;S.anrufe.push({von:d.k,absMin:Q.absMin()});H.sichern();anrufen(d.k)}else if(a==='antwort')antworte(+d.i);
    else if(a==='auflegen'){gesperrtBis=performance.now()+900;H.apps.telefon.auflegen();H.zurueck()}else if(a==='sms'){H.unter({sms:+d.id});H.sichern()}
    else if(a==='smsAntwort'){const m=S.nachrichten.find(x=>x.id===H.ui.unter.sms);m.antwort=m.antworten[+d.i];H.sichern();H.neu()}},
  zurueck(){const u=H.ui.unter;if(u&&u.anruf){H.apps.telefon.auflegen()}return false},weg(){H.apps.telefon.auflegen()}};
// ====================== Bestellen ======================
let ART=null,kat='Futter',fehler=false;
const ladeArt=()=>{if(ART||fehler)return;Q.artikel().then(a=>{ART=a;if(H.ui.app==='bestellen')H.neu()}).catch(e=>{console.warn('Preise',e);fehler=true;if(H.ui.app==='bestellen')H.neu()})};
function forts(b,t){const p=b.da?1:Math.max(0,Math.min(1,(t-b.bestellt)/(b.faellig-b.bestellt))),rest=Math.max(0,b.faellig-t);
  return {p:Math.round(p*100),text:b.da?'Angekommen · liegt am Hof':(p<.25?'Wird gepackt':'Unterwegs')+' · noch '+Math.floor(rest/60)+' Std. '+Math.round(rest%60)+' Min. (Spielzeit)'}}
const korbListe=()=>ART.filter(a=>S.korb[a.id]).map(a=>({a,n:S.korb[a.id]}));
const summe=()=>korbListe().reduce((s,p)=>s+p.a.preis*p.n,0),dauer=()=>korbListe().reduce((s,p)=>Math.max(s,p.a.std),0);
function ankommen(b){b.da=true;H.meldung('Lieferung Nr. '+b.id+' ist angekommen: '+b.text,'bestellen','weg')}
H.apps.bestellen={
  zeit(t){let neu=false;for(const b of S.bestellungen)if(!b.da&&b.faellig<=t){ankommen(b);neu=true}if(neu)H.sichern();else if(H.ui.app==='bestellen'&&H.ui.unter==='weg')for(const b of S.bestellungen){const e=!b.da&&document.querySelector('.hLief[data-n="'+b.id+'"]');if(!e)continue;const f=forts(b,t);e.querySelector('.hFort i').style.width=f.p+'%';e.querySelector('small').textContent=f.text}},
  kommtAn(){const b=S.bestellungen.filter(b=>!b.da).sort((a,b)=>a.faellig-b.faellig)[0];if(!b)return false;b.faellig=Q.absMin();ankommen(b);H.sichern();if(H.ui.app==='bestellen')H.neu();return true},
  zeige(u){ladeArt();if(!ART)return {html:'<p class="hLeer">'+(fehler?'Preise konnten nicht geladen werden.':'Preise werden geladen …')+'</p>'};
    const offen=S.bestellungen.filter(b=>!b.da).length;
    const kopf='<span class="hInfo">Guthaben <b>'+H.fmt(S.geld)+'</b></span><button class="hKnopf'+(u==='weg'?' an':'')+'" data-a="lieferungen">Lieferungen'+(offen?' ('+offen+')':'')+'</button>';
    if(u==='weg'){const t=Q.absMin();return {titel:'Lieferungen',kopf:'<span class="hInfo">Guthaben <b>'+H.fmt(S.geld)+'</b></span>',html:'<div class="hZeilen" data-scroll="lief">'+(S.bestellungen.length?S.bestellungen.slice().reverse().map(b=>{const f=forts(b,t);
        return '<div class="hLief'+(b.da?' da':'')+'" data-n="'+b.id+'"><b>Nr. '+b.id+' · '+H.fmt(b.summe)+'</b><span>'+E(b.text)+'</span><div class="hFort"><i style="width:'+f.p+'%"></i></div><small>'+f.text+'</small></div>'}).join(''):'<p class="hLeer">Noch nichts bestellt.</p>')+'</div>'}}
    const kats=['Futter','Holz','Munition','Ersatzteile'].map(k=>'<button class="hKnopf'+(kat===k?' an':'')+'" data-a="kat" data-k="'+k+'">'+k+'</button>').join('');
    const zeilen=ART.filter(a=>a.kat===kat).map(a=>{const n=S.korb[a.id]||0;return '<div class="hWare"><span><b>'+a.name+'</b><small>'+H.fmt(a.preis)+' je '+a.einheit+' · '+a.std+' Std.</small></span><button class="hKnopf rund" data-a="weniger" data-id="'+a.id+'" aria-label="weniger"'+(n?'':' disabled')+'>−</button><em>'+n+'</em><button class="hKnopf rund" data-a="mehr" data-id="'+a.id+'" aria-label="mehr">+</button></div>'}).join('');
    const K=korbListe(),sum=summe(),zu=sum>S.geld;
    return {titel:'Bestellen',kopf,html:'<div class="hLaden"><div class="hLinks"><div class="hChips">'+kats+'</div><div class="hWaren" data-scroll="w-'+kat+'">'+zeilen+'</div></div><div class="hKorb"><b>Warenkorb</b><div class="hPosten" data-scroll="korb">'+(K.length?K.map(p=>'<div><span>'+p.n+'× '+p.a.name+'</span><b>'+H.fmt(p.a.preis*p.n)+'</b></div>').join(''):'<p class="hLeer">leer</p>')+'</div>'+
      '<div class="hSumme"><span>Summe</span><b>'+H.fmt(sum)+'</b></div><small>'+(K.length?'Lieferung in '+dauer()+' Spielstunden':'&nbsp;')+'</small>'+(zu?'<small class="schlecht">Dafür reicht das Guthaben nicht.</small>':'')+
      '<button class="hKnopf gruen breit" data-a="kaufen"'+(K.length&&!zu?'':' disabled')+'>Bestellen</button></div></div>'}},
  aktion(a,d){if(a==='kat')kat=d.k;else if(a==='mehr')S.korb[d.id]=Math.min(99,(S.korb[d.id]||0)+1);else if(a==='weniger'){S.korb[d.id]=Math.max(0,(S.korb[d.id]||0)-1);if(!S.korb[d.id])delete S.korb[d.id]}
    else if(a==='lieferungen')return H.unter('weg');
    else if(a==='kaufen'){const K=korbListe(),sum=summe();if(!K.length||!H.zahlen(sum))return;const t=Q.absMin();
      S.bestellungen.push({id:S.nr++,summe:sum,bestellt:t,faellig:t+dauer()*60,text:K.map(p=>p.n+'× '+p.a.name).join(', '),da:false});while(S.bestellungen.length>12){const i=S.bestellungen.findIndex(b=>b.da);if(i<0)break;S.bestellungen.splice(i,1)}S.korb={};H.sichern();return H.unter('weg')}
    H.sichern();H.neu()}};
start();
})();
