'use strict';
// Liest die CC0-Daten von MakeHuman (Netz, Formen, Skelett, Gewichte). Kein Code von dort, nur die Datendateien.
const fs = require('fs'), path = require('path');
const MH = process.env.MH || '/home/user/ext/mh/makehuman/data';
const P = f => path.join(MH, f);

function netz() {
  const V = [], G = {}; let g = null;
  for (const l of fs.readFileSync(P('3dobjs/base.obj'), 'utf8').split('\n')) {
    if (l[0] === 'v' && l[1] === ' ') V.push(l.slice(2).trim().split(/\s+/).map(Number));
    else if (l[0] === 'g') { g = l.slice(2).trim(); G[g] = G[g] || []; }
    else if (l[0] === 'f' && l[1] === ' ') G[g].push(l.slice(2).trim().split(/\s+/).map(p => parseInt(p, 10) - 1));
  }
  return { V, G };
}
const cache = {};
function ziel(name) {
  if (cache[name]) return cache[name];
  const out = [];
  for (const l of fs.readFileSync(P('targets/' + name + '.target'), 'utf8').split('\n')) {
    if (!l || l[0] === '#') continue;
    const a = l.trim().split(/\s+/); if (a.length === 4) out.push([+a[0], +a[1], +a[2], +a[3]]);
  }
  return (cache[name] = out);
}
function anwenden(V, liste) {
  const N = V.map(p => p.slice());
  for (const [name, w] of liste) for (const [i, x, y, z] of ziel(name)) { N[i][0] += x * w; N[i][1] += y * w; N[i][2] += z * w; }
  return N;
}
const skelett = () => JSON.parse(fs.readFileSync(P('rigs/default.mhskel'), 'utf8'));
const gewichte = () => JSON.parse(fs.readFileSync(P('rigs/default_weights.mhw'), 'utf8')).weights;
module.exports = { netz, ziel, anwenden, skelett, gewichte, MH };
