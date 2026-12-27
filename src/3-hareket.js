/* ---- HAREKET: zemin, yüz ifadeleri, animasyonlar, bakış, kalite kademesi ve denetimler ---- */
const floor = mesh(new T.PlaneGeometry(60, 60), new T.ShadowMaterial({
  opacity: .13
}), scene);
floor.rotation.x = -Math.PI / 2;
floor.castShadow = false;
floor.position.y = -.01;
const blobT = tex(256, (g, s) => {
  const r = g.createRadialGradient(128, 128, 20, 128, 128, 128);
  r.addColorStop(0, 'rgba(20,22,28,.5)');
  r.addColorStop(1, 'rgba(20,22,28,0)');
  g.fillStyle = r;
  g.fillRect(0, 0, s, s);
}, 1, 1);
const blob = new T.Mesh(new T.PlaneGeometry(5.6, 3.2), new T.MeshBasicMaterial({
  map: blobT,
  transparent: true,
  depthWrite: false
}));
blob.rotation.x = -Math.PI / 2;
blob.position.set(.1, 0, .2);
scene.add(blob);


const arcEye = (ex, ey, pts) => {
  const q = pts.map(([x, y]) => [x * 1.35, y * 1.35]).map(([x, y]) => [ex + x, ey + y, front(ex + x, ey + y, .13)]);
  const m = tube(q, .055, eyeM, head);
  m.castShadow = false;
  m.visible = false;
  return m;
};
const E = [
  [-EX, EY],
  [EX, EY]
];
const moods = {
  happy: E.map(([x, y]) => arcEye(x, y, [
    [-.27, -.1],
    [-.13, .11],
    [0, .17],
    [.13, .11],
    [.27, -.1]
  ])),
  sleep: E.map(([x, y]) => arcEye(x, y, [
    [-.27, .02],
    [-.13, -.07],
    [0, -.1],
    [.13, -.07],
    [.27, .02]
  ])),
  sad: E.map(([x, y], i) => arcEye(x, y, [
    [-.25, i ? .08 : -.12],
    [0, -.02],
    [.25, i ? -.12 : .08]
  ]))
};
const zTex = tex(128, (g) => {
  g.font = '700 90px system-ui';
  g.fillStyle = '#fff';
  g.textAlign = 'center';
  g.textBaseline = 'middle';
  g.fillText('z', 64, 64);
}, 1, 1);
const zs = [0, 1, 2].map(() => {
  const m = new T.Sprite(new T.SpriteMaterial({
    map: zTex,
    transparent: true,
    depthWrite: false
  }));
  m.visible = false;
  scene.add(m);
  return m;
});


const {
  sin,
  cos,
  abs,
  min,
  max,
  PI,
  pow
} = Math;
// kulak (+ dik, - yatık), kuyruk hızı, genişliği ve kalkıklığı
const MIMIK = {
  walk: { hiz: 4, gen: .3 }, run: { ear: -.35, hiz: 9, gen: .3, tl: .3 }, jump: { ear: .3, tl: -.3 },
  wave: { ear: .2, hiz: 5, gen: .3 }, cheer: { ear: .3, hiz: 8, gen: .4, tl: -.15 }, dance: { hiz: 5.4, gen: .5 },
  sad: { ear: -1, hiz: .8, gen: .08, tl: .5 }, wow: { ear: .55, hiz: 14, gen: .07, tl: -.3 }, sleep: { ear: -.45, hiz: .7, gen: .12, tl: .35 }
};
const ease = k => {
  k = max(0, min(1, k));
  return k * k * (3 - 2 * k);
};
const span = (t, a, b) => ease((t - a) / (b - a));
const rest = () => ({
  y: 0,
  sq: 1,
  lean: 0,
  sway: 0,
  twist: 0,
  hx: 0,
  hy: .43,
  hz: -.08,
  lz: 0,
  lx: 0,
  rz: 0,
  rx: 0,
  ry: 0,
  llx: 0,
  rlx: 0,
  turn: 0,
  eye: 1,
  ear: 0,
  tail: 0,
  tl: 0
});
const ANIMS = {
  idle: {
    label: 'Bekle',
    f(t, p) {
      const b = sin(t * 1.8);
      p.sq = 1 + b * .006;
      p.lz = -b * .02;
      p.rz = b * .02;
      const c = t % 9;
      p.hy += -.55 * span(c, 3, 3.6) * (1 - span(c, 5, 5.6)) + .25 * span(c, 6.4, 7) * (1 - span(c, 7.8, 8.4));
      p.hz += .05 * sin(t * .7);
    }
  },
  walk: {
    label: 'Yürü',
    f(t, p) {
      const w = t * 6.2,
        a = sin(w);
      p.llx = -a * .42;
      p.rlx = a * .42;
      p.lx = a * .45;
      p.rx = -a * .45;
      p.y = abs(cos(w)) * .1;
      p.sway = a * .045;
      p.twist = a * .07;
      p.lean = .05;
      p.hz += -a * .04;
      p.hy = .3;
    }
  },
  run: {
    label: 'Koş',
    f(t, p) {
      const w = t * 10.5,
        a = sin(w);
      p.llx = -a * .8;
      p.rlx = a * .8;
      p.lx = a * 1.05 - .15;
      p.rx = -a * 1.05 - .15;
      p.lz = -.25;
      p.rz = .25;
      p.y = abs(cos(w)) * .32;
      p.lean = .22;
      p.hx = -.12;
      p.twist = a * .1;
      p.hy = .3;
      p.sq = 1 + abs(cos(w)) * .025 - .015;
    }
  },
  jump: {
    label: 'Zıpla',
    once: 1.7,
    f(t, p) {
      const crouch = span(t, 0, .25) * (1 - span(t, .25, .35)),
        air = max(0, min(1, (t - .3) / .75)),
        land = span(t, 1.02, 1.12) * (1 - span(t, 1.12, 1.45));
      p.y = 4 * .9 * air * (1 - air);
      p.sq = 1 - .14 * crouch + .08 * sin(PI * air) - .16 * land;
      const up = span(t, .25, .5) * (1 - span(t, .85, 1.2));
      p.lz = -1.5 * up;
      p.rz = 1.5 * up;
      p.lx = p.rx = .4 * crouch;
      p.llx = p.rlx = -.25 * sin(PI * air);
      p.hx = .16 * crouch - .18 * up + .14 * land;
    }
  },
  wave: {
    label: 'Selam',
    once: 2.8,
    mood: 'happy',
    f(t, p) {
      const k = span(t, 0, .45) * (1 - span(t, 2.3, 2.8));
      p.rz = k * (1.3 + sin(t * 11) * .3);
      p.rx = -.1 * k;
      p.ry = -.45 * k;
      p.hz += .14 * k;
      p.hy = .13 - .05 * k;
      p.sway = -.05 * k;
      p.lz = -.08 * k;
    }
  },
  cheer: {
    label: 'Sevin',
    mood: 'happy',
    f(t, p) {
      const w = t * 7,
        h = abs(sin(w));
      p.y = h * .55;
      p.sq = 1 - .09 * (1 - span(h, 0, .45)) + .03 * h;
      p.lz = -1.9 - sin(t * 14) * .18;
      p.rz = 1.9 + sin(t * 14) * .18;
      p.hx = -.14;
      p.hz += sin(w) * .08;
      p.llx = p.rlx = -h * .12;
    }
  },
  dance: {
    label: 'Dans',
    mood: 'happy',
    f(t, p) {
      const w = t * 5.4,
        a = sin(w);
      p.sway = a * .14;
      p.twist = sin(w * .5) * .35;
      p.y = abs(cos(w)) * .18;
      p.sq = 1 - .035 * abs(a);
      p.lz = -.5 - max(0, a) * 1.3;
      p.rz = .5 + max(0, -a) * 1.3;
      p.lx = -max(0, a) * .5;
      p.rx = -max(0, -a) * .5;
      p.hz = -.08 - a * .16;
      p.hy = .43 + sin(w * .5) * .25;
      p.llx = -max(0, a) * .28;
      p.rlx = -max(0, -a) * .28;
    }
  },
  sad: {
    label: 'Üzgün',
    mood: 'sad',
    f(t, p) {
      const sigh = sin(t * 1.3);
      p.lean = .14 + sigh * .015;
      p.hx = .1 + sigh * .03;
      p.hy = .1 + sin(t * .6) * .12;
      p.lz = .15;
      p.rz = -.05;
      p.lx = p.rx = -.12;
      p.sq = .975 + sigh * .008;
    }
  },
  wow: {
    label: 'Şaşır',
    once: 2.2,
    f(t, p) {
      const k = span(t, 0, .14) * (1 - span(t, 1.6, 2.2)),
        hop = max(0, sin(PI * min(1, t / .34)));
      p.y = hop * .3;
      p.lean = -.12 * k;
      p.hx = -.14 * k;
      p.lz = -.75 * k;
      p.rz = .75 * k;
      p.lx = p.rx = -.35 * k;
      p.eye = 1 + .35 * k;
      p.hz += sin(t * 30) * .02 * k;
    }
  },
  sleep: {
    label: 'Uyu',
    mood: 'sleep',
    f(t, p) {
      const b = sin(t * 1.4);
      p.sq = .97 + b * .018;
      p.lean = .1 + b * .02;
      p.hx = .26 + b * .04;
      p.hz = -.2;
      p.hy = .3;
      p.lz = -b * .015;
      p.rz = b * .015;
    }
  },
};


let yaw = 0, 
  pitch = 0, 
  zoom = 1, 
  drag = null, 
  follow = true, 
  spin = false, 
  blinkAt = 1.8, 
  blinkT = -1, 
  mx = 0, 
  my = 0, 
  time = 0;

const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
let cur = 'idle',
  animT = 0,
  fade = 1,
  from = rest(),
  pose = rest(),
  speed = 1;
const $ = id => document.getElementById(id);

function play(name) {
  from = {
    ...pose
  };
  cur = name;
  animT = 0;
  fade = 0;
  document.querySelectorAll('[data-a]').forEach(b => b.setAttribute('aria-pressed', b.dataset.a === name));
}
const keys = Object.keys(ANIMS);
keys.forEach(k => {
  const b = document.createElement('button');
  b.dataset.a = k;
  b.textContent = ANIMS[k].label;
  b.setAttribute('aria-pressed', k === cur);
  b.onclick = () => play(k);
  $('anims').appendChild(b);
});
addEventListener('keydown', e => {
  const i = '1234567890'.indexOf(e.key);
  if (e.key && i >= 0 && keys[i]) play(keys[i]);
});
cv.onpointerdown = e => {
  drag = [e.clientX, e.clientY];
  cv.setPointerCapture(e.pointerId);
};
cv.onpointerup = cv.onpointercancel = () => drag = null;
addEventListener('pointermove', e => {
  sonOynama = time;
  fareVar = true;
  mx = e.clientX / innerWidth * 2 - 1;
  my = e.clientY / innerHeight * 2 - 1;
  if (!drag) return;
  yaw -= (e.clientX - drag[0]) * .008;
  pitch = max(-.12, min(.6, pitch + (e.clientY - drag[1]) * .005));
  drag = [e.clientX, e.clientY];
});
cv.addEventListener('wheel', e => {
  e.preventDefault();
  zoom = max(.45, min(1.8, zoom * (1 + e.deltaY * .001)));
}, {
  passive: false
});
const toggle = (id, fn) => $(id).onclick = () => $(id).setAttribute('aria-pressed', fn());
toggle('follow', () => follow = !follow);
toggle('spin', () => spin = !spin);
$('speed').oninput = e => speed = +e.target.value;
$('reset').onclick = () => {
  yaw = pitch = 0;
  zoom = 1;
  spin = false;
  follow = true;
  $('spin').setAttribute('aria-pressed', false);
  $('follow').setAttribute('aria-pressed', true);
  play('idle');
};

function resize() {
  const w = cv.clientWidth,
    h = cv.clientHeight;
  renderer.setSize(w, h, false);
  camera.aspect = w / h;
  camera.updateProjectionMatrix();
}
addEventListener('resize', resize);
resize();
let followW = 0, sonOynama = -99, fareVar = false, basY = 0, basX = 0, my2 = 0;
const hedef = new T.Vector3(), istenen = new T.Vector3(), yerel = new T.Vector3(),
  goz = [new T.Vector2(), new T.Vector2()];
const IZLE = { sleep: 0, sad: .45, dance: .6, cheer: .7 };
const kis = (v, a) => max(-a, min(a, v));
addEventListener('pointerup', e => { if (e.pointerType !== 'mouse') sonOynama = time - 4; });
document.documentElement.addEventListener('pointerleave', () => sonOynama = -99);

function bakis(dt, P) {
  const K = h => dt ? 1 - Math.exp(-dt * h) : 1;
  if (follow && fareVar && time - sonOynama < 6) {
    const r = cv.getBoundingClientRect();
    istenen.set(((mx + 1) / 2 * innerWidth - r.left) / r.width * 2 - 1, 1 - ((my + 1) / 2 * innerHeight - r.top) / r.height * 2, .5)
      .unproject(camera).sub(camera.position).normalize();
    // imlecin, kedinin 6 birim önündeki noktası
    istenen.multiplyScalar(camera.position.length() - 6).add(camera.position);
  } else istenen.copy(camera.position);
  if (!still) { // gözün küçük sıçramaları
    const a = Math.floor(time * .8);
    istenen.x += sin(a * 12.9) * .25;
    istenen.y += sin(a * 78.2) * .15;
  }
  hedef.lerp(istenen, K(14));
  hero.updateWorldMatrix(true, false);
  upper.updateWorldMatrix(false, false);
  yerel.copy(hedef);
  upper.worldToLocal(yerel).sub(head.position);
  const ya = Math.atan2(yerel.x, yerel.z), pi = -Math.atan2(yerel.y, Math.hypot(yerel.x, yerel.z)),
    on = 1 - ease((abs(ya) - 1.5) / .8), w = followW * (IZLE[cur] ?? 1);
  basY += (kis(ya * .78, 1.05) * on - basY) * K(6);
  basX += (kis(pi * .65, .38) * on - basX) * K(6);
  head.rotation.set(P.hx + w * basX, P.hy + w * (basY - P.hy), P.hz * (1 - .35 * w));
  head.updateWorldMatrix(false, false);
  my2 = -basX;
  goz.forEach((g, i) => {
    yerel.copy(hedef);
    head.worldToLocal(yerel);
    yerel.x -= i ? EX : -EX;
    yerel.y -= EY;
    yerel.z -= front(EX, EY) - .5;
    yerel.normalize();
    const v = yerel.z > .1 ? 1 : 0;
    g.x += (kis(yerel.x * 1.25 * v, .34) - g.x) * K(22);
    g.y += (kis(yerel.y * 1.15 * v, .26) - g.y) * K(22);
  });
}

function step(dt) {
  time += dt;
  if (spin) yaw += dt * .6;
  animT += dt * speed;
  fade = min(1, fade + dt / .35);
  let A = ANIMS[cur];
  if (A.once && animT >= A.once) {
    play('idle');
    A = ANIMS.idle;
  }
  const target = rest();
  if (!(still && cur === 'idle')) A.f(animT, target);
  const M = MIMIK[cur] ?? {};
  target.ear = M.ear ?? 0;
  target.tl = M.tl ?? 0;
  target.tail = still ? 0 : sin(time * (M.hiz ?? 1.5)) * (M.gen ?? .22);
  const k = ease(fade);
  for (const n in pose) pose[n] = from[n] + (target[n] - from[n]) * k;
  const P = pose;
  hero.position.y = P.y;
  const wide = 1 / Math.sqrt(P.sq);
  hero.scale.set(wide, P.sq, wide);
  upper.rotation.set(P.lean, P.twist + basY * .16 * followW, P.sway);
  followW += ((follow ? 1 : 0) - followW) * min(1, dt * 6);
  head.position.y = headY + (still ? 0 : sin(time * 1.8) * .02);
  bakis(dt, P);
  armL.rotation.set(P.lx, 0, P.lz);
  armR.rotation.set(P.rx, P.ry, P.rz);
  legs[0].rotation.x = P.llx;
  legs[1].rotation.x = P.rlx;
  if (!still && time > blinkAt) {
    blinkT = 0;
    blinkAt = time + 2.5 + Math.random() * 3;
  }
  let lid = 1;
  if (blinkT >= 0) {
    blinkT += dt;
    lid = max(.08, abs(blinkT - .09) / .09);
    if (blinkT > .18) {
      blinkT = -1;
      lid = 1;
    }
  }
  const mood = A.mood, seg = still ? 0 : max(0, sin(time * 2.3) - .97) * 6;
  ears.forEach((e, i) => {
    const s = i ? 1 : -1;
    e.rotation.set(-.12 - max(0, -P.ear) * .45, s * (.28 + max(0, -P.ear) * .3), -s * (.24 - P.ear * .5 + (i ? seg : 0)));
  });
  bendTail(P.tail, P.tl);
  const acik = mood === 'happy' || cur === 'wow';
  mouthOpen.visible = acik;
  tongue.visible = mood === 'happy';
  sparks.forEach((m, i) => {
    const c = still ? .5 : pow(max(0, sin(time * (1.3 + i * .37) + i * 2.1)), 6);
    m.scale.setScalar(.12 + c * .55);
    m.material.opacity = c;
    m.material.rotation = time * .25 + i;
  });
  eyeU.forEach((u, i) => {
    u.uBak.value.copy(goz[i]);
    u.uAc.value = max(0, (lid - .08) / .92) * min(1.08, .87 + (P.eye - 1) * .6 - max(0, my2) * .12);
    u.uBebek.value = 1 + (P.eye - 1) * .6 + (still ? 0 : sin(time * .9) * .03);
  });
  eyes.forEach(e => {
    e.visible = !mood;
    const y0 = e.userData.y ?? (e.userData.y = e.position.y);
    e.position.y = y0;
    e.scale.y = 1 + (P.eye - 1) * .3;
  });
  for (const n in moods) moods[n].forEach(m => m.visible = n === mood);
  zs.forEach((z, i) => {
    z.visible = cur === 'sleep' && fade > .9;
    const c = (time * .35 + i / 3) % 1;
    z.position.set(2.1 + c * 1.3 + sin(c * 9) * .15, 7.6 + c * 2.4, 1);
    z.scale.setScalar(.35 + c * .6);
    z.material.opacity = sin(PI * c);
  });
  blob.material.opacity = max(.25, 1 - P.y * .45);
  blob.scale.setScalar(max(.6, 1 - P.y * .18));
  const fit = max(1, (735 / 1150) / camera.aspect),
    R = 34 * zoom * fit;
  camera.position.set(sin(yaw) * cos(pitch) * R, 4.2 + sin(pitch) * R, cos(yaw) * cos(pitch) * R);
  camera.lookAt(0, 4.85 - (1 - min(1, zoom)) * .2, 0);
  renderer.render(scene, camera);
}

const KADEME = [[2, 1], [1.5, 1], [1.25, .7], [1, .55]];
let kademe = 0, kare = 0, sure = 0, isinma = 2, yavas = 0;
function kademeSec(n) {
  kademe = n;
  renderer.setPixelRatio(min(devicePixelRatio, KADEME[n][0]));
  setShells(Math.round(SHELLS * KADEME[n][1]));
}
function izle(dt) {
  if (dt > .3) return; // sekme değişimi
  if (isinma > 0) { isinma -= dt; return; }
  sure += dt;
  if (++kare < 40) return;
  yavas = sure / kare > 1 / 40 ? yavas + 1 : 0; // tek takılma saymaz
  if (yavas > 1 && kademe < KADEME.length - 1) { kademeSec(kademe + 1); isinma = .4; yavas = 0; }
  kare = sure = 0;
}

const q = new URLSearchParams(location.search), durgun = !!q.get('pose');
if (q.get('kademe')) kademeSec(+q.get('kademe'));
if (q.get('pose')) {
  play(q.get('pose'));
  fade = 1;
  animT = +q.get('t');
  yaw = +q.get('yaw') || 0;
  zoom = +q.get('zoom') || 1;
  followW = 1;
  blinkAt = 1e9;
  step(0);
  step(0);
} else {
  const clock = new T.Clock();
  (function loop() {
    const ham = clock.getDelta();
    step(min(ham, .05));
    izle(ham);
    requestAnimationFrame(loop);
  })();
}
