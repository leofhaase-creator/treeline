// PC-Steuerung im echten Spiel: WASD läuft, Maus dreht den Blick (Zeigersperre im Testbrowser nicht möglich → Blick über mousemove-Ereignis geprüft)
const {W,start,neuesSpiel}=require('./basis.js');
(async()=>{const b=await start();const {pg}=await neuesSpiel(b,{w:1180,h:820});
 await pg.q('paused=false;PL.onFoot=true;if(!PC.on)pcOn(true);PC.menu=false');await W(1500);
 const st=()=>pg.q('JSON.stringify({x:+PL.x.toFixed(2),z:+PL.z.toFixed(2),yaw:+yaw.toFixed(3),pc:PC.on,locked:PC.locked,fuss:PL.onFoot,menu:PC.menu})');
 console.log('vorher ',await st());
 for(const k of ['w','a','s','d']){await pg.keyboard.down(k);await W(1500);await pg.keyboard.up(k);console.log(k,'     ',await st())}
 await pg.mouse.move(590,410);await pg.mouse.move(700,410);await W(500);console.log('Maus   ',await st());
 console.log('Fehler:',pg.fehler().join(' | ')||'keine');await b.close()})().catch(e=>{console.log('ABBRUCH',e.message);process.exit(1)});
