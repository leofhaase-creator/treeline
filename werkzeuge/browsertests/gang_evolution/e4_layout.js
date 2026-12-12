// Gang-Evolution: Knopf-Lage auf iPad quer (1180×664) und Handy quer (844×390) – Bilder und Überlappungs-Prüfung
const {chromium}=require('playwright');const out=process.argv[2]||'.';
(async()=>{
  const b=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']});
  for(const [w,h,n] of [[1180,664,'ipad'],[844,390,'handy']]){
    const p=await b.newPage({viewport:{width:w,height:h},hasTouch:true});const errs=[];p.on('pageerror',e=>errs.push(e.message));
    await p.goto('http://localhost:8765/test/gang-evolution.html?runde=1&v=3');
    await p.waitForFunction(()=>window.GEVO&&GEVO.bereit,null,{timeout:300000});
    for(const alle of [false,true]){
      await p.evaluate(a=>{GEVO.alle=a;GEVO.zeige()},alle);await p.waitForTimeout(400);
      const ov=await p.evaluate(()=>{const R=[...document.querySelectorAll('button,select')].filter(e=>e.offsetParent).map(e=>[e.textContent.trim()||e.id,e.getBoundingClientRect()]);
        const o=[];for(let i=0;i<R.length;i++)for(let j=i+1;j<R.length;j++){const a=R[i][1],c=R[j][1];if(a.left<c.right-1&&c.left<a.right-1&&a.top<c.bottom-1&&c.top<a.bottom-1)o.push(R[i][0]+'/'+R[j][0])}
        const off=R.filter(([,r])=>r.left<0||r.right>innerWidth||r.bottom>innerHeight||r.top<0).map(x=>x[0]);
        const inf=document.getElementById('info').getBoundingClientRect(),bt=[...document.querySelectorAll('#bottom .bar,#top')].map(e=>e.getBoundingClientRect());
        const infoUeber=document.getElementById('info').offsetParent?bt.some(r=>inf.left<r.right&&r.left<inf.right&&inf.top<r.bottom&&r.top<inf.bottom):false;
        return {ueberlappt:o,ausserhalb:off,infoUeber}});
      await p.screenshot({path:`${out}/e4_${n}_${alle?'alle':'einzeln'}.png`});console.log(n,alle?'alle':'einzeln',JSON.stringify(ov))}
    console.log(n,'Fehler:',errs.length?errs:'keine');await p.close()}
  await b.close()})();
