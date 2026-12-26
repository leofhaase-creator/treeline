'use strict';
// ===================== Testseite Geländelaster: Tageszeit (Himmel, Sonne, Nebel) =====================
// LASTER.ZEIT.setzen('tag'|'abend'|'nacht') – steht allein, damit pruefung/blick.js damit auch den alten Stand aus Runde 1 beleuchten kann.
LASTER.ZEIT=(()=>{
const T={ // unten, oben, Sonnenfarbe, Richtung, Sonne, Himmelslicht (Farbe, Boden, Stärke), Sterne, dunkel
 tag:{u:[.79,.85,.88],o:[.34,.50,.70],s:[.9,.84,.7],d:[-.5,.62,-.6],so:.82,sf:0xfff0da,h:.74,hf:0xf2f4f6,hb:0x6a6750,st:0,dunkel:0,uhr:13*60+20},
 abend:{u:[.92,.64,.44],o:[.27,.34,.52],s:[1,.62,.34],d:[-.78,.20,-.55],so:.80,sf:0xffb676,h:.50,hf:0xc9c3cf,hb:0x5a4a38,st:0,dunkel:.45,uhr:19*60+45},
 nacht:{u:[.075,.088,.125],o:[.018,.026,.055],s:[.10,.12,.17],d:[.42,.60,-.55],so:.16,sf:0xa9bfe6,h:.36,hf:0x8fa6cf,hb:0x2a2c28,st:.9,dunkel:1,uhr:23*60+10}};
const D={name:'tag',T,wert:T.tag,setzen(n){const q=T[n];D.name=n;D.wert=q;skyU.bot.value.setRGB(...q.u);skyU.top.value.setRGB(...q.o);skyU.sunCol.value.setRGB(...q.s);skyU.sunDir.value.set(...q.d).normalize();skyU.cloudy.value=.6;scene.fog.color.copy(skyU.bot.value);hemi.color.set(q.hf);hemi.groundColor.set(q.hb);hemi.intensity=q.h;sun.color.set(q.sf);sun.intensity=q.so;stars.visible=q.st>0;stars.material.opacity=q.st;
  // Regen und Schnee: graue Wolkendecke, kaum Sonne, weiches Licht
  const a=LASTER.LEBEN&&LASTER.LEBEN.art;if(a==='regen'||a==='schnee'){const k=a==='schnee'?1.12:.92,g=(q.u[0]+q.u[1]+q.u[2])/3*k,c=skyU.bot.value,t=skyU.top.value;c.setRGB(g*.80+q.u[0]*.08,g*.82+q.u[1]*.07,g*.85+q.u[2]*.06);t.setRGB(g*.60,g*.63,g*.68);skyU.sunCol.value.multiplyScalar(.12);skyU.cloudy.value=1;scene.fog.color.copy(c);sun.intensity*=.22;hemi.intensity*=1.08;hemi.color.lerp(new THREE.Color(g*1.15,g*1.2,g*1.28),.5);stars.visible=false}}};
return D})();
