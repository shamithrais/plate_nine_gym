import * as THREE from 'three';

/* Small floating gym props for the hero scene. Each prop faces +Z, Y is up. */

function makeCanvas(w, h) {
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  return c;
}

function texFromCanvas(c, repeat) {
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 8;
  if (repeat) {
    t.wrapS = THREE.RepeatWrapping;
    t.wrapT = THREE.RepeatWrapping;
    t.repeat.set(repeat, repeat);
  }
  return t;
}

function tubLabelCanvas() {
  const c = makeCanvas(1024, 512);
  const ctx = c.getContext('2d');
  ctx.fillStyle = '#141c3a';
  ctx.fillRect(0, 0, 1024, 512);
  ctx.fillStyle = '#f0c63f';
  ctx.fillRect(0, 0, 1024, 40);
  ctx.fillRect(0, 472, 1024, 40);
  ctx.fillStyle = '#f7f4ee';
  ctx.fillRect(0, 48, 1024, 4);
  ctx.fillRect(0, 460, 1024, 4);

  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillStyle = '#f7f4ee';
  ctx.font = '600 46px Archivo, "Helvetica Neue", Arial, sans-serif';
  ctx.fillText('PLATE NINE', 512, 128);
  ctx.fillStyle = '#f0c63f';
  ctx.font = '700 196px Khand, "Arial Narrow", Impact, sans-serif';
  ctx.fillText('PROTEIN', 512, 258);
  ctx.fillStyle = '#f7f4ee';
  ctx.font = '600 42px Archivo, "Helvetica Neue", Arial, sans-serif';
  ctx.fillText('WHEY  1 KG', 512, 392);
  return c;
}

function kettleStickerCanvas() {
  const c = makeCanvas(512, 512);
  const ctx = c.getContext('2d');
  ctx.fillStyle = '#f0c63f';
  ctx.fillRect(0, 0, 512, 512);
  ctx.strokeStyle = '#141c3a';
  ctx.lineWidth = 18;
  ctx.beginPath();
  ctx.arc(256, 256, 230, 0, Math.PI * 2);
  ctx.stroke();
  ctx.fillStyle = '#141c3a';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.font = '700 58px Archivo, "Helvetica Neue", Arial, sans-serif';
  ctx.fillText('PLATE NINE', 256, 112);
  ctx.font = '700 224px Khand, "Arial Narrow", Impact, sans-serif';
  ctx.fillText('16', 256, 262);
  ctx.font = '700 62px Archivo, "Helvetica Neue", Arial, sans-serif';
  ctx.fillText('KG', 256, 404);
  return c;
}

function shakerBandCanvas() {
  const c = makeCanvas(512, 256);
  const ctx = c.getContext('2d');
  ctx.fillStyle = '#f0c63f';
  ctx.fillRect(0, 0, 512, 256);
  ctx.fillStyle = '#141c3a';
  ctx.fillRect(0, 0, 512, 18);
  ctx.fillRect(0, 238, 512, 18);
  ctx.fillRect(40, 104, 34, 34);
  ctx.fillRect(438, 104, 34, 34);
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.font = '700 96px Khand, "Arial Narrow", Impact, sans-serif';
  ctx.fillText('PLATE NINE', 256, 122);
  return c;
}

function screenCanvas() {
  const c = makeCanvas(512, 256);
  const ctx = c.getContext('2d');
  ctx.fillStyle = '#0c1230';
  ctx.fillRect(0, 0, 512, 256);
  ctx.strokeStyle = '#f0c63f';
  ctx.lineWidth = 10;
  ctx.strokeRect(10, 10, 492, 236);

  ctx.textBaseline = 'middle';
  ctx.fillStyle = '#f0c63f';
  ctx.textAlign = 'left';
  ctx.font = '600 28px Archivo, "Helvetica Neue", Arial, sans-serif';
  ctx.fillText('PLATE NINE', 36, 50);
  ctx.textAlign = 'right';
  ctx.fillText('P9', 476, 50);

  ctx.textAlign = 'center';
  ctx.font = '700 124px Khand, "Arial Narrow", Impact, sans-serif';
  ctx.fillText('12.0', 218, 134);
  ctx.font = '600 32px Archivo, "Helvetica Neue", Arial, sans-serif';
  ctx.textAlign = 'left';
  ctx.fillText('KM/H', 388, 150);

  ctx.fillStyle = '#f0c63f';
  for (let i = 0; i < 12; i++) {
    const h = 8 + (i % 4) * 6;
    ctx.fillRect(40 + i * 22, 214 - h, 11, h);
  }
  ctx.fillStyle = '#f7f4ee';
  ctx.fillRect(36, 222, 440, 4);
  return c;
}

function brandCanvas() {
  const c = makeCanvas(512, 128);
  const ctx = c.getContext('2d');
  ctx.clearRect(0, 0, 512, 128);
  ctx.fillStyle = '#f0c63f';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.font = '600 58px Archivo, "Helvetica Neue", Arial, sans-serif';
  ctx.fillText('PLATE NINE', 256, 66);
  return c;
}

function noiseCanvas() {
  const c = makeCanvas(128, 128);
  const ctx = c.getContext('2d');
  const img = ctx.createImageData(128, 128);
  for (let i = 0; i < img.data.length; i += 4) {
    const v = 140 + Math.floor(Math.random() * 115);
    img.data[i] = v;
    img.data[i + 1] = v;
    img.data[i + 2] = v;
    img.data[i + 3] = 255;
  }
  ctx.putImageData(img, 0, 0);
  return c;
}

let cache = null;
function textures() {
  if (cache) return cache;
  const noise = texFromCanvas(noiseCanvas(), 3);
  noise.colorSpace = THREE.NoColorSpace;
  cache = {
    tub: texFromCanvas(tubLabelCanvas()),
    kettle: texFromCanvas(kettleStickerCanvas()),
    band: texFromCanvas(shakerBandCanvas()),
    screen: texFromCanvas(screenCanvas()),
    brand: texFromCanvas(brandCanvas()),
    noise: noise
  };
  return cache;
}

const YELLOW = 0xf0c63f;
const DEEP = 0x141c3a;

/* ---------- Protein tub ---------- */

export function createProteinTub() {
  const tex = textures();
  const g = new THREE.Group();

  const bodyMat = new THREE.MeshStandardMaterial({
    color: DEEP,
    roughness: 0.38,
    metalness: 0.12,
    roughnessMap: tex.noise,
    envMapIntensity: 0.95
  });
  const ribMat = new THREE.MeshStandardMaterial({
    color: 0x1c274e,
    roughness: 0.34,
    metalness: 0.16,
    envMapIntensity: 1.0
  });
  const labelMat = new THREE.MeshStandardMaterial({
    map: tex.tub,
    roughness: 0.44,
    metalness: 0.04,
    envMapIntensity: 0.8
  });
  const lidMat = new THREE.MeshStandardMaterial({
    color: YELLOW,
    roughness: 0.3,
    metalness: 0.2,
    roughnessMap: tex.noise,
    envMapIntensity: 1.1
  });
  const lidDark = new THREE.MeshStandardMaterial({
    color: 0xd4ab35,
    roughness: 0.38,
    metalness: 0.2,
    envMapIntensity: 1.0
  });

  /* Tub body: gently tapered, rounded base, closed top. */
  const bodyPts = [
    new THREE.Vector2(0.001, 0),
    new THREE.Vector2(0.118, 0),
    new THREE.Vector2(0.138, 0.006),
    new THREE.Vector2(0.15, 0.02),
    new THREE.Vector2(0.153, 0.04),
    new THREE.Vector2(0.153, 0.3),
    new THREE.Vector2(0.149, 0.318),
    new THREE.Vector2(0.142, 0.33),
    new THREE.Vector2(0.001, 0.33)
  ];
  g.add(new THREE.Mesh(new THREE.LatheGeometry(bodyPts, 72), bodyMat));

  /* Two moulded ribs above and below the label. */
  [0.038, 0.3].forEach(function (y) {
    const rib = new THREE.Mesh(new THREE.TorusGeometry(0.1528, 0.0045, 10, 72), ribMat);
    rib.rotation.x = Math.PI / 2;
    rib.position.y = y;
    g.add(rib);
  });

  /* Label wraps the front arc and the back arc. */
  const arc = new THREE.CylinderGeometry(0.1538, 0.1538, 0.21, 48, 1, true, -1.3, 2.6);
  const label = new THREE.Mesh(arc, labelMat);
  label.position.y = 0.172;
  g.add(label);
  const labelBack = new THREE.Mesh(arc, labelMat);
  labelBack.position.y = 0.172;
  labelBack.rotation.y = Math.PI;
  g.add(labelBack);

  /* Screw lid with a domed top. */
  const lidPts = [
    new THREE.Vector2(0.155, 0),
    new THREE.Vector2(0.166, 0.004),
    new THREE.Vector2(0.168, 0.014),
    new THREE.Vector2(0.168, 0.044),
    new THREE.Vector2(0.163, 0.055),
    new THREE.Vector2(0.145, 0.066),
    new THREE.Vector2(0.11, 0.071),
    new THREE.Vector2(0.096, 0.065),
    new THREE.Vector2(0.089, 0.054)
  ];
  const lid = new THREE.Mesh(new THREE.LatheGeometry(lidPts, 72), lidMat);
  lid.position.y = 0.328;
  g.add(lid);

  /* Lower lip of the lid. */
  const lip = new THREE.Mesh(new THREE.TorusGeometry(0.161, 0.007, 12, 72), lidDark);
  lip.rotation.x = Math.PI / 2;
  lip.position.y = 0.336;
  g.add(lip);

  /* Grip ribs around the lid. */
  const ribGeo = new THREE.BoxGeometry(0.014, 0.05, 0.02);
  for (let i = 0; i < 32; i++) {
    const a = (i / 32) * Math.PI * 2;
    const rib = new THREE.Mesh(ribGeo, lidMat);
    rib.position.set(Math.sin(a) * 0.169, 0.358, Math.cos(a) * 0.169);
    rib.rotation.y = a;
    g.add(rib);
  }

  /* Lid top plate and raised rim. */
  const lidTop = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.092, 0.012, 56), lidMat);
  lidTop.position.y = 0.386;
  g.add(lidTop);
  const topRim = new THREE.Mesh(new THREE.TorusGeometry(0.07, 0.006, 12, 56), lidDark);
  topRim.rotation.x = Math.PI / 2;
  topRim.position.y = 0.393;
  g.add(topRim);

  /* Hatch for the scoop, with a small tab. */
  const hatch = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.01, 0.05), lidDark);
  hatch.position.set(0, 0.394, -0.015);
  hatch.rotation.y = 0.22;
  g.add(hatch);
  const tab = new THREE.Mesh(new THREE.BoxGeometry(0.026, 0.01, 0.014), lidMat);
  tab.position.set(0.01, 0.4, 0.008);
  tab.rotation.y = 0.22;
  g.add(tab);

  return g;
}

/* ---------- Kettlebell ---------- */

export function createKettlebell() {
  const tex = textures();
  const g = new THREE.Group();

  const iron = new THREE.MeshStandardMaterial({
    color: 0x252a34,
    roughness: 0.52,
    metalness: 0.78,
    roughnessMap: tex.noise,
    bumpMap: tex.noise,
    bumpScale: 0.8,
    envMapIntensity: 0.9
  });
  const ironSmooth = new THREE.MeshStandardMaterial({
    color: 0x2c313d,
    roughness: 0.3,
    metalness: 0.88,
    envMapIntensity: 1.05
  });
  const yellow = new THREE.MeshStandardMaterial({
    color: YELLOW,
    roughness: 0.36,
    metalness: 0.22,
    envMapIntensity: 0.95
  });

  /* Cast body. */
  const bodyPts = [
    new THREE.Vector2(0.001, 0),
    new THREE.Vector2(0.084, 0),
    new THREE.Vector2(0.1, 0.011),
    new THREE.Vector2(0.111, 0.04),
    new THREE.Vector2(0.117, 0.082),
    new THREE.Vector2(0.115, 0.118),
    new THREE.Vector2(0.102, 0.15),
    new THREE.Vector2(0.08, 0.17),
    new THREE.Vector2(0.062, 0.176),
    new THREE.Vector2(0.001, 0.176)
  ];
  g.add(new THREE.Mesh(new THREE.LatheGeometry(bodyPts, 64), iron));

  /* Painted base ring. */
  const ring = new THREE.Mesh(new THREE.TorusGeometry(0.1145, 0.0065, 14, 64), yellow);
  ring.rotation.x = Math.PI / 2;
  ring.position.y = 0.06;
  g.add(ring);

  /* Handle: one thick rounded tube in an arc. */
  const curve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(-0.058, 0.162, 0),
    new THREE.Vector3(-0.082, 0.214, 0),
    new THREE.Vector3(-0.056, 0.272, 0),
    new THREE.Vector3(0, 0.29, 0),
    new THREE.Vector3(0.056, 0.272, 0),
    new THREE.Vector3(0.082, 0.214, 0),
    new THREE.Vector3(0.058, 0.162, 0)
  ]);
  g.add(new THREE.Mesh(new THREE.TubeGeometry(curve, 64, 0.0195, 18, false), ironSmooth));

  /* Soft shoulders where the handle meets the body. */
  [-1, 1].forEach(function (s) {
    const shoulder = new THREE.Mesh(new THREE.SphereGeometry(0.025, 24, 16), ironSmooth);
    shoulder.position.set(s * 0.057, 0.169, 0);
    g.add(shoulder);
  });

  /* Painted weight sticker on the front. */
  const stickerPos = new THREE.Vector3(0, 0.098, 0.113);
  const sticker = new THREE.Mesh(
    new THREE.CircleGeometry(0.039, 48),
    new THREE.MeshStandardMaterial({
      map: tex.kettle,
      roughness: 0.46,
      metalness: 0.06,
      envMapIntensity: 0.8,
      polygonOffset: true,
      polygonOffsetFactor: -2,
      polygonOffsetUnits: -2
    })
  );
  sticker.position.copy(stickerPos);
  sticker.rotation.x = -0.16;
  g.add(sticker);

  const rim = new THREE.Mesh(new THREE.RingGeometry(0.0395, 0.043, 48), yellow);
  rim.position.copy(stickerPos);
  rim.position.z += 0.0007;
  rim.rotation.x = -0.16;
  g.add(rim);

  return g;
}

/* ---------- Shaker bottle ---------- */

export function createShaker() {
  const tex = textures();
  const g = new THREE.Group();

  const bottleMat = new THREE.MeshPhysicalMaterial({
    color: 0x233c86,
    roughness: 0.14,
    metalness: 0.04,
    clearcoat: 1,
    clearcoatRoughness: 0.06,
    envMapIntensity: 1.25
  });
  const lidMat = new THREE.MeshStandardMaterial({
    color: DEEP,
    roughness: 0.36,
    metalness: 0.18,
    envMapIntensity: 0.95
  });
  const yellow = new THREE.MeshStandardMaterial({
    color: YELLOW,
    roughness: 0.34,
    metalness: 0.2,
    envMapIntensity: 1.0
  });
  const bandMat = new THREE.MeshStandardMaterial({
    map: tex.band,
    roughness: 0.44,
    metalness: 0.06,
    envMapIntensity: 0.85
  });

  /* Bottle body. */
  const bodyPts = [
    new THREE.Vector2(0.001, 0),
    new THREE.Vector2(0.038, 0),
    new THREE.Vector2(0.044, 0.006),
    new THREE.Vector2(0.046, 0.03),
    new THREE.Vector2(0.046, 0.1),
    new THREE.Vector2(0.044, 0.15),
    new THREE.Vector2(0.044, 0.172),
    new THREE.Vector2(0.048, 0.18),
    new THREE.Vector2(0.05, 0.188)
  ];
  g.add(new THREE.Mesh(new THREE.LatheGeometry(bodyPts, 56), bottleMat));

  /* Grip rings low on the bottle. */
  [0.03, 0.046].forEach(function (y) {
    const grip = new THREE.Mesh(new THREE.TorusGeometry(0.0462, 0.0032, 10, 56), bottleMat);
    grip.rotation.x = Math.PI / 2;
    grip.position.y = y;
    g.add(grip);
  });

  /* Printed band, front and back. */
  const bandGeo = new THREE.CylinderGeometry(0.0458, 0.0458, 0.058, 36, 1, true, -1.3, 2.6);
  const band = new THREE.Mesh(bandGeo, bandMat);
  band.position.y = 0.108;
  g.add(band);
  const bandBack = new THREE.Mesh(bandGeo, bandMat);
  bandBack.position.y = 0.108;
  bandBack.rotation.y = Math.PI;
  g.add(bandBack);

  /* Lid. */
  const lidPts = [
    new THREE.Vector2(0.05, 0),
    new THREE.Vector2(0.055, 0.004),
    new THREE.Vector2(0.055, 0.034),
    new THREE.Vector2(0.052, 0.046),
    new THREE.Vector2(0.04, 0.056),
    new THREE.Vector2(0.022, 0.062),
    new THREE.Vector2(0.001, 0.062)
  ];
  const lid = new THREE.Mesh(new THREE.LatheGeometry(lidPts, 56), lidMat);
  lid.position.y = 0.186;
  g.add(lid);

  /* Ridges on the lid. */
  const lidRidge = new THREE.Mesh(new THREE.TorusGeometry(0.0555, 0.0028, 10, 56), lidMat);
  lidRidge.rotation.x = Math.PI / 2;
  lidRidge.position.y = 0.205;
  g.add(lidRidge);
  const lidRidge2 = lidRidge.clone();
  lidRidge2.position.y = 0.221;
  g.add(lidRidge2);

  /* Flip cap on top. */
  const cap = new THREE.Mesh(new THREE.CylinderGeometry(0.019, 0.021, 0.022, 32), yellow);
  cap.position.y = 0.258;
  g.add(cap);
  const capTop = new THREE.Mesh(new THREE.CylinderGeometry(0.014, 0.016, 0.006, 32), yellow);
  capTop.position.y = 0.272;
  g.add(capTop);
  const tab = new THREE.Mesh(new THREE.BoxGeometry(0.03, 0.012, 0.016), yellow);
  tab.position.set(0, 0.262, 0.02);
  tab.rotation.x = 0.25;
  g.add(tab);

  /* Carry loop on the side of the lid. */
  const loop = new THREE.Mesh(new THREE.TorusGeometry(0.02, 0.0062, 12, 36), yellow);
  loop.position.set(0.062, 0.222, 0);
  loop.rotation.y = Math.PI / 2;
  g.add(loop);

  return g;
}

/* ---------- Rubber dumbbell ---------- */

export function createDumbbell() {
  const tex = textures();
  const g = new THREE.Group();

  const rubber = new THREE.MeshStandardMaterial({
    color: 0x1e222b,
    roughness: 0.86,
    metalness: 0.06,
    roughnessMap: tex.noise,
    envMapIntensity: 0.6
  });
  const chrome = new THREE.MeshPhysicalMaterial({
    color: 0xdfe4ec,
    metalness: 1,
    roughness: 0.2,
    envMapIntensity: 1.6
  });
  const chromeDark = new THREE.MeshStandardMaterial({
    color: 0xaab2c0,
    metalness: 1,
    roughness: 0.42,
    envMapIntensity: 1.2
  });
  const yellow = new THREE.MeshStandardMaterial({
    color: YELLOW,
    roughness: 0.36,
    metalness: 0.22,
    envMapIntensity: 0.95
  });

  /* Rounded rubber head, lathed then laid along X. */
  const headPts = [
    new THREE.Vector2(0.001, 0),
    new THREE.Vector2(0.046, 0),
    new THREE.Vector2(0.057, 0.006),
    new THREE.Vector2(0.062, 0.016),
    new THREE.Vector2(0.062, 0.058),
    new THREE.Vector2(0.057, 0.069),
    new THREE.Vector2(0.046, 0.075),
    new THREE.Vector2(0.001, 0.075)
  ];
  const headGeo = new THREE.LatheGeometry(headPts, 48);
  headGeo.rotateZ(Math.PI / 2);
  headGeo.translate(0.0375, 0, 0);

  [-1, 1].forEach(function (s) {
    const head = new THREE.Mesh(headGeo, rubber);
    head.position.x = s * 0.108;
    g.add(head);

    const face = new THREE.Mesh(new THREE.TorusGeometry(0.038, 0.0045, 10, 48), yellow);
    face.rotation.y = Math.PI / 2;
    face.position.x = s * 0.1457;
    g.add(face);

    const collar = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.027, 0.02, 40), chrome);
    collar.rotation.z = Math.PI / 2;
    collar.position.x = s * 0.066;
    g.add(collar);
  });

  /* Knurled handle. */
  const handle = new THREE.Mesh(new THREE.CylinderGeometry(0.0155, 0.0155, 0.14, 32, 1), chrome);
  handle.rotation.z = Math.PI / 2;
  g.add(handle);

  for (let i = 0; i < 13; i++) {
    const ring = new THREE.Mesh(new THREE.TorusGeometry(0.0159, 0.0016, 8, 28), chromeDark);
    ring.rotation.y = Math.PI / 2;
    ring.position.x = -0.057 + i * 0.0095;
    g.add(ring);
  }

  return g;
}

/* ---------- Treadmill ---------- */

export function createTreadmill() {
  const tex = textures();
  const g = new THREE.Group();

  const frame = new THREE.MeshStandardMaterial({
    color: 0x2c3344,
    roughness: 0.36,
    metalness: 0.84,
    envMapIntensity: 1.05
  });
  const dark = new THREE.MeshStandardMaterial({
    color: 0x171b25,
    roughness: 0.6,
    metalness: 0.4,
    envMapIntensity: 0.7
  });
  const rubber = new THREE.MeshStandardMaterial({
    color: 0x121419,
    roughness: 0.95,
    metalness: 0.02,
    roughnessMap: tex.noise,
    envMapIntensity: 0.4
  });
  const blue = new THREE.MeshStandardMaterial({
    color: 0x2a3d88,
    roughness: 0.32,
    metalness: 0.42,
    envMapIntensity: 1.1
  });
  const yellow = new THREE.MeshStandardMaterial({
    color: YELLOW,
    roughness: 0.34,
    metalness: 0.22,
    envMapIntensity: 1.0
  });

  /* Running belt and the two rollers that turn it. */
  const belt = new THREE.Mesh(new THREE.BoxGeometry(0.44, 0.012, 0.15), rubber);
  belt.position.set(0.02, 0.098, 0);
  g.add(belt);
  [-0.2, 0.24].forEach(function (x) {
    const roll = new THREE.Mesh(new THREE.CylinderGeometry(0.034, 0.034, 0.152, 32), rubber);
    roll.rotation.x = Math.PI / 2;
    roll.position.set(x, 0.07, 0);
    g.add(roll);
  });

  /* Deck under the belt. */
  const deck = new THREE.Mesh(new THREE.BoxGeometry(0.48, 0.036, 0.158), dark);
  deck.position.set(0.02, 0.068, 0);
  g.add(deck);

  /* Side rails with yellow top strips. */
  [-1, 1].forEach(function (s) {
    const rail = new THREE.Mesh(new THREE.BoxGeometry(0.52, 0.024, 0.026), frame);
    rail.position.set(0.0, 0.092, s * 0.1);
    g.add(rail);

    const strip = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.006, 0.01), yellow);
    strip.position.set(0.08, 0.107, s * 0.1);
    g.add(strip);

    const cap = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.02, 0.034, 24), yellow);
    cap.rotation.x = Math.PI / 2;
    cap.position.set(0.262, 0.075, s * 0.1);
    g.add(cap);

    /* Feet front and rear. */
    const footF = new THREE.Mesh(new THREE.CylinderGeometry(0.027, 0.027, 0.024, 28), dark);
    footF.rotation.x = Math.PI / 2;
    footF.position.set(-0.27, 0.028, s * 0.088);
    g.add(footF);
    const footR = footF.clone();
    footR.position.x = 0.25;
    g.add(footR);
  });

  /* Motor hood at the front. */
  const hood = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.095, 0.2), blue);
  hood.position.set(-0.25, 0.1, 0);
  g.add(hood);
  const hoodTop = new THREE.Mesh(new THREE.CylinderGeometry(0.056, 0.056, 0.198, 36), blue);
  hoodTop.rotation.x = Math.PI / 2;
  hoodTop.position.set(-0.25, 0.144, 0);
  g.add(hoodTop);
  const bumper = new THREE.Mesh(new THREE.BoxGeometry(0.032, 0.066, 0.192), dark);
  bumper.position.set(-0.33, 0.078, 0);
  g.add(bumper);
  [-1, 1].forEach(function (s) {
    const stripe = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.012, 0.005), yellow);
    stripe.position.set(-0.25, 0.108, s * 0.101);
    g.add(stripe);
    const vent = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.006, 0.005), dark);
    vent.position.set(-0.25, 0.132, s * 0.101);
    g.add(vent);
  });

  /* Brand print on both sides of the motor hood. */
  const brandMat = new THREE.MeshBasicMaterial({
    map: tex.brand,
    transparent: true,
    depthWrite: false,
    polygonOffset: true,
    polygonOffsetFactor: -2,
    polygonOffsetUnits: -2
  });
  [-1, 1].forEach(function (s) {
    const brand = new THREE.Mesh(new THREE.PlaneGeometry(0.1, 0.025), brandMat);
    brand.position.set(-0.265, 0.152, s * 0.1012);
    if (s < 0) brand.rotation.y = Math.PI;
    g.add(brand);
  });

  /* Uprights and handrails. */
  [-1, 1].forEach(function (s) {
    const z = s * 0.088;
    const curve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(-0.255, 0.13, z),
      new THREE.Vector3(-0.242, 0.27, z),
      new THREE.Vector3(-0.185, 0.385, z),
      new THREE.Vector3(-0.07, 0.412, z),
      new THREE.Vector3(0.07, 0.406, z),
      new THREE.Vector3(0.15, 0.378, z)
    ]);
    g.add(new THREE.Mesh(new THREE.TubeGeometry(curve, 64, 0.016, 14, false), frame));

    /* Foam grip with yellow end rings. */
    const grip = new THREE.Mesh(new THREE.CylinderGeometry(0.0195, 0.0195, 0.1, 24), dark);
    grip.rotation.z = Math.PI / 2;
    grip.rotation.x = 0;
    grip.position.set(0.1, 0.393, z);
    grip.rotation.z = Math.PI / 2 + 0.16;
    g.add(grip);
    [0.045, 0.155].forEach(function (x) {
      const end = new THREE.Mesh(new THREE.TorusGeometry(0.0198, 0.004, 10, 24), yellow);
      end.rotation.y = Math.PI / 2;
      end.position.set(x, 0.393 + (x - 0.1) * 0.16, z);
      g.add(end);
    });
  });

  /* Console with a bright screen, tilted back toward the runner. */
  const consoleGroup = new THREE.Group();
  consoleGroup.position.set(-0.195, 0.46, 0);
  consoleGroup.rotation.z = 0.4;

  const bezel = new THREE.Mesh(new THREE.BoxGeometry(0.016, 0.146, 0.206), yellow);
  bezel.position.x = -0.004;
  consoleGroup.add(bezel);
  const body = new THREE.Mesh(new THREE.BoxGeometry(0.03, 0.13, 0.19), blue);
  body.position.x = 0.004;
  consoleGroup.add(body);

  const screen = new THREE.Mesh(
    new THREE.PlaneGeometry(0.128, 0.064),
    new THREE.MeshBasicMaterial({ map: tex.screen })
  );
  screen.rotation.y = Math.PI / 2;
  screen.position.set(0.0195, 0.022, 0);
  consoleGroup.add(screen);

  /* Buttons under the screen. */
  [-0.05, 0, 0.05].forEach(function (z, i) {
    const btn = new THREE.Mesh(new THREE.CylinderGeometry(0.009, 0.009, 0.008, 20), i === 1 ? yellow : frame);
    btn.rotation.z = Math.PI / 2;
    btn.position.set(0.02, -0.036, z);
    consoleGroup.add(btn);
  });

  /* Safety key tab. */
  const key = new THREE.Mesh(new THREE.BoxGeometry(0.01, 0.022, 0.03), yellow);
  key.position.set(0.022, -0.036, 0.072);
  consoleGroup.add(key);

  /* Two cup holders on top of the console. */
  [-0.06, 0.06].forEach(function (z) {
    const cup = new THREE.Mesh(new THREE.CylinderGeometry(0.024, 0.02, 0.016, 24), dark);
    cup.position.set(-0.004, 0.074, z);
    consoleGroup.add(cup);
  });

  g.add(consoleGroup);

  return g;
}
