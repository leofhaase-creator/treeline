'use strict';
// ===================== Locken: Reh · Rotwild · Damwild · Fuchs =====================
// Wirkung nach Monat (0 = jetzt nicht, 1 = schlecht, 2 = gut). Es kommen nur echte Stücke aus dem Wildbestand, bei Reh, Rot- und Damwild
// vor allem männliche – gelockt wird nichts Neues. Schlechter Wind (er trägt in Blickrichtung) und zu häufiges Locken vergrämen.
// Die Wartezeit (callCD) gilt für alle Rufe gemeinsam. Revier: die Gruppe zieht wirklich her (REVIER.SPIEL.rufen). Ein globaler Name: LOCKEN.
const LOCKEN=(()=>{
const ARTEN=[['reh','Reh'],['rot','Rotwild'],['dam','Damwild'],['fuchs','Fuchs']];
const MONATE={reh:{gut:[7,8],schlecht:[5,6,9]},rot:{gut:[9,10],schlecht:[8,11]},dam:{gut:[10,11],schlecht:[9,12]},fuchs:{gut:[12,1,2],schlecht:[3,4,5,6,7,8,9,10,11]}};
const WER={reh:{a:'h',mann:['rehbock'],alle:['rehbock','ricke','kitz','schmalreh'],gt:['rehbock','ricke']},
  rot:{a:'r',mann:['hirsch'],alle:['hirsch','alttier','kalb','schmaltier'],gt:['hirsch','alttier']},
  dam:{a:'d',mann:['damhirsch'],alle:['damhirsch','damtier','damkalb','damschmaltier'],gt:['damhirsch','damtier']},
  fuchs:{a:'f',mann:['fuchs'],alle:['fuchs'],gt:['fuchs','fuchs']}};
const CHANCE=[0,.3,.85],WARTEN=40,ZUVIEL=3,FENSTER=360e3,SPERRE=300e3;
let rufe_=[],gesperrtBis=0;
function guete(k,m){m=m||JL.monat;const M=MONATE[k];return M.gut.includes(m)?2:M.schlecht.includes(m)?1:0}
const wartet=()=>Math.max(0,callCD);
// ---------- Töne ----------
const TON={
  reh(){fiep()},
  rot(){for(const [at,f] of [[0,150],[1.5,135],[2.6,120]]){tone(f,f*.6,1.1,{g:.2,type:'sawtooth',at});tone(f*1.5,f*.9,1.1,{g:.07,type:'triangle',at:at+.02})}},
  dam(){for(let i=0;i<9;i++)tone(95+Math.random()*18,62,.11,{g:.24,type:'sawtooth',at:i*.19+(i>4?.25:0)})},
  fuchs(){for(let i=0;i<7;i++)tone(2500+Math.random()*300,1500,.16,{g:.09,type:'square',at:i*.27+Math.random()*.06})}};
const lebt=a=>a&&!a.removed&&a.state!=='down'&&!a.wounded;
const ziel=()=>{const d=25+Math.random()*30,w=(Math.random()-.5)*1.4;return [PL.x-Math.sin(yaw+w)*d,PL.z-Math.cos(yaw+w)*d]};
// Wind: weht er in Blickrichtung (dorthin, wo man das Wild erwartet), trägt er die eigene Witterung voraus
const windSchlecht=()=>Math.sin(windDir)*-Math.sin(yaw)+Math.cos(windDir)*-Math.cos(yaw)>.55;
function verschrecken(W,weit){let n=0;for(const a of animals)if(lebt(a)&&W.alle.includes(a.kk)&&Math.hypot(a.g.position.x-PL.x,a.g.position.z-PL.z)<weit){startle(a,R(.2,1.4));n++}return n}
function herholen(k,W,weiblich){
  const wahl=weiblich?W.gt[1]:W.gt[0];
  // Stücke, die schon draußen sind, ziehen her
  let n=0;const da=animals.filter(a=>lebt(a)&&W.mann.includes(a.kk)&&['walk','graze','leave','stand'].includes(a.state)&&Math.hypot(a.g.position.x-PL.x,a.g.position.z-PL.z)<260);
  if(!weiblich)for(const a of da.slice(0,2)){const [x,z]=ziel();a.leader=null;a.state='walk';a.wpLeft=2;a.target=new THREE.Vector3(x,0,z);a.home=a.target.clone();a.aware=0;n++}
  if(n)return true;
  if(typeof REVIER!=='undefined'&&REVIER.SPIEL){const [x,z]=ziel();return REVIER.SPIEL.rufen(W.a,weiblich?W.alle:W.mann,x,z)}
  if(typeof STUT!=='undefined'&&STUT.on)return false;
  const L=WB.gruppe([wahl]);if(!L)return false;
  setTimeout(()=>{if(ended||!started)return;const F=spawnGroup(L);if(F){const [x,z]=ziel();F.target=new THREE.Vector3(x,0,z);F.wpLeft=2;F.aware=0}},R(3000,8000));
  return true}
function rufe(k){
  if(!started||ended||paused||callCD>0)return false;
  const W=WER[k],g=guete(k),name=ARTEN.find(a=>a[0]===k)[1];
  if(!g){msg(name+' antwortet jetzt nicht – falsche Jahreszeit',2.5);return false}
  callCD=WARTEN;const c=document.getElementById('call');if(c)c.disabled=true;TON[k]();
  const t=Date.now();rufe_=rufe_.filter(x=>t-x<FENSTER);rufe_.push(t);
  if(t<gesperrtBis){msg('Nichts regt sich – du hast zu oft gelockt',2.6);return true}
  if(rufe_.length>ZUVIEL){gesperrtBis=t+SPERRE;rufe_=[];verschrecken(W,320);msg('Zu oft gelockt – das Wild ist misstrauisch geworden',3);return true}
  if(windSchlecht()){const n=verschrecken(W,260);msg(n?'Schlechter Wind – das Wild hat dich gewittert und springt ab':'Schlechter Wind – so kommt nichts heran',3);return true}
  const weiblich=k!=='fuchs'&&Math.random()<.15;
  const kommt=Math.random()<CHANCE[g]&&herholen(k,W,weiblich);
  msg('Du lockst '+name+' …'+(g===1?' (schlechte Zeit)':''),2.4);
  LOCKEN.zuletzt={k,g,kommt};return true}
return {ARTEN,guete,rufe,wartet,windSchlecht,zuletzt:null,neu(){rufe_=[];gesperrtBis=0;callCD=0}}})();
