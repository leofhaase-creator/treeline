// Messung: Bild-Zeiten (JS-Teil der Schleife, Render, Abstand zum vorigen Bild) und Aufrufzeiten ausgewählter Funktionen.
// Im Testbrowser (SwiftShader, ohne Grafikkarte) ist das Rendern sehr langsam – darum gilt der JS-Teil (Rechenzeit) und die
// Zahl neu gebauter Shader; die Render-Zeit wird getrennt ausgewiesen.
module.exports=function(funcs){return `(()=>{
  if(window.TM)return;window.TM={f:[],calls:[],last:performance.now(),n:0};
  const wrap=(n)=>{const o=window[n];if(typeof o!=='function')return;window[n]=function(){const t=performance.now();try{return o.apply(this,arguments)}finally{const d=performance.now()-t;TM.calls.push([n,+d.toFixed(2),TM.f.length])}}};
  ${JSON.stringify(funcs)}.forEach(wrap);
  const r=renderer.render.bind(renderer);renderer.render=function(s,c){const t=performance.now(),p=renderer.info.programs.length;r(s,c);TM.rt=(TM.rt||0)+performance.now()-t;const np=renderer.info.programs.length-p;TM.pn=Math.max(TM.pn||0,np);if(np>0){(TM.np=TM.np||[]).push({f:TM.f.length,progs:renderer.info.programs.slice(p).map(q=>(q.name||'?')+':'+String(q.cacheKey))})}};
  const raf=window.requestAnimationFrame;window.requestAnimationFrame=function(f){return raf.call(window,function(ts){if(f.name!=='loop'){return f(ts)}const t0=performance.now();TM.rt=0;TM.pn=0;f(ts);const t1=performance.now();TM.f.push({gap:+(t0-TM.last).toFixed(1),js:+(t1-t0-TM.rt).toFixed(1),render:+TM.rt.toFixed(1),neueShader:TM.pn,tris:renderer.info.render.triangles,calls:renderer.info.render.calls});TM.last=t1})};
})()`};
