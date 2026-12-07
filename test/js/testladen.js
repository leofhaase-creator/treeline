'use strict';
// ===================== Test-Hilfen im Waffenladen – NUR im Testordner test/ =====================
// werkzeuge/testordner.sh kopiert diese Datei nach test/js/ und lädt sie nur in test/shop.html (am Ende).
// Im echten Laden gibt es weder 100.000 $ Startgeld noch den Testgeld-Trick (auch nicht mit ?test=1).
if(!window.TL_TESTORDNER)throw new Error('testladen.js gehört nur in den Testordner');
// Laden ohne Spiel geöffnet und noch kein Stand: 100.000 $ zum Ausprobieren
try{if(localStorage.getItem(KEY)==null){S.money=100000;save();render()}}catch(e){}
// 5× schnell auf den Kontostand tippen → +100.000 $
(()=>{let taps=[];const mEl=document.getElementById('money');if(!mEl)return;mEl.style.cursor='default';
  mEl.addEventListener('click',()=>{const t=Date.now();taps=taps.filter(x=>t-x<2500);taps.push(t);if(taps.length>=5){taps=[];S.money+=100000;save();toast('Testgeld: +100.000 $');render()}})})();
