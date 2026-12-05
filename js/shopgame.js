'use strict';
// ===================== Waffenladen ↔ Spiel =====================
// Der Laden (shop.html) und das Spiel teilen sich den Spielstand im Browser (localStorage 'ansitz-shop1').
// Das Spiel liest daraus Jagdwaffe, Glas, Schaft, Schalldämpfer und Munition und schreibt Geld und verschossene Patronen zurück.
const SHOP_KEY='ansitz-shop1';
const SHOP_GLASS={rd1:{name:'Rotpunkt 1×',min:1,max:1,ret:'rp'},z624:{name:'1–6×24',min:1,max:6,ret:'a4'},z28:{name:'2–8×42',min:2,max:8,ret:'a8'},
  z312:{name:'3–12×56',min:3,max:12,ret:'a1'},z416:{name:'4–16×44',min:4,max:16,ret:'a6'},z212:{name:'2–12×50',min:2,max:12,ret:'a40'},
  z2515:{name:'2,5–15×56',min:2.5,max:15,ret:'a60'},z318:{name:'3–18×50',min:3,max:18,ret:'a43'},
  th15:{name:'Nachtauge TH-15 Wärmebild',min:4,max:15,ret:'a4',thermal:true}};
const SHOP_SUPP={k45:{name:'Kompakt K-45',db:22,recoil:15,len:.12,dia:.04,over:0},ob60:{name:'Over-Barrel OB-60',db:27,recoil:20,len:.15,dia:.046,over:.07},
  hl200:{name:'Hochleistung HL-200',db:32,recoil:25,len:.21,dia:.048,over:0},hl93:{name:'Großkaliber HL-93',db:28,recoil:30,len:.19,dia:.054,over:0}};
// Geschosssorte: Teilmantel normal, Bleifrei etwas schwächer, Kupfer-Zerlegung stärker
const SHOP_AMMO={tm:{name:'Teilmantel',eff:1},bf:{name:'Bleifrei',eff:.93},kz:{name:'Kupfer-Zerlegung',eff:1.15}};
// Erlös je Stück in Dollar (Wildbret und Trophäe zusammen)
const BOUNTY={rehbock:260,ricke:190,kitz:90,hirsch:950,alttier:520,kalb:260,keiler:780,bache:470,ueberl:320,frischling:160,fuchs:120};
const FINE_NOT_FREE=300,FINE_CALIBER=200;
function shopFresh(){return {money:window.TL_TESTORDNER?100000:3000,weapons:['r308'],glasses:['z28'],supps:[],ammo:{r308_tm:20},fit:{r308:{glass:'z28',ammo:'r308_tm',stock:'holz',supp:null}},active:'r308'}}
let SH=null;
function shopLoad(){
  try{SH=JSON.parse(localStorage.getItem(SHOP_KEY))}catch(e){SH=null}
  if(!SH||!SH.weapons||!SH.weapons.length)SH=shopFresh();
  SH.supps=SH.supps||[];SH.ammo=SH.ammo||{};SH.fit=SH.fit||{};SH.binos=SH.binos||['g8'];SH.extras=Array.isArray(SH.extras)?SH.extras:[];if(!SH.binos.includes('g8'))SH.binos.unshift('g8');if(!SH.binos.includes(SH.bino))SH.bino='g8';
  if(!SH.weapons.includes(SH.active)||!WEAPONS[SH.active])SH.active=SH.weapons.find(k=>WEAPONS[k])||'r308';
  if(!SH.fit[SH.active])SH.fit[SH.active]={glass:null,ammo:null,stock:'holz',supp:null};
  return SH;
}
function shopSave(){try{localStorage.setItem(SHOP_KEY,JSON.stringify(SH))}catch(e){}}
const shopFit=()=>{if(!SH)shopLoad();return SH.fit[SH.active]};
// Munition: gewählte Sorte, sonst irgendeine vorhandene Sorte des Kalibers
function shopAmmoId(){
  const f=shopFit();if(f.ammo&&SH.ammo[f.ammo]>0)return f.ammo;
  for(const t of ['tm','bf','kz']){const id=SH.active+'_'+t;if(SH.ammo[id]>0){f.ammo=id;return id}}
  return f.ammo||SH.active+'_tm';
}
const shopRounds=()=>SH.ammo[shopAmmoId()]||0;
const ammoEff=()=>{const t=shopAmmoId().split('_')[1];return (SHOP_AMMO[t]||SHOP_AMMO.tm).eff};
const ammoName=()=>{const t=shopAmmoId().split('_')[1];return (SHOP_AMMO[t]||SHOP_AMMO.tm).name};
const curSupp=()=>{const f=shopFit();return f&&f.supp?SHOP_SUPP[f.supp]:null};
const curGlass=()=>{const f=shopFit();return f&&f.glass?SHOP_GLASS[f.glass]:null};
// Ausrüstung aus dem Laden auf die Spielwaffe übertragen
function applyShop(){
  shopLoad();
  cfg.weapon=SH.active;if(typeof GLASSES!=='undefined'&&GLASSES[SH.bino])cfg.glass=SH.bino;const f=shopFit();cfg.stock=f.stock==='kunst'?'kunst':'holz';
  const w=W(),g=curGlass();
  if(!w.zf0)w.zf0=w.zf.slice();
  w.zf=g?[g.min,g.max]:[1,1];
  cfg.ret=g?g.ret:'open';
  const sp=curSupp();w.recoilF=sp?1-sp.recoil/100:1;
  mag=Math.min(w.mag,shopRounds());relT=-1;
  try{localStorage.setItem('ansitz-cfg5',JSON.stringify(cfg))}catch(e){}
}
function useRound(){const id=shopAmmoId();SH.ammo[id]=Math.max(0,(SH.ammo[id]||0)-1);shopSave()}
function earn(d){shopLoad();SH.money+=d;shopSave();renderHud()}
const fmtD=n=>(n<0?'−':'')+Math.abs(n).toLocaleString('de-DE')+' $';
