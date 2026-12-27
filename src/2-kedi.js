/* ---- MODEL: Van kedisi kuyumcu. ---- */
const velvet = new T.MeshPhysicalMaterial({
  color: 0x04261b, bumpMap: diagT, bumpScale: .006, roughness: .78,
  sheen: .8, sheenRoughness: .34, sheenColor: new T.Color(0x1d6b50), envMapIntensity: .35, side: T.DoubleSide
});
const satin = new T.MeshPhysicalMaterial({
  color: 0x02130d, roughness: .34, sheen: .3, sheenColor: new T.Color(0x14402f), envMapIntensity: .8, side: T.DoubleSide
});
const trouser = cloth(0x0d1110, ribT, .015);
const gold = std(0xb8741a, .2, 1, { envMapIntensity: 1.15 });
const goldSoft = std(0xa8681a, .34, 1, { envMapIntensity: 1.05 });
const leather = std(0x1b0c07, .5);
const ink = new T.MeshStandardMaterial({ color: 0x1c1513, roughness: .35, side: T.DoubleSide });
const pinkM = std(0xb84a48, .5);

/* --- Tüy: aynı yüzeyin dışa doğru büyüyen katmanları (shell). Taban mat, uçlar açık. --- */
const SHELLS = TELEFON ? 9 : 14;
const WHITE = new T.Color(0xf3ede4), RUST = new T.Color(0x8f3c10), PINK = new T.Color(0xc9645a);
const furBase = new T.MeshStandardMaterial({ vertexColors: true, roughness: .95, envMapIntensity: .5, side: T.DoubleSide });
const furMat = (len, dens) => {
  const m = new T.MeshStandardMaterial({ vertexColors: true, roughness: .95, envMapIntensity: .55 });
  m.onBeforeCompile = s => {
    Object.assign(s.uniforms, { uLen: { value: len }, uDens: { value: dens } });
    s.vertexShader = 'attribute vec3 fp;attribute float fl,aH;uniform float uLen;varying vec3 vF;varying float vL,uH;\n' +
      s.vertexShader.replace('#include <begin_vertex>',
        'vF=fp;vL=fl;uH=aH;vec3 transformed=position+(normal*uH+vec3(0.,-.42,0.)*uH*uH)*uLen*fl;');
    s.fragmentShader = `uniform float uDens;varying vec3 vF;varying float vL,uH;
      float h31(vec3 p){p=fract(p*.1031);p+=dot(p,p.zyx+31.32);return fract((p.x+p.y)*p.z);}\n` +
      s.fragmentShader.replace('#include <clipping_planes_fragment>', `
        if(vL<.04)discard;
        vec3 q=mat3(.36,.48,-.8,-.8,.6,0.,.48,.64,.6)*vF*uDens,c=floor(q);vec3 j=vec3(h31(c+7.),h31(c+19.),h31(c+41.))*.44+.28;
        float tall=.45+.55*h31(c);
        if(length(fract(q)-j)>.74*(1.-uH/tall))discard;`)
      .replace('#include <color_fragment>', '#include <color_fragment>\ndiffuseColor.rgb*=mix(.74,1.06,uH);');
  };
  return m;
};
const cache = {};
const shellMat = (len, dens) => cache[len + '|' + dens] ??= furMat(len, dens);
// Bütün katmanlar tek çizimde (InstancedMesh); katman sayısı çalışırken azaltılabilir.
const furs = [];
function setShells(n) {
  furs.forEach(m => {
    const h = m.geometry.attributes.aH;
    for (let i = 0; i < n; i++) h.setX(i, (i + 1) / n);
    h.needsUpdate = true;
    m.count = n;
  });
}

function merge(list) {
  const pos = [], idx = [], nor = [];
  list.forEach(g => {
    const o = pos.length / 3;
    pos.push(...g.attributes.position.array);
    nor.push(...g.attributes.normal.array);
    idx.push(...[...g.index.array].map(i => i + o));
  });
  const g = new T.BufferGeometry();
  g.setAttribute('position', new T.Float32BufferAttribute(pos, 3));
  g.setAttribute('normal', new T.Float32BufferAttribute(nor, 3));
  g.setIndex(idx);
  return g;
}
// paint(x,y,z) -> [renk, tüy boyu 0..1]
function furry(geo, parent, len, dens, paint = () => [WHITE, 1]) {
  const p = geo.attributes.position, col = [], fl = [];
  for (let i = 0; i < p.count; i++) {
    const [c, l] = paint(p.getX(i), p.getY(i), p.getZ(i));
    col.push(c.r, c.g, c.b);
    fl.push(l);
  }
  geo.setAttribute('color', new T.Float32BufferAttribute(col, 3));
  geo.setAttribute('fl', new T.Float32BufferAttribute(fl, 1));
  geo.setAttribute('fp', new T.Float32BufferAttribute(p.array.slice(), 3));
  const g = new T.Group();
  parent.add(g);
  mesh(geo, furBase, g);
  geo.setAttribute('aH', new T.InstancedBufferAttribute(new Float32Array(SHELLS), 1));
  const m = new T.InstancedMesh(geo, shellMat(len, dens), SHELLS), I = new T.Matrix4();
  for (let i = 0; i < SHELLS; i++) m.setMatrixAt(i, I);
  m.receiveShadow = true;
  g.add(m);
  furs.push(m);
  return g;
}
const ell = (cx, cy, cz, rx, ry, rz, n = 2, nu = 40, nv = 24) => surface(nu, nv, (u, v) => {
  const a = u * Math.PI * 2, b = (v - .5) * Math.PI, c = sp(Math.cos(b), 2 / n);
  return [cx + rx * c * sp(Math.cos(a), 2 / n), cy + ry * sp(Math.sin(b), 2 / n), cz - rz * c * sp(Math.sin(a), 2 / n)];
});
const mixC = (a, b, k) => a.clone().lerp(b, Math.max(0, Math.min(1, k)));
const smooth = (a, b, x) => { x = Math.max(0, Math.min(1, (x - a) / (b - a))); return x * x * (3 - 2 * x); };

const hero = new T.Group();
scene.add(hero);

/* ---------------- BAŞ ---------------- */
const head = new T.Group();
head.position.set(0.05, 6.83, 0.4);
head.scale.setScalar(1.05);
head.rotation.set(0, .03, -.08, 'YXZ');
hero.add(head);

const HN = 2.35, HY = -.1, HB = 1.62, HC = 1.55;
const HA = y => 1.98 + .22 * gauss(y, -.62, .62);
function front(x, y, lift = 0) {
  const p = 1 - Math.pow(Math.abs(x / HA(y)), HN) - Math.pow(Math.abs((y - HY) / HB), HN);
  return HC * Math.pow(Math.max(0, p), 1 / HN) + lift;
}
const EX = .8, EY = -.12;
const rustAt = (x, y, z) => {
  const w = .1 * Math.sin(x * 9 + z * 5) + .07 * Math.sin(y * 13 - x * 4);
  return smooth(.28, .5, Math.abs(x) + w) * smooth(.52, .82, y + w * .8 + .1 * Math.abs(x));
};
furry(surface(150, 100, (u, v) => {
  const a = u * Math.PI * 2, b = (v - .5) * Math.PI, c = sp(Math.cos(b), 2 / HN),
    y = HY + HB * sp(Math.sin(b), 2 / HN);
  return [HA(y) * c * sp(Math.cos(a), 2 / HN), y, HC * c * sp(Math.sin(a), 2 / HN)];
}), head, .2, 19, (x, y, z) => {
  let c = mixC(WHITE, RUST, rustAt(x, y, z)), l = 1;
  if (z > 0) {
    const ax = Math.abs(x);
    c = mixC(c, PINK, .38 * gauss(ax, 1.33, .25) * gauss(y, -.72, .17));
    const d = Math.hypot((ax - EX) / .56, (y - EY) / .6);
    l = Math.min(l, .12 + .88 * smooth(.85, 1.5, d));
    l = Math.min(l, .3 + .7 * smooth(.35, .9, Math.hypot(ax, (y + .72) * 1.1)));
  }
  l *= 1 + .45 * gauss(y, -.85, .45) * smooth(1.3, 1.9, Math.abs(x)); // yanak tüyü
  return [c, l];
});

/* Ağız ve burun */
const MZ = front(0, -.8) - .02;
furry(merge([
  ell(-.27, -.86, MZ, .39, .29, .31), ell(.27, -.86, MZ, .39, .29, .31), ell(0, -1.1, MZ - .1, .27, .2, .24)
]), head, .06, 26);
const nose = mesh(surface(40, 24, (u, v) => {
  const a = u * Math.PI * 2, b = (v - .5) * Math.PI, c = Math.cos(b), y = Math.sin(b);
  return [.2 * c * Math.cos(a) * (.72 + .4 * y), -.62 + .125 * y, MZ + .24 - .13 * c * Math.sin(a)];
}), new T.MeshPhysicalMaterial({ color: 0xa83c3c, roughness: .4, clearcoat: .5, clearcoatRoughness: .3 }), head);
const smile = [-1, 1].map(s => tube([
  [0, -.75, MZ + .33], [s * .02, -.9, MZ + .34], [s * .17, -1.02, MZ + .36], [s * .36, -.97, MZ + .32]
], .021, ink, head));
const mouthOpen = mesh(ell(0, -1.05, MZ + .16, .19, .17, .16), std(0x3d0c10, .5), head);
const tongue = mesh(ell(0, -1.13, MZ + .24, .12, .08, .1), pinkM, head);
[-1, 1].forEach(s => [0, 1, 2].forEach(i => {
  const y = -.78 - i * .12, m = tube([
    [s * .45, y, MZ + .2], [s * 1.15, y + .1 - i * .07, MZ + .22], [s * 1.95, y + .02 - i * .17, MZ - .12]
  ], .011, std(0xfffaf0, .4), head);
  m.castShadow = false;
}));

/* Gözler: Van kedisi, biri mavi biri kehribar */
const eyeM = ink;
const irisT = (a, b, c) => {
  const t = tex(512, (g, s) => {
    const r = g.createRadialGradient(256, 300, 30, 256, 256, 250);
    r.addColorStop(0, c); r.addColorStop(.5, b); r.addColorStop(.84, a); r.addColorStop(.97, '#1a1210');
    g.fillStyle = r; g.fillRect(0, 0, s, s);
    g.globalAlpha = .22; g.strokeStyle = '#fff'; g.lineWidth = 2;
    for (let i = 0; i < 90; i++) {
      const q = i / 90 * Math.PI * 2, l = 170 + 34 * Math.sin(i * 7.3);
      g.beginPath(); g.moveTo(256 + 90 * Math.cos(q), 256 + 90 * Math.sin(q)); g.lineTo(256 + l * Math.cos(q), 256 + l * Math.sin(q)); g.stroke();
    }
  }, 1, 1);
  t.encoding = T.sRGBEncoding;
  return t;
};
/* Göz gerçek bir küre gibi davranır: iris ve gözbebeği uBak kadar kayar, parıltı yerinde kalır, kapak uAc ile iner. */
const eyeU = [0, 1].map(() => ({ uBak: { value: new T.Vector2() }, uAc: { value: 1 }, uBebek: { value: 1 } }));
const eyeMat = (map, U) => {
  const m = new T.MeshPhysicalMaterial({
    map, emissive: 0xffffff, roughness: .2, clearcoat: 1, clearcoatRoughness: .04, envMapIntensity: .5, side: T.DoubleSide
  });
  m.onBeforeCompile = s => {
    Object.assign(s.uniforms, U);
    s.fragmentShader = 'uniform vec2 uBak;uniform float uAc,uBebek;vec3 gozR;float gozK;\n' + s.fragmentShader
      .replace('#include <map_fragment>', `
        vec2 p=(vUv-.5)/.49, q=(p-uBak)/.87;
        float r=length(q);
        vec3 ak=vec3(.86,.83,.78)*mix(1.,.55,smoothstep(.55,1.,length(p)));
        ak*=mix(.72,1.,smoothstep(.95,1.25,r));
        vec3 iris=texture2D(map,q*.49+.5).rgb*(.82+.5*smoothstep(.3,-.8,q.y));
        vec3 c=mix(iris,ak,smoothstep(.95,1.01,r));
        vec2 b=(p-uBak*1.1)/(vec2(.34,.56)*uBebek);
        c=mix(vec3(.004),c,smoothstep(.93,1.05,length(b)));
        c+=smoothstep(1.06,.92,length((p-vec2(-.24,.38)-uBak*.25)/vec2(.19,.2)));
        c+=.6*smoothstep(1.1,.85,length((p-vec2(.27,-.36)-uBak*.25)/.09));
        float ust=mix(-.42+.3*p.x*p.x,1.1-.26*p.x*p.x,uAc), alt=mix(-.44+.3*p.x*p.x,-1.02+.16*p.x*p.x,uAc);
        c*=mix(.45,1.,smoothstep(0.,.3,ust-p.y));
        float kapak=max(smoothstep(-.02,.02,p.y-ust),smoothstep(-.02,.02,alt-p.y));
        float kirpik=smoothstep(-.09,-.06,p.y-ust);
        c=mix(c,vec3(.012,.008,.007),kirpik);
        c=mix(c,vec3(.74,.66,.59),max(smoothstep(.0,.03,p.y-ust),smoothstep(.02,.05,alt-.07-p.y)));
        gozK=kapak; gozR=c; diffuseColor.rgb=c;`)
      .replace('#include <emissivemap_fragment>', 'totalEmissiveRadiance=gozR*mix(.34,.0,gozK);')
      .replace('#include <clearcoat_normal_fragment_maps>', '#include <clearcoat_normal_fragment_maps>\n')
      .replace('#include <lights_physical_fragment>', '#include <lights_physical_fragment>\nmaterial.clearcoat*=1.-gozK;');
  };
  return m;
};
const eyes = [
  [-EX, '#1d5f9c', '#4ba6dd', '#b4e8fb'],
  [EX, '#a2590c', '#e79a22', '#ffe08a']
].map(([ex, a, b, c], no) => {
  const g = new T.Group();
  g.position.y = EY;
  head.add(g);
  const patch = (w, h, lift, puff, mat) => mesh(surface(64, 20, (u, v) => {
    const q = u * Math.PI * 2, x = ex + v * w * Math.cos(q), y = v * h * Math.sin(q);
    return [x, y, front(x, y + EY, lift + puff * Math.sqrt(1 - v * v * .999)), .5 + .49 * v * Math.cos(q), .5 + .49 * v * Math.sin(q)];
  }), mat, g);
  patch(.475, .525, .045, .03, ink).castShadow = false;
  patch(.43, .48, .06, .1, eyeMat(irisT(a, b, c), eyeU[no])).castShadow = false;
  return g;
});

/* Kulaklar: kökten döner, ruh hâline göre açılır ya da yatar */
const ears = [-1, 1].map(s => {
  const g = new T.Group();
  g.position.set(s * 1.24, 1.0, -.15);
  head.add(g);
  furry(surface(64, 40, (u, v) => {
    const a = u * Math.PI * 2, w = Math.pow(Math.cos(v * Math.PI / 2), .8), sn = Math.sin(a);
    return [.74 * w * Math.cos(a) + s * .16 * v, 1.32 * v - .2, sn > 0 ? -.1 * w * sn + .1 * w * (1 - sn) : .34 * w * sn];
  }), g, .13, 21, (x, y, z) => {
    const v = (y + .2) / 1.32, w = .74 * Math.pow(Math.cos(Math.min(1, v) * Math.PI / 2), .8) + 1e-4, k = Math.abs((x - s * .16 * v) / w);
    const inner = z > -.105 * w / .74 - .002 ? 1 - smooth(.62, .8, k) : 0;
    return [mixC(RUST, PINK, inner), 1 - inner * .97];
  });
  return g;
});

/* Kuyumcu lupu: deri bant + altın çerçeveli mercek */
const LY = .62;
tube([...Array(72)].map((_, i) => {
  const a = i / 72 * Math.PI * 2, y = LY + .16 * Math.sin(a), r = Math.pow(1 - Math.pow(Math.abs((y - HY) / HB), HN), 1 / HN) * 1.0;
  return [(HA(y) * r + .1) * sp(Math.cos(a), 2 / HN), y, (HC * r + .1) * sp(Math.sin(a), 2 / HN)];
}), .055, leather, head, true);
const loupe = new T.Group();
loupe.position.set(.3, .93, front(.3, .93, .17));
loupe.rotation.set(-.6, .14, 0);
head.add(loupe);
const drum = (r0, r1, h, z, mat) => {
  const m = mesh(new T.CylinderGeometry(r0, r1, h, 56, 1, true), mat, loupe);
  m.rotation.x = Math.PI / 2; m.position.z = z; return m;
};
const goldD = gold.clone(); goldD.side = T.DoubleSide;
drum(.4, .34, .3, .06, goldD);
[[.4, .035, .21], [.35, .03, -.08], [.37, .018, .06]].forEach(([r, t, z]) => mesh(new T.TorusGeometry(r, t, 12, 56), gold, loupe).position.z = z);
const lens = mesh(new T.SphereGeometry(.62, 40, 14, 0, Math.PI * 2, 0, .68), new T.MeshPhysicalMaterial({
  color: 0xbfe3dc, roughness: .03, metalness: 0, clearcoat: 1, transparent: true, opacity: .5, envMapIntensity: 1.6
}), loupe);
lens.rotation.x = Math.PI / 2; lens.position.z = -.33; lens.castShadow = false;
const back = mesh(new T.CircleGeometry(.33, 40), std(0x1f4d43, .3, .4), loupe);
back.position.z = -.02;

/* ---------------- GÖVDE ---------------- */
const body = new T.Group();
body.rotation.y = .34;
hero.add(body);
furry(ell(0, 5.0, .3, .72, .52, .6), body, .12, 20, (x, y, z) => [WHITE, smooth(-.1, .25, z)]);

const torsoP = profile([
  [2.0, 1.3, 1.1], [2.3, 1.36, 1.16], [2.8, 1.36, 1.18], [3.5, 1.28, 1.1], [4.2, 1.16, .98], [4.7, .99, .84], [5.05, .7, .64]
]);
const torsoAt = y => {
  let lo = 0, hi = 1;
  for (let i = 0; i < 20; i++) {
    const m = (lo + hi) / 2;
    torsoP(m)[0] < y ? lo = m : hi = m;
  }
  return torsoP(lo);
};
const zF = (x, y, lift = 0) => {
  const [, w, d] = torsoAt(y);
  return d * Math.pow(Math.max(0, 1 - Math.pow(Math.abs(x / w), 2.5)), 1 / 2.5) + lift;
};
mesh(surface(160, 90, (u, v) => {
  const a = u * Math.PI * 2, [y, w, d] = torsoP(v), c = Math.cos(a), s = Math.sin(a);
  const f = 1 + .014 * Math.sin(a * 5 + y * 4) * gauss(y, 2.8, .5);
  return [w * f * sp(c, .8), y, d * f * sp(s, .8), u * 8, y];
}), velvet, body);

/* Göğüs tüyü, saten yaka, düğmeler */
const V0 = 3.2, V1 = 4.92, hw = y => .56 * Math.pow(Math.max(0, (y - V0) / (V1 - V0)), .85);
furry(surface(40, 50, (u, v) => {
  const y = V0 + (V1 - V0) * v, x = (u * 2 - 1) * (hw(y) + .06);
  return [x, y, zF(x, y, .035)];
}), body, .15, 20);
[-1, 1].forEach(s => {
  const lap = (u, v, l = 0) => {
    const y = V0 - .12 + (V1 - V0 + .12) * v, w = .1 + .3 * Math.pow(Math.sin(Math.min(1, v * 1.18) * Math.PI * .62), 1.2),
      x = s * (hw(y) + u * w), e = Math.min(1, Math.min(u, 1 - u) * 7);
    return [x, y - .1 * u, zF(x, y - .1 * u, .06 + .1 * Math.sqrt(Math.max(0, e)) + l)];
  };
  mesh(surface(20, 60, (u, v) => lap(u, v)), satin, body);
  tube([...Array(16)].map((_, i) => lap(1, i / 15, .015)), .018, goldSoft, body);
  // kapaklı cep
  const px = s * .78, flap = (u, v) => {
    const x = px + (u - .5) * .56, y = 2.98 - v * .2 - .03 * Math.sin(u * Math.PI);
    return [x, y, zF(x, y, .03 + .05 * Math.sqrt(Math.max(0, Math.min(1, Math.min(u, 1 - u, v + .1, 1 - v) * 9))))];
  };
  mesh(surface(24, 10, flap), satin, body);
  tube([...Array(9)].map((_, i) => { const p = flap(i / 8, 1); p[2] += .02; return p; }), .014, goldSoft, body);
});
tube([[.02, 3.1, zF(0, 3.1, .02)], [.02, 2.6, zF(0, 2.6, .025)], [.02, 2.06, zF(0, 2.06, .02)]], .016, satin, body);
[2.92, 2.5].forEach(y => {
  const b = mesh(new T.CylinderGeometry(.085, .095, .05, 28), gold, body);
  b.rotation.x = Math.PI / 2; b.position.set(.02, y, zF(0, y, .045));
  const r = mesh(new T.TorusGeometry(.06, .012, 8, 28), goldSoft, body);
  r.position.set(.02, y, zF(0, y, .072));
});
tube([...Array(48)].map((_, i) => {
  const a = i / 48 * Math.PI * 2;
  return [1.32 * sp(Math.cos(a), .8), 2.04, 1.12 * sp(Math.sin(a), .8)];
}), .045, goldSoft, body, true);
softTube([
  [-.62, 4.8, .62], [-.86, 4.98, .15], [-.72, 5.12, -.45], [0, 5.18, -.72], [.72, 5.12, -.45], [.86, 4.98, .15], [.62, 4.8, .62]
], t => .06 + .15 * Math.pow(Math.sin(Math.max(.02, Math.min(.98, t)) * Math.PI), .6), satin, body, 32, 90);

/* Marka: amblem ve yazı, siyah zemin üstüne beyaz maske dosyalarından */
const maske = (yol, m) => new T.TextureLoader().load(yol, t => {
  t.anisotropy = 8;
  m.alphaMap = m.bumpMap = t;
  m.visible = true;
  m.needsUpdate = true;
  if (typeof durgun !== 'undefined' && durgun) step(0);
});
const isleme = (yol, o) => {
  const m = new T.MeshStandardMaterial({
    color: 0xb8741a, metalness: .85, roughness: .36, envMapIntensity: 1.25, bumpScale: .02,
    transparent: true, depthWrite: false, side: T.DoubleSide, visible: false, ...o
  });
  maske(yol, m);
  return m;
};
const sirt = (W, H, y0, mat) => mesh(surface(48, 32, (u, v) => {
  const x = (.5 - u) * W, y = y0 + (v - .5) * H;
  return [x, y, -zF(x, y, .032)];
}), mat, body).castShadow = false;
sirt(1.08, 1.08, 4.1, isleme('./assets/amblem.webp'));
sirt(1.3, .65, 3.2, isleme('./assets/yazi.webp'));

/* Altın zincir ve amblemli madalyon */
const PY = 3.6;
const chainC = curve([[-.56, 4.86], [-.44, 4.45], [-.22, 4.13], [0, 4.02], [.22, 4.13], [.44, 4.45], [.56, 4.86]].map(([x, y]) => [x, y, zF(x, y, .2)]));
const LINKS = 40, links = new T.InstancedMesh(new T.TorusGeometry(.043, .0145, 6, 12), gold, LINKS), dummy = new T.Object3D();
for (let i = 0; i < LINKS; i++) {
  const t = i / (LINKS - 1), p = chainC.getPointAt(t), d = chainC.getTangentAt(t);
  dummy.position.copy(p);
  dummy.quaternion.setFromUnitVectors(new T.Vector3(1, 0, 0), d);
  dummy.rotateX(i % 2 ? 1.05 : -.5);
  dummy.scale.set(1.35, 1, 1);
  dummy.updateMatrix();
  links.setMatrixAt(i, dummy.matrix);
}
links.castShadow = true;
body.add(links);

function brilliant(R) { // yuvarlak pırlanta: tabla +z yönünde
  const P = [], ring = (r, z, n, o) => [...Array(n)].map((_, i) => { const a = (i + o) / n * Math.PI * 2; return [r * Math.cos(a) * R, r * Math.sin(a) * R, z * R]; });
  const T0 = ring(.56, .34, 8, 0), S = ring(.79, .2, 8, .5), G = ring(1, .03, 16, 0), L = ring(1, -.03, 16, 0), K = ring(.5, -.45, 8, .5), C = [0, 0, -.86 * R];
  const f = (...v) => v.forEach(q => P.push(...q));
  for (let i = 0; i < 8; i++) {
    const j = (i + 1) % 8, g = 2 * i, n = k => (g + k) % 16;
    f([0, 0, .34 * R], T0[i], T0[j]);
    f(T0[i], S[i], T0[j]);
    f(T0[i], G[g], S[i]); f(T0[j], S[i], G[n(2)]);
    f(S[i], G[g], G[n(1)]); f(S[i], G[n(1)], G[n(2)]);
    f(G[g], L[g], L[n(1)]); f(G[g], L[n(1)], G[n(1)]); f(G[n(1)], L[n(1)], L[n(2)]); f(G[n(1)], L[n(2)], G[n(2)]);
    f(L[g], K[i], L[n(1)]); f(L[n(1)], K[i], L[n(2)]); f(K[i], L[n(2)], K[j]); f(K[i], K[j], C);
  }
  const g = new T.BufferGeometry();
  g.setAttribute('position', new T.Float32BufferAttribute(P, 3));
  g.computeVertexNormals();
  return g;
}
const gemM = new T.MeshPhysicalMaterial({
  color: 0xf4fbff, roughness: .02, metalness: .82, envMapIntensity: 2.1, iridescence: 1, iridescenceIOR: 1.9,
  iridescenceThicknessRange: [180, 520], clearcoat: 1, flatShading: true, side: T.DoubleSide
});
const pendant = new T.Group();
pendant.position.set(0, PY, zF(0, PY, .3));
pendant.rotation.x = -.1;
body.add(pendant);
const disk = (r, h, z, m) => { const c = mesh(new T.CylinderGeometry(r, r, h, 56), m, pendant); c.rotation.x = Math.PI / 2; c.position.z = z; };
disk(.375, .06, -.02, gold);
disk(.285, .03, .022, new T.MeshPhysicalMaterial({ color: 0x03251a, roughness: .22, clearcoat: 1, clearcoatRoughness: .05, envMapIntensity: .8 }));
[[.29, .016], [.375, .02]].forEach(([r, t]) => mesh(new T.TorusGeometry(r, t, 10, 56), gold, pendant).position.z = .025);
const damga = mesh(new T.PlaneGeometry(.53, .53), isleme('./assets/amblem.webp', { color: 0xd08a26, metalness: .7, emissive: 0x5a3408, emissiveIntensity: .5 }), pendant);
damga.position.z = .041; damga.castShadow = false;
const TAS = 20, taslar = new T.InstancedMesh(brilliant(.041), gemM, TAS);
for (let i = 0; i < TAS; i++) {
  const a = i / TAS * Math.PI * 2;
  dummy.position.set(.333 * Math.cos(a), .333 * Math.sin(a), .035);
  dummy.rotation.set(0, 0, a); dummy.scale.setScalar(1); dummy.updateMatrix();
  taslar.setMatrixAt(i, dummy.matrix);
}
pendant.add(taslar);
const bail = mesh(new T.TorusGeometry(.055, .02, 10, 24), gold, pendant);
bail.position.set(0, .43, -.03); bail.rotation.y = Math.PI / 2;
const starT = tex(128, (g, s) => {
  const r = g.createRadialGradient(64, 64, 0, 64, 64, 26);
  r.addColorStop(0, 'rgba(255,255,255,1)'); r.addColorStop(1, 'rgba(255,255,255,0)');
  g.fillStyle = r; g.fillRect(0, 0, s, s);
  g.fillStyle = '#fff';
  [0, 1].forEach(k => { g.save(); g.translate(64, 64); g.rotate(k * Math.PI / 2); g.beginPath(); g.moveTo(-62, 0); g.quadraticCurveTo(0, 2, 62, 0); g.quadraticCurveTo(0, -2, -62, 0); g.moveTo(-62, 0); g.lineTo(0, 3); g.lineTo(62, 0); g.lineTo(0, -3); g.fill(); g.restore(); });
}, 1, 1);
const sparks = [[.236, .236], [-.32, .1], [.12, -.31]].map(([x, y]) => {
  const m = new T.Sprite(new T.SpriteMaterial({ map: starT, transparent: true, depthWrite: false, blending: T.AdditiveBlending, toneMapped: false }));
  m.position.set(x, y, .16);
  pendant.add(m);
  return m;
});

/* ---------------- KOLLAR VE PATİLER ---------------- */
function arm(side) {
  const g = new T.Group(), k = side < 0 ? 1 : .96;
  g.position.set(side * .92, 4.42, -.05);
  body.add(g);
  const pts = [[-side * .12, .1, 0], [side * .38 * k, -.45, .02], [side * .62 * k, -1.08, .1], [side * .68 * k, -1.72, .2]];
  const rp = profile([[.3], [.36], [.39], [.41], [.43], [.45], [.47], [.48]]);
  softTube(pts, (t, a) => rp(t)[0] + .016 * Math.sin(t * 30 + Math.sin(a * 2) * 1.7) * gauss(t, .5, .16), velvet, g, 80, 90);
  const cx = side * .68 * k;
  softTube([[cx, -1.6, .185], [cx * 1.01, -1.74, .2], [cx * 1.02, -1.9, .22]], t => .5 + .03 * Math.sin(t * Math.PI), satin, g, 60, 14);
  const ringT = mesh(new T.TorusGeometry(.505, .024, 10, 56), goldSoft, g);
  ringT.rotation.x = Math.PI / 2 - .12; ringT.position.set(cx, -1.63, .19);
  const h = new T.Group();
  h.position.set(cx * 1.02, -2.1, .24);
  h.rotation.set(-.15, side * .35, side * .08);
  g.add(h);
  furry(merge([
    ell(0, 0, 0, .43, .46, .42),
    ...[-1, 0, 1].map(i => ell(i * .22, -.29 - (i ? 0 : .05), .15, .165, .21, .22, 2, 24, 16)),
    ell(-side * .36, -.02, .16, .15, .2, .17, 2, 24, 16)
  ]), h, .075, 24);
  return g;
}
const armL = arm(-1), armR = arm(1);
/* Sağ bilekte altın bileklik */
{
  const b = mesh(new T.TorusGeometry(.46, .045, 14, 64), gold, armR);
  b.position.set(.68 * .96 * 1.02, -1.97, .23); b.rotation.x = Math.PI / 2 - .12;
}

/* ---------------- KUYRUK (her karede kıvrılır) ---------------- */
const tailRoot = new T.Group();
tailRoot.position.set(-.35, 2.35, -.95);
body.add(tailRoot);
const tailC = curve([[0, 0, 0], [-.75, -.15, -.35], [-1.5, .35, -.35], [-1.8, 1.25, -.2], [-1.62, 2.1, -.1], [-1.95, 2.75, -.05]]);
const TV = 70, TU = 30, tailFr = tailC.computeFrenetFrames(TV, false);
const tailGeo = surface(TU, TV, (u, v) => {
  const i = Math.round(v * TV), p = tailC.getPointAt(v), a = u * Math.PI * 2,
    r = (.24 + .13 * Math.sin(v * Math.PI * .8)) * Math.sqrt(Math.max(0, 1 - Math.pow(v, 9)));
  p.addScaledVector(tailFr.normals[i], Math.cos(a) * r).addScaledVector(tailFr.binormals[i], Math.sin(a) * r);
  return [p.x, p.y, p.z];
});
furry(tailGeo, tailRoot, .26, 17, (x, y) => [mixC(WHITE, RUST, smooth(-.15, .25, y - .1 * Math.sin(x * 9))), 1]);
const tailRest = tailGeo.attributes.position.array.slice();
function bendTail(k, lift) {
  const p = tailGeo.attributes.position;
  for (let i = 0; i < p.count; i++) {
    const v = tailGeo.attributes.uv.getY(i), a = k * v * v + lift * v, c = Math.cos(a), s = Math.sin(a),
      x = tailRest[i * 3], y = tailRest[i * 3 + 1];
    p.setXYZ(i, x * c - y * s, x * s + y * c, tailRest[i * 3 + 2]);
  }
  p.needsUpdate = true;
}

/* ---------------- BACAKLAR + İSKELET ---------------- */
const upper = new T.Group();
upper.position.y = 2.2;
hero.add(upper);
const lower = new T.Group();
lower.rotation.y = body.rotation.y;
hero.add(lower);
const legs = [[-.62, .1], [.64, -.02]].map(([x, z], i) => {
  const g = new T.Group(), s = i ? 1 : -1;
  g.position.set(x, 2.2, z);
  lower.add(g);
  softTube([[-x * .14, .1, -z], [-x * .04, -.6, -z * .4], [0, -1.62, 0]], (t, a) => .61 + .02 * t + .014 * Math.sin(t * 17 + a * 2) * gauss(t, .7, .25), trouser, g, 72, 48);
  mesh(surface(80, 16, (u, v) => {
    const a = u * Math.PI * 2, r = .655 + .035 * (1 - Math.pow(Math.abs(v * 2 - 1), 4)) - (v > .97 || v < .03 ? .06 : 0);
    return [r * Math.cos(a), -1.72 + .3 * v, r * Math.sin(a), u * 5, v * .3];
  }), trouser, g);
  const f = new T.Group();
  f.position.set(0, -2.2, .1);
  f.rotation.y = s * .16 - .1;
  g.add(f);
  furry(merge([
    ell(0, .36, .12, .6, .36, .78, 2.3),
    ell(0, .5, -.05, .5, .42, .5),
    ...[-1.5, -.5, .5, 1.5].map(k => ell(k * .28, .27, .78 - Math.abs(k) * .09, .185, .26, .26, 2, 24, 16))
  ]), f, .09, 22);
  return g;
});
setShells(SHELLS);
hero.updateMatrixWorld(true);
upper.attach(body);
upper.attach(head);
const headY = head.position.y;
