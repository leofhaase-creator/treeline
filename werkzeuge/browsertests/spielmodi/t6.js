require('./h.js')(async pg=>{
  await pg.goto('http://localhost:8000/index.html?server=aus');
  await pg.until('document.getElementById("tlGate").classList.contains("on")',200);
  console.log('echt:',await pg.evaluate('JSON.stringify({testBtn:!!document.getElementById("tlmTestBtn"),testMenu:!!document.getElementById("tlmTest"),kanal:window.TL_TESTKANAL||null,txt:document.getElementById("tlBox").innerText.slice(0,60)})'));
});
