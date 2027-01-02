// Tafel: drei Spalten. Karten am Griff (Finger) oder überall (Maus) ziehen; Stand bleibt auf dem Gerät.
import { sicher } from './daten.js';
import { symbol } from './symbole.js';

const SPALTEN = [['offen', 'Offen'], ['laeuft', 'Läuft'], ['fertig', 'Fertig']];

export function baueTafel(el, d, zustand) {
  const name = id => d.bereiche.find(b => b.id === id)?.name || id;
  function zeichne() {
    el.innerHTML = SPALTEN.map(([s, t]) => {
      const liste = zustand.aufgaben.filter(a => a.status === s);
      return `<div class="spalte" data-s="${s}"><h3>${t}<span>${liste.length}</span></h3><div class="stapel">${liste.map(a =>
        `<div class="zettel" data-id="${a.id}"><span class="griff" aria-label="Ziehen">${symbol('griff')}</span><span>${sicher(a.titel)}<small>${sicher(name(a.bereich))}</small></span></div>`).join('')}</div></div>`;
    }).join('');
  }
  let zug = null;
  const ende = fallen => {
    if (!zug) return;
    const { karte, geist, spalte, vor, uhr } = zug;
    zug = null;
    cancelAnimationFrame(uhr);
    geist.remove(); karte.classList.remove('weg');
    el.querySelectorAll('.ziel').forEach(x => x.classList.remove('ziel'));
    if (fallen && spalte) zustand.verschiebe(karte.dataset.id, spalte.dataset.s, vor);
    zeichne();
  };
  function finde() {
    const { x, y } = zug;
    const unter = document.elementFromPoint(x, y);
    zug.spalte = unter?.closest('.spalte');
    zug.vor = [...(zug.spalte?.querySelectorAll('.zettel:not(.weg)') || [])].find(k => { const r = k.getBoundingClientRect(); return y < r.top + r.height / 2; })?.dataset.id;
    el.querySelectorAll('.spalte').forEach(s => s.classList.toggle('ziel', s === zug.spalte));
  }
  function rolle() {
    if (!zug) return;
    const st = zug.spalte?.querySelector('.stapel');
    if (st) {
      const r = st.getBoundingClientRect();
      if (zug.y < r.top + 24) st.scrollTop -= 6; else if (zug.y > r.bottom - 24) st.scrollTop += 6;
    }
    zug.uhr = requestAnimationFrame(rolle);
  }
  el.addEventListener('pointerdown', ev => {
    const karte = ev.target.closest('.zettel');
    if (!karte || zug || (ev.pointerType !== 'mouse' && !ev.target.closest('.griff'))) return;
    ev.preventDefault();
    const r = karte.getBoundingClientRect(), geist = karte.cloneNode(true);
    geist.classList.add('geist');
    Object.assign(geist.style, { width: r.width + 'px', left: r.left + 'px', top: r.top + 'px' });
    document.body.append(geist); karte.classList.add('weg');
    zug = { karte, geist, dx: ev.clientX - r.left, dy: ev.clientY - r.top, x: ev.clientX, y: ev.clientY, zeiger: ev.pointerId };
    finde(); rolle();
  });
  addEventListener('pointermove', ev => {
    if (!zug || ev.pointerId !== zug.zeiger) return;
    zug.x = ev.clientX; zug.y = ev.clientY;
    Object.assign(zug.geist.style, { left: ev.clientX - zug.dx + 'px', top: ev.clientY - zug.dy + 'px' });
    finde();
  });
  addEventListener('pointerup', ev => { if (ev.pointerId === zug?.zeiger) ende(true); });
  addEventListener('pointercancel', ev => { if (ev.pointerId === zug?.zeiger) ende(false); });
  return { zeichne };
}
