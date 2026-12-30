'use strict';
// ===================== Handy-Apps: Wildkameras, Telefon, Bestellen =====================
(()=>{
const H=HANDY,Q=H.quellen,I=H.zeichen,S=H.daten,E=H.esc;
// ====================== Wildkameras (Aufnahmen aus js/wildkamera.js) ======================
const da=()=>typeof WKAM!=='undefined';
const neuGemalt=()=>{if(H.ui.app==='kameras'&&H.ui.ansicht==='app')H.neu()};
const liste=kam=>WKAM.bilder(kam).slice().reverse();
const zeitText=b=>Q.monatText(b.zeit.mon,true)+' · '+Q.uhr(b.zeit.min)+' · '+b.temp+' °C';
const bildHtml=(b,klasse)=>{const u=WKAM.url(b.id,neuGemalt);return u?'<img'+(klasse?' class="'+klasse+'"':'')+' src="'+u+'" alt="">':'<span class="hLaedt">lädt …</span>'};
H.apps.kameras={
  zeige(u){const K=da()?WKAM.liste():[];
    if(!K.length)return {titel:'Wildkameras',html:'<p class="hLeer">Noch keine Kamera aufgehängt. Kaufen kannst du sie im Waffenladen unter Extras, aufhängen über den Rucksack-Knopf.</p>'};
    if(!u){const karten=K.map(k=>{const L=WKAM.bilder(k.id),b=L[L.length-1],n=L.filter(x=>x.neu).length;
        return '<button class="hKam" data-a="kam" data-k="'+k.id+'">'+(b?bildHtml(b):'<span class="hLaedt">noch kein Bild</span>')+'<div><b>'+E(k.name)+(n?' <em>'+n+' neu</em>':'')+'</b><span>'+E(k.ort)+'</span><span>'+L.length+(L.length===1?' Bild':' Bilder')+'</span></div></button>'}).join('');
      return {titel:'Wildkameras',html:'<div class="hKams" data-scroll="kams">'+karten+'</div>'}}
    const k=K.find(c=>c.id===u.kam);if(!k)return {titel:'Wildkameras',html:'<p class="hLeer">Kamera wurde abgenommen.</p>'};const L=liste(u.kam);
    if(u.bild){let i=L.findIndex(b=>b.id===u.bild);if(i<0)i=0;const b=L[i];if(!b)return {titel:k.name,html:'<p class="hLeer">Kein Bild</p>'};
      if(b.neu)WKAM.gesehen(b.id);
      return {titel:k.name,kopf:'<span class="hInfo">'+(i+1)+' von '+L.length+'</span>',html:'<div class="hAnsicht"><div class="hBildRahmen">'+bildHtml(b)+'</div><div class="hSeitlich"><b>'+E(b.titel)+'</b><span>'+zeitText(b)+'</span><span>'+(b.nacht?'Nachtaufnahme (Infrarot)':'Aufnahme bei Helligkeit')+'</span>'+
        '<button class="hKnopf breit" data-a="sichern" data-id="'+b.id+'"'+(b.inGalerie?' disabled':'')+'>'+(b.inGalerie?'In der Galerie ✓':'In Galerie sichern')+'</button>'+
        '<div class="hReihe"><button class="hKnopf rund" data-a="blatt" data-n="-1" aria-label="Voriges Bild"'+(i<=0?' disabled':'')+'>'+I('zurueck')+'</button><button class="hKnopf rund" data-a="blatt" data-n="1" aria-label="Nächstes Bild"'+(i>=L.length-1?' disabled':'')+'>'+I('weiter')+'</button></div></div></div>'}}
    return {titel:k.name,kopf:'<span class="hInfo">'+L.length+(L.length===1?' Bild':' Bilder')+'</span>',html:'<div class="hRasterF" data-scroll="kam-'+u.kam+'">'+(L.length?L.map(b=>'<button class="hFotoK'+(b.neu?' neu':'')+'" data-a="bild" data-id="'+b.id+'">'+bildHtml(b)+'<span>'+Q.MON[Q.monatVon(b.zeit.mon)-1]+' '+Q.uhr(b.zeit.min)+(b.neu?' · neu':'')+'</span></button>').join(''):'<p class="hLeer">Noch kein Wild vorbeigekommen.</p>')+'</div>'}},
  aktion(a,d){const u=H.ui.unter;
    if(a==='kam')H.unter({kam:+d.k});else if(a==='bild')H.unter({kam:u.kam,bild:d.id});else if(a==='blatt')this.wisch(+d.n);
    else if(a==='sichern'){const b=liste(u.kam).find(x=>x.id==d.id);if(!b||b.inGalerie)return;
      WKAM.blob(b.id).then(bl=>bl&&H.apps.galerie.dazuBlob(bl,{quelle:'wildkamera',titel:(WKAM.liste().find(c=>c.id===b.kam)||{name:'Wildkamera'}).name+' · '+b.titel,zeit:b.zeit})).then(ok=>{if(ok)WKAM.gesichert(b.id);H.neu()})}},
  wisch(n){const u=H.ui.unter;if(!u||!u.bild)return false;const L=liste(u.kam),i=L.findIndex(b=>b.id===u.bild),j=i+n;if(j<0)return false;if(j<L.length){u.bild=L[j].id;H.neu()}return true}};
// ====================== Telefon ======================
const KONTAKTE={bauer:{name:'Bauer Petersen',info:'Hof am Feldweg',farbe:'#7a5a2c'},foerster:{name:'Förster Brandt',info:'Forstamt',farbe:'#3f6b45'}};
const kontakte=()=>Q.revier()?['bauer','foerster']:['foerster'];
const fest=()=>FZ.list.find(f=>f.owned&&f.fest);
const sauen=()=>animals.filter(a=>!a.removed&&a.state!=='down'&&a.t.sau&&Q.revier()&&REVIER.ackerAn(a.g.position.x,a.g.position.z)).length;
const gute=()=>{const w=Q.wind('jetzt'),L=Q.sitze().filter(s=>!s.fremd&&Q.sitzGut(s,w.d)).map(s=>s.name);return 'Wind aus '+Q.windAus(w.d)+'. Guten Wind hast du gerade: '+(L.slice(0,3).join(', ')||'nirgends')+'.'};
const DIALOG={
  bauer:{start:()=>({text:'Petersen. Moin! Was gibt’s?',antworten:[['Ich stecke fest.','fest'],['Sind Sauen auf den Äckern?','sauen'],['Wollte nur Moin sagen.','tschuess']]}),
    fest:()=>{const f=fest();if(!f)return {text:'Dein Wagen steht doch auf festem Boden. Ruf an, wenn er wirklich festsitzt.',antworten:[['Mach ich.',null]]};
      if(REVIER.MOOR.bestellt)return {text:'Ich bin doch schon unterwegs.',antworten:[['Bis gleich.',null]]};
      return {text:'Schon wieder im Moor? Mit dem Trecker kostet das '+H.fmt(REVIER_PREISE.bauer)+', bezahlt wird, wenn ich da bin.',antworten:[['Das ist mir zu teuer.','tschuess'],['Abgemacht, komm.','festJa']]}},
    festJa:()=>{const f=fest();if(f)REVIER.MOOR.bauer(f);return {text:'Bin gleich da. Rühr dich nicht.',antworten:[['Danke!',null]]}},
    sauen:()=>{const n=sauen();return {text:n?'Und ob. Gerade stehen '+n+' Sauen auf den Äckern.':'Gerade sehe ich keine. Setz dich in der Dämmerung an.',antworten:[['Danke für den Hinweis.',null]]}},
    tschuess:()=>({text:'Jo. Dann mach’s gut.',antworten:[['Tschüss.',null]]})},
  foerster:{start:()=>({text:'Brandt, Forstamt. Womit kann ich helfen?',antworten:[['Was darf ich jetzt schießen?','frei'],['Wo passt der Wind gerade?','wind'],['Wie wird das Wetter?','wetter']]}),
    frei:()=>({text:'Im '+Q.MON[Q.zeit.monat-1]+' frei: '+(Q.jagdzeiten().jetztFrei(Q.zeit.monat).join('; ')||'keine Arten')+'.',antworten:[['Und der Wind?','wind'],['Danke.',null]]}),
    wind:()=>({text:gute(),antworten:[['Danke.',null],['Und die Jagdzeiten?','frei']]}),
    wetter:()=>{const w=Q.wetter(0),n=Q.wetter(1);return {text:'Diesen Monat mittags '+w.tag+' °C, nachts '+w.nacht+' °C. Nächsten Monat '+n.tag+' und '+n.nacht+' °C.',antworten:[['Danke.',null]]}}}};
let G=null,uhrZeit=0,gesperrtBis=0;
function zeigeKnoten(k){gesperrtBis=performance.now()+600;G.blasen.push(['sie',k.text]);G.antworten=k.antworten}
function anrufen(von){H.apps.telefon.auflegen();G={von,blasen:[],antworten:[],klingelt:true};H.unter({anruf:1});const g=G;uhrZeit=setTimeout(()=>{if(G!==g)return;g.klingelt=false;zeigeKnoten(DIALOG[von].start());H.neu()},1100)}
// jeder zu frühe Tipp verlängert die Sperre, damit Weitertippen nie etwas kauft
const zuFrueh=()=>{const t=performance.now();if(t<gesperrtBis){gesperrtBis=t+600;return true}return false};
function antworte(i){if(!G||G.klingelt||zuFrueh())return;const [text,weiter]=G.antworten[i];G.blasen.push(['ich',text]);
  if(!weiter){G.antworten=[];G.vorbei=true;H.neu();const g=G;gesperrtBis=performance.now()+600;uhrZeit=setTimeout(()=>{if(G===g){G=null;gesperrtBis=performance.now()+900;if(H.ui.app==='telefon'&&H.ui.unter&&H.ui.unter.anruf)H.zurueck()}},900);return}
  zeigeKnoten(DIALOG[G.von][weiter]());H.neu()}
let tab='kontakte';
H.apps.telefon={auflegen(){clearTimeout(uhrZeit);G=null},
  zeige(u){
    if(u&&u.anruf){if(!G)return {titel:'Telefon',html:'<p class="hLeer">Gespräch beendet.</p>'};const k=KONTAKTE[G.von];
      return {titel:k.name,kopf:'<button class="hKnopf rot" data-a="auflegen">Auflegen</button>',html:'<div class="hGespraech"><div class="hBlasen" data-scroll="g">'+(G.klingelt?'<p class="hLeer">Es klingelt …</p>':G.blasen.map(([w,t])=>'<p class="'+w+'">'+E(t)+'</p>').join(''))+'</div><div class="hAntworten">'+G.antworten.map((a,i)=>'<button class="hKnopf" data-a="antwort" data-i="'+i+'">'+E(a[0])+'</button>').join('')+'</div></div>'}}
    if(u&&u.sms){const m=S.nachrichten.find(x=>x.id===u.sms);if(!m||!KONTAKTE[m.von])return {titel:'Nachricht',html:'<p class="hLeer">Weg</p>'};if(m.neu){m.neu=false;H.sichern()}const k=KONTAKTE[m.von];
      return {titel:k.name,html:'<div class="hGespraech"><div class="hBlasen" data-scroll="sm"><p class="sie">'+E(m.text)+'<small>'+Q.wann(m.zeit)+'</small></p></div><div class="hAntworten"><button class="hKnopf gruen" data-a="ruf" data-k="'+m.von+'">'+k.name.split(' ')[0]+' anrufen</button></div></div>'}}
    const neu=S.nachrichten.filter(m=>m.neu).length;
    const kopf=[['kontakte','Kontakte'],['sms','Nachrichten'+(neu?' ('+neu+')':'')],['verlauf','Anrufe']].map(([k,n])=>'<button class="hKnopf'+(tab===k?' an':'')+'" data-a="tab" data-k="'+k+'">'+n+'</button>').join('');
    let h;if(tab==='kontakte')h='<div class="hKontakte">'+kontakte().map(id=>{const k=KONTAKTE[id];return '<button class="hKontakt" data-a="ruf" data-k="'+id+'"><span class="hKreis" style="--f:'+k.farbe+'">'+k.name.split(' ').pop()[0]+'</span><span><b>'+k.name+'</b><small>'+k.info+'</small></span>'+I('telefon')+'</button>'}).join('')+'</div>';
    else if(tab==='sms')h='<div class="hZeilen" data-scroll="sms">'+(S.nachrichten.length?S.nachrichten.slice().reverse().map(m=>'<button class="hEintrag'+(m.neu?' neu':'')+'" data-a="sms" data-id="'+m.id+'"><b>'+(KONTAKTE[m.von]||{name:'Nachricht'}).name+'</b><span>'+E(m.text)+'</span><small>'+Q.wann(m.zeit)+'</small></button>').join(''):'<p class="hLeer">Noch keine Nachrichten.</p>')+'</div>';
    else h='<div class="hZeilen" data-scroll="anr">'+(S.anrufe.length?S.anrufe.slice().reverse().map(a=>'<button class="hEintrag" data-a="ruf" data-k="'+a.von+'"><b>'+(KONTAKTE[a.von]||{name:'Anruf'}).name+'</b><span>angerufen</span><small>'+Q.wann(a.zeit)+'</small></button>').join(''):'<p class="hLeer">Noch keine Anrufe.</p>')+'</div>';
    return {titel:'Telefon',kopf,html:h}},
  aktion(a,d){if(a==='tab'){tab=d.k;H.neu()}else if(a==='ruf'){if(zuFrueh()||!kontakte().includes(d.k))return;S.anrufe.push({von:d.k,zeit:Q.jetzt()});if(S.anrufe.length>20)S.anrufe.shift();H.sichern();anrufen(d.k)}else if(a==='antwort')antworte(+d.i);
    else if(a==='auflegen'){gesperrtBis=performance.now()+900;H.apps.telefon.auflegen();H.zurueck()}else if(a==='sms')H.unter({sms:+d.id})},
  zurueck(){const u=H.ui.unter;if(u&&u.anruf)H.apps.telefon.auflegen();return false},weg(){H.apps.telefon.auflegen()}};
// ====================== Bestellen (Regeln in js/bestellung.js) ======================
let kat='Futter',korb={},ort=null,ansicht=null,karte=null;
const posten=()=>BESTELL.artikel().filter(a=>korb[a.id]);
const guthaben=()=>'<span class="hInfo">Guthaben <b>'+H.fmt(H.geld())+'</b></span>';
const summenBlock=P=>'<div class="hSumme klein"><span>Ware</span><b>'+H.fmt(P.ware)+'</b></div><div class="hSumme klein"><span>Lieferaufschlag 20 %</span><b>'+H.fmt(P.auf)+'</b></div><div class="hSumme"><span>Summe</span><b>'+H.fmt(P.gesamt)+'</b></div>';
function malenOrt(x,P){if(!ort)return;const [a,b]=P(ort[0],ort[1]),gut=!BESTELL.ortFehler(ort[0],ort[1]);x.fillStyle=gut?'#ffb45a':'#d0533c';x.strokeStyle='#111';x.lineWidth=2;x.beginPath();x.moveTo(a,b);x.lineTo(a-9,b-20);x.arc(a,b-22,9.5,2.8,.34);x.closePath();x.fill();x.stroke()}
H.apps.bestellen={
  zeige(u){const P=BESTELL.summe(korb),n=posten().length,offen=BESTELL.liste.filter(b=>!b.d).length;
    if(u==='weg')return {titel:'Lieferungen',kopf:guthaben(),html:'<div class="hZeilen" data-scroll="lief">'+(BESTELL.liste.length?BESTELL.liste.slice().reverse().map(b=>'<div class="hLief'+(b.d?' da':'')+'"><b>Nr. '+b.id+'</b><span>'+E(BESTELL.text(b.w)||'liegt am Ort')+'</span><small>'+(b.d?'Liegt am markierten Ort (Zeichen auf der Karte)':'Kommt zu Beginn des nächsten Monats')+'</small></div>').join(''):'<p class="hLeer">Nichts unterwegs.</p>')+'</div>'};
    if(u==='ort'){if(!n)return {titel:'Ort wählen',html:'<p class="hLeer">Der Warenkorb ist leer.</p>'};const f=BESTELL.ortFehler(ort?ort[0]:NaN,ort?ort[1]:NaN),zu=P.gesamt>H.geld();
      // Ganzes Handy für die Karte; der Zurück-Knopf liegt darauf
      return {ganz:true,klasse:'hOrtGanz',html:'<div class="hOrt"><div class="hKarteBox"><canvas class="hKarte hKeinWisch"></canvas>'+
        '<button class="hKnopf rund hZur" data-h="zurueck" aria-label="Zurück">'+I('zurueck')+'</button><b class="hFrage">Wohin liefern?</b>'+
        '<div class="hZoom"><button class="hKnopf" data-a="zumir">Zu mir</button><button class="hKnopf rund" data-a="rein" aria-label="Vergrößern">+</button><button class="hKnopf rund" data-a="raus" aria-label="Verkleinern">−</button></div></div>'+
        '<div class="hOrtSeite">'+guthaben()+summenBlock(P)+'<small class="'+(f?'schlecht':'gut')+'">'+(f?E(f):'Hier kann die Palette hin.')+'</small>'+(zu?'<small class="schlecht">Dafür reicht das Guthaben nicht.</small>':'')+
        '<button class="hKnopf gruen" data-a="kaufen"'+(f||zu?' disabled':'')+'>Bestellen</button></div></div>'}}
    const revier=Q.revier(),kats=['Futter','Holz'].concat(revier?['Baumaterial']:[]);if(!kats.includes(kat))kat='Futter';
    const zeilen=BESTELL.artikel().filter(a=>a.kat===kat).map(a=>{const m=korb[a.id]||0,s=a.id==='holz'?5:1;return '<div class="hWare"><span><b>'+a.name+'</b><small>'+H.fmt(a.preis)+' je '+a.einheit+'</small></span><button class="hKnopf rund" data-a="weniger" data-id="'+a.id+'" data-s="'+s+'" aria-label="weniger"'+(m?'':' disabled')+'>−</button><em>'+m+'</em><button class="hKnopf rund" data-a="mehr" data-id="'+a.id+'" data-s="'+s+'" aria-label="mehr">+</button></div>'}).join('');
    const liste=BESTELL.einkaufsliste(),hat=Object.keys(liste).length;
    return {titel:'Bestellen',kopf:guthaben()+'<button class="hKnopf" data-a="lieferungen">Lieferungen'+(offen?' ('+offen+')':'')+'</button>',html:'<div class="hLaden"><div class="hLinks"><div class="hChips">'+kats.map(k=>'<button class="hKnopf'+(kat===k?' an':'')+'" data-a="kat" data-k="'+k+'">'+k+'</button>').join('')+'</div><div class="hWaren" data-scroll="w-'+kat+'">'+zeilen+'</div></div>'+
      '<div class="hKorb"><button class="hKnopf" data-a="liste"'+(hat?'':' disabled')+'>Einkaufsliste übernehmen</button><div class="hPosten" data-scroll="korb">'+(n?posten().map(a=>'<div><span>'+korb[a.id]+'× '+a.name+'</span><b>'+H.fmt(a.preis*korb[a.id])+'</b></div>').join(''):'<p class="hLeer">'+(hat?'leer':'leer – den Baustellen fehlt nichts')+'</p>')+'</div>'+
      summenBlock(P)+'<button class="hKnopf gruen breit" data-a="weiter"'+(n?'':' disabled')+'>Ort wählen</button></div></div>'}},
  // Die normale farbige Karte des Spiels (js/island.js FARBKARTE) mit Wegen, Gebäuden, Hochsitzen und eigenen Flächen
  danach(el){const cv=el.querySelector('.hKarte');if(!cv)return;
    karte=FARBKARTE(cv,{sicht:ansicht||(ansicht={}),mitte:ort,malen:malenOrt,tipp(x,z){ort=[x,z];H.neu()}})},
  aktion(a,d){if(a==='zumir'){if(karte)karte.zuMir();return}if(a==='rein'||a==='raus'){if(karte)karte.zoomen(a==='rein'?1.5:1/1.5);return}
    if(a==='kat')kat=d.k;else if(a==='mehr')korb[d.id]=Math.min(99,(korb[d.id]||0)+ +d.s);else if(a==='weniger'){korb[d.id]=Math.max(0,(korb[d.id]||0)-d.s);if(!korb[d.id])delete korb[d.id]}
    else if(a==='liste')korb=BESTELL.einkaufsliste();else if(a==='lieferungen')return H.unter('weg');else if(a==='weiter'){ort=null;ansicht=null;return H.unter('ort')}
    else if(a==='kaufen'){if(!ort||!posten().length)return;if(!BESTELL.bestellen(korb,ort[0],ort[1]))return H.neu();korb={};ort=null;H.ui.stapel=[null];H.ui.unter='weg';return H.neu()}
    H.neu()},
  weg(){ort=null;ansicht=null}};
})();
