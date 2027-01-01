// Nur für die Tafel: Die Seite selbst lässt sich auch ohne Internet öffnen.
// Zuerst Netz, sonst Speicher. tafel.json läuft NICHT über diesen Worker
// (den letzten Stand merkt sich die Seite selbst).
'use strict';
var VORSILBE = 'tafel-seite-';
var NAME = VORSILBE + 'v1';
var SEITE = './';
var GEDULD = 4000;

self.addEventListener('install', function (e) {
  e.waitUntil(caches.open(NAME).then(function (c) {
    return c.add(new Request(SEITE, { cache: 'reload' }));
  }).then(function () { return self.skipWaiting(); }));
});

self.addEventListener('activate', function (e) {
  // Gleiche Herkunft wie das Spiel: nur eigene alte Caches löschen.
  e.waitUntil(caches.keys().then(function (alle) {
    return Promise.all(alle.filter(function (n) {
      return n.indexOf(VORSILBE) === 0 && n !== NAME;
    }).map(function (n) { return caches.delete(n); }));
  }).then(function () { return self.clients.claim(); }));
});

self.addEventListener('fetch', function (e) {
  if (e.request.mode !== 'navigate') return;
  var pfad = new URL(e.request.url);
  var basis = new URL(SEITE, self.location.href);
  if (pfad.origin !== basis.origin) return;
  if (pfad.pathname !== basis.pathname && pfad.pathname !== basis.pathname + 'index.html') return;
  function ausSpeicher() {
    return caches.open(NAME).then(function (c) { return c.match(SEITE); });
  }
  var netz = fetch(e.request);
  // Auch eine späte Antwort landet noch im Speicher.
  e.waitUntil(netz.then(function (antwort) {
    if (!antwort.ok) return;
    var kopie = antwort.clone();
    return caches.open(NAME).then(function (c) { return c.put(SEITE, kopie); });
  }).catch(function () {}));
  e.respondWith(new Promise(function (fertig, fehlschlag) {
    // Server antwortet nicht: nach 4 Sekunden die gespeicherte Seite.
    var uhr = setTimeout(function () {
      ausSpeicher().then(function (alt) { if (alt) fertig(alt); });
    }, GEDULD);
    netz.then(function (antwort) {
      clearTimeout(uhr);
      if (antwort.ok) return fertig(antwort);
      ausSpeicher().then(function (alt) { fertig(alt || antwort); }, fehlschlag);
    }, function (fehler) {
      clearTimeout(uhr);
      ausSpeicher().then(function (alt) {
        if (alt) fertig(alt); else fehlschlag(fehler);
      }, fehlschlag);
    });
  }));
});
