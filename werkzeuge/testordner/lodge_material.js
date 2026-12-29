// ---------- Test-Knopf: Plan und Material für die nächste Stufe ----------
X.testMaterial=function(){if(!R0.besitz.has('guts'))return 'Erst die Gutsfelder kaufen';if(fertig())return 'Die Jagdlodge ist schon fertig';if(kann(S.f))return 'Es wird gerade gebaut';if(S.p<=S.f)S.p=S.f+1;const u=soll(S.f+1);for(let k=0;k<3;k++)S.m[k]=Math.max(S.m[k],u[k]);langT=0;D.dirty();saveSoon('lodge');return 'Plan und Material für „'+STUFE[S.f]+'“ sind da'};
// ---------- Baupläne gratis (testhilfen.js): alle vier Stufen sind geplant, gespeichert wird nur Gekauftes ----------
{let p=S.p;Object.defineProperty(S,'p',{configurable:true,enumerable:true,get(){return typeof tFreiAn==='function'&&tFreiAn()?4:p},set(v){p=v}});
  // Schon gebaute Stufen brauchen ihren Plan, sonst ginge der Baufortschritt beim Laden verloren
  const packen=X.packen;X.packen=function(){const o=packen.apply(this,arguments);o.p=Math.max(p,S.f);return o}}
