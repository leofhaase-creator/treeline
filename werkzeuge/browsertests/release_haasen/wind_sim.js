// 1000 Spieltage Wind durchrechnen (node). Lädt js/wind.js mit Ersatz für das Spiel. Je Sitz: Anteil Tage mit schlechter Hauptrichtung,
// Anteil Zeit, in der der Wind im Witterungs-Kegel (±31°, wie animals.js) ins Blickfeld weht, größter Sprung je Sekunde.
const vm=require('vm'),fs=require('fs'),path=require('path'),root=path.join(__dirname,'../../..');
const R=(x,z,cx,cz,name)=>({name,x,z,cl:{x:cx,z:cz}}),yawSitz=(name,yaw)=>({name,typ:'hs',fertig:true,yaw});
const FAELLE={
  Insel:{kanz:[R(-2,320,-30,320,'Kanzel Dickung'),R(-256,91,-200,50,'Kanzel Waldwiese'),R(106,-230,-50,-230,'Kanzel Feldwiese')],obj:[]},
  'Insel + 2 eigene':{kanz:[R(-2,320,-30,320,'Kanzel Dickung'),R(-256,91,-200,50,'Kanzel Waldwiese'),R(106,-230,-50,-230,'Kanzel Feldwiese')],obj:[yawSitz('eigener Nord',0),yawSitz('eigener Ost',-Math.PI/2)]},
  'Revier Start':{kanz:[R(92,-72,44,-74,'Kanzel Waldlichtung')],obj:[]},
  'Revier alles':{kanz:[R(92,-72,44,-74,'Kanzel Waldlichtung')],obj:[yawSitz('Gutsfelder',1.5),yawSitz('Stadtrand',-2.45),yawSitz('Rotwild-Wald',1.3),yawSitz('Moorfelder',3.25),yawSitz('Feldflur',-1.65),yawSitz('Moor',0)]}};
for(const [fall,f] of Object.entries(FAELLE)){
  const el={style:{}},ctx={Math,console,windDir:0,windTarget:0,windSpd:1,windT:0,SAVE:{tag:1,base:null},ISLE:{kanz:f.kanz},BAU:{obj:f.obj,fest:[],TYP:{hs:{art:'hochsitz'}}},
    isIsle:()=>true,updateWind:()=>{},saveCollect:()=>({}),saveApply:()=>{},document:{createElement:()=>el,head:{appendChild:()=>{}},getElementById:()=>null}};
  vm.createContext(ctx);vm.runInContext(fs.readFileSync(path.join(root,'js/wind.js'),'utf8')+';this.WIND=WIND',ctx);
  const W=ctx.WIND,S=W.sitze(),bad=S.map(()=>0),zeit=S.map(()=>0);let keinGut=0,n=0,sprung=0,vorher=null,drift=0;
  for(let tag=1;tag<=1000;tag++){ctx.SAVE.tag=tag;W.takt(1);const h=W.stand.h;
    S.forEach((s,i)=>{if(W.schlechtFuer(s,h))bad[i]++});if(S.every(s=>W.schlechtFuer(s,h)))keinGut++;
    for(let t=0;t<1440;t++){W.takt(1);const d=W.stand.c;if(vorher!=null)sprung=Math.max(sprung,Math.abs(Math.atan2(Math.sin(d-vorher),Math.cos(d-vorher))));vorher=d;n++;
      if(t>600)drift=Math.max(drift,Math.abs(Math.atan2(Math.sin(d-h),Math.cos(d-h))));
      S.forEach((s,i)=>{if(Math.sin(d)*s.fx+Math.cos(d)*s.fz>.86)zeit[i]++})}}
  console.log('== '+fall+' ('+S.length+' Sitze) · Tage ohne einen guten Sitz: '+(keinGut/10).toFixed(1)+' % · größter Sprung '+(sprung*180/Math.PI).toFixed(2)+'°/s · größte Abweichung von der Tagesrichtung (ab 10 min) '+(drift*180/Math.PI).toFixed(0)+'°');
  S.forEach((s,i)=>console.log('   '+s.name.padEnd(22)+' schlechte Tage '+(bad[i]/10).toFixed(1)+' %   Zeit mit Witterung ins Blickfeld '+(zeit[i]/n*100).toFixed(1)+' %'));
}
