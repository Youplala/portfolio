import * as T from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { makeBroadcast } from './broadcast.js';
import { sunRow } from './sun.js';
import { makeStereo } from './stereo.js';
import { makeCinema } from './cinema.js';

export function createHome(stage, openProject, { motion, main, webDesk, details, guestStory, viewURL }) {
  const PI = Math.PI,
    { sin, cos, min, max, abs } = Math,
    clamp = (x) => min(1, max(0, x)),
    smooth = (x) => clamp(x) ** 2 * (3 - 2 * clamp(x)),
    mix = (a, b, t) => a + (b - a) * t;
  const renderer = new T.WebGLRenderer({ antialias: true, alpha: true, powerPreference: 'default' });
  const smallDevice = matchMedia('(max-width: 720px), (pointer:coarse)').matches;
  renderer.setPixelRatio(min(devicePixelRatio, smallDevice ? 1.5 : 1.75));
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = T.PCFSoftShadowMap;
  const screen = renderer.domElement;
  screen.className = 'apartment3d';
  screen.setAttribute(
    'aria-label',
    'Paris apartment. Drag to orbit, scroll or pinch to zoom, double-click to reset.',
  );
  stage.prepend(screen);
  const sc = new T.Scene(),
    camera = new T.OrthographicCamera(-4, 4, 3, -3, 0.01, 85),
    V = T.Vector3;
  let seed = 217;
  function rnd() {
    seed = (seed * 16807) % 2147483647;
    return seed / 2147483647;
  }
  const cache = new Map(),
    balls = new T.SphereGeometry(1, 16, 12),
    cube = new T.BoxGeometry(),
    peg = new T.CylinderGeometry(1, 1, 1, 18);
  function mat(c) {
    if (c.isMaterial) return c;
    if (!cache.has(c)) cache.set(c, new T.MeshStandardMaterial({ color: c, roughness: 0.79 }));
    return cache.get(c);
  }
  function basic(c) {
    return new T.MeshBasicMaterial({ color: c });
  }
  function put(p, o, x = 0, y = 0, z = 0) {
    p.add(o);
    o.position.set(x, y, z);
    return o;
  }
  const group = (p, x, y, z) => put(p, new T.Group(), x, y, z);
  function geo(p, shape, c, x, y, z) {
    const obj = put(p, new T.Mesh(shape, mat(c)), x, y, z);
    obj.castShadow = !obj.material.transparent && !obj.material.isMeshBasicMaterial;
    obj.receiveShadow = true;
    return obj;
  }
  function box(p, c, x, y, z, w, h, d, r = 0) {
    const b = geo(p, r ? new RoundedBoxGeometry(w, h, d, 1, r) : cube, c, x, y, z);
    if (!r) b.scale.set(w, h, d);
    return b;
  }
  function ball(p, c, x, y, z, w, h = w, d = w) {
    let b = geo(p, balls, c, x, y, z);
    b.scale.set(w, h, d);
    return b;
  }
  function cyl(p, c, x, y, z, w, h, w2 = w) {
    let b = geo(p, w === w2 ? peg : new T.CylinderGeometry(w, w2, h, 22), c, x, y, z);
    if (w === w2) b.scale.set(w, h, w);
    return b;
  }
  const up = new V(0, 1, 0),
    temp = new V();
  function between(o, a, b, r) {
    o.position.copy(a).lerp(b, 0.5);
    temp.subVectors(b, a);
    o.scale.set(r, temp.length() + 0.01, r);
    o.quaternion.setFromUnitVectors(up, temp.normalize());
  }
  function rod(p, c, a, b, r) {
    let o = cyl(p, c, 0, 0, 0, r, 1);
    between(o, new V(...a), new V(...b), r);
    return o;
  }
  function torus(p, c, x, y, z, r, d) {
    return geo(p, new T.TorusGeometry(r, d, 9, 36), c, x, y, z);
  }
  function texture(w, h, draw) {
    let el = document.createElement('canvas');
    el.width = w;
    el.height = h;
    draw(el.getContext('2d'), w, h);
    const t = new T.CanvasTexture(el);
    t.colorSpace = T.SRGBColorSpace;
    t.anisotropy = 4;
    return t;
  }
  const mist = texture(128, 128, (g) => {
    const f = g.createRadialGradient(64, 64, 0, 64, 64, 64);
    f.addColorStop(0, '#fff');
    f.addColorStop(0.4, '#ffffff82');
    f.addColorStop(1, '#ffffff00');
    g.fillStyle = f;
    g.fillRect(0, 0, 128, 128);
  });
  function shadow(p, x, z, w, d, y = 0.022) {
    const o = geo(
      p,
      new T.PlaneGeometry(w, d),
      new T.MeshBasicMaterial({ color: 0x250e18, map: mist, transparent: true, opacity: 0.46, depthWrite: false }),
      x,
      y,
      z,
    );
    o.rotation.x = -PI / 2;
    return o;
  }
  const fixed = group(sc),
    tea = '#008475',
    green = '#00625e',
    amber = '#ff8d2c',
    white = '#ffefda',
    dark = '#211c28',
    wood = '#c58551',
    paper = '#e9e2d4';
  const floorMap = texture(1536, 1200, (g, w, h) => {
    for (let i = 0; i < 32; i++) {
      let x = i * 48;
      g.fillStyle = 'hsl(' + (26 + rnd() * 5) + ' 52% ' + (54 + rnd() * 12) + '%)';
      g.fillRect(x, 0, 48, h);
      for (let j = 0; j < 90; j++) {
        g.fillStyle = rnd() > 0.5 ? '#5e340b13' : '#fffadd17';
        g.fillRect(x + rnd() * 47, rnd() * h, rnd() * 2, 240 * rnd());
      }
      g.fillStyle = '#391d1440';
      g.fillRect(x, 0, 1.7, h);
      for (let y = rnd() * 350; y < h; y += 360 + rnd() * 100) g.fillRect(x, y, 48, 1.6);
    }
  });
  box(fixed, '#8e5632', 0, -0.116, 0, 6.85, 0.21, 5.48, 0.06);
  const floor = box(fixed, new T.MeshStandardMaterial({ map: floorMap }), 0, -0.025, 0, 6.8, 0.05, 5.43);
  const plaster = '#efdec9';
  box(fixed, plaster, -3.36, 1.58, 0, 0.115, 3.16, 5.48, 0.017);
  for (const [x, y, w, h] of [
    [-3.13, 1.58, 0.46, 3.16],
    [1.91, 1.58, 3.02, 3.16],
    [-1.25, 2.945, 3.3, 0.43],
    [-1.25, 0.04, 3.3, 0.08],
  ])
    box(fixed, plaster, x, y, -2.67, w, h, 0.12, 0.012);
  box(fixed, white, -3.285, 0.057, 0, 0.047, 0.114, 5.38);
  box(fixed, white, 0, 0.057, -2.59, 6.65, 0.114, 0.05);
  const skyMat = basic('#7291d8'),
    horizon = basic('#e4aa93');
  box(fixed, skyMat, -1.25, 1.38, -2.728, 3.36, 2.75, 0.02);
  box(fixed, horizon, -1.25, 0.95, -2.707, 3.32, 1.9, 0.012);
  const apartments = basic('#504966'),
    lit = basic('#ffc36d');
  for (let i = 0; i < 7; i++) {
    const x = -2.7 + 0.482 * i,
      h = 1.21 + rnd() * 0.56;
    box(fixed, apartments, x, h / 2, -2.691, 0.48, h, 0.012);
    box(fixed, apartments, x + 0.07, h + 0.07, -2.689, 0.062, 0.15, 0.014);
    for (let j = 0; j < 4; j++)
      for (let k = 0; k < 3; k++)
        if (rnd() > 0.51) box(fixed, lit, x - 0.15 + k * 0.15, h - 0.15 - j * 0.25, -2.67, 0.061, 0.123, 0.012);
  }
  const outside = new T.TextureLoader().load(viewURL);
  outside.colorSpace = T.SRGBColorSpace;
  const skyline = new T.ShaderMaterial({
    uniforms: { viewMap: { value: outside }, sunlit: { value: 1 }, twilight: { value: 0 }, vintage: { value: 0 } },
    vertexShader:
      'varying vec2 coord;void main(){coord=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.0);}',
    fragmentShader: `varying vec2 coord;uniform sampler2D viewMap;uniform float sunlit,twilight,vintage;
  void main(){
   vec2 st=coord*vec2(.996,.488)+vec2(.002,.006);
   vec3 color=mix(texture2D(viewMap,st).rgb*.72,texture2D(viewMap,st+vec2(0.,.5)).rgb,sunlit);
   color*=mix(vec3(1.),vec3(1.3,.73,.68),twilight);
   color=mix(color,vec3(1.13,.97,.8)*dot(color,vec3(.3,.59,.11))+.019,vintage);
   gl_FragColor=vec4(color,1.);
   #include <colorspace_fragment>
  }`,
  });
  geo(sc, new T.PlaneGeometry(3.31, 2.67), skyline, -1.25, 1.399, -2.636).castShadow = false;
  for (let x of [-2.9, -1.29, 0.4]) box(fixed, white, x, 1.39, -2.57, 0.055, 2.72, 0.1, 0.02);
  box(fixed, white, -1.25, 2.747, -2.57, 3.36, 0.1, 0.12);
  const silk = new T.MeshStandardMaterial({
    color: 0xfff9f3,
    transparent: true,
    opacity: 0.34,
    side: T.DoubleSide,
    depthWrite: false,
  });
  const curtains = [];
  for (let x of [-2.62, -0.09]) {
    const mesh = new T.PlaneGeometry(x < -1 ? 0.64 : 0.91, 2.64, 52, 12);
    const v = mesh.attributes.position;
    for (let i = 0; i < v.count; i++) v.setZ(i, 0.051 * Math.cos(45 * v.getX(i)));
    mesh.computeVertexNormals();
    const curtain = geo(fixed, mesh, silk, x, 1.376, -2.46);
    curtains.push(curtain);
  }
  rod(fixed, dark, [-2.96, 2.77, -2.48], [0.5, 2.77, -2.48], 0.018);
  const reds = ['#f76539', '#d74b32', '#f3ad40', '#f3d9b8', '#294666', '#2f6068', '#82582e'];
  function print(p, x, y, z, w, h, ang, i) {
    const obj = group(p, x, y, z);
    obj.rotation.y = ang;
    const t = texture(240, 320, (g, w, h) => {
      g.fillStyle = ['#ffa789', '#ffebc5', '#214269', '#ffd391'][i % 4];
      g.fillRect(0, 0, w, h);
      g.fillStyle = i % 2 ? '#ee5328' : '#ffe19f';
      g.beginPath();
      g.arc(147, 93, 45, 0, 2 * PI);
      g.fill();
      for (let k = 0; k < 3; k++) {
        g.fillStyle = ['#856089', '#274668', '#222641'][k];
        g.beginPath();
        g.moveTo(0, h);
        for (let j = 0; j <= 12; j++) g.lineTo(j * 20, 129 + k * 48 + sin(j * 0.8 + k) * 26 + rnd() * 19);
        g.lineTo(w, h);
        g.fill();
      }
      if (i === 3) {
        g.font = 'bold 34px sans-serif';
        g.fillStyle = '#202543';
        g.fillText('OKINAWA', 32, 46);
      }
    });
    box(obj, dark, 0, 0, 0, w, h, 0.032);
    box(obj, white, 0, 0, 0.019, w - 0.036, h - 0.03, 0.01);
    const design = new T.MeshStandardMaterial({ map: t });
    geo(obj, new T.PlaneGeometry(w - 0.091, h - 0.094), design, 0, 0, 0.026);
    if (i === 0 && z > 2) {
      sc.attach(obj);
      sc.userData.frame = obj;
      sc.userData.print = design;
    }
  }
  function plant(p, x, y, z, s) {
    const k = group(p, x, y, z);
    k.scale.setScalar(s);
    cyl(k, '#bb6a39', 0, 0.17, 0, 0.21, 0.34, 0.158);
    cyl(k, '#7c3d24', 0, 0.34, 0, 0.208, 0.027);
    for (let i = 0; i < 13; i++) {
      const a = i * 2.4,
        r = 0.17 + rnd() * 0.29,
        h = 0.5 + rnd() * 0.56;
      const xx = r * cos(a),
        zz = r * sin(a);
      rod(k, '#506124', [0, 0.31, 0], [xx, h, zz], 0.009);
      let leaf = ball(k, ['#39702c', '#295a2c', '#73a337', '#629434'][i % 4], xx, h, zz, 0.122, 0.042, 0.22);
      leaf.rotation.order = 'YXZ';
      leaf.rotation.y = PI / 2 - a;
      leaf.rotation.x = 0.45 - rnd() * 0.7;
    }
  }
  plant(fixed, -2.8, 0, -1.83, 1.12);
  plant(fixed, -2.85, 0.28, 2.12, 0.93);
  box(fixed, wood, -2.85, 0.14, 2.12, 0.57, 0.28, 0.59, 0.02);
  for (const z of [-1.03, 1.46]) {
    shadow(fixed, -3, z, 1.1, 1.26);
    box(fixed, '#c9b9a2', -3.25, 1.22, z, 0.047, 2.44, 0.63);
    for (const a of [-1, 1]) box(fixed, white, -3.074, 1.22, z + 0.32 * a, 0.42, 2.44, 0.044, 0.009);
    for (let j = 0; j <= 6; j++) {
      const y = 0.035 + j * 0.4;
      box(fixed, white, -3.074, y, z, 0.42, 0.045, 0.644, 0.009);
      if (j === 6 || j === 3 || (j === 4 && z < 0)) continue;
      if (j % 2 === 0) {
        for (let i = 0; i < 8; i++) {
          const h = 0.16 + rnd() * 0.15;
          box(
            fixed,
            reds[(i * 3 + j) % 7],
            -3.036,
            y + h / 2 + 0.025,
            z - 0.249 + 0.071 * i,
            0.26,
            h,
            0.064,
            0.004,
          );
        }
      } else {
        plant(fixed, -3.039, y + 0.02, z + 0.12, 0.29);
        ball(fixed, reds[j], -3, y + 0.116, z - 0.153, 0.084, 0.096, 0.084);
      }
    }
  }
  plant(fixed, -3, 2.455, -1.04, 0.47);
  const lava = basic('#fc3a30');
  cyl(fixed, dark, -3, 1.295, -1.05, 0.068, 0.084, 0.09);
  cyl(fixed, lava, -3, 1.446, -1.05, 0.041, 0.225, 0.083);
  cyl(fixed, dark, -3, 1.573, -1.05, 0.044, 0.04);
  const stereo = makeStereo({ sc, stage, motion, group, geo, box, cyl, basic, texture, mist });
  print(fixed, -3.276, 2.31, 2.25, 0.63, 0.54, PI / 2, 2);
  print(fixed, -3.276, 1.62, 2.25, 0.59, 0.61, PI / 2, 0);
  print(fixed, -3.276, 2.36, 0.66, 0.48, 0.62, PI / 2, 1);
  print(fixed, -3.276, 2.04, -0.026, 0.52, 0.67, PI / 2, 2);
  print(fixed, -3.276, 2.55, -0.4, 0.356, 0.446, PI / 2, 0);
  print(fixed, -3.276, 2.08, -1.78, 0.44, 0.75, PI / 2, 3);
  box(fixed, white, -3, 0.362, 0.217, 0.526, 0.71, 1.67, 0.024);
  box(fixed, wood, -3, 0.723, 0.217, 0.55, 0.033, 1.69, 0.008);
  box(fixed, dark, -3, 0.8, 0.217, 0.22, 0.102, 0.41);
  box(fixed, '#171520', -3, 1.209, 0.217, 0.084, 0.804, 1.426, 0.032);
  const tvmat = basic('#171520');
  box(fixed, tvmat, -2.951, 1.21, 0.217, 0.011, 0.753, 1.372, 0.008);
  const sofa = group(fixed, 0.68, 0, 0.74);
  shadow(sofa, 0, 0, 2.02, 3.9);
  for (let s of [-1, 1]) {
    for (let d of [-1, 1]) cyl(sofa, '#814127', 0.4 * s, 0.113, d * 1.05, 0.062, 0.226);
    box(sofa, tea, -0.06, 0.409, s * 0.537, 0.938, 0.242, 1.063, 0.09);
    box(sofa, green, 0.401, 0.724, s * 0.535, 0.288, 0.696, 1.076, 0.12).rotation.z = -0.106;
    box(sofa, green, 0, 0.508, 1.141 * s, 1.065, 0.718, 0.199, 0.078);
  }
  box(sofa, green, 0, 0.274, 0, 1.052, 0.284, 2.375, 0.09);
  box(sofa, amber, 0.137, 0.718, -0.818, 0.259, 0.53, 0.523, 0.104).rotation.z = 0.22;
  for (let i = 0; i < 5; i++)
    for (let j = 0; j < 5; j++)
      ball(sofa, '#ee7823', 0.012 - (i - 2) * 0.018, 0.547 + i * 0.087, -1 + j * 0.085, 0.054);
  // A low pile rug. The stripes run round the coffee table and reappear at the sofa.
  const weave = texture(1200, 1100, (g, w, h) => {
    let state = 1187;
    const noise = () => {
      state = (state * 16807) % 2147483647;
      return state / 2147483647;
    };
    g.fillStyle = '#f6e5c4';
    g.fillRect(0, 0, w, h);
    g.lineCap = 'round';
    g.lineJoin = 'round';
    function line(s, c, width) {
      g.lineWidth = width;
      g.strokeStyle = c;
      g.stroke(new Path2D(s));
    }
    function disc(x, y, r, c) {
      g.fillStyle = c;
      g.beginPath();
      g.arc(x, y, r, 0, PI * 2);
      g.fill();
    }
    for (let i = 0; i < 3; i++) {
      const z = i * 47;
      line(
        'M-28 ' +
          (255 + z) +
          ' H238 C465 ' +
          (255 + z) +
          ' 399 ' +
          (1 + z) +
          ' 624 ' +
          (1 + z) +
          ' L1220 ' +
          (1 + z),
        ['#293e47', '#d1633c', '#e5a84b'][i],
        31,
      );
    }
    line(
      'M-30 686 C197 675 42 1007 314 1007 C540 1007 431 762 665 762 C837 762 820 968 929 968 H1250',
      '#bd5733',
      90,
    );
    line(
      'M-30 576 C303 571 147 896 314 896 C447 896 375 644 658 644 C888 644 906 857 976 857 H1250',
      '#284f52',
      47,
    );
    disc(183, 478, 54, '#ce6944');
    disc(104, 947, 82, '#e7ae4a');
    disc(808, 299, 129, '#dfa540');
    disc(803, 287, 59, '#f8eaca');
    for (let y = 0; y < h; y += 4) {
      g.fillStyle = noise() > 0.52 ? '#fff8de30' : '#6b3b221a';
      g.fillRect(0, y, w, 1);
    }
    const pigments = ['#72482e23', '#fff7db5e', '#75533519', '#fff9ec6b'];
    for (let i = 0; i < 142000; i++) {
      const x = noise() * w,
        y = noise() * h;
      g.fillStyle = pigments[i % 4];
      g.fillRect(x, y, 1 + noise() * 3, 1 + noise() * 4);
    }
    for (const x of [19, w - 19])
      for (let y = 0; y < h; y += 9) {
        g.fillStyle = '#84543677';
        g.fillRect(x, y, 3, 6);
      }
  });
  const rug = group(fixed, -0.69, 0.008, 0.607);
  box(rug, '#dbc19b', 0, 0, 0, 2.52, 0.016, 2.31, 0.008);
  const textile = geo(
    rug,
    new T.PlaneGeometry(2.508, 2.301),
    new T.MeshStandardMaterial({ map: weave, bumpMap: weave, bumpScale: 0.0018, roughness: 0.99 }),
    0,
    0.0088,
    0,
  );
  textile.rotation.x = -PI / 2;
  textile.castShadow = false;
  for (let d of [-1, 1])
    for (let i = 0; i < 84; i++) {
      const z = -1.129 + i * 0.0272;
      const fringe = box(
        rug,
        i % 3 ? '#f0dfc2' : '#e3cfb2',
        d * 1.286,
        -0.002,
        z,
        0.062 + 0.014 * sin(i * 3.1),
        0.01,
        0.018,
      );
      fringe.rotation.y = 0.18 * cos(i * 4);
    }
  const glass = new T.MeshStandardMaterial({ color: 0x8db6bc, transparent: true, opacity: 0.26, roughness: 0.22 });
  box(fixed, glass, -0.857, 0.472, 0.686, 0.725, 0.038, 1.44, 0.014);
  shadow(fixed, -0.857, 0.685, 1.38, 2.2);
  for (let a of [-1, 1]) {
    for (let b of [-1, 1]) box(fixed, dark, -0.857 + a * 0.35, 0.242, 0.686 + b * 0.704, 0.023, 0.47, 0.023);
    for (let y of [0.103, 0.455]) {
      box(fixed, dark, -0.857 + a * 0.35, y, 0.686, 0.024, 0.021, 1.422);
      box(fixed, dark, -0.857, y, 0.686 + a * 0.704, 0.71, 0.021, 0.022);
    }
  }
  box(fixed, paper, -0.87, 0.5, 0.75, 0.418, 0.012, 0.51).rotation.y = 0.14;
  box(fixed, '#dd6344', -0.87, 0.508, 0.75, 0.322, 0.008, 0.38).rotation.y = 0.14;
  cyl(fixed, '#a67753', -0.986, 0.58, 1.19, 0.058, 0.17);
  for (let i = -1; i < 2; i++) rod(fixed, dark, [-0.986, 0.55, 1.19], [-0.986 + 0.081 * i, 0.824, 1.183], 0.009);
  const bed = group(fixed, -0.75, 0, 2.063);
  shadow(bed, 0, 0, 1.65, 1.51);
  cyl(bed, '#8f7976', 0, 0.081, 0, 0.461, 0.17);
  torus(bed, '#b09a90', 0, 0.153, 0, 0.415, 0.098).rotation.x = PI / 2;
  for (let j = 0; j < 52; j++)
    ball(
      bed,
      j % 2 ? '#99817a' : '#ab9288',
      0.415 * cos(j * 0.121),
      0.158,
      0.415 * sin(j * 0.121),
      0.093,
      0.1,
      0.096,
    );
  const desk = group(fixed, 1.35, 0, -2.125);
  box(desk, wood, 0, 0.762, 0, 1.715, 0.065, 0.771, 0.023);
  for (const x of [-0.786, 0.786])
    for (const z of [-0.301, 0.301]) box(desk, white, x, 0.372, z, 0.045, 0.744, 0.045);
  box(desk, dark, 0, 0.81, 0.19, 0.873, 0.023, 0.29, 0.01);
  box(desk, white, -0.044, 0.836, 0.179, 0.49, 0.024, 0.173, 0.01);
  box(desk, dark, 0, 1, -0.169, 0.067, 0.38, 0.07);
  box(desk, dark, 0, 1.234, -0.158, 0.957, 0.593, 0.073, 0.028);
  const monitor = basic('#233566');
  box(desk, monitor, 0, 1.24, -0.115, 0.91, 0.539, 0.011);
  const shelf = box(desk, white, 0.28, 1.653, -0.198, 1.05, 0.06, 0.36);
  box(desk, '#252231', 0.28, 1.897, -0.201, 0.96, 0.433, 0.34, 0.033);
  const led = basic('#ff9325');
  for (const x of [0.02, 0.316]) torus(desk, led, x, 1.909, -0.021, x < 0.1 ? 0.127 : 0.069, 0.016);
  print(fixed, 0.835, 2.453, -2.566, 0.493, 0.61, 0, 3);
  for (let i = 0; i < 6; i++)
    torus(
      fixed,
      '#ed4e26',
      1.597 + 0.125 * sin((i * PI) / 3),
      2.447 + 0.125 * cos((i * PI) / 3),
      -2.552,
      0.083,
      0.026,
    );
  rod(desk, dark, [-0.723, 0.785, 0.04], [-0.684, 1.266, 0.034], 0.02);
  cyl(desk, '#805445', -0.67, 1.25, 0.044, 0.07, 0.131, 0.121).rotation.z = 0.42;
  cyl(desk, led, -0.638, 1.195, 0.044, 0.09, 0.021).rotation.z = 0.42;
  const chair = group(fixed, 1.351, 0, -1.394);
  box(chair, '#e3ceac', 0, 0.459, 0, 0.515, 0.117, 0.503, 0.048);
  box(chair, '#e3ceac', 0, 0.787, 0.24, 0.514, 0.695, 0.105, 0.05);
  for (let a of [-1, 1])
    for (let b of [-1, 1]) rod(chair, dark, [0.184 * a, 0.45, 0.16 * b], [0.242 * a, 0, 0.224 * b], 0.017);
  shadow(chair, 0, 0, 1, 0.846);
  const closet = group(fixed, 2.828, 0, -2.253);
  box(closet, '#865533', 0, 1.386, -0.282, 1.081, 2.772, 0.05);
  for (let x of [-0.52, 0.52]) box(closet, white, x, 1.39, 0, 0.058, 2.78, 0.56);
  for (let y of [0.05, 0.592, 1.393, 2.71]) box(closet, white, 0, y, 0, 1.04, 0.055, 0.56);
  const looks = [
    ['#388375', '#364563'],
    ['#dc603b', '#274260'],
    ['#303452', '#be935a'],
    ['#f5d894', '#1d5553'],
  ];
  const hangers = [];
  rod(closet, '#b4976f', [-0.497, 2.528, 0.06], [0.497, 2.528, 0.06], 0.014);
  for (let i = 0; i < 4; i++) {
    const shirt = group(sc, 2.828, 2.528, -2.193),
      c = looks[i][0];
    hangers.push(shirt);
    torus(shirt, '#d7ad74', 0, -0.013, 0, 0.042, 0.008).rotation.y = PI / 2;
    for (let d of [-1, 1]) {
      rod(shirt, '#cc8a41', [0, -0.06, 0], [0.22 * d, -0.151, 0], 0.017);
      box(shirt, c, 0.217 * d, -0.364, 0, 0.127, 0.493, 0.152, 0.052).rotation.z = d * 0.192;
      box(shirt, c, 0.263 * d, -0.614, 0, 0.128, 0.057, 0.146, 0.016).rotation.z = d * 0.192;
    }
    box(shirt, c, 0, -0.407, 0, 0.386, 0.625, 0.154, 0.066);
    box(shirt, c, 0, -0.713, 0, 0.395, 0.06, 0.153, 0.022);
    torus(shirt, '#edddc4', 0, -0.118, 0.019, 0.082, 0.014).rotation.x = PI * 0.39;
    box(shirt, '#ffecce', 0.102, -0.324, 0.08, 0.096, 0.095, 0.01, 0.004);
  }
  for (let i = 0; i < 3; i++)
    for (let d of [-1, 1])
      box(
        closet,
        looks[(i + (d === 1 ? 1 : 0)) % 4][1],
        d * 0.242,
        0.155 + i * 0.134,
        0.035,
        0.43,
        0.128,
        0.395,
        0.03,
      );
  const poses = ['peek', 'style', 'approve', 'wave']
    .map((name) => './room/dripy-' + name + '.webp')
    .map((url) => {
      let m = new T.TextureLoader().load(url);
      m.colorSpace = T.SRGBColorSpace;
      return m;
    });
  const dripy = geo(
    sc,
    new T.PlaneGeometry(0.5, 0.71),
    new T.MeshBasicMaterial({ map: poses[0], transparent: true, alphaTest: 0.07 }),
    2.83,
    0.979,
    -2.06,
  );
  const doors = [];
  for (const d of [-1, 1]) {
    const hinge = group(sc, 2.828 + d * 0.537, 0, -1.958);
    doors.push(hinge);
    box(hinge, '#acbac9', -d * 0.262, 1.38, 0, 0.521, 2.752, 0.064, 0.018);
    box(hinge, '#856344', -d * 0.456, 1.19, 0.047, 0.018, 0.34, 0.024);
  }
  const shadeMat = basic('#ffe2a3');
  const pendant = group(fixed, -0.566, 2.588, -0.889);
  cyl(pendant, dark, 0, 0.399, 0, 0.009, 0.395);
  ball(pendant, shadeMat, 0, 0, 0, 0.316, 0.242, 0.316);
  for (let i = -6; i <= 6; i++)
    torus(
      pendant,
      '#dfaf79',
      0,
      i * 0.035,
      0,
      0.316 * Math.sqrt(1 - ((i * 0.035) / 0.242) ** 2),
      0.0035,
    ).rotation.x = PI / 2;
  // Shared light sources illuminate the whole scene.
  const hemi = put(sc, new T.HemisphereLight('#fff0d6', '#cc9580', 1.82));
  const sun = put(sc, new T.DirectionalLight('#ffe3b2', 2), 4, 7, 3);
  sun.castShadow = true;
  sun.shadow.mapSize.setScalar(smallDevice ? 768 : 1024);
  Object.assign(sun.shadow.camera, { left: -5, right: 5, bottom: -5, top: 5, near: 0.1, far: 23 });
  sun.shadow.normalBias = 0.019;
  sun.shadow.bias = -0.0003;
  const light = (x, y, z, c, d) => put(sc, new T.PointLight(c, 1, d, 1.7), x, y, z);
  const ceiling = light(-0.56, 2.27, -0.88, '#ffb35a', 6),
    lavaLight = light(-2.744, 1.48, -1.03, '#ff3022', 1.4),
    task = light(0.744, 1.18, -1.96, '#ffae43', 2.52),
    blue = light(-1.25, 1.83, -2.34, '#7bbaff', 5.81);
  function picture(kind) {
    const map = texture(512, 288, (g, w, h) => {
      let b = g.createLinearGradient(0, 0, 0, h);
      b.addColorStop(0, kind ? '#272042' : '#121928');
      b.addColorStop(1, kind ? '#ff7755' : '#081127');
      g.fillStyle = b;
      g.fillRect(0, 0, w, h);
      if (kind) {
        g.fillStyle = '#ffbc78';
        g.beginPath();
        g.arc(305, 112, 48, 0, 2 * PI);
        g.fill();
        for (let i = 0; i < 4; i++) {
          g.fillStyle = ['#a1414f', '#723b69', '#40305a', '#172840'][i];
          g.beginPath();
          g.moveTo(0, h);
          for (let j = 0; j <= 32; j++) g.lineTo(j * 16, 152 + i * 30 + 31 * sin(i + j * 0.28) + 15 * rnd());
          g.lineTo(w, h);
          g.fill();
        }
      }
    });
    return map;
  }
  monitor.map = texture(512, 288, (g) => {
    g.fillStyle = '#192e43';
    g.fillRect(0, 0, 512, 288);
    g.fillStyle = '#ffaf63';
    g.beginPath();
    g.arc(252, 87, 36, 0, PI * 2);
    g.fill();
    g.fillStyle = '#192e43';
    g.beginPath();
    g.arc(252, 87, 14, 0, PI * 2);
    g.fill();
    g.fillStyle = '#fffcde';
    g.textAlign = 'center';
    g.font = '600 64px Georgia';
    g.fillText('parisdle', 256, 198);
    g.font = '20px system-ui';
    g.fillText('paris · 1970', 256, 246);
  });
  tvmat.map = texture(800, 440, () => {});
  const playTV = makeBroadcast(tvmat.map.image.getContext('2d'));
  let channel = 0,
    tvTime = -10,
    clipCount = 2;
  const weights = new Float32Array(9);
  const guy = group(sc),
    torso = group(guy),
    head = group(torso, 0, 0.68, 0.02);
  const skin = '#de9466',
    wool = '#388375',
    beard = '#8f4223',
    hair = '#572610',
    denim = '#364563',
    sock = '#f1d9bf';
  ball(torso, wool, 0, 0.298, 0, 0.251, 0.367, 0.184);
  cyl(torso, wool, 0, 0.253, 0, 0.209, 0.439, 0.194).scale.z = 0.8;
  cyl(torso, skin, 0, 0.573, 0, 0.088, 0.178);
  ball(head, skin, 0, 0.102, 0.018, 0.213, 0.25, 0.19);
  ball(head, beard, 0, 0.015, 0.045, 0.21, 0.18, 0.18);
  ball(head, skin, 0, 0.111, 0.092, 0.211, 0.174, 0.155);
  ball(head, skin, 0, 0.077, 0.238, 0.063, 0.078, 0.073);
  ball(head, beard, 0, -0.01, 0.209, 0.11, 0.036, 0.039);
  const mouth = ball(head, '#ffc399', 0, -0.047, 0.222, 0.056, 0.01, 0.012);
  const lids = [],
    brows = [],
    pupils = [];
  for (const d of [-1, 1]) {
    ball(head, skin, d * 0.209, 0.081, 0.017, 0.05, 0.07, 0.044);
    const eye = group(head, d * 0.091, 0.123, 0.22);
    eye.rotation.y = 0.27 * d;
    lids.push(eye);
    ball(eye, '#fff5d5', 0, 0, 0, 0.047, 0.03, 0.021);
    const iris = group(eye, -0.006, -0.003, 0.018);
    pupils.push(iris);
    ball(iris, '#242f26', 0, 0, 0, 0.019, 0.02, 0.012);
    ball(iris, '#ffffdf', 0.005, 0.009, 0.009, 0.004);
    const eyebrow = ball(head, hair, d * 0.092, 0.184, 0.219, 0.067, 0.017, 0.015);
    brows.push(eyebrow);
  }
  ball(head, hair, 0, 0.226, -0.012, 0.259, 0.199, 0.23);
  for (let i = 0; i < 54; i++) {
    const a = i * 2.39996,
      u = i / 53,
      r = Math.sqrt(1 - u * u),
      x = cos(a) * r,
      z = sin(a) * r;
    ball(
      head,
      i % 3 === 0 ? '#693314' : hair,
      x * 0.233,
      0.209 + 0.206 * u + 0.064 * z,
      0.222 * z - 0.01,
      0.047 + rnd() * 0.035,
    );
  }
  for (let i = 0; i < 13; i++) {
    const angle = i * 2.399,
      dist = 0.242 * sqrt1(i / 21);
    const a = torus(
      head,
      i % 3 ? '#522010' : '#793918',
      Math.cos(angle) * dist,
      0.242 + Math.sin(angle) * 0.05 + 0.054 * (i / 13),
      0.128 + 0.056 * Math.abs(Math.sin(angle)),
      0.03,
      0.013,
    );
    a.rotation.y = angle;
  }
  function sqrt1(k) {
    return Math.sqrt(1 - k * k);
  }
  torus(torso, '#226459', 0, 0.574, 0.007, 0.123, 0.021).rotation.x = PI / 2;
  const limbs = [];
  for (const d of [-1, 1]) {
    const arm = cyl(torso, wool, 0, 0, 0, 0.081, 1),
      fore = cyl(torso, skin, 0, 0, 0, 0.06, 1),
      elbow = ball(torso, wool, 0, 0, 0, 0.08),
      hand = ball(torso, skin, 0, 0, 0, 0.067, 0.052, 0.082);
    const thigh = cyl(guy, denim, 0, 0, 0, 0.105, 1),
      shin = cyl(guy, denim, 0, 0, 0, 0.079, 1),
      knee = ball(guy, denim, 0, 0, 0, 0.102),
      foot = ball(guy, sock, 0, 0, 0, 0.09, 0.076, 0.155);
    ball(torso, wool, d * 0.205, 0.461, 0, 0.092, 0.096, 0.091);
    limbs.push({ d, arm, fore, elbow, hand, thigh, shin, knee, foot });
  }
  const cup = group(sc);
  cyl(cup, '#f3bb57', 0, 0, 0, 0.06, 0.124, 0.054);
  cyl(cup, '#36477e', 0, 0.004, 0, 0.061, 0.041);
  torus(cup, '#f3bb57', 0.067, 0, 0, 0.041, 0.009);
  const bowl = group(torso, 0, 0.128, 0.368);
  cyl(bowl, white, 0, 0, 0, 0.138, 0.101, 0.063);
  cyl(bowl, amber, 0, 0.045, 0, 0.119, 0.012);
  const dog = group(sc),
    dogBody = group(dog),
    face = group(dogBody, 0, 0.385, 0.235);
  const patch = '#aa5628',
    fur = '#ffefda';
  ball(dogBody, fur, 0, 0.286, 0, 0.144, 0.156, 0.302);
  ball(dogBody, patch, -0.072, 0.349, -0.077, 0.091, 0.092, 0.134);
  ball(dogBody, patch, 0.079, 0.364, -0.127, 0.075, 0.075, 0.113);
  ball(face, fur, 0, 0.04, 0, 0.152, 0.151, 0.142);
  ball(face, fur, 0, -0.014, 0.097, 0.097, 0.078, 0.115);
  ball(face, dark, 0, 0.005, 0.203, 0.043, 0.031, 0.028);
  const feet = [],
    dogEyes = [],
    dogEars = [];
  for (let d of [-1, 1]) {
    ball(face, patch, 0.081 * d, 0.067, 0.041, 0.082, 0.124, 0.092);
    const ear = ball(face, patch, 0.145 * d, 0.077, -0.009, 0.055, 0.107, 0.074);
    dogEars.push(ear);
    const eye = group(face, 0.076 * d, 0.055, 0.13);
    dogEyes.push(eye);
    ball(eye, dark, 0, 0, 0, 0.025, 0.031, 0.021);
    ball(eye, white, -0.001 * d, 0.012, 0.017, 0.008);
    for (let e of [-1, 1]) {
      let leg = group(dogBody, 0.08 * d, 0.253, 0.159 * e);
      feet.push([leg, d * e]);
      cyl(leg, fur, 0, -0.107, 0, 0.048, 0.212);
      ball(leg, fur, 0, -0.213, 0.024, 0.056, 0.044, 0.077);
    }
  }
  const tail = group(dogBody, 0, 0.33, -0.253);
  rod(tail, fur, [0, 0, 0], [0, 0.144, -0.118], 0.029);
  ball(tail, fur, 0, 0.14, -0.118, 0.029);
  const dogShadow = shadow(sc, 0, 0, 0.708, 0.834),
    guyShadow = shadow(sc, 0, 0, 1.04, 0.89);
  const blanket = group(sc, 0.535, 0.817, 1.072);
  box(blanket, '#93868a', 0, 0, 0, 0.792, 0.313, 1.687, 0.145);
  for (let i = 0; i < 22; i++)
    ball(blanket, '#a2979a', 0, 0.091 + sin(i * 0.981) * 0.018, -0.754 + i * 0.072, 0.385, 0.079, 0.086);
  function pose(t, sleep, sit, work, eat, walk, pet) {
    const breath = sin(t * 2.05),
      sway = sin(t * 6.8);
    torso.position.y = 0.008 * breath;
    torso.rotation.x = 0.104 * work + 0.107 * eat + pet * 0.088 + breath * 0.017;
    torso.rotation.z = walk * sway * 0.05;
    head.rotation.x = 0.085 + 0.061 * sin(t * 1.58) + eat * 0.23 + pet * 0.2;
    head.rotation.y = 0.118 * sin(t * 0.71) - pet * 0.34 + 0.09 * walk;
    lids.forEach((e) => (e.scale.y = sleep ? 0.05 : 1 - 0.94 * Math.pow(max(0, cos(t * 1.61)), 142)));
    bowl.visible = eat > 0.5;
    for (const l of limbs) {
      const { d, arm, fore, elbow, hand, thigh, shin, knee, foot } = l;
      const z = walk * sway * d,
        typing = work * sin(12 * t + d * 2),
        scratch = pet * (d < 0 ? 1 : 0),
        bite = eat * max(0, sin(t * 1.63)) * max(0, d);
      const e = new V(
        d * 0.264,
        0.181 + 0.064 * work + 0.139 * bite,
        0.11 * sit - 0.14 * z + 0.015 * typing + 0.042 * scratch,
      );
      const h = new V(
        d * (0.247 - 0.102 * work - 0.145 * eat + 0.111 * scratch),
        -0.07 +
          0.211 * sit +
          0.111 * work +
          0.412 * bite +
          0.015 * typing +
          0.126 * scratch +
          0.04 * sin(t * 4.5) * scratch,
        0.084 + 0.28 * sit + 0.064 * work - 0.217 * z - 0.085 * bite - 0.124 * scratch,
      );
      if (sleep) {
        h.set(d * 0.126, 0.348, 0.227);
        e.set(d * 0.266, 0.1, 0.152);
      }
      elbow.position.copy(e);
      hand.position.copy(h);
      between(arm, new V(d * 0.204, 0.46, 0), e, 0.079);
      between(fore, e, h, 0.055);
      let k = new V(d * 0.112, -0.405 + 0.358 * sit + 0.076 * abs(z), 0.07 + 0.336 * sit + 0.163 * z);
      const a = new V(
        d * 0.107,
        -0.807 + 0.32 * sit + 0.124 * max(0, cos(t * 6.8) * d) * walk,
        0.401 * sit + z * 0.297,
      );
      if (sleep) {
        a.set(d * 0.105, -0.777, 0.02);
        k.set(0.14 * d, -0.37, 0.033);
      }
      thigh.visible = shin.visible = knee.visible = foot.visible = !sleep;
      knee.position.copy(k);
      foot.position.copy(a);
      foot.position.z += 0.072;
      between(thigh, new V(d * 0.097, 0, 0), k, 0.099);
      between(shin, k, a, 0.074);
    }
  }
  const homePos = [0.493, 0.588, 0.533, -PI / 2],
    deskPos = [1.353, 0.562, -1.383, -PI],
    bedPos = [0.553, 0.7, 0.921, -PI / 2];
  const route = [
    deskPos,
    [0.764, 0.874, -1.305, -PI / 2],
    [-0.016, 0.874, -1.202, -PI / 2],
    [-0.093, 0.874, -0.553, 0],
    [-0.096, 0.874, 0.436, 0],
    homePos,
  ];
  const easeAngle = (a, b, t) => a + Math.atan2(sin(b - a), cos(b - a)) * t;
  function follow(path, f) {
    let n = (path.length - 1) * clamp(f),
      i = min(path.length - 2, Math.floor(n)),
      u = n - i,
      a = path[i],
      b = path[i + 1];
    return a.map((v, k) => (k === 3 ? easeAngle(v, b[k], smooth(u)) : mix(v, b[k], u)));
  }
  const toDesk = route
    .slice()
    .reverse()
    .map((p, i) => (i === 0 || i === 5 ? p : [...p.slice(0, 3), p[3] + PI]));
  const takeNap = [
    [...homePos],
    [-0.106, 0.868, 0.5, -PI * 0.45],
    [-0.076, 0.87, 0.02, -PI],
    [0.492, 0.604, 0.044, -PI / 2],
    bedPos,
  ];
  const dogTrail = [
    [-0.75, 0.147, 2.063],
    [-0.1, 0.003, 1.81],
    [-0.124, 0, 0.97],
    [-0.1, 0, -0.42],
    [0.4, 0, -1.029],
    [0.8, 0, -1.25],
  ];
  let trailIndex = null,
    onSofa = 0,
    dogYaw = 0,
    dozing = 0,
    stepAngle = 0;
  function actor(minute, t, dt) {
    const m = minute < 350 ? minute + 1440 : minute;
    let sit = 1,
      work = 0,
      walk = 0,
      eat = 0,
      pet = 0,
      sleep = 0,
      pos = homePos;
    function walkRoute(p, f) {
      pos = follow(p, f);
      walk = smooth(f * 6) * smooth((1 - f) * 6);
      sit = clamp(1 - (pos[1] - 0.58) / 0.294);
    }
    if (m >= 1410 || m < 445) {
      sleep = 1;
      pos = bedPos;
    } else if (m < 446) {
      const f = m - 445;
      walkRoute(takeNap, 1 - f);
      sleep = 1 - smooth(f * 4);
    } else if (m < 475) eat = 1;
    else if (m < 476) walkRoute(toDesk, m - 475);
    else if (m < 748) {
      work = 1;
      pos = deskPos;
    } else if (m < 749) walkRoute(route, m - 748);
    else if (m < 804) eat = 1;
    else if (m < 805) walkRoute(toDesk, m - 804);
    else if (m < 1014) {
      work = 1;
      pos = deskPos;
    } else if (m < 1015) walkRoute(route, m - 1014);
    else if (m < 1154) pet = 0.77;
    else if (m < 1210) eat = 1;
    else if (m < 1320) pet = 1;
    else if (m < 1321) walkRoute(toDesk, m - 1320);
    else if (m < 1397) {
      work = 1;
      pos = deskPos;
    } else if (m < 1398) walkRoute(route, m - 1397);
    else if (m >= 1409) {
      walkRoute(takeNap, m - 1409);
      sleep = smooth((m - 1409 - 0.75) * 4);
    } else pet = 1;
    guy.position.set(...pos.slice(0, 3));
    guy.position.y += walk * 0.021 * abs(cos(t * 6.8));
    guy.rotation.order = 'YXZ';
    guy.rotation.y = pos[3];
    guy.rotation.z = 0;
    if (sleep > 0) {
      guy.rotation.y = mix(pos[3], 0, sleep);
      guy.rotation.x = -PI * 0.5 * sleep;
      guy.position.z -= 0.39 * sleep;
      guy.position.y += 0.038 * sleep;
    } else guy.rotation.x = 0;
    guyShadow.position.set(pos[0], 0.014, pos[2]);
    pose(t, sleep > 0.59, sit, work, eat, walk, pet);
    blanket.visible = sleep > 0.54;
    cup.position.set(...(work ? [1.818, 0.857, -1.936] : [-0.765, 0.56, 0.211]));
    const bedTime = sleep > 0.45 || m >= 1409;
    const cycle = ((t + 31) % 63) / 63;
    const dest = bedTime
      ? 0
      : pet
        ? 0.4
        : eat
          ? 0.444
          : clamp((cycle - 0.13) / 0.28) - clamp((cycle - 0.61) / 0.28);
    const initial = trailIndex === null;
    if (initial) {
      trailIndex = dest;
      onSofa = pet ? 1 : 0;
      dozing = bedTime ? 1 : 0;
    }
    const prevTrail = trailIndex;
    const reach = pet && abs(trailIndex - 0.4) < 0.012 ? 1 : 0;
    const jump = reach - onSofa;
    onSofa += Math.sign(jump) * min(abs(jump), dt * 2.1);
    if (onSofa < 0.001)
      trailIndex +=
        Math.sign(dest - trailIndex) *
        min(abs(dest - trailIndex), dt * (abs(dest - trailIndex) > 0.115 ? 0.192 : 0.088));
    const dp = follow(dogTrail, trailIndex),
      prevP = follow(dogTrail, prevTrail);
    const hop = sin(PI * onSofa),
      atRest = bedTime && trailIndex < 0.012;
    const dogWalk = clamp(Math.hypot(dp[0] - prevP[0], dp[2] - prevP[2]) / (0.27 * dt + 0.00001));
    dozing = mix(dozing, atRest ? 1 : 0, 1 - Math.exp(-dt * 5));
    const inBed = trailIndex < 0.052 && dest === 0;
    const bedAngle = az - 0.23;
    let yaw = inBed
      ? bedAngle
      : dogWalk > 0.01
        ? Math.atan2(dp[0] - prevP[0], dp[2] - prevP[2])
        : pet
          ? PI + 0.51
          : eat
            ? 1.57
            : 1.67;
    if (hop > 0.01) yaw = jump > 0 ? 1.45 : -1.45;
    dogYaw = easeAngle(dogYaw, yaw, initial ? 1 : 1 - Math.exp(-dt * 7));
    dog.position.set(
      mix(dp[0], 0.336, onSofa),
      dp[1] + 0.546 * onSofa + 0.17 * hop + 0.048 * dozing + 0.015 * smooth(trailIndex * 8),
      mix(dp[2], 1.024, onSofa),
    );
    dog.rotation.y = dogYaw;
    dogShadow.position.set(dp[0], 0.014, dp[2]);
    dogShadow.visible = dozing < 0.4 && onSofa < 0.22;
    stepAngle += dt * (8.1 + 2 * dogWalk);
    dogBody.position.y = -0.173 * dozing + dogWalk * 0.021 * abs(sin(stepAngle)) + 0.006 * sin(t * 2.88);
    face.rotation.x = mix(-0.266 + 0.117 * sin(t * 1.63), 0.05, dozing);
    face.rotation.z = 0.122 * sin(t * 1.29);
    face.rotation.y = 0.157 * sin(t * 0.83) + (inBed ? 0.167 : 0);
    const attention = focus === 'dog' ? smooth((performance.now() - stamp) / 700) : 0;
    for (let i = 0; i < 2; i++) {
      dogEyes[i].scale.y = mix(1 - 0.97 * Math.pow(max(0, cos(t * 1.97)), 152), 0.089, dozing * (1 - attention));
      dogEars[i].rotation.z =
        (i * 2 - 1) * (0.22 + 0.056 * sin(t * 5) + 0.19 * attention + 0.141 * dogWalk * sin(stepAngle));
    }
    face.position.y = mix(0.401, 0.336, dozing);
    tail.rotation.y = mix(sin(t * 11) * 0.72, 0.13, dozing);
    for (const [leg, d] of feet) {
      leg.visible = dozing < 0.71;
      leg.rotation.x = d * 0.598 * dogWalk * sin(stepAngle);
    }
    return { sleep, work, pet, walk, eat };
  }
  function tint(mat, a, b, k) {
    mat.color.set(a).lerp(new T.Color(b), k);
  }
  function lights(m, t, state) {
    const [rise, set] = sunRow(),
      day = smooth((m - rise + 44) / 75) * smooth((set + 46 - m) / 79);
    const arc = clamp((m - rise) / (set - rise)) * PI;
    const blueHour = max(0, 1 - min(abs(m - rise), abs(m - set)) / 65);
    skyline.uniforms.sunlit.value = day;
    skyline.uniforms.twilight.value = blueHour;
    const awake = 1 - state.sleep,
      night = 1 - day,
      inside = awake * night;
    const deskPower = state.work * (0.1 + 0.9 * night);
    hemi.intensity = 0.87 + day * 1.02 + 0.26 * inside;
    hemi.color.set('#829ff1').lerp(new T.Color('#ffefd9'), day + 0.15 * inside);
    hemi.groundColor.set('#634c71').lerp(new T.Color('#ca9261'), day + 0.64 * inside);
    tint(skyMat, '#162354', '#9bcdec', day);
    skyMat.color.lerp(new T.Color('#b782c6'), blueHour * 0.69);
    tint(horizon, '#343567', '#fae6c6', day);
    horizon.color.lerp(new T.Color('#f88f78'), blueHour);
    tint(apartments, '#232e56', '#b2a1a1', day);
    tint(lit, '#f9b273', '#79778b', day);
    sun.position.set(6.6 * cos(arc), 2.6 + 6.6 * sin(arc), -4.9);
    sun.intensity = day * (1.9 + 1.23 * sin(arc)) + 0.48 * night;
    sun.color.set('#93acff').lerp(new T.Color('#ffe3b9'), day);
    ceiling.intensity = inside * (state.work ? 1.89 : 5.46);
    task.intensity = deskPower * 1.27 + 0.22 * inside;
    blue.intensity = 0.79 * night + day * 0.21;
    lavaLight.intensity = (0.29 + 0.046 * sin(t * 1.71)) * inside;
    tint(lava, '#982135', '#ff5031', inside);
    tint(shadeMat, '#534967', '#fff4cc', day + 0.98 * inside);
    tint(led, '#3b2530', '#ff9e43', awake);
    monitor.color.setScalar(0.018 + state.work * 0.97 + awake * 0.075);
    tvmat.color.setScalar(0.01 + awake * (state.pet ? 0.93 + 0.065 * sin(t * 1.68) : 0.75));
    if (state.sleep > 0.5) blanket.position.y = 0.82 + 0.009 * sin(t * 2.05);
  }
  // Bake static copies together while keeping the articulated meshes independent.
  function batch(root) {
    sc.updateMatrixWorld(true);
    const groups = new Map();
    root.traverse((o) => {
      if (!o.isMesh || o.material.transparent || o.material.map || o.material.isMeshBasicMaterial) return;
      let a = groups.get(o.material) || [];
      a.push(o);
      groups.set(o.material, a);
    });
    for (const [m, objects] of groups) {
      if (objects.length < 3) continue;
      const ps = [],
        ns = [],
        fs = [];
      for (const o of objects) {
        const cp = o.geometry.clone().applyMatrix4(o.matrixWorld);
        const n = ps.length / 3,
          counts = cp.attributes.position.count;
        for (let i = 0; i < counts * 3; i++) {
          ps.push(cp.attributes.position.array[i]);
          ns.push(cp.attributes.normal.array[i]);
        }
        if (cp.index) for (const id of cp.index.array) fs.push(id + n);
        else for (let i = 0; i < counts; i++) fs.push(i + n);
        o.removeFromParent();
        cp.dispose();
      }
      const merged = new T.BufferGeometry();
      merged.setAttribute('position', new T.Float32BufferAttribute(ps, 3));
      merged.setAttribute('normal', new T.Float32BufferAttribute(ns, 3));
      merged.setIndex(fs);
      geo(root, merged, m);
    }
  }
  batch(fixed);
  let az = 0.765,
    el = 0.465,
    zoom = 1,
    goal = az,
    goalEl = el,
    goalZoom = 1,
    drag = null,
    pinch = null,
    closetOpen = 0,
    last = 0;
  const spots = {
    art: new V(-3.23, 1.58, 2.25),
    paris: new V(-1.36, 1.94, -2.541),
    pc: new V(1.35, 1.26, -2.2),
    drip: new V(2.84, 1.14, -1.902),
    dog: new V(),
    lunch: new V(-0.87, 0.55, 0.72),
    tv: new V(-2.951, 1.21, 0.217),
    music: new V(-2.914, 1.401, 1.46),
  };
  let focus = '',
    old = '',
    tweenFrom = null,
    stamp = 0,
    frameNow = 0,
    variant = 0,
    actionAt = -10;
  const shots = {
    drip: [2.797, 1.432, -1.92, 0.065, 0.123, 3.63, 0.02],
    pc: [1.35, 1.219, -2.231, 0.012, 0.02, 1.256, 13.71],
    tv: [-2.93, 1.159, 0.217, 1.512, 0.058, 2.02, 12.41],
    music: [-2.813, 1.401, 1.46, 1.405, 0.55, 0.925, 13.41],
    paris: [-1.42, 1.378, -2.54, 0.07, 0.07, 4.6, 12.85],
    art: [-3.243, 1.626, 2.226, 1.43, 0.046, 1.78, 12.87],
    lunch: [-0.847, 0.558, 0.733, 1.345, 0.994, 1.88, 13.12],
    dog: [-0.6, 0.27, 2.05, 0.41, 0.327, 2.11, 12.93],
  };
  let prevCam = null;
  function focusOn(p) {
    if (p === focus) return;
    if (focus === 'music') stereo.close();
    old = focus;
    focus = p;
    stamp = performance.now();
    tweenFrom = prevCam?.slice();
    doors.open = p === 'drip';
    variant = 0;
    actionAt = -10;
    if (p === 'lunch') {
      pendingVote = 0;
      matched = false;
      swipeAt = -10;
      chosen = 0;
    }
    if (p === 'pc') webDesk.style.opacity = 0;
    if (p === 'dog') {
      handMode = '';
      treatAt = -10;
    }
  }
  const wardrobeLight = light(2.834, 1.266, -1.841, '#ffe49c', 1.14);
  const projectLight = light(1, 1.26, -1.72, '#ffcb94', 2.76);
  const bowlOnTable = group(sc, -0.85, 0.54, 0.754);
  cyl(bowlOnTable, '#ee6d37', 0, 0.054, 0, 0.131, 0.101, 0.079);
  cyl(bowlOnTable, '#ffd191', 0, 0.11, 0, 0.116, 0.016);
  for (let i = 0; i < 15; i++)
    ball(
      bowlOnTable,
      i % 3 ? '#ac5725' : '#84a035',
      0.076 * Math.sin(i * 2.52),
      0.125,
      0.074 * cos(i * 2.52),
      0.017,
    );
  for (const a of [-1, 1]) rod(bowlOnTable, '#542920', [0, 0.115, 0], [0.098, 0.361, 0.057 * a], 0.008);
  const hearts = group(sc);
  for (let i = 0; i < 3; i++) {
    const h = group(hearts);
    const shape = new T.Shape();
    shape.moveTo(0, -0.076);
    shape.bezierCurveTo(0.144, 0.021, 0.047, 0.107, 0, 0.046);
    shape.bezierCurveTo(-0.047, 0.107, -0.144, 0.021, 0, -0.076);
    geo(h, new T.ShapeGeometry(shape), basic('#ff6656'), 0, 0, 0);
  }
  const basePrint = sc.userData.print.map;
  const printMaps = [
    basePrint,
    picture(true),
    texture(240, 320, (g, w, h) => {
      g.fillStyle = '#f8efd9';
      g.fillRect(0, 0, w, h);
      for (let i = 0; i < 5; i++) {
        g.strokeStyle = ['#294581', '#214456', '#497c94', '#ef6427', '#1b3450'][i];
        g.lineWidth = 32;
        g.beginPath();
        g.moveTo(-20, 42 + i * 56);
        g.bezierCurveTo(87, -42 + i * 56, 148, 135 + i * 56, 274, 13 + i * 56);
        g.stroke();
      }
    }),
  ];
  let treatAt = -100,
    handMode = '',
    paperPhase = 0;
  const snack = group(sc),
    pawHand = group(sc);
  cyl(snack, '#db8733', 0, 0, 0, 0.022, 0.117).rotation.z = PI / 2;
  for (let d of [-1, 1]) for (let f of [-1, 1]) ball(snack, '#eb9b43', 0.044 * d, 0.017 * f, 0, 0.022);
  ball(pawHand, skin, 0, 0, 0, 0.087, 0.033, 0.081);
  for (let j = 0; j < 4; j++)
    ball(pawHand, skin, (j - 1.5) * 0.032, -0.012, -0.071, 0.019, 0.02, 0.062 - abs(j - 1) * 0.008);
  ball(pawHand, skin, 0.068, -0.023, -0.026, 0.028, 0.029, 0.059).rotation.y = -0.32;
  rod(pawHand, wool, [0, 0.005, 0.056], [0.088, 0.48, 1.66], 0.078);
  const documentGroup = group(sc);
  const pageTex = texture(440, 622, (g, w, h) => {
    g.fillStyle = '#fffcf2';
    g.fillRect(0, 0, w, h);
    g.fillStyle = '#141821';
    g.font = '600 35px sans-serif';
    g.fillText('elie brosset', 28, 61);
    g.font = '20px sans-serif';
    g.fillText('ai product engineer · paris', 28, 91);
    for (let i = 0; i < 4; i++) {
      const y = 126 + i * 120;
      g.fillStyle = '#17263b';
      g.fillRect(28, y, 147, 10);
      g.fillStyle = '#a1a0a5';
      for (let j = 0; j < 5; j++) g.fillRect(28, y + 22 + 13 * j, j === 4 ? 181 : 368, 5);
    }
  });
  const sheetMaterial = new T.MeshBasicMaterial({ map: pageTex, side: T.DoubleSide });
  const folds = [];
  for (let i = 0; i < 3; i++) {
    const strip = new T.PlaneGeometry(0.31, 0.146);
    const uv = strip.attributes.uv;
    for (let j = 0; j < uv.count; j++) uv.setY(j, (uv.getY(j) + i) / 3);
    const pivot = group(documentGroup, 0, (i - 1) * 0.073, 0);
    geo(pivot, strip, sheetMaterial, 0, (i - 1) * 0.073, 0);
    folds.push(pivot);
  }
  const pocket = box(torso, '#285d57', 0.108, 0.198, 0.151, 0.133, 0.125, 0.033, 0.01);
  const pocketRim = box(torso, '#548c7d', 0.111, 0.256, 0.17, 0.14, 0.015, 0.013, 0.003);
  const zTexture = texture(92, 92, (g) => {
    g.fillStyle = 'white';
    g.font = '600 74px Georgia';
    g.fillText('z', 22, 63);
  });
  const snores = Array.from({ length: 3 }, () =>
    put(
      sc,
      new T.Sprite(
        new T.SpriteMaterial({
          map: zTexture,
          transparent: true,
          opacity: 0.8,
          depthWrite: false,
          color: 0xb8cffa,
        }),
      ),
    ),
  );
  torus(cup, '#efc168', 0.064, 0.003, 0, 0.041, 0.009);
  cyl(cup, '#482512', 0, 0.063, 0, 0.054, 0.003);
  const steam = [];
  for (let i = 0; i < 4; i++) {
    const sm = put(
      sc,
      new T.Sprite(new T.SpriteMaterial({ map: mist, transparent: true, opacity: 0.56, depthWrite: false })),
    );
    steam.push(sm);
  }
  let lastPaper = 0;
  const pagePos = new V(),
    grab = new V(0.111, 0.235, 0.21),
    armOut = new V(0.243, 0.443, 0.48);
  function act() {
    variant++;
    actionAt = frameNow;
    if (focus === 'dog') {
      handMode = 'pat';
      treatAt = -100;
    }
    if (focus === 'drip') outfit = (outfit + 1) % looks.length;
  }
  function giveTreat() {
    treatAt = frameNow;
    handMode = 'food';
    actionAt = -100;
  }
  function holdPaper(state, age, q) {
    const isBed = state.sleep > 0.54;
    if (isBed) {
      shots.cv = [0.48, 0.735, 0.226, -0.847, 1.024, 2.64, 0.02];
    } else {
      shots.cv = [
        guy.position.x,
        guy.position.y + 0.405,
        guy.position.z,
        state.work ? -1.688 : -0.454,
        0.302,
        2.91,
        state.work ? 11.12 : 0.02,
      ];
    }
    const stateName = guestStory.moods.kind,
      sec = guestStory.seconds(),
      attn = focus === 'cv' ? q : old === 'cv' ? 1 - q : 0;
    const twitch = stateName === 'poke' ? 0.15 * sin(sec * 15) * Math.exp(-sec * 3.1) : 0;
    const grumpy = stateName === 'nope' ? smooth(sec / 0.31) : 0;
    const sipping = stateName === 'coffee' ? smooth(sec / 0.71) * (1 - smooth((sec - 1.6) / 0.83)) : 0;
    const nudge = stateName === 'snooze' ? sin(sec * 4.5) * Math.exp(-sec * 1.5) : 0;
    for (let i = 0; i < 2; i++) {
      const d = i * 2 - 1;
      brows[i].rotation.z = d * (0.117 + 0.28 * grumpy) + twitch;
      brows[i].position.y = 0.184 - 0.014 * grumpy + (d === -1 ? 0.015 : 0) * attn + (d === 1 ? twitch * 0.23 : 0);
      pupils[i].position.x = 0.009 * sin(frameNow * 0.91) - 0.015 * grumpy;
      lids[i].scale.y *= 1 - 0.54 * grumpy;
    }
    mouth.scale.x = 0.058 - 0.028 * grumpy;
    mouth.rotation.z = 0.074 + 0.16 * twitch - 0.156 * grumpy;
    cup.rotation.set(0, 0, 0);
    for (let i = 0; i < 3; i++) {
      const s = snores[i],
        f = (frameNow * 0.33 + i / 3) % 1;
      s.visible = isBed;
      s.scale.setScalar(0.095 + 0.102 * f);
      s.material.opacity = 0.87 * sin(f * PI);
      s.position.set(0.56 + 0.063 * cos(f * 6), 1.1 + 0.63 * f, -0.158 - 0.13 * f);
    }
    documentGroup.visible = false;
    if (!isBed && attn > 0) {
      bowl.visible = !!state.eat && attn < 0.7;
      const k = attn * (state.work ? 0.856 : 0.66);
      torso.rotation.y = k - grumpy * 0.6;
      head.rotation.y =
        mix(head.rotation.y, 0.451, attn) + twitch + grumpy * 0.246 * sin(sec * 10) * Math.exp(-sec * 0.78);
      head.rotation.z = attn * (0.056 * sin(frameNow * 1.6) + twitch + grumpy * 0.077);
      head.rotation.x = mix(head.rotation.x, 0.023 + 0.095 * grumpy - 0.141 * sipping, attn);
      for (const l of limbs) {
        const h = l.hand.position,
          e = l.elbow.position;
        h.lerp(new V(0.246 * l.d, 0.074, 0.282), attn);
        e.lerp(new V(0.293 * l.d, 0.203, 0.096), attn);
        if (grumpy) {
          h.lerp(new V(-0.149 * l.d, 0.376 + 0.041 * l.d, 0.235), grumpy);
          e.lerp(new V(0.268 * l.d, 0.27, 0.198), grumpy);
        }
        if (sipping && l.d === 1) {
          const sip = smooth((sec - 0.65) / 0.54) * (1 - smooth((sec - 1.56) / 0.42));
          h.lerp(new V(0.119, 0.304 + 0.264 * sip, 0.343), sipping);
          e.lerp(new V(0.294, 0.231 + 0.167 * sip, 0.188), sipping);
          pagePos.set(h.x - 0.086, h.y + 0.032, h.z);
          torso.localToWorld(pagePos);
          cup.position.lerp(pagePos, smooth(sec / 0.62) * (1 - smooth((sec - 1.84) / 0.62)));
          cup.rotation.set(-sip * 0.79, guy.rotation.y + torso.rotation.y, 0, 'YXZ');
        }
        between(l.arm, new V(0.204 * l.d, 0.46, 0), e, 0.079);
        between(l.fore, e, h, 0.055);
      }
    } else {
      head.rotation.z = isBed ? 0.108 - 0.25 * nudge : 0;
      if (isBed) {
        head.rotation.y += nudge * 0.64;
        blanket.position.y += 0.104 * nudge;
      }
    }
    for (let i = 0; i < 4; i++) {
      const u = (frameNow * 0.85 + i * 0.25) % 1,
        sm = steam[i];
      sm.visible = !isBed;
      sm.position.copy(cup.position);
      sm.position.y += 0.084 + 0.25 * u;
      sm.position.x += 0.027 * sin(u * 6 + i);
      sm.scale.set(0.072 + 0.04 * u, 0.102, 0.04);
      sm.material.opacity = (0.25 + 0.32 * sipping) * sin(PI * u);
    }
    const v =
      stateName === 'give'
        ? sec
        : stateName === 'handed'
          ? 2.4 * (1 - smooth(sec / 0.6))
          : stateName === 'nope' && sec < 0.52
            ? lastPaper * (1 - smooth(sec / 0.52))
            : 0;
    if (stateName === 'give') lastPaper = min(2.42, sec);
    else if (stateName !== 'nope' || sec >= 0.52) lastPaper = 0;
    if (isBed || v <= 0 || focus !== 'cv') return;
    const begin = smooth((v - 0.41) / 0.46),
      pull = smooth((v - 0.87) / 0.7),
      present = smooth((v - 1.46) / 0.92);
    if (!isBed && begin > 0) {
      torso.rotation.y = mix(torso.rotation.y, state.work ? 0.765 : 0.58, begin);
      head.rotation.y = mix(head.rotation.y, 0.47, begin);
      head.rotation.x = mix(head.rotation.x, 0.366 * (1 - pull) - 0.06, begin);
      const l = limbs[1],
        h = l.hand.position,
        e = l.elbow.position;
      h.lerp(grab, begin);
      h.lerp(armOut, pull);
      e.lerp(new V(0.31, 0.196, 0.118 + 0.13 * pull), begin);
      between(l.arm, new V(0.204, 0.46, 0), e, 0.079);
      between(l.fore, e, h, 0.055);
      pagePos.set(h.x - 0.118, h.y + 0.012, h.z - 0.023);
      torso.localToWorld(pagePos);
    } else if (isBed) pagePos.set(1.346, 0.81 + 0.32 * pull, -1.92 + 0.19 * pull);
    if (pull < 0.008) return;
    documentGroup.visible = true;
    documentGroup.position.copy(pagePos);
    const angle = shots.cv[3];
    documentGroup.rotation.order = 'YXZ';
    documentGroup.rotation.set(-0.7 * (1 - pull) - 0.16, angle, 0.17 * (1 - pull) - 0.045, 'YXZ');
    documentGroup.position.x += present * (0.052 * sin(angle) - 0.072 * cos(angle));
    documentGroup.position.z += present * (0.052 * cos(angle) + 0.072 * sin(angle));
    documentGroup.position.y += present * 0.023;
    documentGroup.scale.setScalar((0.35 + 0.65 * pull + 0.215 * present) * smooth(pull * 5));
    folds[0].rotation.x = -3.12 * (1 - smooth((v - 1.12) / 0.51));
    folds[2].rotation.x = 3.12 * (1 - smooth((v - 1.38) / 0.53));
  }
  function interactDog(t, age, phase, state) {
    const watching = focus === 'dog',
      f = watching ? phase : old === 'dog' ? 1 - phase : 0;
    pawHand.visible = false;
    snack.visible = false;
    if (f <= 0) return;
    const facing = dogAngle();
    const a = handMode === 'food' ? t - treatAt : t - actionAt,
      pat = handMode === 'pat';
    const react = watching ? smooth(a / 0.37) * (1 - smooth((a - 2.04) / 0.69)) : 0;
    const look = smooth(age / 1.1) * 0.81;
    dog.rotation.y = easeAngle(dog.rotation.y, easeAngle(dog.rotation.y, facing + 0.14, look + 0.16 * react), f);
    face.position.y += react * (state.sleep > 0.4 ? 0.098 : 0.02);
    face.rotation.x = mix(face.rotation.x, -0.14 + 0.09 * sin(t * 4), react);
    face.rotation.z += 0.176 * sin(a * 7) * react;
    tail.rotation.y += 0.77 * sin(t * 16) * react;
    if (!watching || a < 0 || a > 2.65) return;
    const bite = smooth((a - 0.834) / 0.19);
    const arrive = smooth(a / 0.742) * (1 - smooth((a - 1.29) / 0.84));
    if (!pat) {
      face.rotation.x += bite * (1 - smooth((a - 1.81) / 0.33)) * 0.18 * sin((a - 0.834) * 17);
      snack.visible = a < 1.035;
      face.localToWorld(snack.position.set(0, -0.038, 0.226));
      snack.position.x += 0.26 * (1 - arrive);
      snack.position.y += 0.367 * (1 - arrive);
      snack.position.z += 0.16 * (1 - arrive);
      snack.scale.setScalar(max(0.001, (1 - bite) * smooth(a / 0.19)));
      snack.rotation.z = (1 - arrive) * 2.5;
      snack.rotation.y = facing;
      if (bite > 0.8) actionAt = treatAt + 1.024;
    } else {
      const r = smooth(a / 0.51) * (1 - smooth((a - 1.61) / 0.56));
      pawHand.visible = r > 0.01;
      face.localToWorld(pawHand.position.set(0.03 * sin(a * 9), 0.197, -0.002 + 0.056 * sin(a * 8)));
      pawHand.position.x += (1 - r) * 0.42;
      pawHand.position.y += (1 - r) * 0.365;
      pawHand.rotation.y = facing + 1.34;
      pawHand.rotation.x = 0.066 * sin(a * 8);
      pawHand.scale.setScalar(r);
    }
  }
  function dogAngle() {
    const p = dog.position;
    return (
      -0.18 -
      1.18 * smooth((-p.z - 0.15) / 1.05) +
      0.62 * smooth((p.z - 1.3) / 0.55) -
      0.19 * smooth((p.y - 0.2) * 4)
    );
  }
  function effects(t, phase) {
    const active = focus || old,
      local = focus ? phase : 1 - phase,
      elapsed = t - actionAt;
    wardrobeLight.intensity = 0.32 * closetOpen;
    projectLight.intensity = local * (active === 'dog' ? 0.67 : 0.98);
    if (active && shots[active]) {
      const [x, y, z, a, e] = shots[active];
      projectLight.position.set(x + sin(a) * 0.844, y + 0.48, z + cos(a) * 0.844);
    }
    if (active === 'pc') monitor.color.lerp(new T.Color('#ffffff'), local);
    if (active === 'tv') tvmat.color.lerp(new T.Color('#ffffff'), local);
    const reveal = active === 'tv' ? smooth((local - 0.86) / 0.14) : 0;
    for (let i = 0; i < 9; i++)
      weights[i] += ((i < clipCount ? reveal : 0) - weights[i]) * (motion.matches ? 1 : 0.21);
    if (t - tvTime > (focus === 'tv' ? 0.031 : 0.088) || tvTime < 0) {
      playTV(t, channel, weights);
      tvTime = t;
      tvmat.map.needsUpdate = true;
    }

    hearts.visible = focus === 'dog' && elapsed >= 0 && elapsed < 1.38;
    if (hearts.visible)
      hearts.children.forEach((heart, i) => {
        const a = clamp((elapsed - i * 0.13) / 0.96);
        heart.position.copy(dog.position);
        heart.position.y += 0.51 + a * 0.524;
        heart.position.x += (i - 1) * 0.178 + 0.05 * sin(a * 8);
        heart.quaternion.copy(camera.quaternion);
        heart.scale.setScalar(Math.sin(PI * a));
      });
    sc.userData.print.emissive.setRGB(0.28, 0.216, 0.124).multiplyScalar(active === 'art' ? 0.57 * local : 0);
  }
  spots.cv = new V();
  shots.cv = [0.55, 1, 0.6, -0.81, 0.25, 2.52, 12.88];
  const controls = Object.entries(spots).map(([k, v]) => [stage.querySelector('[data-p="' + k + '"]'), v]);
  const proj = new V(),
    center = new V(0, 1.18, 0),
    pan = new V(),
    goalPan = new V();
  let ratio = 1.5;
  function resize() {
    const w = stage.clientWidth,
      h = stage.clientHeight;
    if (!w || !h) return;
    ratio = w / h;
    renderer.setSize(w, h, false);
  }
  const observer = new ResizeObserver(resize);
  observer.observe(stage);
  resize();
  function frame(ms, minOfDay, paused = false, solarMinute = minOfDay) {
    const dt = min(0.08, max(0, (ms - last) / 1000));
    last = ms;
    const t = ms * 0.001;
    frameNow = t;
    dogBody.rotation.set(0, 0, 0);
    torso.rotation.y = 0;
    const state = actor(minOfDay, t, dt);
    lights(solarMinute, t, state);
    const age = paused ? 3 : (performance.now() - stamp) / 1000,
      phase = travel(age);
    interactDog(t, age, phase, state);
    holdPaper(state, age, phase);
    const ease = paused ? 1 : 1 - Math.exp(-dt * 10);
    closetOpen += ((doors.open ? smooth((age - 0.34) / 0.75) : 0) - closetOpen) * ease;
    doors[0].rotation.y = -1.32 * closetOpen;
    doors[1].rotation.y = 2.57 * closetOpen;
    effects(t, phase);
    direct(t, age, phase, dt);
    az += ease * (goal - az);
    el += ease * (goalEl - el);
    zoom += ease * (goalZoom - zoom);
    pan.lerp(goalPan, ease);
    stage.classList.toggle('zoomed', !focus && zoom > 1.04);
    shots.dog[0] = dog.position.x;
    shots.dog[1] = dog.position.y + 0.274;
    shots.dog[2] = dog.position.z;
    shots.dog[3] = dogAngle();
    shots.dog[4] = 0.708 - 0.27 * smooth((dog.position.z - 1.6) / 0.4);
    shots.dog[6] = 13.23;
    const cfg = track(phase, age);
    cinema.tick(cfg, state, focus);
    prevCam = cfg;
    const [cx, cy, cz, a, e, dist, clip] = cfg;
    center.set(cx, cy, cz);
    camera.near = max(0.02, clip);
    camera.left = -dist / 2;
    camera.right = dist / 2;
    camera.top = (dist * 0.5) / ratio;
    camera.bottom = -camera.top;
    camera.position.copy(center).add(new V(14 * sin(a) * cos(e), 14 * sin(e), 14 * cos(a) * cos(e)));
    camera.lookAt(center);
    camera.updateProjectionMatrix();
    camera.updateMatrixWorld();
    stereo.frame(camera, dt, focus, focus === 'music' ? phase : old === 'music' ? 1 - phase : 0);
    spots.dog.copy(dog.position);
    spots.dog.y += 0.57;
    spots.dog.x -= 0.142;
    spots.cv.copy(guy.position);
    spots.cv.y += state.sleep > 0.54 ? 0.215 : 0.503;
    if (state.sleep > 0.54) spots.cv.z -= 0.44;
    for (const [b, pos] of controls) {
      if (focus || (tweenFrom && phase < 0.92)) {
        if (b.style.visibility !== 'hidden') b.style.visibility = 'hidden';
        continue;
      }
      proj.copy(pos).project(camera);
      b.style.left = 50 + proj.x * 50 + '%';
      b.style.top = 50 - proj.y * 50 + '%';
      b.style.visibility = abs(proj.x) > 0.987 || abs(proj.y) > 0.996 ? 'hidden' : '';
    }
    if (focus === 'cv') {
      head.localToWorld(proj.set(0, 0.086, 0.061));
      proj.project(camera);
      const w = screen.clientWidth,
        h = screen.clientHeight;
      guestStory.anchor(((1 + proj.x) * w) / 2, ((1 - proj.y) * h) / 2, w, h, w / dist);
    }
    projectSite(phase);
    cinema.draw(camera);
  }
  // Dolly via a wide two-shot when going directly between objects.
  function travel(age) {
    const length =
      focus && old
        ? 1.54
        : focus
          ? { drip: 1.28, art: 1.12, paris: 1.24, pc: 1.32, tv: 1.14, lunch: 1.15, music: 1.27 }[focus] || 0.94
          : 0.93;
    let t = clamp(age / length);
    return t * t * t * (10 + t * (-15 + 6 * t));
  }
  // Width of the whole-room view, in world units.
  const overview = () => max(9.56, ratio * 7.56);
  function track(p, age) {
    const cfg = focus ? shots[focus].slice() : [pan.x, 1.18 + pan.y, pan.z, az, el, overview() / zoom, 0];
    if (focus) {
      cfg[5] *= max(focus === 'music' ? 0.775 : 0.912, ratio / 1.45);
      cfg[1] -= ((focus === 'pc' ? 0.069 : focus === 'music' ? 0.073 : 0.054) * cfg[5]) / ratio;
      if (focus !== 'pc' && focus !== 'music' && !motion.matches) {
        cfg[3] += 0.017 * sin(age * 0.57);
        cfg[4] += 0.009 * sin(age * 0.71);
        cfg[5] *= 1 - 0.023 * smooth((age - 0.9) / 4);
      }
    }
    if (tweenFrom && p < 1) {
      const arc = sin(PI * p),
        through = !!(focus && old),
        a = focus || old;
      for (let i = 0; i < 6; i++) cfg[i] = mix(tweenFrom[i], cfg[i], p);
      const yaw =
        {
          drip: -0.19,
          paris: 0.17,
          tv: -0.27,
          music: -0.32,
          pc: 0.15,
          lunch: -0.38,
          art: 0.21,
          dog: 0.08,
          cv: -0.16,
        }[a] || 0;
      cfg[3] += yaw * arc;
      cfg[4] += arc * (a === 'lunch' ? 0.21 : through ? 0.29 : 0.072);
      cfg[1] += arc * (a === 'pc' ? 0.09 : a === 'art' ? -0.09 : 0.124);
      cfg[5] =
        Math.exp(
          mix(
            Math.log(tweenFrom[5]),
            Math.log(
              focus ? shots[focus][5] * max(focus === 'music' ? 0.775 : 0.912, ratio / 1.45) : overview() / zoom,
            ),
            p,
          ),
        ) + (through ? 4.7 * arc * arc : 0);
      cfg[6] = tweenFrom[6] * (1 - smooth(p / 0.33)) + cfg[6] * smooth((p - 0.64) / 0.36);
    }
    return cfg;
  }
  // Orthographic projection gives an exact affine map from DOM pixels to the monitor.
  const topLeft = new V(),
    topRight = new V(),
    bottomLeft = new V();
  function projectSite(p) {
    if (focus !== 'pc' || main.classList.contains('expanded')) return;
    const w = screen.clientWidth / 2,
      h = screen.clientHeight / 2;
    function pixel(v, x, y) {
      v.set(x, y, -2.234).project(camera);
      v.set((v.x + 1) * w, (1 - v.y) * h, 0);
    }
    pixel(topLeft, 0.895, 1.5095);
    pixel(topRight, 1.805, 1.5095);
    pixel(bottomLeft, 0.895, 0.9705);
    topRight.sub(topLeft).divideScalar(1100);
    bottomLeft.sub(topLeft).divideScalar(652);
    webDesk.style.transform =
      'matrix(' + [topRight.x, topRight.y, bottomLeft.x, bottomLeft.y, topLeft.x, topLeft.y].join(',') + ')';
    webDesk.style.opacity = smooth((p - 0.86) / 0.14);
    if (webDesk.inert !== p < 0.95) webDesk.inert = p < 0.95;
  }
  let outfit = 0,
    frameIndex = 0,
    pendingVote = 0;
  let swipeAt = -10,
    matched = false,
    chosen = 0;
  const options = [
    ['tonkotsu ramen', '12 min · rue sainte-anne', '#dd542c', 3],
    ['margherita', '7 min · rue du bac', '#28756a', 5],
    ['veggie bowl', '4 min · rue du mail', '#355483', 4],
  ];
  const menu = group(sc, -0.85, 0.54, 0.754);
  const menus = options.map(([name, walk, colour, votes], i) => {
    const map = texture(600, 280, (g, w, h) => {
      g.fillStyle = '#ffefd7';
      g.fillRect(0, 0, w, h);
      g.fillStyle = colour;
      g.fillRect(0, 0, 20, h);
      g.font = '600 25px system-ui';
      g.fillText('lunch club      /      0' + (i + 1), 52, 54);
      g.fillStyle = '#211c28';
      g.font = '600 51px Georgia';
      g.fillText(name, 50, 128);
      g.font = '27px system-ui';
      g.fillText(walk, 52, 174);
      for (let j = 0; j < 4; j++) {
        g.fillStyle = j < votes - 1 ? colour : '#d9cdb7';
        g.beginPath();
        g.arc(67 + j * 38, 225, 12, 0, PI * 2);
        g.fill();
      }
      g.fillStyle = colour;
      g.font = '600 24px system-ui';
      g.fillText(votes - 1 + ' of 4 voted yes', 221, 233);
    });
    return new T.MeshBasicMaterial({ map, side: T.DoubleSide });
  });
  const ticket = geo(menu, new T.PlaneGeometry(0.684, 0.319), menus[0], 0, 0, 0);
  const pizza = group(sc),
    salad = group(sc);
  cyl(pizza, '#ba6b34', 0, 0.02, 0, 0.182, 0.04);
  cyl(pizza, '#ffe395', 0, 0.045, 0, 0.158, 0.016);
  for (let i = 0; i < 9; i++) {
    ball(
      pizza,
      i % 2 ? '#ce3c22' : '#cc512b',
      0.118 * sin(i * 2.8),
      0.055,
      0.119 * cos(i * 2.8),
      0.029,
      0.01,
      0.029,
    );
    ball(
      pizza,
      i % 2 ? '#277e46' : '#47964b',
      0.069 * sin(i * 2.42),
      0.06,
      0.06 * cos(i * 2.42),
      0.014,
      0.009,
      0.032,
    ).rotation.y = i;
  }
  cyl(salad, '#eee1c9', 0, 0.057, 0, 0.162, 0.116, 0.094);
  for (let j = 0; j < 23; j++) {
    const f = j * 2.4,
      r = 0.126 * Math.sqrt(j / 23);
    ball(
      salad,
      ['#8da539', '#34722c', '#fc754c', '#ffbe38'][j % 4],
      r * sin(f),
      0.152 - 0.26 * r,
      r * cos(f),
      0.042,
      0.037,
      0.04,
    );
  }
  const meals = [bowlOnTable, pizza, salad];
  function vote(d) {
    if (frameNow - swipeAt < 0.5 || focus !== 'lunch') return;
    const line = document.getElementById('vote'),
      buttons = details.querySelectorAll('button');
    if (matched) {
      matched = false;
      line.textContent = '';
      buttons[0].hidden = false;
      buttons[1].textContent = 'yes please →';
      d = -1;
    } else if (d > 0 && options[chosen][3] === 5) {
      matched = true;
      line.textContent = '5/5 · pizza it is!';
      buttons[0].hidden = true;
      buttons[1].textContent = 'new round';
      actionAt = frameNow;
      return;
    } else line.textContent = d < 0 ? 'passed.' : 'one veto. next spot?';
    pendingVote = d;
    swipeAt = frameNow;
  }
  function table(t, age, phase) {
    const lift = focus === 'lunch' ? smooth((age - 0.52) / 0.67) : old === 'lunch' ? 1 - phase : 0;
    const f = clamp((t - swipeAt) / 0.69);
    if (pendingVote && f > 0.48) {
      chosen = (chosen + 1) % 3;
      pendingVote = 0;
    }
    const fall = abs(1 - 2 * f),
      s = smooth(fall) * lift;
    const side = (f < 0.5 ? pendingVote || 1 : -1) * (1 - s);
    menu.visible = lift > 0.001;
    menu.scale.setScalar(max(0.001, s));
    menu.position.set(-0.84, 0.567 + 0.108 * lift, 0.562 - side * 0.35);
    menu.rotation.set(-1.22, 1.34, 0.04 + side * 0.4, 'YXZ');
    ticket.material = menus[chosen];
    for (let i = 0; i < 3; i++) {
      const plate = meals[i];
      plate.visible = lift > 0.01 && i === chosen;
      plate.position.set(-0.857, 0.532 + 0.062 * sin(PI * fall), 1.032 - 0.09 * side);
      const pop = matched ? 1 + 0.1 * sin((t - actionAt) * 9) * Math.exp(-2 * (t - actionAt)) : 1;
      plate.scale.setScalar(max(0.001, s * 1.22 * pop));
      plate.rotation.y = (1 - s) * 1.8;
    }
  }
  function direct(t, age, phase, dt) {
    const k = 1 - Math.exp(-7 * dt);
    const currentArt = sc.userData.frame;
    const flip = focus === 'art' ? clamp((t - actionAt) / 0.76) : 1;
    currentArt.rotation.y = PI / 2 + sin(PI * flip) * 1.5;
    currentArt.position.x = -3.276 + sin(PI * flip) * 0.391;
    currentArt.scale.setScalar(mix(currentArt.scale.x, [1, 0.72, 1.17][frameIndex], k));
    if (flip > 0.48 && focus === 'art') sc.userData.print.map = printMaps[variant % 3];
    mat(wool).color.lerp(new T.Color(looks[outfit][0]), k);
    mat(denim).color.lerp(new T.Color(looks[outfit][1]), k);
    skyline.uniforms.vintage.value = mix(
      skyline.uniforms.vintage.value,
      focus === 'paris' && variant % 2 === 1 ? 1 : 0,
      k,
    );
    const open = focus === 'paris' ? phase : old === 'paris' ? 1 - phase : 0;
    curtains.forEach((c, i) => {
      c.position.x = (i ? -0.09 : -2.62) + (i ? 0.34 : -0.25) * open;
      c.scale.x = 1 - 0.76 * open;
      const v = c.geometry.attributes.position;
      for (let j = 0; j < v.count; j++) {
        const u = (1.32 - v.getY(j)) * 0.379;
        v.setZ(
          j,
          0.051 * cos(45 * v.getX(j)) + 0.043 * u * u * (1 + sin(t * 1.72 + u * 5 + i * 2 + v.getX(j) * 5)),
        );
      }
      v.needsUpdate = true;
    });
    table(t, age, phase);
    const lift = focus === 'drip' ? smooth((age - 0.64) / 0.64) : old === 'drip' ? 1 - phase : 0;
    const reaction = sin(PI * clamp((t - actionAt) / 0.73)) * lift;
    dripy.material.map = poses[variant % 4];
    dripy.position.z = -2.065 + lift * 0.36;
    dripy.position.y = 0.974 + lift * (0.027 + 0.023 * sin(t * 3)) + reaction * 0.125;
    dripy.rotation.z = lift * 0.049 * sin(t * 3.1) + reaction * 0.18;
    dripy.scale.setScalar(0.967 + lift * 0.145 + reaction * 0.12);
    hangers.forEach((shirt, i) => {
      const a = i === outfit ? lift : 0,
        rest = i < outfit ? i : i - 1;
      shirt.position.x = mix(
        shirt.position.x,
        2.828 + mix((i - 1.5) * 0.212, rest * 0.219 - 0.224, lift) * (1 - a),
        k,
      );
      shirt.position.z = mix(shirt.position.z, -2.272 + 0.705 * a, k);
      shirt.scale.setScalar(0.78 + 0.22 * lift);
      shirt.position.y = mix(shirt.position.y, 2.52 - 0.122 * a, k);
      shirt.rotation.y = mix(shirt.rotation.y, 1.4 * (1 - a) + 0.09 * sin(t * 1.8) * a, k);
      shirt.rotation.z = a * (0.065 * sin(t * 1.8) + reaction * 0.187);
    });
  }
  // Manual zoom keeps the point under the cursor (or between two fingers) in place.
  const zoomRange = [0.83, 3.2],
    axisX = new V(),
    axisY = new V();
  function panBy(dx, dy, worldPerPixel) {
    axisX.setFromMatrixColumn(camera.matrixWorld, 0);
    axisY.setFromMatrixColumn(camera.matrixWorld, 1);
    goalPan.addScaledVector(axisX, -dx * worldPerPixel).addScaledVector(axisY, dy * worldPerPixel);
  }
  function limitPan() {
    // Panning is only allowed while zoomed in, and the room recentres as you zoom back out.
    const room = 3.1 * clamp((goalZoom - 1) / 1.2);
    goalPan.x = min(room, max(-room, goalPan.x));
    goalPan.z = min(room, max(-room, goalPan.z));
    goalPan.y = min(room * 0.45, max(-room * 0.45, goalPan.y));
  }
  function zoomAt(factor, x, y) {
    if (focus) return;
    const next = min(zoomRange[1], max(zoomRange[0], goalZoom * factor)),
      area = screen.getBoundingClientRect(),
      before = overview() / goalZoom / area.width,
      after = overview() / next / area.width,
      fromCenter = [x - area.x - area.width / 2, y - area.y - area.height / 2];
    goalZoom = next;
    panBy(-fromCenter[0], -fromCenter[1], before - after);
    limitPan();
  }
  const touches = new Map();
  function spread() {
    const [a, b] = [...touches.values()];
    return [Math.hypot(a[0] - b[0], a[1] - b[1]), (a[0] + b[0]) / 2, (a[1] + b[1]) / 2];
  }
  screen.addEventListener('pointerdown', (e) => {
    touches.set(e.pointerId, [e.clientX, e.clientY]);
    if (touches.size === 2) {
      drag = null;
      pinch = spread();
    } else if (touches.size === 1 && !pinch) drag = [e.clientX, e.clientY, goal, goalEl];
    try {
      screen.setPointerCapture(e.pointerId);
    } catch {}
  });
  screen.addEventListener('pointermove', (e) => {
    if (touches.has(e.pointerId)) touches.set(e.pointerId, [e.clientX, e.clientY]);
    if (pinch && touches.size === 2) {
      const now = spread();
      if (pinch[0] > 0) zoomAt(now[0] / pinch[0], now[1], now[2]);
      if (!focus) {
        panBy(now[1] - pinch[1], now[2] - pinch[2], overview() / goalZoom / screen.clientWidth);
        limitPan();
      }
      pinch = now;
      return;
    }
    if (!drag || focus) return;
    goal = min(1.48, max(0.065, drag[2] - (e.clientX - drag[0]) * 0.007));
    goalEl = min(1.05, max(0.185, drag[3] + (e.clientY - drag[1]) * 0.005));
  });
  function release(e) {
    touches.delete(e.pointerId);
    // A pinch ends when the last finger lifts, so the lifting fingers never count as a tap.
    if (pinch && !touches.size) pinch = null;
  }
  screen.addEventListener('pointerup', (e) => {
    const pinching = !!pinch;
    release(e);
    if (!drag || pinching) return;
    if (focus === 'lunch' && Math.abs(e.clientX - drag[0]) > 35) {
      vote(Math.sign(e.clientX - drag[0]));
      return;
    }
    if (Math.hypot(e.clientX - drag[0], e.clientY - drag[1]) > 7) return;
    if (focus) {
      if (focus === 'music') return;
      if (['drip', 'lunch', 'paris', 'tv', 'art', 'pc'].includes(focus))
        document.querySelector('#details .cta')?.click();
      else if (focus === 'cv' || focus === 'dog') guestStory.react();
      else act();
      return;
    }
    const area = screen.getBoundingClientRect();
    let best = 1,
      selectedKey;
    for (const [k, v] of Object.entries(spots)) {
      const p = v.clone().project(camera),
        dx = e.clientX - area.x - area.width * (1 + p.x) * 0.5,
        dy = e.clientY - area.y - area.height * (1 - p.y) * 0.5;
      const [w, h] = {
        cv: [0.341, 0.502],
        drip: [0.51, 1.1],
        pc: [0.54, 0.49],
        tv: [0.68, 0.56],
        music: [0.31, 0.235],
        lunch: [0.54, 0.4],
        dog: [0.41, 0.4],
        paris: [1.2, 0.74],
        art: [0.45, 0.62],
      }[k];
      const value = (Math.hypot(dx / w, dy / h) * (camera.right - camera.left)) / area.width;
      if (value < best) {
        best = value;
        selectedKey = k;
      }
    }
    if (selectedKey) openProject(selectedKey);
  });
  screen.onpointerup = () => (drag = null);
  screen.onpointercancel = screen.onlostpointercapture = (e) => {
    release(e);
    drag = null;
  };
  screen.addEventListener(
    'wheel',
    (e) => {
      e.preventDefault();
      // Trackpad pinches arrive as ctrl+wheel with small deltas.
      const step = e.deltaMode === 1 ? 33 : e.deltaMode === 2 ? 400 : 1;
      zoomAt(Math.exp(-(e.ctrlKey ? 0.01 : 0.0015) * e.deltaY * step), e.clientX, e.clientY);
    },
    { passive: false },
  );
  // Safari on macOS reports trackpad pinches as gesture events instead.
  let gestureScale = 1;
  screen.addEventListener('gesturestart', (e) => {
    e.preventDefault();
    gestureScale = 1;
  });
  screen.addEventListener('gesturechange', (e) => {
    e.preventDefault();
    if (touches.size) return;
    zoomAt(e.scale / gestureScale, e.clientX, e.clientY);
    gestureScale = e.scale;
  });
  function reset() {
    goal = 0.765;
    goalZoom = 1;
    goalEl = 0.465;
    goalPan.set(0, 0, 0);
  }
  screen.ondblclick = () => {
    if (!focus) reset();
  };
  const cinema = makeCinema({
    sc,
    main,
    stage,
    renderer,
    motion,
    guestStory,
    radio: stereo.radio,
    group,
    ball,
    texture,
    between,
    pose,
    guy,
    torso,
    head,
    limbs,
    brows,
    pupils,
    lids,
    guyShadow,
    snores,
    blanket,
    bowl,
    dog,
    dogBody,
    face,
    dogEars,
    dogEyes,
    tail,
    feet,
    dogShadow,
    hearts,
    hand: pawHand,
    snack,
    settle() {
      trailIndex = 0;
      onSofa = 0;
      dogYaw = 0.48;
      dozing = 1;
    },
    paper: documentGroup,
    sheetMaterial,
    folds,
    monitor,
    projectLight,
    ceiling,
    lavaLight,
    blue,
    task,
    led,
    shadeMat,
  });
  return {
    cinema,
    stereo,
    frame,
    reset,
    resize,
    focus: focusOn,
    action: act,
    treat: giveTreat,
    vote,
    sunHours: sunRow,
    scaleArt() {
      frameIndex = (frameIndex + 1) % 3;
    },
    clips(n = clipCount) {
      clipCount = min(9, max(0, n));
      return clipCount;
    },
    hasPrint: () => variant % 2 === 1,
    channel() {
      channel++;
      tvTime = -10;
    },
    reframe() {
      stamp = performance.now();
      tweenFrom = prevCam?.slice();
    },
  };
}
