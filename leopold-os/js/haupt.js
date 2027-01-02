// Verbindet Daten, Menü und Ansichten. Inhalte kommen nur aus daten/beispiel.json.
import { ladeDaten, suche, datum, sicher } from './daten.js';
import { symbol } from './symbole.js';
import { lies, merke } from './speicher.js';
import { baueZustand } from './zustand.js';
import { baueGedaechtnis } from './gedaechtnis.js';
import { zeigeKarte, baueListe } from './karte.js';
import { baueOrbit } from './orbit.js';
import { baueTafel } from './tafel.js';

const $ = s => document.querySelector(s);
const $$ = s => [...document.querySelectorAll(s)];
const MENUE = [['uebersicht', 'Übersicht'], ['gedaechtnis', 'Gedächtnis'], ['orbit', 'Orbit'], ['aufgaben', 'Aufgaben'], ['ideen', 'Ideen'], ['einstellungen', 'Einstellungen']];
const ruhig = matchMedia('(prefers-reduced-motion: reduce)').matches;
const WORT = { offen: 'wartet', laeuft: 'läuft', fertig: 'fertig' };

const d = await ladeDaten().catch(err => {
  document.getElementById('buehne').innerHTML = '<p style="padding:20px">Die Inhalte konnten nicht geladen werden. Bitte lade die Seite neu.</p>';
  throw err;
});
const zustand = baueZustand(d);
let seite = 'uebersicht', ansicht = 'gedaechtnis', darstellung = 'karte', fokusInsel = null, treffer = null;

// ---------- Hintergrund ----------
const ebenen = $$('#hintergrund div');
let ebene = 0, bg = d.hintergruende.find(h => h.id === lies('hintergrund')) || d.hintergruende[0];
function setzeHintergrund(h) {
  bg = h; merke('hintergrund', h.id);
  ebene = 1 - ebene;
  ebenen[ebene].style.backgroundImage = `url("${h.datei}")`;
  ebenen[ebene].style.backgroundPosition = h.ausschnitt || 'center';
  ebenen[ebene].classList.add('an'); ebenen[1 - ebene].classList.remove('an');
  document.body.classList.toggle('kuehl', h.stimmung === 'kuehl');
  document.body.classList.toggle('warm', h.stimmung !== 'kuehl');
  gedaechtnis?.stimmung(h.stimmung);
}

// ---------- Menü ----------
$$('[data-symbol]').forEach(e => e.insertAdjacentHTML('afterbegin', symbol(e.dataset.symbol)));
$('.marke').innerHTML = symbol('logo') + 'Leopold OS';
$('#menue').innerHTML = MENUE.map(([id, t]) => `<button data-seite="${id}">${symbol(id)}<span>${t}</span></button>`).join('');
const balken = () => d.auslastung.map(a => `<div class="balken"><div><span>${sicher(a.name)}</span><span>${Math.round(a.wert * 100)} %</span></div><i><b style="width:${a.wert * 100}%"></b></i></div>`).join('');
$('#seite .auslastung').innerHTML = balken();
$('#zahlen').innerHTML = `<b>${d.eintraege.length.toLocaleString('de')}</b> Einträge · <b>${d.verbindungen.length.toLocaleString('de')}</b> Verbindungen`;

function projektKarten() {
  $('#projekte').innerHTML = d.projekte.map(id => {
    const b = d.bereiche.find(x => x.id === id), liste = zustand.aufgaben.filter(a => a.bereich === id);
    // Zwei Aufgaben: was läuft zuerst, dann was wartet, dann Fertiges.
    const zwei = [...liste].sort((a, c) => ['laeuft', 'offen', 'fertig'].indexOf(a.status) - ['laeuft', 'offen', 'fertig'].indexOf(c.status)).slice(0, 2);
    return `<button class="projekt" data-projekt="${id}"><h2>${sicher(b.name)}<span>${liste.filter(a => a.status === 'fertig').length}/${liste.length} fertig</span></h2>
      ${zwei.map(a => `<div class="zeile"><span>${sicher(a.titel)}</span><em class="status ${a.status}">${WORT[a.status]}</em></div>`).join('')}</button>`;
  }).join('');
}

// ---------- Gedächtnis ----------
const karte = $('#karte');
let gedaechtnis = null;
const liste = baueListe($('#liste'), d, id => zeigeEintrag(id));
const schliesse = () => { gedaechtnis ? gedaechtnis.abwaehlen() : karteZu(); };
function karteZu() { zeigeKarte(karte, d, null, {}); }
function karteZeigen(e) {
  zeigeKarte(karte, d, e, { waehle: id => zeigeEintrag(id), zu: schliesse });
  gedaechtnis?.neuMessen();
}
try {
  gedaechtnis = baueGedaechtnis({
    canvas: $('#scheibe'), schilder: $('#schilder'), kern: $('#kern'), daten: d, ruhig,
    melde: {
      fokus(insel, nr, n) {
        fokusInsel = insel?.id || null;
        $('#inselname').textContent = insel ? `${insel.name} ${nr + 1}/${n}` : 'Alle Inseln';
        requestAnimationFrame(() => gedaechtnis.neuMessen());
      },
      auswahl: e => karteZeigen(e),
      zoom: p => { $('#zoom').textContent = p + ' %'; },
      verloren(ja) { const t = $('#treffer'); t.hidden = !ja; t.textContent = ja ? 'Darstellung wird neu aufgebaut …' : ''; },
    },
  });
  gedaechtnis.drehen(lies('drehen', true));
} catch (err) {
  console.warn('3D nicht verfügbar:', err.message);
  darstellung = 'liste';
}

function setzeDarstellung(x) {
  darstellung = gedaechtnis ? x : 'liste';
  const l = darstellung === 'liste';
  $('#liste').hidden = !l;
  for (const s of ['#scheibe', '#schilder', '#kern', '#steuerleiste']) $(s).style.visibility = l ? 'hidden' : '';
  $$('#darstellung button').forEach(b => b.classList.toggle('an', b.dataset.d === darstellung));
  if (l) liste.fuelle(treffer);
  gedaechtnis?.aktiv(!l && !$('#v-gedaechtnis').hidden);
}

function zeigeEintrag(id) {
  if (ansicht !== 'gedaechtnis' || !['uebersicht', 'gedaechtnis'].includes(seite)) geheZu('gedaechtnis');
  if (darstellung === 'karte') gedaechtnis.zeige(id);
  else karteZeigen(d.nachId.get(id));
}

// ---------- Suche ----------
function sucheNach(frage) {
  treffer = frage.trim() ? suche(d, frage) : null;
  const t = $('#treffer');
  t.hidden = !treffer;
  if (treffer) t.textContent = treffer.length ? `${treffer.length} Treffer` : 'Nichts gefunden';
  gedaechtnis?.setzeTreffer(treffer);
  if (darstellung === 'liste') liste.fuelle(treffer);
  gedaechtnis?.neuMessen();
  return treffer || [];
}
$('#suchfeld').addEventListener('input', ev => {
  if (ansicht !== 'gedaechtnis' || !['uebersicht', 'gedaechtnis'].includes(seite)) geheZu('gedaechtnis');
  if (ev.target.value.trim()) { gedaechtnis?.fokus(null); }
  sucheNach(ev.target.value);
});
$('#suchfeld').addEventListener('keydown', ev => {
  if (ev.key !== 'Enter') return;
  ev.target.blur();
  if (treffer?.length) zeigeEintrag(treffer[0].id);
});

// ---------- Frag mich ----------
const frage = $('#frage');
const frageZu = () => { frage.hidden = true; $('#antwort').textContent = ''; gedaechtnis?.neuMessen(); };
$('#kern').addEventListener('click', () => { frage.hidden = false; gedaechtnis?.abwaehlen(); gedaechtnis?.neuMessen(); $('#fragefeld').focus(); });
$('#frage-zu').addEventListener('click', () => { frageZu(); $('#fragefeld').value = ''; $('#suchfeld').value = ''; sucheNach(''); });
frage.addEventListener('submit', ev => {
  ev.preventDefault();
  const text = $('#fragefeld').value;
  if (!text.trim()) return;
  $('#suchfeld').value = text;
  const funde = sucheNach(text);
  $('#fragefeld').blur();
  if (!funde.length) { $('#antwort').textContent = 'Nichts in den Beispieldaten gefunden.'; return; }
  frageZu();
  zeigeEintrag(funde[0].id);
});

// ---------- Orbit und Tafel ----------
const orbit = baueOrbit($('#v-orbit'), d, { zustand, oeffneEintrag: id => zeigeEintrag(id) });
const tafel = baueTafel($('#v-tafel'), d, zustand);

// ---------- Textseiten ----------
const bereichName = id => d.bereiche.find(b => b.id === id)?.name || id;
function seiteAufgaben() {
  $('#v-aufgaben').innerHTML = d.bereiche.map(b => `<div class="block"><h2>${sicher(b.name)}</h2>${zustand.aufgaben.filter(a => a.bereich === b.id)
    .map(a => `<div class="zeile"><span>${sicher(a.titel)}</span><em class="status ${a.status}">${WORT[a.status]}</em></div>`).join('')}</div>`).join('') +
    '<p class="leise">Den Status änderst du in der Tafel.</p>';
}
function seiteIdeen() {
  const ideen = [...(d.inselVon.get('ideen')?.eintraege || [])].sort((a, b) => b.datum.localeCompare(a.datum));
  $('#v-ideen').innerHTML = `<div class="block"><h2>Ideen (${ideen.length})</h2>${ideen.map(e => `<button class="eintrag" data-id="${e.id}">${symbol('idee')}<span>${sicher(e.titel)}<small>${sicher(e.text)}</small></span><em>${datum(e.datum)}</em></button>`).join('')}</div>`;
}
$('#v-ideen').addEventListener('click', ev => { const b = ev.target.closest('[data-id]'); if (b) zeigeEintrag(Number(b.dataset.id)); });
function seiteEinstellungen() {
  const drehen = lies('drehen', true);
  $('#v-einstellungen').innerHTML = `<div class="block"><h2>Hintergrund</h2><div class="wahl">${d.hintergruende.map(h => `<button data-bg="${h.id}" class="${h === bg ? 'an' : ''}">${sicher(h.name)}</button>`).join('')}</div></div>
    <div class="block"><h2>Karte in Ruhe drehen</h2><div class="wahl"><button data-drehen="1" class="${drehen ? 'an' : ''}">An</button><button data-drehen="0" class="${drehen ? '' : 'an'}">Aus</button></div></div>
    <div class="block"><h2>Tafel</h2><p class="leise">Verschobene Karten bleiben nur auf diesem Gerät.</p><div class="wahl"><button data-zurueck>Tafel zurücksetzen</button></div></div>
    <div class="block"><h2>Auslastung</h2><div class="auslastung">${balken()}</div></div>
    <p class="leise">Alle Inhalte sind erfundene Beispieldaten.</p>`;
}
$('#v-einstellungen').addEventListener('click', ev => {
  const b = ev.target.closest('button');
  if (!b) return;
  if (b.dataset.bg) setzeHintergrund(d.hintergruende.find(h => h.id === b.dataset.bg));
  else if (b.dataset.drehen) { merke('drehen', b.dataset.drehen === '1'); gedaechtnis?.drehen(b.dataset.drehen === '1'); }
  else if ('zurueck' in b.dataset) zustand.zuruecksetzen();
  seiteEinstellungen();
});

// ---------- Wechseln ----------
function geheZu(neu) {
  if (neu === 'gedaechtnis' || neu === 'orbit') { seite = neu; ansicht = neu; }
  else { seite = neu; if (neu === 'uebersicht') ansicht = 'gedaechtnis'; }
  zeige();
}
function zeige() {
  const text = ['aufgaben', 'ideen', 'einstellungen'].includes(seite);
  const sicht = text ? seite : ansicht;
  document.body.classList.toggle('ohne-karten', seite !== 'uebersicht');
  $('#leiste').hidden = text;
  document.body.classList.toggle('tafel-an', sicht === 'tafel');
  $$('.ansicht').forEach(s => { s.hidden = s.id !== 'v-' + sicht; });
  $$('#menue button').forEach(b => b.classList.toggle('an', b.dataset.seite === seite));
  $$('#umschalter button').forEach(b => b.classList.toggle('an', b.dataset.ansicht === ansicht));
  if (sicht !== 'gedaechtnis') frageZu();
  ({ orbit: () => orbit.zeichne(), tafel: () => tafel.zeichne(), aufgaben: seiteAufgaben, ideen: seiteIdeen, einstellungen: seiteEinstellungen })[sicht]?.();
  gedaechtnis?.aktiv(sicht === 'gedaechtnis' && darstellung === 'karte');
}
$('#menue').addEventListener('click', ev => { const b = ev.target.closest('[data-seite]'); if (b) geheZu(b.dataset.seite); });
$('#umschalter').addEventListener('click', ev => {
  const b = ev.target.closest('[data-ansicht]');
  if (!b) return;
  ansicht = b.dataset.ansicht;
  if (seite === 'gedaechtnis' || seite === 'orbit') seite = ansicht === 'tafel' ? 'uebersicht' : ansicht;
  zeige();
});
$('#projekte').addEventListener('click', ev => {
  const b = ev.target.closest('[data-projekt]');
  if (!b || !gedaechtnis) return;
  ansicht = 'gedaechtnis'; zeige(); setzeDarstellung('karte');
  gedaechtnis.fokus(d.inseln.findIndex(i => i.id === b.dataset.projekt));
});
$('#darstellung').addEventListener('click', ev => { const b = ev.target.closest('[data-d]'); if (b) { karteZu(); gedaechtnis?.abwaehlen(); setzeDarstellung(b.dataset.d); } });
$('#b-uebersicht').addEventListener('click', () => gedaechtnis?.fokus(null));
$('#b-zurueck').addEventListener('click', () => gedaechtnis?.schritt(-1));
$('#b-vor').addEventListener('click', () => gedaechtnis?.schritt(1));
addEventListener('keydown', ev => { if (ev.key === 'Escape') { frageZu(); schliesse(); } });
document.addEventListener('gesturestart', ev => ev.preventDefault());

zustand.beiAenderung(() => projektKarten());
projektKarten();
setzeHintergrund(bg);
zeige();
setzeDarstellung(darstellung);
window.leopold = { gedaechtnis, daten: d }; // für die Prüfung
