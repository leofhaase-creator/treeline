'use strict';
// ===================== Treeline – Werbefilm: Tonspur aus den Geräuschen des Spiels =====================
// Wind, Vögel, Eule, Kleidung, Schuss mit Echo (Funktionen noise/tone/shotSound aus js/player.js, gleiche Echo-Kette wie initAudio),
// dazu Herzschlag im Zielfernrohr, Quad-Motor, Klopfen an der Baustelle, Klicks beim Zählen. Keine Musik.
// Aufnahme: PROMO_TON.wav() rechnet die 20 s offline (OfflineAudioContext) und gibt eine WAV-Datei (base64) zurück.
// Live (iPad): PROMO_TON.live() spielt dieselben Ereignisse im echten AudioContext ab.
// Einziger globaler Name: PROMO_TON.
const PROMO_TON=(()=>{
const DUR=20.5;
// Wind: Lautstärke über die Zeit [t, Pegel]
const WIND=[[0,0],[.15,.1],[1.9,.16],[2.05,.05],[4,.05],[7,.03],[9.9,.025],[10.05,.05],[10.9,.03],[11,.05],[14,.05],[14.2,.02],[17,.02],[17.3,.06],[19.4,.05],[20.4,0]];
function ev(at){
  const E=[];const b=(t,n,f)=>E.push([t,()=>{for(let i=0;i<n;i++)tone(f,f*(1.15+.05*(i%3)),.08,{g:.04,at:at+t+i*.12})}]);
  // Vögel (wie bird() im Spiel, feste Zeiten)
  b(.35,3,3400);b(1.25,4,3900);b(2.7,2,3000);b(3.5,3,3600);b(4.55,5,3200);b(5.8,3,4100);b(6.6,2,2900);b(12.0,3,3700);b(13.4,4,3300);
  // Fernglas anheben: Kleidung
  E.push([2.5,()=>noise(.18,{f:700,type:'bandpass',q:.8,g:.15,pow:2,at:at+2.5})]);
  // Zielfernrohr: Kleidung, Herzschlag wird lauter, Atem anhalten
  E.push([7.02,()=>noise(.22,{f:650,type:'bandpass',q:.8,g:.16,pow:2,at:at+7.02})]);
  let t=7.15,k=0;while(t<10){const g=.14+.55*Math.pow((t-7.15)/2.85,1.4);
    E.push([t,((t0,g0)=>()=>{tone(64,38,.17,{g:g0,at:at+t0});noise(.09,{f:160,g:g0*.9,pow:3,at:at+t0});tone(56,36,.14,{g:g0*.6,at:at+t0+.17});noise(.07,{f:140,g:g0*.5,pow:3,at:at+t0+.17})})(t,g)]);
    t+=mix(.52,.7,(t-7.15)/2.85);k++}
  E.push([8.55,()=>noise(.7,{f:900,type:'bandpass',q:.7,g:.06,pow:1.2,at:at+8.55})]);
  // Schuss mit Echo
  E.push([10.04,()=>{const w=typeof W==='function'?W():{recoil:1};noise(1.3,{f:1500+300*w.recoil,g:.8+.3*w.recoil,pow:7,fx:true,at:at+10.04});noise(.12,{f:3500,type:'highpass',g:.35,pow:3,at:at+10.04});tone(90,32,.6,{g:.45,at:at+10.04})}]);
  E.push([10.5,()=>noise(1.6,{f:520,g:.22,pow:4,fx:true,at:at+10.5})]);
  E.push([11.15,()=>noise(2.2,{f:360,g:.13,pow:3,at:at+11.15})]);
  // Quad: Motor (wie im Spiel: tiefer Ton, gefiltert)
  E.push([11.0,()=>{try{const o=ac.createOscillator(),o2=ac.createOscillator(),f=ac.createBiquadFilter(),g=ac.createGain();o.type='sawtooth';o2.type='square';o.frequency.value=46;o2.frequency.value=23.3;
    f.type='lowpass';f.frequency.value=420;g.gain.setValueAtTime(0,at+11.0);g.gain.linearRampToValueAtTime(.09,at+11.08);g.gain.setValueAtTime(.09,at+11.66);g.gain.linearRampToValueAtTime(0,at+11.75);
    o.connect(f);o2.connect(f);f.connect(g);g.connect(master);o.start(at+11);o2.start(at+11);o.stop(at+11.8);o2.stop(at+11.8)}catch(e){}}]);
  // Baustelle: Holz klopft
  for(const x of [11.86,12.07,12.3])E.push([x,()=>{noise(.06,{f:760,type:'bandpass',q:2.2,g:.55,pow:3,at:at+x});tone(310,240,.05,{g:.08,at:at+x})}]);
  // Sauen: Grunzen (tiefe Stöße)
  for(const x of [12.58,12.8,13.0])E.push([x,()=>noise(.16,{f:260,type:'bandpass',q:3,g:.7,pow:1.5,at:at+x})]);
  // Trophäe: Zähler klickt (wie die Turm-Klicks im Spiel), Medaille
  for(let i=0;i<16;i++){const x=14.7+1.4*(1-Math.pow(1-i/15,1.6));E.push([x,()=>tone(4200,3800,.02,{g:.05,at:at+x})])}
  E.push([16.06,()=>{tone(1318,1318,.9,{g:.06,type:'triangle',at:at+16.06});tone(1976,1976,.7,{g:.03,type:'sine',at:at+16.06})}]);
  // Endkarte: Eule
  E.push([17.7,()=>{tone(430,390,.35,{g:.07,at:at+17.7});tone(410,360,.6,{g:.07,at:at+18.25})}]);
  return E}
const mix=(a,b,t)=>a+(b-a)*Math.max(0,Math.min(1,t));
function graph(C,at){
  ac=C;master=C.createGain();master.gain.value=.9;master.connect(C.destination);
  const dl=C.createDelay(1);dl.delayTime.value=.42;const fb=C.createGain();fb.gain.value=.32;const lp=C.createBiquadFilter();lp.type='lowpass';lp.frequency.value=900;
  echo=C.createGain();echo.gain.value=.5;echo.connect(dl);dl.connect(lp);lp.connect(fb);fb.connect(dl);lp.connect(master);
  const n=C.sampleRate*3,b=C.createBuffer(1,n,C.sampleRate),d=b.getChannelData(0);let last=0;
  for(let i=0;i<n;i++){last=(last+.02*(Math.random()*2-1))/1.02;d[i]=last*3.5}
  const src=C.createBufferSource();src.buffer=b;src.loop=true;windGain=C.createGain();windGain.gain.value=0;src.connect(windGain);windGain.connect(master);src.start(at);windGain.gain.setValueAtTime(0,at);
  for(const [t,v] of WIND)windGain.gain.linearRampToValueAtTime(v,at+t);
  for(const [,f] of ev(at))f();
}
async function wav(){
  const sr=48000,C=new OfflineAudioContext(2,Math.ceil(sr*DUR),sr);const old={ac,master,echo,windGain};
  try{graph(C,0);const buf=await C.startRendering();
    const L=buf.getChannelData(0),R=buf.numberOfChannels>1?buf.getChannelData(1):L,n=buf.length,out=new DataView(new ArrayBuffer(44+n*4));
    const w=(o,s)=>{for(let i=0;i<s.length;i++)out.setUint8(o+i,s.charCodeAt(i))};
    w(0,'RIFF');out.setUint32(4,36+n*4,true);w(8,'WAVE');w(12,'fmt ');out.setUint32(16,16,true);out.setUint16(20,1,true);out.setUint16(22,2,true);out.setUint32(24,sr,true);out.setUint32(28,sr*4,true);out.setUint16(32,4,true);out.setUint16(34,16,true);w(36,'data');out.setUint32(40,n*4,true);
    let pk=0;for(let i=0;i<n;i++)pk=Math.max(pk,Math.abs(L[i]),Math.abs(R[i]));const g=pk>.89?.89/pk:1;
    for(let i=0;i<n;i++){out.setInt16(44+i*4,Math.round(Math.max(-1,Math.min(1,L[i]*g))*32767),true);out.setInt16(46+i*4,Math.round(Math.max(-1,Math.min(1,R[i]*g))*32767),true)}
    const u8=new Uint8Array(out.buffer);let s='';for(let i=0;i<u8.length;i+=32768)s+=String.fromCharCode.apply(null,u8.subarray(i,i+32768));return {b64:btoa(s),peak:pk}}
  finally{ac=old.ac;master=old.master;echo=old.echo;windGain=old.windGain}}
let LIVE=null;
function live(){try{if(LIVE)LIVE.close()}catch(e){}const C=new (window.AudioContext||window.webkitAudioContext)();LIVE=C;C.resume();graph(C,C.currentTime+.12);return .12}
return {wav,live,ev,WIND,DUR}})();
