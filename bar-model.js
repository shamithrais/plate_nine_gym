import * as THREE from 'three';

/* Shared Olympia-style barbell model: shaft, collars, sleeves and bumper plates. */

export const MAX_PER_SIDE = 4;
export const SHAFT_LEN = 1.31;
export const SLEEVE_LEN = 0.415;
export const SLEEVE_START = SHAFT_LEN / 2;
export const SLEEVE_END = SLEEVE_START + SLEEVE_LEN;
export const PLATE_START = SLEEVE_START + 0.022;
export const PLATE_GAP = 0.005;

export const PLATE_RADII = { 25: 0.225, 20: 0.197, 15: 0.169, 10: 0.141, 5: 0.113 };
export const PLATE_THICK = { 25: 0.06, 20: 0.056, 15: 0.052, 10: 0.048, 5: 0.044 };
export const PLATE_COLORS = {
  25: { base: '#c43b33', ink: '#f7f4ee' },
  20: { base: '#3f79d6', ink: '#f7f4ee' },
  15: { base: '#f0c63f', ink: '#141c3a' },
  10: { base: '#39a56c', ink: '#f7f4ee' },
  5: { base: '#eef0f4', ink: '#141c3a' }
};

const SHAFT_R = 0.0145;
const SLEEVE_R = 0.0255;
const HUB_R = 0.052;

const geoCache = new Map();
const texCache = new Map();
const matCache = new Map();

export function stackOffsets(weights) {
  let off = 0;
  const out = [];
  for (let i = 0; i < weights.length; i++) {
    const t = PLATE_THICK[weights[i]];
    out.push(off + t / 2);
    off += t + PLATE_GAP;
  }
  return out;
}

function canvas2d(w, h) {
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  return c;
}

function knurlTexture() {
  if (texCache.has('knurl')) return texCache.get('knurl');
  const S = 256;
  const c = canvas2d(S, S);
  const ctx = c.getContext('2d');
  ctx.fillStyle = '#7d7d7d';
  ctx.fillRect(0, 0, S, S);
  ctx.lineWidth = 3;
  ctx.strokeStyle = '#ffffff';
  ctx.beginPath();
  for (let i = -S; i < S * 2; i += 16) {
    ctx.moveTo(i, 0);
    ctx.lineTo(i + S, S);
  }
  ctx.stroke();
  ctx.beginPath();
  for (let i = -S; i < S * 2; i += 16) {
    ctx.moveTo(i + S, 0);
    ctx.lineTo(i, S);
  }
  ctx.stroke();
  const t = new THREE.CanvasTexture(c);
  t.wrapS = THREE.RepeatWrapping;
  t.wrapT = THREE.RepeatWrapping;
  t.repeat.set(5, 22);
  t.anisotropy = 8;
  texCache.set('knurl', t);
  return t;
}

function brushedTexture() {
  if (texCache.has('brushed')) return texCache.get('brushed');
  const W = 512;
  const H = 64;
  const c = canvas2d(W, H);
  const ctx = c.getContext('2d');
  ctx.fillStyle = '#5a5a5a';
  ctx.fillRect(0, 0, W, H);
  for (let i = 0; i < 420; i++) {
    const y = Math.random() * H;
    const g = 70 + Math.floor(Math.random() * 110);
    ctx.strokeStyle = 'rgb(' + g + ',' + g + ',' + g + ')';
    ctx.globalAlpha = 0.35 + Math.random() * 0.45;
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(W, y + (Math.random() - 0.5) * 1.5);
    ctx.stroke();
  }
  ctx.globalAlpha = 1;
  const t = new THREE.CanvasTexture(c);
  t.wrapS = THREE.RepeatWrapping;
  t.wrapT = THREE.RepeatWrapping;
  t.repeat.set(3, 1);
  texCache.set('brushed', t);
  return t;
}

function faceTexture(weight) {
  const key = 'face-' + weight;
  if (texCache.has(key)) return texCache.get(key);
  const col = PLATE_COLORS[weight];
  const S = 512;
  const c = canvas2d(S, S);
  const ctx = c.getContext('2d');
  const cx = S / 2;
  const cy = S / 2;
  const R = S / 2;

  ctx.fillStyle = col.base;
  ctx.fillRect(0, 0, S, S);

  ctx.strokeStyle = col.ink;
  ctx.fillStyle = col.ink;
  ctx.lineWidth = 9;
  ctx.beginPath();
  ctx.arc(cx, cy, R * 0.9, 0, Math.PI * 2);
  ctx.stroke();
  ctx.lineWidth = 3.5;
  ctx.beginPath();
  ctx.arc(cx, cy, R * 0.82, 0, Math.PI * 2);
  ctx.stroke();

  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.font = '700 66px Archivo, "Helvetica Neue", Arial, sans-serif';
  ctx.fillText('PLATE NINE', cx, cy - R * 0.62);
  ctx.font = '600 30px Archivo, "Helvetica Neue", Arial, sans-serif';
  ctx.fillText('BUMPER', cx, cy + R * 0.64);

  ctx.font = '700 210px Khand, "Arial Narrow", Impact, sans-serif';
  ctx.fillText(String(weight), cx, cy - R * 0.04);
  ctx.font = '700 56px Archivo, "Helvetica Neue", Arial, sans-serif';
  ctx.fillText('KG', cx, cy + R * 0.36);

  /* small tick marks on the lower arc */
  ctx.lineWidth = 4;
  for (let i = 0; i < 13; i++) {
    const a = Math.PI * 0.22 + (i / 12) * Math.PI * 0.56;
    const r1 = R * 0.86;
    const r2 = i % 3 === 0 ? R * 0.78 : R * 0.81;
    ctx.beginPath();
    ctx.moveTo(cx + Math.cos(a) * r1, cy + Math.sin(a) * r1);
    ctx.lineTo(cx + Math.cos(a) * r2, cy + Math.sin(a) * r2);
    ctx.stroke();
  }

  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 8;
  texCache.set(key, t);
  return t;
}

function matsFor(weight) {
  if (matCache.has(weight)) return matCache.get(weight);
  const col = PLATE_COLORS[weight];
  const set = {
    body: new THREE.MeshStandardMaterial({
      color: new THREE.Color(col.base),
      roughness: 0.74,
      metalness: 0.04,
      envMapIntensity: 0.7
    }),
    face: new THREE.MeshStandardMaterial({
      map: faceTexture(weight),
      roughness: 0.6,
      metalness: 0.04,
      envMapIntensity: 0.7,
      polygonOffset: true,
      polygonOffsetFactor: -1,
      polygonOffsetUnits: -1
    }),
    hub: new THREE.MeshPhysicalMaterial({
      color: 0xc8cdd8,
      metalness: 1,
      roughness: 0.24,
      envMapIntensity: 1.3
    })
  };
  matCache.set(weight, set);
  return set;
}

function shaftMaterial() {
  if (matCache.has('shaft')) return matCache.get('shaft');
  const m = new THREE.MeshPhysicalMaterial({
    color: 0xd4dae4,
    metalness: 1,
    roughness: 0.26,
    roughnessMap: brushedTexture(),
    bumpMap: knurlTexture(),
    bumpScale: 0.55,
    envMapIntensity: 1.5
  });
  matCache.set('shaft', m);
  return m;
}

function chromeMaterial() {
  if (matCache.has('chrome')) return matCache.get('chrome');
  const m = new THREE.MeshPhysicalMaterial({
    color: 0xdfe4ec,
    metalness: 1,
    roughness: 0.09,
    clearcoat: 0.4,
    clearcoatRoughness: 0.08,
    envMapIntensity: 1.7
  });
  matCache.set('chrome', m);
  return m;
}

function sleeveGeometry() {
  if (geoCache.has('sleeve')) return geoCache.get('sleeve');
  const pts = [];
  const P = function (y, r) {
    pts.push(new THREE.Vector2(Math.max(r, 0.0001), y));
  };
  P(0, 0.0001);
  P(0, 0.021);
  P(0.008, SLEEVE_R);
  /* needle bearing grooves near the collar */
  for (let i = 0; i < 4; i++) {
    const y = 0.03 + i * 0.011;
    P(y, SLEEVE_R);
    P(y + 0.002, SLEEVE_R - 0.0045);
    P(y + 0.006, SLEEVE_R - 0.0045);
    P(y + 0.008, SLEEVE_R);
  }
  P(0.085, SLEEVE_R);
  P(0.33, SLEEVE_R);
  P(0.333, SLEEVE_R - 0.0035);
  P(0.339, SLEEVE_R - 0.0035);
  P(0.342, SLEEVE_R);
  P(0.392, SLEEVE_R);
  P(0.398, SLEEVE_R - 0.004);
  P(0.405, SLEEVE_R - 0.004);
  P(0.408, SLEEVE_R);
  P(SLEEVE_LEN - 0.004, SLEEVE_R);
  P(SLEEVE_LEN, SLEEVE_R - 0.007);
  P(SLEEVE_LEN, 0.0001);
  const g = new THREE.LatheGeometry(pts, 72);
  g.rotateZ(-Math.PI / 2);
  g.computeVertexNormals();
  geoCache.set('sleeve', g);
  return g;
}

export function createBar() {
  const group = new THREE.Group();

  const shaftGeo = new THREE.CylinderGeometry(SHAFT_R, SHAFT_R, SHAFT_LEN, 48, 1);
  shaftGeo.rotateZ(Math.PI / 2);
  const shaft = new THREE.Mesh(shaftGeo, shaftMaterial());
  shaft.castShadow = true;
  group.add(shaft);

  /* centre knurl band, slightly matte */
  const bandGeo = new THREE.CylinderGeometry(SHAFT_R + 0.0006, SHAFT_R + 0.0006, 0.2, 48, 1, true);
  bandGeo.rotateZ(Math.PI / 2);
  const bandMat = new THREE.MeshStandardMaterial({
    color: 0x9aa2ae,
    metalness: 1,
    roughness: 0.62,
    envMapIntensity: 0.9
  });
  const band = new THREE.Mesh(bandGeo, bandMat);
  group.add(band);

  const collarGeo = new THREE.CylinderGeometry(0.032, 0.03, 0.024, 48, 1);
  collarGeo.rotateZ(Math.PI / 2);
  const sleeveGeo = sleeveGeometry();

  [-1, 1].forEach(function (s) {
    const collar = new THREE.Mesh(collarGeo, chromeMaterial());
    collar.position.x = s * (SHAFT_LEN / 2 + 0.006);
    collar.castShadow = true;
    group.add(collar);

    const sleeve = new THREE.Mesh(sleeveGeo, chromeMaterial());
    sleeve.position.x = s * SLEEVE_START;
    if (s < 0) sleeve.rotation.y = Math.PI;
    sleeve.castShadow = true;
    group.add(sleeve);
  });

  return group;
}

export function createPlate(weight) {
  const R = PLATE_RADII[weight];
  const T = PLATE_THICK[weight];
  const mats = matsFor(weight);

  let bodyGeo = geoCache.get('body-' + weight);
  if (!bodyGeo) {
    const shape = new THREE.Shape();
    shape.absarc(0, 0, R, 0, Math.PI * 2, false);
    const hole = new THREE.Path();
    hole.absarc(0, 0, HUB_R, 0, Math.PI * 2, true);
    shape.holes.push(hole);
    const depth = T - 0.012;
    bodyGeo = new THREE.ExtrudeGeometry(shape, {
      depth: depth,
      bevelEnabled: true,
      bevelThickness: 0.006,
      bevelSize: 0.007,
      bevelSegments: 3,
      curveSegments: 72
    });
    bodyGeo.translate(0, 0, -depth / 2);
    bodyGeo.computeVertexNormals();
    geoCache.set('body-' + weight, bodyGeo);
  }

  let faceGeo = geoCache.get('face-' + weight);
  if (!faceGeo) {
    faceGeo = new THREE.RingGeometry(HUB_R + 0.002, R - 0.012, 72, 1);
    geoCache.set('face-' + weight, faceGeo);
  }

  let hubGeo = geoCache.get('hub-' + weight);
  if (!hubGeo) {
    hubGeo = new THREE.CylinderGeometry(HUB_R + 0.006, HUB_R + 0.006, T + 0.008, 48, 1, false);
    hubGeo.rotateX(Math.PI / 2);
    geoCache.set('hub-' + weight, hubGeo);
  }

  const g = new THREE.Group();

  const body = new THREE.Mesh(bodyGeo, mats.body);
  body.castShadow = true;
  body.receiveShadow = true;
  g.add(body);

  const faceFront = new THREE.Mesh(faceGeo, mats.face);
  faceFront.position.z = T / 2 + 0.0008;
  g.add(faceFront);

  const faceBack = new THREE.Mesh(faceGeo, mats.face);
  faceBack.position.z = -(T / 2 + 0.0008);
  faceBack.rotation.y = Math.PI;
  g.add(faceBack);

  const hub = new THREE.Mesh(hubGeo, mats.hub);
  hub.castShadow = true;
  g.add(hub);

  /* Plate faces the X axis, ready to sit on the sleeve. */
  g.rotation.y = Math.PI / 2;
  return g;
}

/* Studio environment map built from a few bright panels. */
export function createEnvironment(renderer) {
  const pmrem = new THREE.PMREMGenerator(renderer);
  const env = new THREE.Scene();
  env.background = new THREE.Color(0x0a1024);

  const panel = function (w, h, d, x, y, z, r, g, b, k) {
    const mat = new THREE.MeshBasicMaterial({
      color: new THREE.Color(r * k, g * k, b * k)
    });
    const mesh = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat);
    mesh.position.set(x, y, z);
    env.add(mesh);
    return mesh;
  };

  /* overhead softbox */
  panel(6, 0.1, 6, 0, 5.5, 0, 1, 1, 1, 2.4);
  /* warm strip, front right */
  panel(0.1, 3.5, 5, 5, 1.6, 2.4, 1, 0.86, 0.66, 2.2);
  /* cool blue wall, left */
  panel(0.1, 5, 5, -5, 2.2, 0.6, 0.35, 0.55, 1, 2.6);
  /* back rim strip */
  panel(8, 1.2, 0.1, 0, 3.6, -5.5, 1, 1, 1, 1.5);
  /* low blue floor bounce */
  panel(12, 0.1, 12, 0, -2.6, 0, 0.18, 0.28, 0.75, 1);
  /* small bright kicker */
  panel(1.2, 1.2, 0.1, 2.8, 2.6, 3.4, 1, 0.95, 0.85, 3.2);

  const target = pmrem.fromScene(env, 0.035);
  pmrem.dispose();
  env.traverse(function (o) {
    if (o.isMesh) {
      o.geometry.dispose();
      o.material.dispose();
    }
  });
  return target.texture;
}
