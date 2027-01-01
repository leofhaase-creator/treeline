// Glaskarte zu einem Eintrag und die Darstellung als Liste (dieselben Einträge).
import { datum, sicher } from './daten.js';
import { symbol } from './symbole.js';

const art = e => ({ dateien: 'datei', notizen: 'notiz', ideen: 'idee', gespraeche: 'gespraech' }[e.insel] || 'eintrag');

export function zeigeKarte(el, d, e, { waehle, zu }) {
  el.hidden = !e;
  if (!e) { el.innerHTML = ''; return; }
  const nb = d.nachbarn.get(e.id).map(id => d.nachId.get(id));
  el.innerHTML = `<header><div><h2>${sicher(e.titel)}</h2><div class="leise">${sicher(d.inselVon.get(e.insel).name)} · ${datum(e.datum)}</div></div>
    <button data-zu aria-label="Schließen">${symbol('zu')}</button></header>
    <div class="rolle"><p>${sicher(e.text)}</p><p class="leise">${nb.length} ${nb.length === 1 ? 'Verbindung' : 'Verbindungen'}</p>
    ${nb.map(n => `<button data-id="${n.id}">${sicher(n.titel)} <span class="leise">· ${sicher(d.inselVon.get(n.insel).name)}</span></button>`).join('')}</div>`;
  el.onclick = ev => {
    const b = ev.target.closest('button');
    if (!b) return;
    if (b.dataset.id) waehle(Number(b.dataset.id)); else zu();
  };
}

export function baueListe(el, d, waehle) {
  let eintraege = [], gezeigt = 0;
  const mehr = () => {
    const teil = eintraege.slice(gezeigt, gezeigt + 120);
    gezeigt += teil.length;
    el.insertAdjacentHTML('beforeend', teil.map(e => `<button class="eintrag" data-id="${e.id}">${symbol(art(e))}<span>${sicher(e.titel)}<small>${sicher(d.inselVon.get(e.insel).name)} · ${sicher(e.text)}</small></span><em>${datum(e.datum)}</em></button>`).join(''));
  };
  el.addEventListener('scroll', () => { if (el.scrollTop + el.clientHeight > el.scrollHeight - 500 && gezeigt < eintraege.length) mehr(); });
  el.addEventListener('click', ev => { const b = ev.target.closest('[data-id]'); if (b) waehle(Number(b.dataset.id)); });
  const neueste = [...d.eintraege].sort((a, b) => b.datum.localeCompare(a.datum) || a.id - b.id);
  return {
    fuelle(treffer, insel) {
      eintraege = (treffer || neueste).filter(e => !insel || e.insel === insel);
      gezeigt = 0; el.scrollTop = 0;
      el.innerHTML = eintraege.length ? '' : '<p class="leise">Nichts gefunden.</p>';
      mehr();
    },
  };
}
