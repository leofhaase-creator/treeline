// ===================== Test-Hilfen im Waffenladen – NUR im Testordner test/ =====================
// werkzeuge/testordner.sh baut diesen Text in test/shop.html ein, und zwar ans Ende des Laden-Skripts (im selben Block),
// weil S, save, render, toast und KEY dort gekapselt sind (von außen und aus der Konsole nicht erreichbar – im echten Laden gewollt).
// Im echten Laden gibt es weder 100.000 $ Startgeld noch den Testgeld-Trick (auch nicht mit ?test=1).
if(window.TL_TESTORDNER){
  // Laden ohne Spiel geöffnet und noch kein Stand: 100.000 $ zum Ausprobieren
  try{if(localStorage.getItem(KEY)==null){S.money=100000;save();render()}}catch(e){}
  // 5× schnell auf den Kontostand tippen → +100.000 $
  (()=>{let taps=[];const mEl=document.getElementById('money');if(!mEl)return;mEl.style.cursor='default';
    mEl.addEventListener('click',()=>{const t=Date.now();taps=taps.filter(x=>t-x<2500);taps.push(t);if(taps.length>=5){taps=[];S.money+=100000;save();toast('Testgeld: +100.000 $');render()}})})();
  // Revier (Test): Seilwinde als Zubehör bei den Fahrzeugen (Moor, siehe revier/revier_moor.js). Steht in extras als „winde_<fahrzeug>“.
  if(window.TL_REVIER){const WINDE=[['quad','Quad'],['carry','Carry'],['truck','Truck']],PREIS=REVIER_PREISE.winde,_vv=viewVehicles;
    const BILD='<svg viewBox="0 0 320 170" width="82%"><g stroke="#16181a" stroke-width="2"><rect x="40" y="118" width="240" height="14" rx="3" fill="#33373a"/><rect x="52" y="48" width="44" height="72" rx="6" fill="#a4301f"/><rect x="96" y="40" width="12" height="84" rx="5" fill="#80868a"/><rect x="108" y="56" width="92" height="52" fill="#cfc7b2"/><path d="M119 56v52M130 56v52M141 56v52M152 56v52M163 56v52M174 56v52M185 56v52" stroke="#978f7b" stroke-width="3"/><rect x="200" y="40" width="12" height="84" rx="5" fill="#80868a"/><rect x="212" y="54" width="58" height="56" rx="10" fill="#33373a"/></g><path d="M154 108v26" stroke="#cfc7b2" stroke-width="5"/><path d="M154 132v8a9 9 0 1 1-11 9" fill="none" stroke="#b5321f" stroke-width="6" stroke-linecap="round"/></svg>';
    viewVehicles=function(m){_vv(m);const g=el('div','grid');g.style.marginTop='16px';for(const [id,name] of WINDE){const x='winde_'+id,own=S.extras.includes(x),da=S.vehicles.includes(id),c=el('div','card'+(own?' own':''));const p=el('div','pic');p.style.background='#d9d3c8';p.style.display='grid';p.style.placeItems='center';p.innerHTML=BILD;c.appendChild(p);
        c.appendChild(el('h3',null,'Seilwinde für '+name));c.appendChild(el('div','cal','Zubehör · 40 m Seil · vorne am Fahrzeug'));c.appendChild(el('p','desc','Zieht dein Fahrzeug aus dem Moor: Seil nehmen, an einem Baum oder Pfosten festmachen, Winde an. '+(da||own?'':'Dafür brauchst du zuerst das Fahrzeug ('+name+').')));
        if(da||own)c.appendChild(buyBtnL(null,PREIS,own,()=>{S.money-=PREIS;S.extras.push(x);save();toast('Seilwinde gekauft – sitzt vorne am Fahrzeug');render()}));g.appendChild(c)}m.appendChild(g)}}
}
