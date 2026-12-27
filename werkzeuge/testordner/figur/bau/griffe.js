'use strict';
// Griffe aus den vorhandenen Armen (models/arms.json): Handgelenk und Fingerpunkte je Waffe, im Raum der Waffe.
const fs = require('fs'), path = require('path');
global.self = global; global.window = global;
const wurzel = path.join(__dirname, '../../../..');
const THREE = require(path.join(wurzel, 'lib/three.min.js'));
const a = JSON.parse(fs.readFileSync(path.join(wurzel, 'models/arms.json')));
const bones = a.joints.map(n => { const b = new THREE.Bone(); b.name = n; return b; });
a.parent.forEach((p, k) => { if (p >= 0) bones[p].add(bones[k]); });
const F = { thumb: 'thumb', point: 'point', middle: 'middle', ring: 'ring', pink: 'pink' }, aus = {};
for (const [id, G] of Object.entries(a.guns)) {
  bones.forEach((b, k) => { const d = G.idle[k]; b.position.fromArray(d[0]); b.quaternion.fromArray(d[1]); b.scale.fromArray(d[2]); });
  const rig = new THREE.Group(); rig.matrixAutoUpdate = false; rig.matrix.fromArray(G.T);
  const root = new THREE.Group(); root.matrixAutoUpdate = false; root.matrix.fromArray(a.root); rig.add(root);
  a.parent.forEach((p, k) => { if (p < 0) root.add(bones[k]); });
  rig.updateMatrixWorld(true);
  const pos = b => new THREE.Vector3().setFromMatrixPosition(b.matrixWorld).toArray().map(v => +v.toFixed(4));
  aus[id] = {};
  for (const s of ['L', 'R']) {
    const w = bones.find(b => b.name.startsWith(s + '_wrist'));
    const f = Object.values(F).map(n => { let b = bones.find(x => x.name.startsWith(s + '_' + n + '1')); const l = []; while (b) { l.push(pos(b)); b = b.children[0]; } return l; });
    aus[id][s] = { w: pos(w), f };
    bones.splice(0, 0); // Reihenfolge bleibt
  }
}
fs.writeFileSync(path.join(wurzel, 'test/figur/daten/griffe.json'), JSON.stringify(aus));
console.log(JSON.stringify(aus.r308));
