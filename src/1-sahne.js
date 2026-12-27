/* ---- SAHNE: çizici, ışık, ortam, kumaş dokuları ve geometri yardımcıları ---- */
const T = THREE,
  cv = document.getElementById('c');
const TELEFON = Math.min(innerWidth, screen.width) < 700 || matchMedia('(pointer: coarse)').matches,
  AG = TELEFON ? .5 : .75;
const renderer = new T.WebGLRenderer({
  canvas: cv,
  antialias: true,
  alpha: true,
  preserveDrawingBuffer: /[?&]pose=/.test(location.search) // durağan pozda ekran görüntüsü boş çıkmasın
});
renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
renderer.outputEncoding = T.sRGBEncoding;
renderer.toneMapping = T.ACESFilmicToneMapping;
renderer.toneMappingExposure = .9;
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = T.PCFSoftShadowMap;
const scene = new T.Scene(),
  camera = new T.PerspectiveCamera(20, 1, 1, 200);


(() => {
  const e = new T.Scene();
  const g = new T.SphereGeometry(50, 32, 32),
    col = [],
    p = g.attributes.position;
  for (let i = 0; i < p.count; i++) {
    const h = p.getY(i) / 50;
    const c = new T.Color(h > 0 ? 0x8f9bab : 0x77787c).lerp(new T.Color(h > 0 ? 0xf2f5fa : 0xb8bbc0), h > 0 ? Math.pow(h, 1.5) : 1 + h);
    col.push(c.r, c.g, c.b);
  }
  g.setAttribute('color', new T.Float32BufferAttribute(col, 3));
  e.add(new T.Mesh(g, new T.MeshBasicMaterial({
    vertexColors: true,
    side: T.BackSide
  })));
  const panel = (w, h, x, y, z, i) => {
    const m = new T.Mesh(new T.PlaneGeometry(w, h), new T.MeshBasicMaterial({
      color: new T.Color(i, i, i),
      side: T.DoubleSide
    }));
    m.position.set(x, y, z);
    m.lookAt(0, 0, 0);
    e.add(m);
  };
  panel(24, 13, -18, 30, 22, 1.7);
  panel(6, 30, 36, 8, 6, .8);
  scene.environment = new T.PMREMGenerator(renderer).fromScene(e, .04).texture;
})();

scene.add(new T.HemisphereLight(0xdde6f5, 0x6a625c, .3));
const key = new T.DirectionalLight(0xfff1e8, .95);
key.position.set(-8, 19, 10);
key.castShadow = true;
key.shadow.mapSize.setScalar(TELEFON ? 1024 : 2048);
Object.assign(key.shadow.camera, {
  left: -6,
  right: 6,
  top: 11,
  bottom: -3,
  near: 5,
  far: 45
});
key.shadow.bias = -.0008;
key.shadow.normalBias = .09;
key.shadow.radius = 4;
key.target.position.set(0, 4, 0);
scene.add(key, key.target);
const rim = new T.DirectionalLight(0xdbe6ff, .9);
rim.position.set(9, 11, -9);
scene.add(rim);


function tex(size, draw, rx, ry) {
  const c = document.createElement('canvas');
  c.width = c.height = size;
  draw(c.getContext('2d'), size);
  const t = new T.CanvasTexture(c);
  t.wrapS = t.wrapT = T.RepeatWrapping;
  t.repeat.set(rx, ry);
  t.anisotropy = 8;
  return t;
}
const knit = (diag) => (g, s) => {
  const d = g.createImageData(s, s);
  let r = 7;
  for (let y = 0; y < s; y++)
    for (let x = 0; x < s; x++) {
      r = (r * 16807) % 2147483647;
      const n = r / 2147483647;
      const rib = Math.sin(((diag ? x + y : x) / s) * Math.PI * 2 * 16);
      const v = 196 + rib * 26 + (n - .5) * 62 + Math.sin(y / s * Math.PI * 2 * 48) * 8;
      const i = (y * s + x) * 4;
      d.data[i] = d.data[i + 1] = d.data[i + 2] = v;
      d.data[i + 3] = 255;
    }
  g.putImageData(d, 0, 0);
};

const ribT = tex(256, knit(false), 1.3, 1.3),
  diagT = tex(256, knit(true), 1.3, 1.3);

function cloth(color, map, bump = .02) {
  return new T.MeshPhysicalMaterial({
    color,
    map,
    bumpMap: map,
    bumpScale: bump,
    roughness: .92,
    sheen: .28,
    sheenRoughness: .7,
    sheenColor: new T.Color(0xaab0ba),
    envMapIntensity: .32,
    side: T.DoubleSide
  });
}
const std = (color, roughness, metalness = 0, o = {}) => new T.MeshStandardMaterial({
  color,
  roughness,
  metalness,
  ...o
});
const sp = (v, e) => Math.sign(v) * Math.pow(Math.abs(v), e);

function mesh(geo, mat, parent) {
  const m = new T.Mesh(geo, mat);
  m.castShadow = m.receiveShadow = true;
  parent.add(m);
  return m;
}

function surface(nu, nv, f) {
  nu = Math.max(12, Math.round(nu * AG));
  nv = Math.max(8, Math.round(nv * AG));
  const pos = [],
    uv = [],
    idx = [];
  for (let j = 0; j <= nv; j++)
    for (let i = 0; i <= nu; i++) {
      const r = f(i / nu, j / nv);
      pos.push(r[0], r[1], r[2]);
      uv.push(r[3] ?? i / nu, r[4] ?? j / nv);
    }
  for (let j = 0; j < nv; j++)
    for (let i = 0; i < nu; i++) {
      const a = j * (nu + 1) + i,
        b = a + 1,
        c = a + nu + 1,
        d = c + 1;
      idx.push(a, b, d, a, d, c);
    }
  const g = new T.BufferGeometry();
  g.setAttribute('position', new T.Float32BufferAttribute(pos, 3));
  g.setAttribute('uv', new T.Float32BufferAttribute(uv, 2));
  g.setIndex(idx);
  g.computeVertexNormals(); {
    const n = g.attributes.normal;
    let cx = 0,
      cy = 0,
      cz = 0,
      d = 0;
    const N = pos.length / 3;
    for (let i = 0; i < N; i++) {
      cx += pos[i * 3];
      cy += pos[i * 3 + 1];
      cz += pos[i * 3 + 2];
    }
    for (let i = 0; i < N; i++) d += n.getX(i) * (pos[i * 3] - cx / N) + n.getY(i) * (pos[i * 3 + 1] - cy / N) + n.getZ(i) * (pos[i * 3 + 2] - cz / N);
    if (d < 0) {
      for (let k = 0; k < idx.length; k += 3) {
        const t = idx[k + 1];
        idx[k + 1] = idx[k + 2];
        idx[k + 2] = t;
      }
      g.setIndex(idx);
      g.computeVertexNormals();
    }
  }

  const n = g.attributes.normal;
  for (let j = 0; j <= nv; j++) {
    const a = j * (nu + 1),
      b = a + nu;
    if (Math.hypot(pos[a * 3] - pos[b * 3], pos[a * 3 + 1] - pos[b * 3 + 1], pos[a * 3 + 2] - pos[b * 3 + 2]) < 1e-3) {
      const v = new T.Vector3(n.getX(a) + n.getX(b), n.getY(a) + n.getY(b), n.getZ(a) + n.getZ(b)).normalize();
      n.setXYZ(a, v.x, v.y, v.z);
      n.setXYZ(b, v.x, v.y, v.z);
    }
  }
  return g;
}
const curve = pts => new T.CatmullRomCurve3(pts.map(p => new T.Vector3(...p)), false, 'centripetal');
const tube = (pts, r, mat, parent, closed = false) => {
  const c = curve(pts);
  c.closed = closed;
  return mesh(new T.TubeGeometry(c, 80, r, 12, closed), mat, parent);
};

function softTube(pts, radius, mat, parent, nu = 96, nv = 96) {
  const c = curve(pts),
    fr = c.computeFrenetFrames(nv, false),
    len = c.getLength();
  return mesh(surface(nu, nv, (u, v) => {
    const i = Math.round(v * nv),
      p = c.getPointAt(v),
      a = u * Math.PI * 2,
      r = radius(v, a);
    const d = fr.normals[i].clone().multiplyScalar(Math.cos(a)).addScaledVector(fr.binormals[i], Math.sin(a));
    p.addScaledVector(d, r);
    return [p.x, p.y, p.z, u * 6, v * len];
  }), mat, parent);
}

function profile(rows) {
  return t => {
    const n = rows.length - 1,
      s = Math.min(t * n, n - 1e-6),
      i = Math.floor(s),
      f = s - i;
    const P = k => rows[Math.max(0, Math.min(n, k))];
    return P(i).map((_, k) => {
      const a = P(i - 1)[k],
        b = P(i)[k],
        c = P(i + 1)[k],
        d = P(i + 2)[k];
      return .5 * (2 * b + (c - a) * f + (2 * a - 5 * b + 4 * c - d) * f * f + (3 * b - a - 3 * c + d) * f * f * f);
    });
  };
}
const gauss = (x, m, s) => Math.exp(-(((x - m) / s) ** 2));
