# Testordner im Testbrowser starten (Freie Jagd, ohne Anmeldung) – wie werkzeuge/browsertests/update/u.js, aber in Python.
import asyncio
from pw import session
async def spiel(pg):
    await pg.goto('http://tl.test/test/index.html',timeout=180000)
    await pg.wait_for_function('document.getElementById("tlmFrei")||(typeof started!=="undefined"&&started)',timeout=400000,polling=500);await pg.wait_for_timeout(800)
    await pg.evaluate('(()=>{const f=document.getElementById("tlmFrei");f&&f.click();setTimeout(()=>{const d=document.getElementById("tlmDo");d&&d.click()},300)})()')
    await pg.wait_for_function('started&&SAVE.gateDone&&HS.ready&&GLBA.ready',timeout=900000,polling=1000);await pg.wait_for_timeout(2500)
    await pg.evaluate('(()=>{const n=document.getElementById("tlNewsOk");if(n&&document.getElementById("tlNews").classList.contains("on"))n.click()})()')
async def draussen(pg,kanzel=1):
    await pg.evaluate(f'paused=false;if(LODGE.in&&typeof lodgeLeave==="function")lodgeLeave();ISLE.cur={kanzel};ISLE.arrive=null;isleSetup();hsSeat&&hsSeat()');await pg.wait_for_timeout(3000)
