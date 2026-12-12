// Gang je Stück: Knopf-Lage auf iPad quer (1180×664) und Handy quer (844×390), einzeln und „Alle“ – Bilder und Überlappungs-Prüfung
// Aufruf: node e9_stuecke_layout.js [bildordner] [art] [http://localhost:8765]
const {chromium}=require('playwright');const out=process.argv[2]||'.',art=process.argv[3]||'dam',base=process.argv[4]||'http://localhost:8765';
(async()=>{const b=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']});
  for(const [n,vp] of [['ipad',{width:1180,height:664}],['handy',{width:844,height:390}]]){
    const p=await b.newPage({viewport:vp,deviceScaleFactor:1});const errs=[];p.on('pageerror',e=>errs.push(e.message));
    await p.goto(`${base}/test/gang-stuecke.html?art=${art}`);await p.waitForFunction(()=>window.GSTK&&GSTK.bereit,null,{timeout:300000});
    for(const al of [false,true]){
      const r=await p.evaluate(al=>{GSTK.manuell=true;GSTK.alle=al;for(let i=0;i<120;i++)GSTK.tick(1/60);GSTK.zeichne();GSTK.zeige();
        const B=[...document.querySelectorAll('button,select')].filter(e=>e.offsetParent).map(e=>({t:e.textContent||e.id,r:e.getBoundingClientRect()}));
        const ov=[];for(let i=0;i<B.length;i++)for(let j=i+1;j<B.length;j++){const a=B[i].r,c=B[j].r;if(a.left<c.right-1&&c.left<a.right-1&&a.top<c.bottom-1&&c.top<a.bottom-1)ov.push(B[i].t+'/'+B[j].t)}
        const aus=B.filter(x=>x.r.left<0||x.r.right>innerWidth+1||x.r.top<0||x.r.bottom>innerHeight+1).map(x=>x.t);
        const inf=document.getElementById('info').getBoundingClientRect(),bt=Math.min(...[...document.querySelectorAll('#bottom .bar')].map(e=>e.getBoundingClientRect().top));
        return {ueberlappt:ov,ausserhalb:aus,infoUeber:inf.height>0&&inf.bottom>bt}},al);
      console.log(n,al?'alle':'einzeln',JSON.stringify(r));await p.waitForTimeout(300);await p.screenshot({path:`${out}/e9_${n}_${al?'alle':'einzeln'}.png`})}
    console.log(n,'Fehler:',errs.length?errs:'keine');await p.close()}
  await b.close()})();
