// f) Kompass, Windpfeil (HUD) und Witterung aus acht Richtungen; 60 Minuten ohne Sprünge. Aufruf: node windschau.js
const H=require('./h.js'),{W}=H;
const ok=(c,t)=>{console.log((c?'OK     ':'FEHLT  ')+t);if(!c)process.exitCode=1};
(async()=>{const b=await H.start();const mail='w_'+Date.now()%1e6+'@test.de';await H.signup(mail);
  const A=await H.neu(b,{w:1180,h:820,touch:true});await H.oeffne(A.pg);await H.bisWahl(A.pg,mail);await H.waehle(A.pg,'frei');
  const N=['Nord','Nordost','Ost','Südost','Süd','Südwest','West','Nordwest'];
  for(let k=0;k<8;k++){
    const r=await A.pg.q(`(()=>{
      // aus Richtung k (0 = Nord = −z, 2 = Ost = +x): der Wind weht zur Gegenseite
      const vx=-Math.sin(${k}*Math.PI/4),vz=Math.cos(${k}*Math.PI/4),d=Math.atan2(vx,vz);
      WIND.stand={t:SAVE.tag,h:d,c:d,z:d,r:999,v:2,vz:2};paused=false;yaw=0;updateWind(.001);
      const e=wildEye(),a=animals.find(x=>x.g);let nach={};
      for(const [n,s] of [['lee',1],['luv',-1],['quer',0]]){
        const px=e.x+(s?s*vx:-vz)*40,pz=e.z+(s?s*vz:vx)*40;a.g.position.set(px,a.g.position.y,pz);a.g.rotation.y=Math.atan2(px-e.x,pz-e.z);a.state='graze';a.aware=0;a.scented=false;
        const rest=animals.splice(0,animals.length,a);senseUpdate(.1);nach[n]=a.scented;animals.splice(0,1,...rest)}
      const w=document.getElementById('wdMini');
      return {yaw:yaw*180/Math.PI,text:w.querySelector('span').textContent,rot:+(/rotate\\(([-\\d.]+)/.exec(w.querySelector('.wdP').getAttribute('transform'))||[])[1],hud:document.getElementById('windA').style.transform,nach}})()`);
    // Zeiger zeigt, wohin der Wind weht: aus k → k·45° + 180° (0° = Norden, im Uhrzeigersinn)
    const soll=(k*45+180)%360,rot=((r.rot%360)+360)%360,hud=((+/rotate\(([-\d.e]+)deg/.exec(r.hud)[1]%360)+360)%360;
    const nah=(x,y)=>Math.abs(((x-y+540)%360)-180)<1.5;
    ok(r.text==='Wind aus '+N[k]&&nah(rot,soll)&&nah(hud-r.yaw,soll)&&r.nach.lee&&!r.nach.luv&&!r.nach.quer,'aus '+N[k]+': '+r.text+' · Kompass '+rot+'° · HUD '+Math.round(hud)+'° · Witterung '+JSON.stringify(r.nach))}
  const s=await A.pg.q(`(()=>{WIND.stand=null;updateWind(.01);let alt=windDir,max=0,weit=0;const h=WIND.stand.h,w=a=>Math.atan2(Math.sin(a),Math.cos(a));
    for(let i=0;i<36000;i++){updateWind(.1);max=Math.max(max,Math.abs(w(windDir-alt)));weit=Math.max(weit,Math.abs(w(windDir-h)));alt=windDir}return {max:max/.1*180/Math.PI,weit:weit*180/Math.PI}})()`);
  ok(s.max<=.51&&s.weit<=25.1,'60 Minuten: höchstens '+s.max.toFixed(2)+'°/s, höchstens '+s.weit.toFixed(1)+'° neben der Hauptrichtung');
  await A.pg.shot('f_kompass');await A.pg.q('openMap()').catch(()=>{});await W(2500);await A.pg.shot('f_karte');
  ok(!A.pg.fehler().length,'keine Konsolenfehler '+A.pg.fehler().slice(0,4).join(' | '));await b.close()})();
