// Orbit: Kern, sechs Glaskugeln mit Ästen zu ihren Aufgaben, außen ein unterbrochener Ring. Ring-Ansicht mit drei Kreisen.
import { sicher } from './daten.js';
import { pfad } from './symbole.js';

const NS = 'http://www.w3.org/2000/svg';
const pol = (cx, cy, rx, ry, w) => [cx + rx * Math.cos(w), cy + ry * Math.sin(w)];
const kurz = (t, n) => t.length > n ? t.slice(0, n - 1) + '…' : t;
const WORT = { offen: 'wartet', laeuft: 'läuft', fertig: 'fertig' };

export function baueOrbit(el, d, { zustand, oeffneEintrag }) {
  el.innerHTML = `<div class="feld"><div class="o-knoepfe"><button class="pille" data-k="zurueck" hidden>Alle Bereiche</button><button class="pille" data-k="ring" hidden>Ring-Ansicht</button></div><svg class="raum" role="group" aria-label="Orbit"></svg></div><div class="legende"></div>`;
  const feld = el.querySelector('.feld'), svg = el.querySelector('svg'), legende = el.querySelector('.legende');
  const [bZurueck, bRing] = el.querySelectorAll('.o-knoepfe button');
  let offen = null, ring = false, W = 0, H = 0;

  const eintraegeVon = b => d.inselVon.get(b.id)?.eintraege || [];
  const aufgabenVon = b => zustand.aufgaben.filter(a => a.bereich === b.id);
  const anzahl = b => aufgabenVon(b).length + eintraegeVon(b).length;

  const verlaeufe = () => `<defs>${d.bereiche.map(b => `<radialGradient id="g-${b.id}" cx="35%" cy="30%" r="75%"><stop offset="0" stop-color="#fff" stop-opacity=".75"/><stop offset=".25" stop-color="${b.farbe}" stop-opacity=".8"/><stop offset="1" stop-color="${b.farbe}" stop-opacity=".22"/></radialGradient>`).join('')}
    <radialGradient id="g-kern"><stop offset="0" stop-color="#fff"/><stop offset=".25" stop-color="#fff" stop-opacity=".7"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></radialGradient></defs>`;
  const kugel = (b, x, y, r) => `<circle class="ball" cx="${x}" cy="${y}" r="${r}" fill="url(#g-${b.id})" stroke="${b.farbe}" stroke-opacity=".8"/><ellipse cx="${x - r * .25}" cy="${y - r * .42}" rx="${r * .42}" ry="${r * .22}" fill="#fff" opacity=".25"/>`;
  const ast = (x0, y0, x1, y1, farbe, bieg) => {
    const mx = (x0 + x1) / 2 - (y1 - y0) * bieg, my = (y0 + y1) / 2 + (x1 - x0) * bieg;
    return `<path d="M${x0} ${y0} Q${mx} ${my} ${x1} ${y1}" fill="none" stroke="${farbe}" stroke-opacity=".65" stroke-width="1"/>`;
  };
  const text = (t, x, y, k = '', anker = 'middle') => `<text x="${x}" y="${y}" class="${k}" text-anchor="${anker}">${sicher(t)}</text>`;

  function alle() {
    const breit = W >= 760 && H >= 400;
    const cx = W / 2, cy = H / 2;
    // Breit: Beschriftung außen neben dem Ring. Schmal: nur Name und Anzahl, der Satz steht unten.
    const Ry = Math.max(90, breit ? Math.min(H / 2 - 26, 330) : H / 2 - 30);
    const Rx = Math.max(100, breit ? Math.min(W / 2 - 232, Ry * 1.25) : W / 2 - 14);
    const ax = Rx * (breit ? .56 : .6), ay = Ry * (breit ? .56 : .66), r = Math.max(19, Math.min(34, Math.min(Rx, Ry) * .13));
    let s = verlaeufe();
    let namen = '';
    d.bereiche.forEach((b, i) => {
      const w = -Math.PI / 2 + i * Math.PI / 3 + (breit ? Math.PI / 6 : 0);
      const [x, y] = pol(cx, cy, ax, ay, w);
      const bogen = [...Array(17)].map((_, k) => pol(cx, cy, Rx, Ry, w - .42 + k * .84 / 16).join(' ')).join(' L');
      s += `<path d="M${bogen}" fill="none" stroke="${b.farbe}" stroke-opacity=".7" stroke-width="1.5"/>`;
      s += ast(cx, cy, x, y, b.farbe, .18);
      const liste = aufgabenVon(b);
      liste.forEach((a, k) => {
        const f = liste.length > 1 ? k / (liste.length - 1) - .5 : 0, q = w + f * .85;
        const weit = (k % 2 ? .86 : .78);
        const [tx, ty] = pol(cx, cy, Rx * weit, Ry * weit, q);
        s += ast(x, y, tx, ty, b.farbe, f * .35) + `<circle cx="${tx}" cy="${ty}" r="3" fill="${a.status === 'fertig' ? 'none' : b.farbe}" stroke="${b.farbe}"><title>${sicher(a.titel)}</title></circle>`;
      });
      let t;
      if (breit) {
        const [lx, ly] = pol(cx, cy, Rx + 14, Ry + 14, w), re = Math.cos(w) > .3, li = Math.cos(w) < -.3, anker = re ? 'start' : li ? 'end' : 'middle';
        const schraeg = (re || li) && Math.abs(Math.sin(w)) > .3;
        const xx = schraeg ? cx + Math.sign(Math.cos(w)) * (Rx * .82 + 10) : lx;
        const yy = schraeg ? ly - 10 : ly - 6;
        t = text(b.name, xx, yy, 'kopf', anker) + text(`${anzahl(b)} Einträge und Aufgaben`, xx, yy + 17, 'leise', anker) + text(b.stand, xx, yy + 34, 'leise', anker);
      } else {
        // Schmal steht die Beschriftung unter der Kugel, nur bei der untersten darüber (außen liegen dort die Äste).
        const yy = Math.sin(w) < .9 ? y + r + 16 : y - r - 22;
        const xx = Math.max(52, Math.min(W - 52, x));
        t = text(b.name, xx, yy, 'kopf') + text(String(anzahl(b)), xx, yy + 16, 'leise');
      }
      namen += `<g class="tipp" tabindex="0" role="button" aria-label="${sicher(b.name)} öffnen" data-b="${b.id}">${kugel(b, x, y, r)}<circle cx="${x}" cy="${y}" r="${Math.max(r + 6, 24)}" fill="transparent"/>${t}</g>`;
    });
    s += `<circle cx="${cx}" cy="${cy}" r="46" fill="url(#g-kern)" opacity=".8"/><circle cx="${cx}" cy="${cy}" r="9" fill="#fff"/>${namen}`;
    return s;
  }

  function einzeln(b) {
    const cx = W / 2, cy = H / 2 + 14, r = Math.min(52, W * .11);
    const liste = aufgabenVon(b), Rx = Math.min(W / 2 - 78, 300), Ry = Math.min(H / 2 - 62, 250);
    let s = verlaeufe();
    liste.forEach((a, k) => {
      const q = -Math.PI / 2 + (k + .5) * 2 * Math.PI / liste.length;
      const [x, y] = pol(cx, cy, Math.max(70, Rx), Math.max(80, Ry), q);
      const weg = Math.hypot(x - cx, y - cy), von = [cx + (x - cx) / weg * r, cy + (y - cy) / weg * r];
      s += ast(von[0], von[1], x, y, b.farbe, .08) + `<circle cx="${x}" cy="${y}" r="5" fill="${a.status === 'fertig' ? 'none' : b.farbe}" stroke="${b.farbe}" stroke-width="1.5"/>`;
      const name = kurz(a.titel, W < 500 ? 22 : 34), unten = Math.sin(q) > 0;
      const yy = unten ? y + 20 : y - 24;
      s += text(name, Math.max(76, Math.min(W - 76, x)), yy) + text(WORT[a.status], Math.max(76, Math.min(W - 76, x)), yy + 16, 'leise');
    });
    return s + `<g>${kugel(b, cx, cy, r)}</g>` + text(b.name, cx, cy + r + 20, 'kopf') + text(`${anzahl(b)} gesamt`, cx, cy + r + 36, 'leise');
  }

  function kreise(b) {
    const cx = W / 2, cy = H / 2 + 4, aussen = Math.max(100, Math.min(W / 2 - 26, H / 2 - 74, 280));
    const teile = [...aufgabenVon(b).map(a => ({ s: 'aufgabe', t: a.titel })), ...eintraegeVon(b).slice(0, 60).map(e => ({ s: { ideen: 'idee' }[e.insel] || ['eintrag', 'notiz', 'datei', 'gespraech'][e.id % 4], t: e.titel, id: e.id }))];
    let s = verlaeufe(), nr = 0;
    [.46, .73, 1].forEach((f, ringNr) => {
      const r = aussen * f, n = Math.max(3, Math.min(Math.floor(2 * Math.PI * r / 46), Math.round(teile.length * [.2, .33, .47][ringNr])));
      let g = `<circle cx="${cx}" cy="${cy}" r="${r}" fill="none" stroke="#fff" stroke-opacity=".12"/>`;
      for (let k = 0; k < n && nr < teile.length; k++, nr++) {
        const [x, y] = pol(cx, cy, r, r, k * 2 * Math.PI / n), e = teile[nr];
        g += `<g class="tipp" tabindex="0" role="button" aria-label="${sicher(e.t)}" data-t="${nr}"><circle cx="${x}" cy="${y}" r="22" fill="transparent"/><g class="gegen"><circle cx="${x}" cy="${y}" r="16" fill="rgba(10,12,22,.75)" stroke="${b.farbe}" stroke-opacity=".7"/>
          <g transform="translate(${x - 10} ${y - 10}) scale(.833)" fill="none" stroke="#ece9e2" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round">${pfad(e.s)}</g></g></g>`;
      }
      s += `<g class="dreht${ringNr === 1 ? ' zurueck' : ''}" style="transform-origin:${cx}px ${cy}px">${g}</g>`;
    });
    svg.teile = teile;
    return s + `<g>${kugel(b, cx, cy, Math.min(40, aussen * .24))}</g>` + `<g class="tipp" data-info>${text(b.name, cx, H - 30, 'kopf')}${text('Symbol antippen für den Namen', cx, H - 12, 'leise')}</g>`;
  }

  function zeichne() {
    W = feld.clientWidth; H = feld.clientHeight;
    if (!W || !H) return;
    const b = d.bereiche.find(x => x.id === offen);
    bZurueck.hidden = bRing.hidden = !b;
    bRing.textContent = ring ? 'Ast-Ansicht' : 'Ring-Ansicht';
    const schmal = !(W >= 760 && el.clientHeight >= 400);
    legende.hidden = !!b || !schmal;
    if (legende.hidden !== !legende.dataset.an) { legende.dataset.an = legende.hidden ? '' : '1'; W = feld.clientWidth; H = feld.clientHeight; }
    legende.innerHTML = d.bereiche.map(x => `<button data-b="${x.id}"><i style="background:${x.farbe}"></i><span>${sicher(x.name)} · ${anzahl(x)} <span class="leise">– ${sicher(x.stand)}</span></span></button>`).join('');
    H = feld.clientHeight;
    svg.setAttribute('viewBox', `0 0 ${W} ${H}`);
    svg.innerHTML = !b ? alle() : ring ? kreise(b) : einzeln(b);
  }

  function tippe(ev) {
    const k = ev.target.closest('[data-k]')?.dataset.k;
    if (k === 'zurueck') { offen = null; ring = false; return zeichne(); }
    if (k === 'ring') { ring = !ring; return zeichne(); }
    const b = ev.target.closest('[data-b]');
    if (b) { offen = b.dataset.b; ring = false; return zeichne(); }
    const t = ev.target.closest('[data-t]');
    if (!t) return;
    const e = svg.teile[t.dataset.t], zeilen = svg.querySelectorAll('[data-info] text');
    zeilen[0].textContent = kurz(e.t, 44);
    zeilen[1].textContent = e.id === undefined ? 'Aufgabe' : 'Nochmal antippen: in der Karte zeigen';
    if (e.id !== undefined && svg.gewaehlt === e.id) oeffneEintrag(e.id);
    svg.gewaehlt = e.id;
  }
  el.addEventListener('click', tippe);
  el.addEventListener('keydown', ev => { if (ev.key === 'Enter' && ev.target.closest('.tipp')) tippe(ev); });
  new ResizeObserver(() => { if (!el.hidden) zeichne(); }).observe(el);
  return { zeichne };
}
