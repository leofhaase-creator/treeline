// Feste Zeitschritte für die Aufnahme: wird per Playwright addInitScript VOR allen Seiten-Skripten geladen.
// performance.now / Date.now / requestAnimationFrame laufen auf einer eigenen Uhr; __promoStep(ms) schiebt sie weiter
// und führt die wartenden Bild-Rückrufe aus. Bis zur Aufnahme läuft die Uhr frei (alle 33 ms ein Schritt).
// Math.random ist fest gesät → DE und EN zeigen dieselben Bilder.
(()=>{
  let vt=0,id=1,cbs=new Map();
  const T0=1765650000000;
  performance.now=()=>vt;
  const RD=Date;Date.now=()=>T0+vt;
  window.requestAnimationFrame=cb=>{const i=id++;cbs.set(i,cb);return i};
  window.cancelAnimationFrame=i=>{cbs.delete(i)};
  let s=12345;Math.random=()=>{s|=0;s=s+0x6D2B79F5|0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296};
  window.__promoStep=ms=>{vt+=ms;const l=[...cbs];cbs.clear();for(const [,cb] of l){try{cb(vt)}catch(e){console.error(e)}}return vt};
  window.__promoFree=true;
  const iv=setInterval(()=>{if(window.__promoFree)window.__promoStep(33)},33);
  window.__promoNow=()=>vt;
})();
