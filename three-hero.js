import * as THREE from 'three';
import {
  createBar,
  createPlate,
  createEnvironment,
  stackOffsets,
  PLATE_START
} from './bar-model.js';
import {
  createProteinTub,
  createKettlebell,
  createShaker,
  createDumbbell,
  createTreadmill
} from './hero-props.js';

const hero = document.querySelector('.hero');
const canvas = document.querySelector('[data-hero-canvas]');
const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)');

if (hero && canvas) {
  boot().catch(function () {
    canvas.hidden = true;
  });
}

async function boot() {
  let renderer;
  try {
    renderer = new THREE.WebGLRenderer({
      canvas: canvas,
      antialias: true,
      alpha: true,
      powerPreference: 'high-performance'
    });
  } catch (err) {
    canvas.hidden = true;
    return;
  }

  renderer.setClearColor(0x000000, 0);
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.12;

  /* Wait briefly for Khand and Archivo so the props print uses them. */
  try {
    if (document.fonts && document.fonts.ready) {
      await Promise.race([
        document.fonts.ready,
        new Promise(function (resolve) { window.setTimeout(resolve, 1400); })
      ]);
    }
  } catch (err) { /* fonts are optional */ }

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(34, 1, 0.1, 80);
  const FOV = THREE.MathUtils.degToRad(camera.fov);

  scene.environment = createEnvironment(renderer);

  scene.add(new THREE.HemisphereLight(0xbfd0ff, 0x1b2a66, 0.9));

  const key = new THREE.DirectionalLight(0xffffff, 2.9);
  key.position.set(2.4, 4.2, 3.6);
  scene.add(key);

  const rim = new THREE.DirectionalLight(0x7aa2ff, 2.4);
  rim.position.set(-3.2, 1.2, -2.6);
  scene.add(rim);

  const warm = new THREE.DirectionalLight(0xffc46b, 1.2);
  warm.position.set(3.2, -1.4, 2.6);
  scene.add(warm);

  const stage = new THREE.Group();
  scene.add(stage);

  /* ---------- Loaded barbell ---------- */

  const barWrap = new THREE.Group();
  const bar = createBar();
  const weights = [25, 25, 20, 10];
  const offs = stackOffsets(weights);
  weights.forEach(function (w, i) {
    [-1, 1].forEach(function (s) {
      const p = createPlate(w);
      p.position.x = s * (PLATE_START + offs[i]);
      bar.add(p);
    });
  });
  barWrap.add(bar);
  stage.add(barWrap);

  const baseRot = new THREE.Euler(-0.26, -0.5, 0.34);
  const basePos = new THREE.Vector3();

  /* ---------- Floating gym props ---------- */

  const props = [];

  function addProp(build, cfg) {
    const holder = new THREE.Group();
    const model = build();
    /* Centre the model so it floats around its own middle. */
    const box = new THREE.Box3().setFromObject(model);
    const mid = box.getCenter(new THREE.Vector3());
    model.position.set(-mid.x, -mid.y, -mid.z);
    holder.add(model);
    stage.add(holder);
    props.push({
      holder: holder,
      cfg: cfg,
      phase: Math.random() * Math.PI * 2,
      baseX: 0,
      baseY: 0
    });
  }

  /* fx and fy are fractions of the stage rect, -1 is the edge. */
  addProp(createProteinTub, {
    fx: -0.6, fy: 0.66, z: 0.1, scale: 1,
    mfx: -0.64, mfy: 0.56, mscale: 0.78, mobile: true,
    rot: [-0.05, -0.3, 0.1], bob: 0.03, sway: 0.22, speed: 0.55
  });
  addProp(createTreadmill, {
    fx: 0.05, fy: 0.67, z: 0.08, scale: 0.98,
    mfx: 0.06, mfy: 0.68, mscale: 0.9, mobile: false,
    rot: [0.2, -1.02, 0.04], bob: 0.026, sway: 0.16, speed: 0.48
  });
  addProp(createKettlebell, {
    fx: 0.58, fy: -0.58, z: 0.08, scale: 1.05,
    mfx: 0.62, mfy: -0.58, mscale: 0.78, mobile: true,
    rot: [0.08, 0.34, -0.12], bob: 0.028, sway: 0.2, speed: 0.62
  });
  addProp(createShaker, {
    fx: 0.72, fy: 0.68, z: 0.14, scale: 0.95,
    mfx: 0.72, mfy: 0.68, mscale: 0.8, mobile: false,
    rot: [0.08, -0.34, -0.22], bob: 0.034, sway: 0.24, speed: 0.7
  });
  addProp(createDumbbell, {
    fx: -0.62, fy: -0.64, z: 0.1, scale: 1.05,
    mfx: -0.62, mfy: -0.64, mscale: 0.8, mobile: false,
    rot: [0.3, -0.52, 0.26], bob: 0.026, sway: 0.22, speed: 0.6
  });

  /* ---------- Chalk dust ---------- */

  function dustTexture() {
    const c = document.createElement('canvas');
    c.width = c.height = 64;
    const ctx = c.getContext('2d');
    const g = ctx.createRadialGradient(32, 32, 0, 32, 32, 32);
    g.addColorStop(0, 'rgba(255,255,255,0.95)');
    g.addColorStop(0.35, 'rgba(255,255,255,0.42)');
    g.addColorStop(1, 'rgba(255,255,255,0)');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, 64, 64);
    const t = new THREE.CanvasTexture(c);
    t.colorSpace = THREE.SRGBColorSpace;
    return t;
  }

  const DUST = 360;
  const dustPos = new Float32Array(DUST * 3);
  const dustSeed = new Float32Array(DUST);
  for (let i = 0; i < DUST; i++) {
    dustPos[i * 3] = (Math.random() - 0.5) * 8.4;
    dustPos[i * 3 + 1] = (Math.random() - 0.5) * 5.8;
    dustPos[i * 3 + 2] = (Math.random() - 0.5) * 3.4 - 0.4;
    dustSeed[i] = Math.random();
  }
  const dustGeo = new THREE.BufferGeometry();
  dustGeo.setAttribute('position', new THREE.BufferAttribute(dustPos, 3));
  const dustMat = new THREE.PointsMaterial({
    map: dustTexture(),
    size: 0.032,
    sizeAttenuation: true,
    transparent: true,
    opacity: 0.45,
    depthWrite: false,
    color: 0xffffff
  });
  const dust = new THREE.Points(dustGeo, dustMat);
  stage.add(dust);

  function updateDust(dt, time) {
    const arr = dustGeo.attributes.position.array;
    for (let i = 0; i < DUST; i++) {
      const k = i * 3;
      const s = dustSeed[i];
      arr[k + 1] += dt * (0.015 + s * 0.05);
      arr[k] += Math.sin(time * 0.4 + s * 22) * dt * 0.012;
      if (arr[k + 1] > 2.9) {
        arr[k + 1] = -2.9;
        arr[k] = (Math.random() - 0.5) * 8.4;
      }
      if (arr[k] > 4.2) arr[k] = -4.2;
      else if (arr[k] < -4.2) arr[k] = 4.2;
    }
    dustGeo.attributes.position.needsUpdate = true;
  }

  /* ---------- Layout ---------- */

  let reduce = reduceMotion.matches;
  let live = false;
  let inView = true;
  let running = false;
  let rafId = 0;
  let t = 0;
  const clock = new THREE.Clock();
  const pointer = { x: 0, y: 0, tx: 0, ty: 0 };

  function layout() {
    const w = hero.clientWidth;
    const h = hero.clientHeight;
    if (!w || !h) return;

    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.setSize(w, h, false);

    const aspect = w / h;
    camera.aspect = aspect;
    camera.updateProjectionMatrix();

    const stacked = aspect < 1.05;
    const camZ = stacked ? 4.6 : 3.6;
    camera.position.set(0, stacked ? 0 : 0.06, camZ);
    camera.lookAt(0, 0, 0);
    camera.updateMatrixWorld();

    const halfH = Math.tan(FOV / 2) * camZ;
    const halfW = halfH * aspect;

    /* The 3D stage fills the hero media block; nothing sits behind it. */
    const heroRect = hero.getBoundingClientRect();
    const media = hero.querySelector('.hero__media');
    let wcx = 0;
    let wcy = 0;
    let pw = halfW * 2;
    let ph = halfH * 2;

    if (media) {
      const mr = media.getBoundingClientRect();
      if (mr.width > 0) {
        const px = (mr.left + mr.right) / 2;
        const py = (mr.top + mr.bottom) / 2;
        const ndcX = ((px - heroRect.left) / heroRect.width) * 2 - 1;
        const ndcY = -(((py - heroRect.top) / heroRect.height) * 2 - 1);
        wcx = ndcX * halfW;
        wcy = ndcY * halfH;
        pw = (mr.width / heroRect.width) * 2 * halfW;
        ph = (mr.height / heroRect.height) * 2 * halfH;
      }
    }

    if (stacked) {
      barWrap.position.set(wcx, wcy, 0.15);
      barWrap.scale.setScalar(Math.min((pw * 1.02) / 2.7, 1));
      baseRot.set(-0.3, -0.44, 0.27);
    } else {
      barWrap.position.set(wcx - pw * 0.06, wcy + ph * 0.01, 0.25);
      barWrap.scale.setScalar(pw / 2.7);
      baseRot.set(-0.26, -0.5, 0.34);
    }
    basePos.copy(barWrap.position);
    barWrap.rotation.copy(baseRot);

    props.forEach(function (p) {
      const c = p.cfg;
      const shown = !stacked || c.mobile;
      p.holder.visible = shown;
      const fx = stacked ? c.mfx : c.fx;
      const fy = stacked ? c.mfy : c.fy;
      const sc = stacked ? c.mscale : c.scale;
      p.baseX = wcx + fx * pw / 2;
      p.baseY = wcy + fy * ph / 2;
      p.holder.position.set(p.baseX, p.baseY, c.z);
      p.holder.scale.setScalar(sc);
      p.holder.rotation.set(c.rot[0], c.rot[1], c.rot[2]);
    });

    if (reduce) renderFrame(0);
  }

  /* ---------- Frame loop ---------- */

  function renderFrame(dt) {
    if (!dt) clock.getDelta();
    if (dt > 0) t += dt;

    if (!reduce && dt > 0) {
      pointer.x += (pointer.tx - pointer.x) * 0.06;
      pointer.y += (pointer.ty - pointer.y) * 0.06;

      barWrap.position.y = basePos.y + Math.sin(t * 0.9) * 0.035;
      barWrap.rotation.set(
        baseRot.x + Math.sin(t * 0.7) * 0.025,
        baseRot.y + Math.sin(t * 0.45) * 0.1,
        baseRot.z + Math.sin(t * 0.55) * 0.02
      );

      props.forEach(function (p) {
        if (!p.holder.visible) return;
        const c = p.cfg;
        const tt = t * c.speed + p.phase;
        p.holder.position.y = p.baseY + Math.sin(tt) * c.bob;
        p.holder.position.x = p.baseX + Math.cos(tt * 0.7) * 0.012;
        p.holder.rotation.set(
          c.rot[0] + Math.sin(tt * 0.8 + 0.6) * 0.05,
          c.rot[1] + Math.sin(tt * 0.62) * c.sway,
          c.rot[2] + Math.cos(tt * 0.74) * 0.05
        );
      });

      updateDust(dt, t);

      stage.rotation.x = pointer.y * 0.06;
      stage.rotation.y = pointer.x * 0.12;
      stage.position.x = pointer.x * 0.1;
      stage.position.y = -pointer.y * 0.06;
    }

    renderer.render(scene, camera);
    if (!live) {
      live = true;
      canvas.classList.add('is-live');
    }
  }

  function frame() {
    rafId = 0;
    if (!inView || reduce) {
      running = false;
      return;
    }
    const dt = Math.min(clock.getDelta(), 0.05);
    renderFrame(dt);
    if (!reduce && inView) {
      running = true;
      rafId = window.requestAnimationFrame(frame);
    } else {
      running = false;
    }
  }

  function start() {
    if (reduce) {
      renderFrame(0);
      return;
    }
    if (running || rafId) return;
    running = true;
    clock.getDelta();
    rafId = window.requestAnimationFrame(frame);
  }

  function stop() {
    if (rafId) window.cancelAnimationFrame(rafId);
    rafId = 0;
    running = false;
  }

  /* ---------- Pointer parallax ---------- */

  window.addEventListener('pointermove', function (e) {
    if (reduce) return;
    const r = hero.getBoundingClientRect();
    if (e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom) {
      pointer.tx = 0;
      pointer.ty = 0;
      return;
    }
    pointer.tx = ((e.clientX - r.left) / r.width - 0.5) * 2;
    pointer.ty = ((e.clientY - r.top) / r.height - 0.5) * 2;
  }, { passive: true });

  document.documentElement.addEventListener('mouseleave', function () {
    pointer.tx = 0;
    pointer.ty = 0;
  });

  /* ---------- Observe resize, visibility and motion preference ---------- */

  if ('ResizeObserver' in window) {
    new ResizeObserver(layout).observe(hero);
  } else {
    window.addEventListener('resize', layout);
  }

  if ('IntersectionObserver' in window) {
    new IntersectionObserver(function (entries) {
      inView = entries[0].isIntersecting;
      if (inView) start();
      else stop();
    }, { threshold: 0.02 }).observe(hero);
  }

  document.addEventListener('visibilitychange', function () {
    if (document.hidden) stop();
    else start();
  });

  if (reduceMotion.addEventListener) {
    reduceMotion.addEventListener('change', function (e) {
      reduce = e.matches;
      stop();
      if (reduce) renderFrame(0);
      else start();
    });
  }

  layout();
  start();
}
