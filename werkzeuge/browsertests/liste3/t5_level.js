// Liste 3, Punkt 11: 50 Level, Forschungspunkte über Level 20, Forschungsbaum zeigt die nächsten Zeilen
const {W,spiel}=require('./l.js');
const VP=JSON.parse(process.env.VP||'{"touch":true}'),TAG=process.env.TAG||'';
(async()=>{const {b,pg}=await spiel(VP);try{
 const t=await pg.q(`JSON.stringify(TLPROG.tabelle().filter(r=>[1,2,19,20,21,25,30,40,50].includes(r.level)).map(r=>[r.level,r.xpAb,r.schritt,r.fp]))`);console.log('Tabelle [Level, XP ab, Schritt, FP gesamt]:',t);
 await pg.q(`(()=>{TLMODUS.modus='story';TLMODUS.story=TLMODUS.story||{xp:0,fpExtra:0,erforscht:[],zeit:0,einstieg:0,tut:{i:0,fertig:1}};TLMODUS.story.tut={i:0,fertig:1};TLMODUS.story.xp=TLPROG.XP_AB[24]+500})()`);
 console.log('Spieler:',await pg.q(`'Level '+TLPROG.level()+' · '+TLPROG.xp()+' XP · '+TLPROG.fp()+' FP'`));
 await pg.q('TLMODUS_baum(true)');await W(1200);
 await pg.q(`(()=>{const v=document.getElementById('tlmView');if(v){v.scrollTop=v.scrollHeight}const B=TLMODUS_B;B.y=-(B.H*B.s-document.getElementById('tlmView').clientHeight)+10;TLMODUS_setzen()})()`);await W(800);
 console.log('Zeilen im Baum:',await pg.q(`document.querySelectorAll('#tlmInner .tlmRow').length+' · letzte: '+[...document.querySelectorAll('#tlmInner .tlmRow')].pop().textContent`));
 await pg.shot('t5_baum'+TAG);
 console.log('Fehler:',(pg.err||[]).join(' | ')||'keine');
}catch(e){console.log('ABBRUCH',e.message)}await b.close()})();
