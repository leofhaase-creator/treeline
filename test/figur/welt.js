'use strict';
// Schauplätze der Testseite: Hütte mit Spiegel, Wiese mit Weg und Hang, Wald mit Quad, Wild-Blick.
const FIGUR_WELT = (() => {
  const V = (x, y, z) => new THREE.Vector3(x, y, z), lin = c => new THREE.Color(c).convertSRGBToLinear();
  const zufall = seed => () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
  function leinwand(w, h, male) { const c = document.createElement('canvas'); c.width = w; c.height = h; male(c.getContext('2d'), w, h); const t = new THREE.CanvasTexture(c); t.encoding = THREE.sRGBEncoding; t.wrapS = t.wrapT = THREE.RepeatWrapping; t.anisotropy = 4; return t; }
  const bretter = (grund, fuge, n, seed, quer) => leinwand(512, 512, (g, w, h) => {
    const r = zufall(seed); g.fillStyle = grund; g.fillRect(0, 0, w, h);
    for (let i = 0; i < n; i++) {
      const x = i * w / n; g.fillStyle = `rgba(${r() < .5 ? '0,0,0' : '255,220,170'},${r() * .12})`; g.fillRect(x, 0, w / n, h);
      for (let k = 0; k < 60; k++) { g.strokeStyle = `rgba(30,15,5,${.05 + r() * .12})`; g.lineWidth = .6 + r() * 1.6; g.beginPath(); let px = x + r() * w / n; const y0 = r() * h, l = 40 + r() * 200; g.moveTo(px, y0); for (let y = y0; y < y0 + l; y += 20) { px += (r() - .5) * 2.5; g.lineTo(px, y); } g.stroke(); }
      if (r() < .7) { const y = r() * h, ax = x + 8 + r() * (w / n - 16); g.fillStyle = 'rgba(40,20,8,.55)'; g.beginPath(); g.ellipse(ax, y, 3 + r() * 5, 6 + r() * 9, 0, 0, 7); g.fill(); }
      g.fillStyle = fuge; g.fillRect(x, 0, 3, h);
    }
  });
  const mat = (o) => new THREE.MeshStandardMaterial(Object.assign({ roughness: .9, metalness: 0 }, o));
  function kasten(S, w, h, d, m, x, y, z, ry) { const o = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), m); o.position.set(x, y, z); o.rotation.y = ry || 0; o.castShadow = o.receiveShadow = true; S.add(o); return o; }
  function licht(S, sonne, st, hOben, hUnten, hst, weite) {
    const h = new THREE.HemisphereLight(hOben, hUnten, hst); const d = new THREE.DirectionalLight(sonne, st);
    d.castShadow = true; d.shadow.mapSize.set(1024, 1024); Object.assign(d.shadow.camera, { left: -weite, right: weite, top: weite, bottom: -weite, near: .5, far: 30 }); d.shadow.bias = -.0005; d.shadow.normalBias = .012;
    const g = new THREE.DirectionalLight(0xbdd0ff, .35); g.position.set(-3, 2, -2.5);
    S.add(h, d, d.target, g); return { h, d, g };
  }

  // ---------- Spiegel (ebene Spiegelung in eine Textur) ----------
  function spiegel(breit, hoch) {
    const rt = new THREE.WebGLRenderTarget(512, Math.round(512 * hoch / breit)); rt.texture.encoding = THREE.LinearEncoding;
    const tm = new THREE.Matrix4(), cam = new THREE.PerspectiveCamera();
    const m = new THREE.ShaderMaterial({ uniforms: { t: { value: rt.texture }, tm: { value: tm } },
      vertexShader: 'uniform mat4 tm; varying vec4 u; void main(){u=tm*vec4(position,1.); gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
      fragmentShader: 'uniform sampler2D t; varying vec4 u; void main(){vec3 c=texture2DProj(t,u).rgb; gl_FragColor=vec4(pow(c*.86+vec3(.004,.006,.008),vec3(.4545)),1.);}' });
    const o = new THREE.Mesh(new THREE.PlaneGeometry(breit, hoch), m);
    o.spiegeln = (R, S, C) => {
      o.updateMatrixWorld(); const p = V(0, 0, 0).setFromMatrixPosition(o.matrixWorld), n = V(0, 0, 1).applyQuaternion(o.getWorldQuaternion(new THREE.Quaternion()));
      const cp = V(0, 0, 0).setFromMatrixPosition(C.matrixWorld); if (cp.clone().sub(p).dot(n) < 0) return;
      const sp = v => v.sub(n.clone().multiplyScalar(2 * v.clone().sub(p).dot(n)));
      cam.position.copy(sp(cp.clone())); const blick = V(0, 0, -1).applyQuaternion(C.quaternion), oben = V(0, 1, 0).applyQuaternion(C.quaternion);
      cam.up.copy(oben.sub(n.clone().multiplyScalar(2 * oben.dot(n)))); cam.lookAt(sp(cp.clone().add(blick))); cam.far = C.far; cam.updateMatrixWorld(); cam.projectionMatrix.copy(C.projectionMatrix);
      tm.set(.5, 0, 0, .5, 0, .5, 0, .5, 0, 0, .5, .5, 0, 0, 0, 1).multiply(cam.projectionMatrix).multiply(cam.matrixWorldInverse).multiply(o.matrixWorld);
      // alles hinter dem Spiegel wegschneiden
      const ebene = new THREE.Plane().setFromNormalAndCoplanarPoint(n, p).applyMatrix4(cam.matrixWorldInverse), q = new THREE.Vector4(), e = cam.projectionMatrix.elements, c = new THREE.Vector4(ebene.normal.x, ebene.normal.y, ebene.normal.z, ebene.constant);
      q.set((Math.sign(c.x) + e[8]) / e[0], (Math.sign(c.y) + e[9]) / e[5], -1, (1 + e[10]) / e[14]); c.multiplyScalar(2 / c.dot(q)); e[2] = c.x; e[6] = c.y; e[10] = c.z + 1; e[14] = c.w;
      o.visible = false; const alt = R.getRenderTarget(), enc = R.outputEncoding; R.outputEncoding = THREE.LinearEncoding; R.setRenderTarget(rt); R.render(S, cam); R.setRenderTarget(alt); R.outputEncoding = enc; o.visible = true;
    };
    return o;
  }

  // ---------- Hütte ----------
  function huette() {
    const S = new THREE.Scene(); S.background = lin('#1a140e');
    const wand = bretter('#7a5a3a', 'rgba(20,10,4,.75)', 7, 11), boden = bretter('#6a4c30', 'rgba(15,8,3,.8)', 6, 29), decke = bretter('#5d432b', 'rgba(15,8,3,.7)', 8, 5);
    wand.repeat.set(2, 1); boden.repeat.set(2, 2);
    const mw = mat({ map: wand }), flaeche = (w, h, m, x, y, z, rx, ry) => { const o = new THREE.Mesh(new THREE.PlaneGeometry(w, h), m); o.position.set(x, y, z); o.rotation.set(rx, ry, 0, 'YXZ'); o.receiveShadow = true; S.add(o); return o; };
    flaeche(5, 5, mat({ map: boden, roughness: .75 }), 0, 0, 0, -Math.PI / 2, 0); flaeche(5, 5, mat({ map: decke }), 0, 2.7, 0, Math.PI / 2, 0);
    flaeche(5, 2.7, mw, 0, 1.35, -1.6, 0, 0); flaeche(5, 2.7, mw, 0, 1.35, 3.4, 0, Math.PI); flaeche(5, 2.7, mw, -2.2, 1.35, 0, 0, Math.PI / 2); flaeche(5, 2.7, mw, 2.2, 1.35, 0, 0, -Math.PI / 2);
    const holz = mat({ color: lin('#3c2817') }), dunkel = mat({ color: lin('#2a1c10') });
    for (const x of [-2.15, 2.15]) for (const z of [-1.55, 1.5]) kasten(S, .14, 2.7, .14, dunkel, x, 1.35, z);
    for (const z of [-1.5, 0, 1.5]) kasten(S, 4.4, .16, .14, dunkel, 0, 2.62, z);
    // Spiegel mit Rahmen
    const sp = spiegel(.95, 1.98); sp.position.set(0, 1.08, -1.56); S.add(sp);
    for (const x of [-.51, .51]) kasten(S, .08, 2.1, .06, holz, x, 1.08, -1.56); for (const y of [.055, 2.1]) kasten(S, 1.1, .08, .06, holz, 0, y, -1.56);
    // Fenster
    const himmel = leinwand(128, 128, (g) => { const v = g.createLinearGradient(0, 0, 0, 128); v.addColorStop(0, '#b9d4ee'); v.addColorStop(.6, '#e6eef2'); v.addColorStop(.62, '#2f4a2a'); v.addColorStop(1, '#24391f'); g.fillStyle = v; g.fillRect(0, 0, 128, 128); g.fillStyle = '#2f4a2a'; for (let i = 0; i < 12; i++) { g.beginPath(); g.moveTo(i * 12 - 8, 82); g.lineTo(i * 12 + 2, 46 + (i * 37) % 24); g.lineTo(i * 12 + 12, 82); g.fill(); } });
    flaeche(.9, .7, new THREE.MeshBasicMaterial({ map: himmel }), -2.19, 1.6, .1, 0, Math.PI / 2);
    for (const [y, z, h, b] of [[1.97, .1, .06, 1], [1.23, .1, .06, 1], [1.6, -.37, .76, .06], [1.6, .57, .76, .06], [1.6, .1, .72, .03]]) kasten(S, .05, h, b, holz, -2.17, y, z);
    // Hocker, Hakenleiste, Läufer
    kasten(S, .42, .05, .42, holz, 1.45, .46, -1.05); for (const x of [-.16, .16]) for (const z of [-.16, .16]) kasten(S, .05, .45, .05, dunkel, 1.45 + x, .22, -1.05 + z);
    kasten(S, .05, .1, 1.2, holz, 2.16, 1.75, -.2); for (const z of [-.65, -.2, .25]) kasten(S, .12, .04, .04, mat({ color: lin('#777'), metalness: .7, roughness: .4 }), 2.1, 1.73, z);
    flaeche(1.3, 1, mat({ map: leinwand(128, 96, g => { g.fillStyle = '#5c2f22'; g.fillRect(0, 0, 128, 96); g.strokeStyle = '#b8955a'; g.lineWidth = 3; g.strokeRect(8, 8, 112, 80); g.strokeRect(16, 16, 96, 64); }), roughness: 1 }), 0, .006, 0, -Math.PI / 2, 0);
    const li = licht(S, 0xfff0d8, 1.25, 0xfff2e0, 0x6a5238, .75, 1.6); li.d.position.set(-1.4, 2.6, 1.8); li.d.target.position.set(0, .8, 0); li.g.position.set(1.8, 1.6, 2.2); li.g.intensity = .45;
    const lampe = new THREE.PointLight(0xffc27a, .5, 4); lampe.position.set(1.5, 2.1, -.9); S.add(lampe);
    return { S, spiegel: sp };
  }

  // ---------- Landschaft ----------
  const hoehe = (x, z) => {
    const t = Math.max(0, Math.min(1, (x - 4) / 7)), hang = t * t * (3 - 2 * t) * 2.6 + Math.max(0, x - 11) * .28;
    const r = Math.min(1, Math.hypot(x, z) / 3);
    return hang + r * (Math.sin(x * .7 + 1) * Math.cos(z * .55) * .09 + Math.sin(x * .23 - z * .31) * .14);
  };
  const wegX = z => Math.sin(z * .12) * 1.6;
  function landschaft(o) {
    const S = new THREE.Scene(), r = zufall(o.seed || 3);
    const g = new THREE.PlaneGeometry(70, 70, 140, 140); g.rotateX(-Math.PI / 2);
    const p = g.attributes.position, c = new Float32Array(p.count * 3);
    for (let i = 0; i < p.count; i++) p.setY(i, o.flach ? 0 : hoehe(p.getX(i), p.getZ(i)));
    g.setAttribute('color', new THREE.BufferAttribute(c, 3)); g.computeVertexNormals();
    const korn = leinwand(256, 256, (cx, w) => { const q = zufall(7); cx.fillStyle = '#b4b4b4'; cx.fillRect(0, 0, w, w); for (let i = 0; i < 5200; i++) { const v = 110 + q() * 145; cx.strokeStyle = `rgb(${v},${v},${v})`; cx.lineWidth = 1; cx.beginPath(); const x = q() * w, y = q() * w; cx.moveTo(x, y); cx.lineTo(x + (q() - .5) * 6, y - q() * 9); cx.stroke(); } });
    korn.encoding = THREE.LinearEncoding; korn.repeat.set(40, 40);
    const boden = new THREE.Mesh(g, mat({ vertexColors: true, map: korn, roughness: 1 })); boden.receiveShadow = true; S.add(boden);
    // Gras-Büschel
    const halm = new THREE.BufferGeometry(); { const v = []; for (let i = 0; i < 7; i++) { const a = i * 2.4, x = Math.cos(a) * .05 * (i % 3), z = Math.sin(a) * .05 * (i % 3), h = .1 + (i % 4) * .035; v.push(x - .008, 0, z, x + .008, 0, z, x + Math.cos(a) * .045, h, z + Math.sin(a) * .045); } halm.setAttribute('position', new THREE.BufferAttribute(new Float32Array(v), 3)); halm.computeVertexNormals(); const n = halm.attributes.normal; for (let i = 0; i < n.count; i++) n.setXYZ(i, 0, 1, 0); }
    const gras = new THREE.InstancedMesh(halm, mat({ side: THREE.DoubleSide, roughness: 1 }), 2600), m4 = new THREE.Matrix4(), q = new THREE.Quaternion();
    for (let i = 0; i < 2600; i++) { let x, z; do { x = (r() - .5) * 34; z = (r() - .5) * 34; } while (Math.abs(x - wegX(z)) < .9); q.setFromAxisAngle(V(0, 1, 0), r() * 7); const s = .7 + r() * .9; m4.compose(V(x, o.flach ? 0 : hoehe(x, z), z), q, V(s, s * (.6 + r() * .8), s)); gras.setMatrixAt(i, m4); }
    gras.receiveShadow = true; S.add(gras);
    // Bäume: Fichten (Äste als Kegelkränze) und Laubbäume
    const nadel = (() => { const teile = []; for (let k = 0; k < 9; k++) { const t = k / 9, cg = new THREE.ConeGeometry(1.25 * (1 - t * .82), 1.05 * (1 - t * .45), 13, 1, true); const pp = cg.attributes.position; for (let i = 0; i < pp.count; i++) if (pp.getY(i) < 0) { const a = Math.atan2(pp.getZ(i), pp.getX(i)), z = 1 + .22 * Math.sin(a * 7 + k * 2) + .12 * Math.sin(a * 13); pp.setXYZ(i, pp.getX(i) * z, pp.getY(i) - .1 * Math.sin(a * 6 + k), pp.getZ(i) * z); } cg.translate(0, 1.5 + k * .62, 0); teile.push(cg); } return zus(teile); })();
    const krone = (() => { const teile = []; const q2 = zufall(17); for (let k = 0; k < 130; k++) { const i = new THREE.TetrahedronGeometry(.2 + q2() * .2, 0); const a = q2() * 7, b = Math.acos(q2() * 2 - 1), rr = .55 + q2() * .75; i.rotateX(q2() * 6); i.rotateY(q2() * 6); i.translate(Math.sin(b) * Math.cos(a) * rr, 3.3 + Math.cos(b) * rr * 1.1, Math.sin(b) * Math.sin(a) * rr); teile.push(i); } return zus(teile); })();
    const stamm = new THREE.CylinderGeometry(.07, .17, 5, 7); stamm.translate(0, 2.5, 0);
    const lstamm = new THREE.CylinderGeometry(.08, .14, 3, 7); lstamm.translate(0, 1.5, 0);
    const mn = mat({ side: THREE.DoubleSide, roughness: 1 }), mk = mat({ roughness: 1 }), ms = mat({ color: lin('#4a382a'), roughness: 1 }), mb = mat({ color: lin('#c9c5ba'), roughness: 1 });
    const N = 130, L2 = 60, fichten = new THREE.InstancedMesh(nadel, mn, N), fs = new THREE.InstancedMesh(stamm, ms, N), laub = new THREE.InstancedMesh(krone, mk, L2), ls = new THREE.InstancedMesh(lstamm, mb, L2);
    const setze = (M1, M2, n) => { for (let i = 0; i < n; i++) { let x, z, ok = 0; while (!ok) { x = (r() - .5) * 60; z = (r() - .5) * 60; ok = Math.abs(x - wegX(z)) > 3.2 && Math.hypot(x, z) > o.lichtung && !(o.sicht && Math.abs(x) < 3 && z < 0 && z > -9); } const s = .6 + r() * .75; q.setFromAxisAngle(V(0, 1, 0), r() * 7); m4.compose(V(x, (o.flach ? 0 : hoehe(x, z)) - .1, z), q, V(s, s * (.85 + r() * .4), s)); M1.setMatrixAt(i, m4); M2.setMatrixAt(i, m4); } M1.castShadow = M2.castShadow = false; S.add(M1, M2); };
    setze(fichten, fs, N); setze(laub, ls, L2);
    const li = licht(S, 0xfff2dc, 1.7, 0xcfe0ff, 0x4a3c28, .7, 5); li.d.position.set(4, 8, 5);
    S.fog = new THREE.Fog(0xbfd0da, 14, 48); S.background = lin('#bfd0da');
    function wetter(zeit, tag) {
      const W = {
        sommer: { boden: '#55682c', weg: '#8d7654', gras: '#6f8a32', nadel: '#243b22', laub: '#4b6e28', laubDa: true, himmel: '#bcd2e2' },
        herbst: { boden: '#6e5a2c', weg: '#7a6244', gras: '#a5883c', nadel: '#2a3a22', laub: '#b8641e', laubDa: true, himmel: '#c4c6c2' },
        schnee: { boden: '#d9e0e6', weg: '#b9b6b2', gras: '#a89c78', nadel: '#3d544a', laub: '#8a8078', laubDa: false, himmel: '#cbd5df' }
      }[zeit];
      const a = lin(W.boden), b = lin(W.weg), t = new THREE.Color(), q3 = zufall(5);
      for (let i = 0; i < p.count; i++) { const d = Math.abs(p.getX(i) - wegX(p.getZ(i))); t.copy(a).lerp(b, o.weg === false ? 0 : 1 - THREE.MathUtils.smoothstep(d, .55, 1.0)).multiplyScalar(.85 + q3() * .3); c[i * 3] = t.r; c[i * 3 + 1] = t.g; c[i * 3 + 2] = t.b; }
      g.attributes.color.needsUpdate = true;
      gras.material.color.copy(lin(W.gras)); gras.count = zeit === 'schnee' ? 700 : 2600; mn.color.copy(lin(W.nadel)); mk.color.copy(lin(W.laub)); laub.visible = W.laubDa;
      const abend = tag === 'abend', himmel = lin(abend ? (zeit === 'schnee' ? '#8b86a0' : '#c98a62') : W.himmel);
      if (abend) { li.d.color.set(0xff9a52); li.d.intensity = 1.25; li.d.position.set(8, 2.6, 3); li.h.intensity = .45; li.h.color.set(0x9aa4d0); li.g.intensity = .2; }
      else { li.d.color.set(0xfff2dc); li.d.intensity = zeit === 'schnee' ? 1.25 : 1.7; li.d.position.set(4, 8, 5); li.h.intensity = zeit === 'schnee' ? .8 : .7; li.h.color.set(0xcfe0ff); li.g.intensity = .35; }
      S.background.copy(himmel); S.fog.color.copy(himmel);
    }
    wetter('sommer', 'tag');
    return { S, li, wetter, hoehe: o.flach ? () => 0 : hoehe, sonne: li.d };
  }
  function zus(geos) {
    let n = 0; const g2 = geos.map(g => (g.index ? g.toNonIndexed() : g)); for (const g of g2) n += g.attributes.position.count;
    const pos = new Float32Array(n * 3), nor = new Float32Array(n * 3); let o = 0;
    for (const g of g2) { pos.set(g.attributes.position.array, o * 3); nor.set(g.attributes.normal.array, o * 3); o += g.attributes.position.count; }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(pos, 3)); g.setAttribute('normal', new THREE.BufferAttribute(nor, 3)); return g;
  }

  // ---------- Geräte: Bank, Leiter, Quad, Gewehr ----------
  function bank(h) { const g = new THREE.Group(), m = mat({ color: lin('#5a4028') }); kasten(g, 1.1, .07, .34, m, 0, h - .035, -.08); for (const x of [-.45, .45]) kasten(g, .1, h - .07, .28, m, x, (h - .07) / 2, -.08); return g; }
  function leiter() {
    const g = new THREE.Group(), m = mat({ color: lin('#6a4c2e') });
    for (const x of [-.27, .27]) kasten(g, .06, 6, .07, m, x, 3, .36);
    const sprossen = new THREE.Group(); for (let i = 0; i < 24; i++) kasten(sprossen, .52, .042, .05, m, 0, i * .28, .36); g.add(sprossen); g.sprossen = sprossen; return g;
  }
  let quadP = null, gewehrP = null;
  // Die Quad-Textur zeigt Herstellerschrift auf roten Aufklebern: diese Flächen beim Laden mattschwarz übermalen.
  function ohneSchrift(m) {
    const t = m.map; if (!t || !t.image || t._sauber) return;
    const B = t.image.width, H = t.image.height, c = document.createElement('canvas'); c.width = B; c.height = H;
    const g = c.getContext('2d'); g.drawImage(t.image, 0, 0);
    const d = g.getImageData(0, 0, B, H), x = d.data, K = 8, bk = Math.ceil(B / K), hk = Math.ceil(H / K), rot = new Uint16Array(bk * hk);
    for (let y = 0; y < H; y++) for (let i = 0; i < B; i++) { const o = (y * B + i) * 4; if (x[o] > 90 && x[o] > x[o + 1] * 1.55 && x[o] > x[o + 2] * 1.45) rot[(y / K | 0) * bk + (i / K | 0)]++; }
    g.fillStyle = '#3c4043';
    for (let y = 0; y < hk; y++) for (let i = 0; i < bk; i++) {
      let n = 0; for (let dy = -2; dy <= 2; dy++) for (let dx = -2; dx <= 2; dx++) if (rot[(y + dy) * bk + i + dx] > 10) n++;
      if (n) { g.beginPath(); g.arc(i * K + K / 2, y * K + K / 2, K * .9, 0, 7); g.fill(); }
    }
    t.image = c; t.needsUpdate = true; t._sauber = true;
  }
  function quad() {
    return quadP || (quadP = fetch('../../models/quad.b64.txt').then(r => { if (!r.ok) throw new Error('quad fehlt'); return r.text(); }).then(t => new Promise((ja, nein) => {
      const b = atob(t.trim()), u = new Uint8Array(b.length); for (let i = 0; i < b.length; i++) u[i] = b.charCodeAt(i);
      new THREE.GLTFLoader().parse(u.buffer, '', g => { g.scene.traverse(o => { if (o.isMesh) { o.material.side = THREE.DoubleSide; o.material.roughness = .9; o.material.metalness = 0; o.material.color.setScalar(.82); o.castShadow = o.receiveShadow = true; o.frustumCulled = false; ohneSchrift(o.material); } }); const h = new THREE.Group(); g.scene.rotation.y = Math.PI; h.add(g.scene);
        // Firmenzeichen im Kühlergitter mit einer dunklen Kappe verdecken
        h.updateMatrixWorld(true);
        const t = new THREE.Raycaster(V(-.04, .661, 3), V(0, 0, -1)).intersectObject(g.scene, true)[0];
        if (t) { const k = new THREE.Mesh(new THREE.CircleGeometry(.05, 20), new THREE.MeshStandardMaterial({ color: 0x050607, roughness: .9 })); k.scale.y = .72; k.position.set(-.04, .661, t.point.z + .007); h.add(k); }
        ja(h); }, nein);
    })));
  }
  function gewehr(id) {
    return gewehrP || (gewehrP = fetch('../../models/gun_' + id + '.json').then(r => { if (!r.ok) throw new Error('Gewehr fehlt'); return r.json(); }).then(j => {
      const dec = (t, T) => { const b = atob(t), u = new Uint8Array(b.length); for (let i = 0; i < b.length; i++) u[i] = b.charCodeAt(i); return new T(u.buffer); };
      const TL = new THREE.TextureLoader(), tx = f => { const t = TL.load('../../models/' + f); t.flipY = false; t.wrapS = t.wrapT = THREE.RepeatWrapping; return t; };
      const mats = {}; for (const k in j.mats) { const e = j.mats[k], m = new THREE.MeshStandardMaterial({ metalness: 1, roughness: 1, side: THREE.DoubleSide }); if (e.map) { m.map = tx(e.map); m.map.encoding = THREE.sRGBEncoding; } if (e.mr) m.metalnessMap = m.roughnessMap = tx(e.mr); if (e.nrm) m.normalMap = tx(e.nrm); m.metalness = Math.min(.6, e.metal == null ? 1 : e.metal); mats[k] = m; }
      const g = new THREE.Group(); g.name = 'gewehr';
      for (const q of j.parts) { if (q.role === 'supp') continue; const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.BufferAttribute(dec(q.pos, Float32Array), 3)); geo.setAttribute('uv', new THREE.BufferAttribute(dec(q.uv, Float32Array), 2)); geo.setIndex(new THREE.BufferAttribute(dec(q.idx, Uint32Array), 1)); if (q.nrm) geo.setAttribute('normal', new THREE.BufferAttribute(dec(q.nrm, Int8Array), 3, true)); else geo.computeVertexNormals(); const o = new THREE.Mesh(geo, mats[String(q.mat)]); o.castShadow = true; o.frustumCulled = false; g.add(o); }
      // Trageriemen (nur beim Schultern sichtbar)
      const kurve = new THREE.CatmullRomCurve3([V(0, -.07, .3), V(0, .02, .16), V(0, .10, -.02), V(0, .08, -.2), V(0, -.005, -.36)]);
      const rg = new THREE.TubeGeometry(kurve, 24, .006, 6); const rm = new THREE.Mesh(rg, mat({ color: lin('#3a2412'), roughness: .7 })); rm.scale.x = 2.4; rm.name = 'riemen'; rm.visible = false; g.add(rm);
      return g;
    }));
  }

  // ---------- So sieht dich das Wild: zwei Zapfenarten, Blau sticht heraus, Rot/Orange matt, etwas unscharf ----------
  function wildblick(R) {
    let rt = null;
    const S = new THREE.Scene(), C = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);
    const m = new THREE.ShaderMaterial({ uniforms: { t: { value: null }, px: { value: new THREE.Vector2() } },
      vertexShader: 'varying vec2 u; void main(){u=uv; gl_Position=vec4(position.xy,0.,1.);}',
      fragmentShader: `uniform sampler2D t; uniform vec2 px; varying vec2 u;
void main(){ vec3 c=texture2D(t,u).rgb*.4; for(int i=0;i<4;i++){float a=float(i)*1.5708+.6; c+=texture2D(t,u+vec2(cos(a),sin(a))*px*1.7).rgb*.15;}
 float gruen=dot(c,vec3(.12,.86,.02));            // Rot fällt fast weg
 float blau=c.b*.92+c.g*.08;
 gruen*=1.-.5*clamp((c.r-c.g)*1.8,0.,1.);       // Rot und Orange wirken matt
 vec3 o=vec3(gruen,gruen*.98,mix(gruen,blau,1.9)*1.06);
 gl_FragColor=vec4(max(o,0.),1.); }` });
    S.add(new THREE.Mesh(new THREE.PlaneGeometry(2, 2), m));
    return (szene, kamera) => {
      const g = R.getDrawingBufferSize(new THREE.Vector2());
      if (!rt || rt.width !== g.x || rt.height !== g.y) { if (rt) rt.dispose(); rt = R.capabilities.isWebGL2 ? new THREE.WebGLMultisampleRenderTarget(g.x, g.y) : new THREE.WebGLRenderTarget(g.x, g.y); rt.texture.encoding = R.outputEncoding; }
      R.setRenderTarget(rt); R.render(szene, kamera); R.setRenderTarget(null);
      m.uniforms.t.value = rt.texture; m.uniforms.px.value.set(1 / g.x, 1 / g.y); R.render(S, C);
    };
  }
  return { huette, landschaft, bank, leiter, quad, gewehr, wildblick, hoehe, wegX };
})();
