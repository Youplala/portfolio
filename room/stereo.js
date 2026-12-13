import * as T from 'three';
import { makeRadio } from './radio.js';
import './stereo.css';

const pi = Math.PI;
const controls = [
  ['mood', -0.166, 'change mood'],
  ['previous', -0.076, 'previous track'],
  ['play', 0, 'play music'],
  ['next', 0.076, 'next track'],
  ['volume', 0.166, 'drag for volume'],
];
const damp = (a, b, k) => a + (b - a) * k;

// A small woven tile, repeated under a hand-lettered nameplate.
function cloth(g, w, h) {
  g.fillStyle = '#241f22';
  g.fillRect(0, 0, w, h);
  const tile = document.createElement('canvas');
  tile.width = 24;
  tile.height = 16;
  const c = tile.getContext('2d');
  for (let i = 0; i < 2; i++) {
    c.fillStyle = '#57483b';
    c.fillRect(i * 12, 0, 4, 16);
    c.fillStyle = '#b29569';
    c.fillRect(i * 12 + 1, 0, 1.3, 16);
    c.fillStyle = '#100f12';
    c.fillRect(i * 12, i * 8, 12, 8);
    c.fillStyle = '#67584b';
    c.fillRect(i * 12, i * 8 + 1, 12, 5);
    c.fillStyle = '#aa9576';
    c.fillRect(i * 12, i * 8 + 1, 11, 1.8);
  }
  g.fillStyle = g.createPattern(tile, 'repeat');
  g.fillRect(0, 0, w, h);
  let edge = g.createRadialGradient(w / 2, h / 2, 40, w / 2, h / 2, w * 0.58);
  edge.addColorStop(0, '#00000012');
  edge.addColorStop(1, '#0e061073');
  g.fillStyle = edge;
  g.fillRect(0, 0, w, h);
  g.lineJoin = g.lineCap = 'round';
  g.translate(235, 122);
  g.scale(2.74, 2.74);
  const lettering = new Path2D(
    'M6 38 Q13 14 31 12 L17 57 L49 12 L39 54 Q39 60 51 49 ' +
      'M67 37 C59 28 45 52 52 55 Q57 59 68 37 L63 53 Q65 62 81 34 ' +
      'Q85 26 81 37 L88 37 C82 47 77 63 91 51 L104 34 Q98 29 100 36 C105 47 103 58 92 54 ' +
      'M100 54 Q116 48 124 23 C128 6 120 12 116 25 L107 56 Q129 20 123 46 Q116 64 132 48 ' +
      'M148 37 C141 28 125 51 132 55 Q137 59 149 36 L144 52 C144 63 171 30 166 16 Q163 9 157 27 C142 82 185 40 184 18 Q182 6 175 26 Q161 76 195 43',
  );
  for (const [color, width, y] of [
    ['#120f0f', 8, 3],
    ['#bc9054', 6, 1],
    ['#fff2cb', 4.2, 0],
  ]) {
    g.save();
    g.translate(0, y);
    g.strokeStyle = color;
    g.lineWidth = width;
    g.stroke(lettering);
    g.restore();
  }
}

function panel(g, w, h) {
  const sheen = g.createLinearGradient(0, 0, w, h);
  ['#98663d', '#ffe2a6', '#c09154', '#eeca89', '#ac7542'].forEach((c, i) => sheen.addColorStop(i / 4, c));
  g.fillStyle = sheen;
  g.fillRect(0, 0, w, h);
  g.fillStyle = '#36251b';
  g.textAlign = 'center';
  g.font = 'bold 34px Arial,sans-serif';
  for (const [key, x] of controls) {
    const px = w * (0.5 + x / 0.462);
    if (key !== 'volume' && key !== 'mood') continue;
    g.fillText(key === 'volume' ? 'VOL' : 'MOOD', px, h - 23);
    const ticks = key === 'volume' ? 21 : 3;
    for (let i = 0; i < ticks; i++) {
      const a = (i / (ticks - 1) - 0.5) * (ticks === 3 ? 2.16 : 4.54);
      g.save();
      g.translate(px, h / 2);
      g.rotate(a);
      g.fillRect(-3, -206, 6, i % 5 === 0 ? 23 : 14);
      g.restore();
    }
  }
}

function brushedMetal(g, w) {
  const center = w / 2;
  const gold = g.createConicGradient(0, center, center);
  ['#cb9049', '#ffe7a9', '#ad7334', '#ffdf92', '#cb9049', '#ffe9b5', '#b6793e', '#ffe7a8', '#cb9049'].forEach(
    (color, i) => gold.addColorStop(i / 8, color),
  );
  g.fillStyle = gold;
  g.fillRect(0, 0, w, w);
  g.strokeStyle = '#fffae337';
  for (let i = 2; i < center; i += 3) {
    g.beginPath();
    g.arc(center, center, i, 0, 2 * pi);
    g.stroke();
  }
}

function cap(key) {
  return (g, w) => {
    g.translate(w / 2, w / 2);
    g.fillStyle = '#fff0c8';
    if (key === 'pause') {
      g.fillRect(-23, -26, 15, 52);
      g.fillRect(8, -26, 15, 52);
    } else {
      if (key === 'previous') g.scale(-1, 1);
      if (key !== 'play') g.fillRect(13, -23, 10, 46);
      else g.translate(9, 0);
      g.fill(new Path2D('M-22 -26 L15 0 L-22 26 Z'));
    }
  };
}

// The hit areas follow the actual 3D keys through camera projection, including on touch screens.
function attachKey(root, key, hint, radio) {
  const element = document.createElement('button');
  element.className = 'amp-key';
  element.dataset.key = key;
  element.dataset.label = hint;
  element.setAttribute('aria-label', hint + ' on speaker');
  root.append(element);
  let pressUntil = 0,
    dragging = false,
    pointer = null;
  element.onpointerdown = (e) => {
    if (!e.isPrimary || e.button !== 0) return;
    element.setPointerCapture(e.pointerId);
    pressUntil = performance.now() + 165;
    dragging = false;
    pointer = [e.clientX, e.clientY, radio.state.volume];
  };
  element.onpointerup = element.onpointercancel = () => {
    pointer = null;
  };
  element.onclick = (e) => {
    if (e.detail && dragging) return;
    pressUntil = performance.now() + 155;
    radio.actions[key]();
  };
  if (key === 'volume') {
    element.setAttribute('role', 'slider');
    element.setAttribute('aria-valuemin', '0');
    element.setAttribute('aria-valuemax', '100');
    element.onpointermove = (e) => {
      if (!pointer || !e.isPrimary) return;
      const delta = e.clientX - pointer[0] + pointer[1] - e.clientY;
      if (Math.abs(delta) > 3) dragging = true;
      if (dragging) radio.setVolume(pointer[2] + delta * 0.67);
    };
    element.onwheel = (e) => {
      e.preventDefault();
      radio.setVolume(radio.state.volume - Math.sign(e.deltaY) * 4);
    };
    element.onkeydown = (e) => {
      const v = radio.state.volume;
      const next = { ArrowDown: v - 5, ArrowUp: v + 5, ArrowLeft: v - 5, ArrowRight: v + 5, Home: 0, End: 100 }[
        e.key
      ];
      if (next !== undefined) {
        e.preventDefault();
        radio.setVolume(next);
      }
    };
  }
  return { element, pressed: () => !!pointer || performance.now() < pressUntil };
}

export function makeStereo({ sc, stage, motion, group, geo, box, cyl, basic, texture, mist }) {
  const radio = makeRadio();
  const sound = radio.state;
  const cabinet = group(sc, -3.015, 1.422, 1.46);
  cabinet.rotation.y = pi / 2;
  const charcoal = '#211f22';
  const brass = new T.MeshStandardMaterial({ color: '#e4b776', roughness: 0.31, metalness: 0.26 });
  const black = new T.MeshStandardMaterial({ color: '#292629', roughness: 0.52 });
  const keyLayer = document.createElement('div');
  keyLayer.className = 'amp-controls';
  keyLayer.hidden = true;
  stage.append(keyLayer);
  // The tray nests inside the bookcase and slides forward with the speaker.
  box(cabinet, '#9b6036', 0, -0.153, 0, 0.577, 0.021, 0.365, 0.006);
  box(cabinet, '#dca470', 0, -0.151, 0.181, 0.577, 0.018, 0.009, 0.003);
  const contact = geo(
    cabinet,
    new T.PlaneGeometry(0.568, 0.355),
    new T.MeshBasicMaterial({ map: mist, transparent: true, color: '#1a1016', opacity: 0.88, depthWrite: false }),
    0,
    -0.142,
    0.044,
  );
  contact.rotation.x = -pi / 2;
  box(cabinet, charcoal, 0, 0, 0, 0.526, 0.266, 0.253, 0.023);
  box(cabinet, brass, 0, 0, 0.119, 0.505, 0.245, 0.022, 0.011);
  box(cabinet, '#15141a', 0, 0, 0.124, 0.497, 0.236, 0.018, 0.009);
  for (const x of [-0.181, 0.181]) cyl(cabinet, black, x, -0.136, 0.066, 0.028, 0.014);
  const front = geo(
    cabinet,
    new T.PlaneGeometry(0.487, 0.227),
    new T.MeshStandardMaterial({ map: texture(1024, 480, cloth), roughness: 0.85 }),
    0,
    0,
    0.134,
  );
  box(cabinet, brass, 0, -0.115, 0.134, 0.479, 0.006, 0.004);
  const keys = group(cabinet);
  const deck = geo(
    keys,
    new T.PlaneGeometry(0.462, 0.13),
    new T.MeshStandardMaterial({ map: texture(2048, 576, panel), roughness: 0.53 }),
    0,
    0.134,
    0,
  );
  deck.rotation.x = -pi / 2;
  const led = basic('#492319');
  cyl(cabinet, led, 0, 0.134, 0.095, 0.006, 0.003);
  const tops = {};
  const satin = new T.MeshStandardMaterial({ map: texture(256, 256, brushedMetal), roughness: 0.46 });
  const knobs = controls.map(([key, x, label]) => {
    const knob = key === 'mood' || key === 'volume';
    const radius = knob ? 0.035 : key === 'play' ? 0.031 : 0.026;
    const mount = group(keys, x, 0.134, 0);
    cyl(mount, '#32251b', 0, 0.001, 0, radius + 0.003, 0.004);
    const stem = group(mount);
    const color = new T.MeshStandardMaterial({
      color: knob ? '#ebbb7b' : '#242127',
      metalness: 0.27,
      roughness: 0.38,
    });
    const height = knob ? 0.028 : 0.016;
    cyl(stem, color, 0, height / 2, 0, radius, height);
    if (knob) {
      geo(stem, new T.CircleGeometry(radius - 0.002, 48), satin, 0, height + 0.0007, 0).rotation.x = -pi / 2;
      box(stem, '#281911', 0, height + 0.001, -0.02, 0.004, 0.0016, 0.022);
    } else {
      const face = geo(stem, new T.CircleGeometry(radius * 0.96, 32), basic('#ffffff'), 0, height + 0.0006, 0);
      face.rotation.x = -pi / 2;
      for (const name of key === 'play' ? ['play', 'pause'] : [key]) tops[name] = texture(128, 128, cap(name));
      face.material.map = tops[key];
      face.material.transparent = true;
      stem.userData.icon = face;
    }
    const hit = attachKey(keyLayer, key, label, radio);
    return { key, stem, height, color, ...hit };
  });
  const point = new T.Vector3();
  const waves = group(cabinet, 0, 0, 0.135);
  const aura = geo(
    waves,
    new T.PlaneGeometry(0.69, 0.46),
    new T.MeshBasicMaterial({ map: mist, transparent: true, blending: T.AdditiveBlending, depthWrite: false }),
    0,
    0,
    0.004,
  );
  // Expanding arcs originate at the transducers, then travel out from the grille.
  const arcs = [];
  for (const side of [-1, 1]) {
    for (let i = 0; i < 3; i++) {
      const band = new T.RingGeometry(0.944, 1, 44, 1, (side === 1 ? 0 : pi) - 0.71, 1.42);
      const arc = geo(
        waves,
        band,
        new T.MeshBasicMaterial({ transparent: true, depthWrite: false, side: T.DoubleSide }),
        side * 0.144,
        0,
        0,
      );
      arcs.push({ arc, i });
    }
  }
  let cycle = 0,
    lastActive,
    lastVolume;
  function frame(camera, dt, focus, phase) {
    const close = focus === 'music';
    const reduced = motion.matches;
    const k = reduced ? 1 : 1 - Math.exp(-dt * 20);
    const pull = T.MathUtils.smoothstep(phase, 0.35, 1);
    cabinet.position.x = -3.015 + 0.202 * pull;
    cabinet.updateMatrixWorld(true);
    point.copy(cabinet.position).project(camera);
    radio.sample(point.x, phase, dt, reduced);
    const energy = sound.energy;
    led.color.set(sound.active ? sound.color : '#6a3528');
    waves.visible = sound.sounding;
    front.position.z = 0.134 + energy * 0.0025;
    if (waves.visible) {
      cycle = (cycle + dt * (0.46 + energy * 0.46)) % 1;
      aura.material.color.copy(led.color);
      aura.material.opacity = 0.045 + energy * 0.16;
      for (const { arc, i } of arcs) {
        const u = (cycle + i / 3) % 1;
        arc.visible = !reduced;
        arc.material.color.copy(led.color);
        arc.material.opacity = Math.sin(pi * u) * (0.37 + 0.61 * energy);
        arc.position.z = 0.014 + u * (0.44 - 0.36 * phase);
        arc.scale.setScalar(0.054 + u * (0.56 - 0.41 * phase) * (0.65 + 0.0035 * sound.volume) + energy * 0.021);
      }
    }
    keys.visible = phase > 0.22 || camera.right < 2.6;
    const interactive = close && phase > 0.94 && !stage.closest('[data-film]');
    if (keyLayer.hidden === interactive) keyLayer.hidden = !interactive;
    if (!keys.visible) return;
    const width = stage.clientWidth,
      height = stage.clientHeight;
    const diameter = Math.max(40, (0.073 * width) / (camera.right - camera.left));
    for (const { key, stem, height: h, element, pressed, color } of knobs) {
      const over = interactive && (element.matches(':hover') || element.matches(':focus-visible'));
      color.emissive.copy(led.color).multiplyScalar(over ? 0.23 : 0);
      if (key === 'play') {
        stem.userData.icon.material.map = tops[sound.active ? 'pause' : 'play'];
        if (sound.active !== lastActive) {
          const label = sound.active ? 'pause music' : 'play music';
          element.setAttribute('aria-label', label + ' on speaker');
          element.dataset.label = label;
        }
      }
      if (key === 'volume') {
        stem.rotation.y = damp(stem.rotation.y, (0.5 - sound.volume / 100) * 4.54, k);
        if (lastVolume !== sound.volume) {
          element.setAttribute('aria-valuenow', sound.volume);
          element.dataset.label = 'volume ' + sound.volume + '% · drag';
        }
      }
      if (key === 'mood') {
        stem.rotation.y = damp(stem.rotation.y, (1 - sound.station) * 1.08, k);
      }
      stem.position.y = damp(stem.position.y, pressed() ? -0.009 : over ? 0.004 : 0, k);
      if (!interactive) continue;
      point.set(0, h, 0).applyMatrix4(stem.matrixWorld).project(camera);
      element.style.left = width * (1 + point.x) * 0.5 + 'px';
      element.style.top = height * (1 - point.y) * 0.5 + 'px';
      element.style.width = element.style.height = diameter + 'px';
    }
    lastActive = sound.active;
    lastVolume = sound.volume;
  }
  return {
    frame,
    radio,
    open: radio.open,
    close() {
      keyLayer.hidden = true;
    },
  };
}
