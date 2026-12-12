// Testhelfer Liste 3: wie Bauen/Fahrzeuge (Testordner, Freie Jagd, an der Lodge)
const {W,spiel,lodge}=require('../fahrzeuge/f.js');
const sichtbar=id=>`(()=>{const e=document.getElementById('${id}');if(!e)return 'fehlt';const c=getComputedStyle(e);return c.display==='none'?'aus(display)':c.visibility==='hidden'?'aus':'an'})()`;
module.exports={W,spiel,lodge,sichtbar};
