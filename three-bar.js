import * as THREE from 'three';
import {
  createBar,
  createPlate,
  createEnvironment,
  stackOffsets,
  PLATE_START,
  PLATE_THICK,
  PLATE_RADII,
  SLEEVE_END
} from './bar-model.js';

const canvas = document.querySelector('[data-bar-canvas]');
const barEl = document.querySelector('[data-bar]');
const section = document.getElementById('load');
const api = window.plateNineBar;
const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)');

if (canvas && barEl && api) {
  boot().catch(function () {
    if (!barEl.classList.contains('is-3d')) canvas.hidden = true;
  });
}

async function boot() {
  let renderer;
  try {
    renderer = new THREE.WebGLRenderer({ canvas: canvas, antialias: true, alpha: true });
  } catch (err) {
    canvas.hidden = true;
    return;
  }

  renderer.setClearColor(0x000000, 0);
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.1;
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;

  try {
    if (document.fonts && document.fonts.ready) {
      await Promise.race([
        document.fonts.ready,
        new Promise(function (resolve) { window.setTimeout(resolve, 1200); })
      ]);
    }
  } catch (err) { /* fonts are optional */ }

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(26, 1, 0.1, 40);
  const FOV = THREE.MathUtils.degToRad(camera.fov);

  scene.environment = createEnvironment(renderer);

  scene.add(new THREE.HemisphereLight(0xa9c2ff, 0x141d44, 0.6));

  const key = new THREE.DirectionalLight(0xffffff, 3.0);
  key.position.set(1.8, 2.6, 2.4);
  key.castShadow = true;
  key.shadow.mapSize.set(2048, 2048);
  key.shadow.camera.near = 0.5;
  key.shadow.camera.far = 12;
  key.shadow.camera.left = -1.8;
  key.shadow.camera.right = 1.8;
  key.shadow.camera.top = 1.2;
  key.shadow.camera.bottom = -1.2;
  key.shadow.bias = -0.0008;
  key.shadow.radius = 5;
  scene.add(key);

  const rim = new THREE.DirectionalLight(0x6f9bff, 2.2);
  rim.position.set(-2.6, 1.3, -2.2);
  scene.add(rim);

  const fill = new THREE.DirectionalLight(0xffd9a0, 0.85);
  fill.position.set(0.6, -1.6, 2.6);
  scene.add(fill);

  /* Soft shadow catcher over the section background. */
  const floor = new THREE.Mesh(
    new THREE.PlaneGeometry(8, 4),
    new THREE.ShadowMaterial({ opacity: 0.5, color: 0x050914 })
  );
  floor.rotation.x = -Math.PI / 2;
  floor.position.y = -(PLATE_RADII[25] + 0.035);
  floor.receiveShadow = true;
  scene.add(floor);

  const bar = createBar();
  scene.add(bar);

  /* ---------- Plate state, mirrors app.js ---------- */

  const mounts = { left: [], right: [] };
  const tweens = [];
  const ENTER_X = SLEEVE_END + 0.24;
  let reduce = reduceMotion.matches;

  function signOf(side) {
    return side === 'left' ? -1 : 1;
  }

  function makeHolder(weight) {
    const holder = new THREE.Group();
    const plate = createPlate(weight);
    holder.add(plate);
    return holder;
  }

  function targetX(offset, weight) {
    return PLATE_START + offset + PLATE_THICK[weight] / 2;
  }

  function slideOut(holder, sign) {
    if (reduce) {
      bar.remove(holder);
      return;
    }
    tweens.push({
      holder: holder,
      fromX: holder.position.x,
      toX: sign * ENTER_X,
      fromSpin: holder.rotation.x,
      toSpin: sign * 2.6,
      t: 0,
      dur: 0.42,
      delay: 0,
      out: true
    });
  }

  function sync(weights) {
    const list = Array.isArray(weights) ? weights.slice(0, 4) : [];
    const offs = stackOffsets(list);

    ['left', 'right'].forEach(function (side) {
      const sign = signOf(side);
      const mounts_ = mounts[side];

      while (mounts_.length > list.length) {
        const entry = mounts_.pop();
        slideOut(entry.holder, sign);
      }

      for (let i = mounts_.length; i < list.length; i++) {
        const w = list[i];
        const holder = makeHolder(w);
        const toX = sign * targetX(offs[i], w);
        bar.add(holder);
        mounts_.push({ weight: w, holder: holder });

        if (reduce) {
          holder.position.x = toX;
        } else {
          holder.position.x = sign * ENTER_X;
          holder.rotation.x = sign * -2.4;
          tweens.push({
            holder: holder,
            fromX: sign * ENTER_X,
            toX: toX,
            fromSpin: sign * -2.4,
            toSpin: 0,
            t: 0,
            dur: 0.52,
            delay: 0,
            out: false
          });
        }
      }
    });

    scheduleRender();
  }

  let renderQueued = false;
  function scheduleRender() {
    if (!reduce || renderQueued) return;
    renderQueued = true;
    window.requestAnimationFrame(function () {
      renderQueued = false;
      if (reduce) renderFrame(0);
    });
  }

  function easeOutCubic(p) {
    return 1 - Math.pow(1 - p, 3);
  }

  function easeOutBack(p) {
    const s = 1.25;
    const q = p - 1;
    return 1 + (s + 1) * q * q * q + s * q * q;
  }

  function updateTweens(dt) {
    for (let i = tweens.length - 1; i >= 0; i--) {
      const tw = tweens[i];
      if (tw.delay > 0) {
        tw.delay -= dt;
        continue;
      }
      tw.t += dt;
      const p = Math.min(tw.t / tw.dur, 1);

      if (tw.out) {
        const e = p * p;
        tw.holder.position.x = tw.fromX + (tw.toX - tw.fromX) * e;
        tw.holder.rotation.x = tw.fromSpin + (tw.toSpin - tw.fromSpin) * e;
        if (p >= 1) {
          bar.remove(tw.holder);
          tweens.splice(i, 1);
        }
      } else {
        tw.holder.position.x = tw.fromX + (tw.toX - tw.fromX) * easeOutBack(p);
        tw.holder.rotation.x = tw.fromSpin * (1 - easeOutCubic(p));
        if (p >= 1) {
          tw.holder.position.x = tw.toX;
          tw.holder.rotation.x = 0;
          tweens.splice(i, 1);
        }
      }
    }
  }

  /* ---------- Layout ---------- */

  function layout() {
    const w = barEl.clientWidth;
    const h = barEl.clientHeight;
    if (!w || !h) return;

    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.setSize(w, h, false);

    camera.aspect = w / h;
    camera.updateProjectionMatrix();

    const fitW = ENTER_X * 1.06;
    const fitH = 0.42;
    const tan = Math.tan(FOV / 2);
    const distW = fitW / (tan * camera.aspect);
    const distH = fitH / tan;
    const dist = Math.max(distW, distH);

    /* On narrow screens swing the camera round so the plates show their faces. */
    const side = camera.aspect < 2 ? 0.34 : 0.1;
    camera.position.set(dist * side, dist * 0.13, dist * Math.sqrt(Math.max(0.1, 1 - side * side - 0.0169)));
    camera.lookAt(camera.aspect < 2 ? 0.03 : 0, 0.01, 0);
    camera.updateMatrixWorld();

    scheduleRender();
  }

  /* ---------- Idle motion and hover tilt ---------- */

  let live = false;
  let inView = true;
  let running = false;
  let rafId = 0;
  let t = 0;
  const clock = new THREE.Clock();
  const pointer = { x: 0, y: 0, tx: 0, ty: 0 };

  function renderFrame(dt) {
    if (!dt) clock.getDelta();
    if (dt > 0) t += dt;

    if (!reduce && dt > 0) {
      pointer.x += (pointer.tx - pointer.x) * 0.07;
      pointer.y += (pointer.ty - pointer.y) * 0.07;

      updateTweens(dt);

      bar.rotation.y = pointer.x * 0.16;
      bar.rotation.x = pointer.y * -0.07;
      bar.position.y = Math.sin(t * 0.8) * 0.006;
    }

    renderer.render(scene, camera);
    if (!live) {
      live = true;
      barEl.classList.add('is-3d');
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

  if (section) {
    section.addEventListener('pointermove', function (e) {
      if (reduce) return;
      const r = barEl.getBoundingClientRect();
      if (e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom) {
        pointer.tx = 0;
        pointer.ty = 0;
        return;
      }
      pointer.tx = ((e.clientX - r.left) / r.width - 0.5) * 2;
      pointer.ty = ((e.clientY - r.top) / r.height - 0.5) * 2;
    }, { passive: true });
    section.addEventListener('pointerleave', function () {
      pointer.tx = 0;
      pointer.ty = 0;
    });
  }

  if ('ResizeObserver' in window) {
    new ResizeObserver(layout).observe(barEl);
  } else {
    window.addEventListener('resize', layout);
  }

  if ('IntersectionObserver' in window) {
    new IntersectionObserver(function (entries) {
      inView = entries[0].isIntersecting;
      if (inView) start();
      else stop();
    }, { threshold: 0.02 }).observe(barEl);
  }

  document.addEventListener('visibilitychange', function () {
    if (document.hidden) stop();
    else start();
  });

  if (reduceMotion.addEventListener) {
    reduceMotion.addEventListener('change', function (e) {
      reduce = e.matches;
      stop();
      if (reduce) {
        tweens.length = 0;
        renderFrame(0);
      } else {
        start();
      }
    });
  }

  api.subscribe(sync);
  layout();
  sync(api.get());
  start();
}
