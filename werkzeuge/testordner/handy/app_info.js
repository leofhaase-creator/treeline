'use strict';
// ===================== Handy-Apps: Wind, Wetter, Jagdzeiten =====================
(()=>{
const H=HANDY,Q=H.quellen,I=H.zeichen,G=Q.G;
const komma=n=>n.toFixed(1).replace('.',',');
const staerke=v=>v<1.2?'leise':v<2.2?'schwach':v<3.2?'mäßig':'frisch';
// Kompassbild: Fächer (möglicher Bereich) und Pfeil; zeigt, wohin der Wind weht (Norden oben, wie der Kompass im Spiel)
function bild(v,gr,ring){const r=20,zu=v.grad+180,pt=(a,l)=>(24+Math.sin(a*G)*l).toFixed(1)+' '+(24-Math.cos(a*G)*l).toFixed(1);
  let f='';if(v.spanne>0){const a=zu-v.spanne,b=zu+v.spanne;f='<path class="faecher" d="M24 24L'+pt(a,r+3)+'A'+(r+3)+' '+(r+3)+' 0 '+(v.spanne>90?1:0)+' 1 '+pt(b,r+3)+'Z"/>'}
  return '<svg class="hKompass" viewBox="0 0 48 48" width="'+gr+'" height="'+gr+'">'+(ring?'<circle cx="24" cy="24" r="23" class="ring"/><text x="24" y="9">N</text>':'')+f+
    '<g transform="rotate('+zu.toFixed(0)+' 24 24)"><path class="pfeil" style="opacity:'+(.35+.65*v.sicher/100).toFixed(2)+'" d="M24 7l8 14h-5v19h-6V21h-5z"/></g></svg>'}
const klasse={gut:'gut',geht:'geht',schlecht:'schlecht'};
// ---------- Wind ----------
let wm=0,wahl=null,ansicht='kal';   // wm: 0 = dieser Monat, 1 = nächster
const monatAb=n=>{let {jahr,monat}=Q.zeit;monat+=n;if(monat>12){monat-=12;jahr++}return {jahr,monat,a:Q.abs(jahr,monat,1),len:Q.TAGE[monat-1]}};
let standTag=null;
function kalender(){const heute=Q.heute();if(standTag!==null&&standTag!==heute&&wahl===standTag)wahl=null;standTag=heute;const M=monatAb(wm);if(wahl==null||wahl<M.a||wahl>=M.a+M.len)wahl=wm?M.a:heute;
  const leer=['Mo','Di','Mi','Do','Fr','Sa','So'].indexOf(Q.wochentag(M.a));
  let z='';for(let i=0;i<leer;i++)z+='<span></span>';
  for(let t=1;t<=M.len;t++){const a=M.a+t-1,v=Q.windVorhersage(a),alt=a<heute;
    z+='<button class="hTagZelle'+(a===heute?' heute':'')+(a===wahl?' an':'')+(alt?' alt':'')+'" data-a="tag" data-t="'+a+'"><span>'+t+'<i>'+Math.round(v.staerke)+'m/s</i></span><span>'+bild(v,22)+(alt?'':'<small>'+v.sicher+'%</small>')+'</span></button>'}
  const v=Q.windVorhersage(wahl);
  const sitze=Q.sitze().map(s=>{const u=Q.sitzUrteil(s,v.grad);return '<li><span>'+s.name+'</span><b class="'+klasse[u]+(v.sicher<89&&v.abstand>0?' vage':'')+'">'+u+(v.sicher<89&&v.abstand>0?' ?':'')+'</b></li>'}).join('');
  return '<div class="hWind"><div class="hKal"><div class="hWt">'+['Mo','Di','Mi','Do','Fr','Sa','So'].map(t=>'<span>'+t+'</span>').join('')+'</div><div class="hMonat">'+z+'</div></div>'+
    '<div class="hDetail"><b class="hDTitel">'+(wahl===heute?'Heute':Q.datumText(wahl))+'</b><div class="hDKopf">'+bild(v,82,true)+
      '<div><b>aus '+Q.windName(v.grad)+'</b><span>'+komma(v.staerke)+' m/s · '+staerke(v.staerke)+'</span><span class="hProz">'+(v.abstand<0?'so war es':v.abstand===0?'heute genau':v.sicher+' % sicher')+'</span><span>'+(v.spanne?'Fächer ±'+Math.round(v.spanne)+'°':'kein Fächer')+'</span></div></div>'+
      '<ul class="hSitzListe">'+sitze+'</ul></div></div>'}
function sitzTafel(){const heute=Q.heute(),T=[0,1,2,3,4,5,6].map(n=>({n,a:heute+n,v:Q.windVorhersage(heute+n)}));
  return '<div class="hTafel"><table><tr><th>Hochsitz</th>'+T.map(t=>'<th>'+(t.n===0?'Heute':Q.wochentag(t.a)+' '+Q.datum(t.a).tag+'.')+'<small>'+t.v.sicher+' %</small></th>').join('')+'</tr>'+
    Q.sitze().map(s=>'<tr><td>'+s.name+'</td>'+T.map(t=>{const u=Q.sitzUrteil(s,t.v.grad),vage=t.v.sicher<89;return '<td><b class="'+u+(vage?' vage':'')+'">'+u+'</b></td>'}).join('')+'</tr>').join('')+
    '</table><p>gut = Wind trägt deine Witterung nicht ins Schussfeld · schlecht = er weht hinein. Blasse Felder: noch unsicher.</p></div>'}
H.apps.wind={zeige(){const a=monatAb(0),b=monatAb(1);
  return {kopf:[[0,Q.MON[a.monat-1]],[1,Q.MON[b.monat-1]]].map(([n,t])=>'<button class="hKnopf'+(ansicht==='kal'&&wm===n?' an':'')+'" data-a="monat" data-n="'+n+'">'+t+'</button>').join('')+'<button class="hKnopf'+(ansicht==='sitze'?' an':'')+'" data-a="sitze">Hochsitze</button>',
    html:ansicht==='kal'?kalender():sitzTafel()}},
  aktion(a,d){if(a==='tag')wahl=+d.t;else if(a==='monat'){wm=+d.n;ansicht='kal';wahl=null}else if(a==='sitze')ansicht='sitze';H.neu()},
  zurueck(){if(ansicht==='sitze'){ansicht='kal';return true}return false},
  wisch(r){if(ansicht!=='kal'||wm+r<0||wm+r>1)return false;wm+=r;wahl=null;H.neu();return true},weg(){wm=0;wahl=null;ansicht='kal'}};
// ---------- Wetter ----------
let wt=0;const ARTNAME={sonne:'Sonnig',wolken:'Bewölkt',regen:'Regen',schnee:'Schneefall',nebel:'Nebel'};
const symbol=(art,dunkel)=>I(art==='sonne'&&dunkel?'mond':art);
H.apps.wetter={zeige(){const heute=Q.heute(),a=heute+wt,w=Q.wetter(a),jetzt=Math.floor(Q.zeit.min/60),v=Q.windVorhersage(a),std=wt===0?w.stunden[jetzt]:w.stunden[12];
  // heute: die nächsten 24 Stunden, auch über Mitternacht
  const reihe=wt===0?w.stunden.slice(jetzt).concat(Q.wetter(a+1).stunden.slice(0,jetzt)):w.stunden;
  const stunden=reihe.map((s,i)=>'<div class="hStd"><span>'+(wt===0&&i===0?'jetzt':String(s.h).padStart(2,'0')+' Uhr')+'</span>'+symbol(s.art,s.dunkel)+'<b>'+s.t+'°</b><small>'+s.regen+' %</small></div>').join('');
  const tage=[0,1,2,3,4,5,6,7].map(n=>{const d=Q.wetter(heute+n);return '<button class="hWTag'+(n===wt?' an':'')+'" data-a="tag" data-n="'+n+'"><span>'+(n===0?'Heute':Q.wochentag(heute+n)+' '+Q.datum(heute+n).tag+'.')+'</span>'+symbol(d.art)+'<b>'+d.tmax+'° <i>'+d.tmin+'°</i></b><small>'+d.regen+' %</small></button>'}).join('');
  return {titel:'Wetter',kopf:'<span class="hInfo">'+(wt===0?'Heute':Q.datumText(a,true))+'</span>',html:'<div class="hWetter"><div class="hJetzt">'+symbol(std.art,std.dunkel)+'<strong>'+std.t+'°</strong><div><b>'+ARTNAME[w.art]+', '+w.tmin+' bis '+w.tmax+'°</b><span>Regenrisiko '+w.regen+' % · Nebel: '+w.nebel+' · Schnee: '+w.schnee+'</span></div>'+
    '<div class="hSonne"><span>Sonne '+Q.uhr(w.auf)+' – '+Q.uhr(w.unter)+'</span><span>Mond: '+w.mond.name+', '+w.mond.hell+' % hell</span><span>Wind aus '+Q.windName(v.grad)+', '+komma(v.staerke)+' m/s</span></div></div>'+
    '<div class="hStunden hKeinWisch" data-scroll="std">'+stunden+'</div><div class="hTage">'+tage+'</div></div>'}},
  aktion(a,d){if(a==='tag'){wt=+d.n;H.neu()}},weg(){wt=0}};
// ---------- Jagdzeiten (Tabelle und Regeln nur aus js/jagdzeiten.js, hier nichts abgeschrieben) ----------
let jm=0,jahres=false;
H.apps.jagd={zeige(){const JZ=Q.jagdzeiten(),mo=((Q.zeit.monat-1+jm+12)%12)+1;
  const kopf='<button class="hKnopf rund" data-a="m" data-n="-1" aria-label="Monat zurück">'+I('zurueck')+'</button><span class="hMonatName">'+Q.MON[mo-1]+(jm===0?' <small>jetzt</small>':'')+'</span><button class="hKnopf rund" data-a="m" data-n="1" aria-label="Monat weiter">'+I('weiter')+'</button><button class="hKnopf'+(jahres?' an':'')+'" data-a="jahr">Jahr</button>';
  if(jahres){let t='<table><tr><th></th>'+Q.MON.map((m,i)=>'<th class="'+(i+1===mo?'cur':'')+'">'+m.slice(0,1)+'</th>').join('')+'</tr>';
    for(const T of JZ.TAB)for(const r of T.rows)t+='<tr><td>'+(T.rows.length>1?T.art+' · ':'')+r[1].replace('alle Klassen¹','Schwarzwild¹')+'</td>'+Q.MON.map((m,i)=>'<td class="'+(i+1===mo?'cur':'')+'"><i class="'+(JZ.offen(r[0],i+1)?'f':'')+'"></i></td>').join('')+'</tr>';
    return {titel:'Jagdzeiten',kopf,html:'<div class="hJahr" data-scroll="jahr">'+t+'</table><p>Grün = Jagdzeit. ¹ Führende Bachen sind immer geschont.</p></div>'}}
  const karten=JZ.TAB.map(T=>{const n=T.rows.filter(r=>JZ.offen(r[0],mo)).length;return '<section class="'+(n?'':'zu')+'"><h3>'+T.art+'<small>'+(n===T.rows.length?'alles frei':n?n+' von '+T.rows.length+' frei':'Schonzeit')+'</small></h3>'+
    T.rows.map(r=>{const f=JZ.offen(r[0],mo);return '<div class="hZeile"><span>'+r[1]+'</span><small>'+JZ.zeitText(r[2])+'</small><b class="'+(f?'gut':'schlecht')+'">'+(f?'frei':'Schonzeit')+'</b></div>'}).join('')+'</section>'}).join('');
  return {titel:'Jagdzeiten',kopf,html:'<div class="hJagd" data-scroll="jagd">'+karten+'<p>¹ Führende Bachen sind immer geschont.</p></div>'}},
  aktion(a,d){if(a==='m')jm=Math.max(-11,Math.min(11,jm+ +d.n));else if(a==='jahr')jahres=!jahres;H.neu()},
  wisch(r){if(jm===0&&r<0)return false;jm=Math.max(-11,Math.min(11,jm+r));H.neu();return true},weg(){jm=0;jahres=false}};
})();
