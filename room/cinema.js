import * as T from 'three';
import { glassRipple, passport } from './lens.js';

const { sin, cos, abs, min, max, PI, atan2 } = Math;
const V = T.Vector3;
const mix = T.MathUtils.lerp;
const ramp = (t, a, b) => T.MathUtils.smoothstep(t, a, b);
const windowed = (t, a, b, c, d) => ramp(t, a, b) * (1 - ramp(t, c, d));
const turn = (a, b, k) => a + atan2(sin(b - a), cos(b - a)) * k;
const duration = { poke: 3.55, application: 4.85, heist: 6.4, run: 8.55, intern: 13.9, neighbors: 8, party: 6.6 };
const clock = () => performance.now() / 1000;

export function makeCinema({
  sc,
  main,
  stage,
  renderer,
  motion,
  guestStory,
  radio,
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
  hand,
  snack,
  settle,
  paper,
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
}) {
  let name = '',
    age = 0,
    lastAge = -1,
    previous = 0,
    origin,
    initialYaw,
    base,
    curve,
    atDesk,
    initialGuy,
    initialAngle;
  const line = document.createElement('div');
  line.hidden = true;
  line.className = 'quip';
  line.setAttribute('role', 'status');
  main.append(line);
  const marker = new V();
  let label = null,
    voice = -10,
    strength = 0,
    spoken = false;
  function clearLine() {
    line.hidden = true;
    label = null;
    voice = -10;
    line.getAnimations().forEach((a) => a.cancel());
  }
  function speak(actor, text, style = 'text', life = 1.6, delay = 0) {
    clearLine();
    label = { actor, text, style, start: clock() + delay, life };
  }
  function bark(text, amount = 1, delay = 0) {
    const style = amount < 0 ? 'hush' : amount >= 3 ? 'loud' : 'bark';
    speak('dog', text, style, amount < 0 ? 2.75 : amount ? 1.55 : 2.6, delay);
    strength = amount;
    spoken = amount < 0;
    voice = clock() + delay;
  }
  function subtitle(camera) {
    if (!label) return;
    const { actor, text, style, start, life } = label;
    const t = clock() - start;
    if (t < 0) return;
    if (t >= life) {
      clearLine();
      return;
    }
    if (line.hidden) {
      line.dataset.style = style;
      line.textContent = text;
      line.hidden = false;
      const tilt = style === 'loud' ? -7 : style === 'bark' ? 4 : style === 'knock' ? -10 : 0;
      line.style.rotate = motion.matches ? '0deg' : tilt + 'deg';
      if (!motion.matches)
        line.animate(
          [
            { scale: '.38 .52', opacity: 0, translate: '0 13px' },
            { scale: '1.14 1.06', opacity: 1, translate: '0 -4px', offset: 0.48 },
            { scale: '.965 1.02', offset: 0.74 },
            { scale: '1' },
          ],
          { duration: style === 'knock' ? 155 : 340, easing: 'ease-out' },
        );
    }
    if (actor === 'wall') marker.set(-2.87, 2.1, 1.3);
    else if (actor === 'dog') face.localToWorld(marker.set(0, 0.25, 0.015));
    else head.localToWorld(marker.set(0, 0.49, 0));
    marker.project(camera);
    const rect = stage.getBoundingClientRect();
    const x = rect.x + ((1 + marker.x) * rect.width) / 2;
    const y = rect.y + ((1 - marker.y) * rect.height) / 2;
    const w = line.offsetWidth,
      h = line.offsetHeight;
    const left = max(12, min(innerWidth - w - 12, x - w * 0.49));
    const top = max(71, min(innerHeight - h - 23, y - h - 15));
    line.style.setProperty('--tip', max(9, min(w - 26, x - left - 7)) + 'px');
    line.style.transform = 'translate3d(' + left + 'px,' + top + 'px,0)';
    line.style.opacity = String(1 - ramp(t, life - 0.18, life));
  }
  const tongue = ball(face, '#d66e6d', 0, -0.068, 0.16, 0.036, 0.035, 0.025);
  const lip = ball(face, '#432730', 0, -0.06, 0.158, 0.055, 0.035, 0.034);
  const flash = group(torso);
  const index = ball(flash, '#edab7c', 0, 0.02, 0.115, 0.032, 0.032, 0.102);
  for (let i = 0; i < 3; i++) ball(flash, '#d88b60', 0.033 - i * 0.039, -0.029, 0.056, 0.027, 0.034, 0.044);
  const finger = new V(),
    pixel = new V();
  let ripple = null,
    impact = -1;
  const desktop = monitor.map,
    originalPage = sheetMaterial.map;
  let pawPage;
  // Keep the last few paw prints fixed to the parquet as the camera moves.
  let marks;
  function prints() {
    const map = texture(96, 96, (g) => {
      g.fillStyle = '#ffdf95';
      for (const [x, y, r] of [
        [48, 63, 23],
        [16, 38, 10],
        [35, 19, 11],
        [61, 19, 11],
        [80, 38, 10],
      ]) {
        g.beginPath();
        g.arc(x, y, r, 0, PI * 2);
        g.fill();
      }
    });
    const shape = new T.PlaneGeometry(0.193, 0.193);
    return Array.from({ length: 10 }, () => {
      const mark = new T.Mesh(shape, new T.MeshBasicMaterial({ map, transparent: true, depthWrite: false }));
      mark.rotation.order = 'YXZ';
      mark.rotation.x = -PI / 2;
      mark.visible = false;
      sc.add(mark);
      return mark;
    });
  }
  let code,
    typed = -1;
  function editor(progress) {
    if (!code) code = texture(896, 530, () => {});
    monitor.map = code;
    monitor.color.setScalar(1);
    const cmd = 'git commit -m "woof"';
    const k = Math.floor(progress * (cmd.length + 6));
    if (k === typed) return;
    typed = k;
    const g = code.image.getContext('2d');
    g.fillStyle = '#11182c';
    g.fillRect(0, 0, 896, 530);
    g.fillStyle = '#222e47';
    g.fillRect(0, 0, 896, 62);
    ['#f68671', '#ffcb70', '#88db90'].forEach((c, i) => {
      g.fillStyle = c;
      g.beginPath();
      g.arc(30 + 32 * i, 32, 9, 0, 2 * PI);
      g.fill();
    });
    g.font = '24px monospace';
    g.fillStyle = '#e7e2d6';
    g.fillText('dog@elie.local   ~/portfolio', 244, 39);
    g.font = '32px monospace';
    g.fillStyle = '#92a9c5';
    g.fillText('on branch  main', 43, 128);
    g.fillText('1 file changed, 4 paws added', 43, 178);
    g.fillStyle = '#8de4c8';
    g.fillText('❯', 43, 280);
    g.font = 'bold 54px monospace';
    g.fillStyle = '#ffe294';
    g.fillText(cmd.slice(0, k) + (k <= cmd.length ? '▍' : ''), 85, 281);
    if (k > cmd.length) {
      g.font = 'bold 36px monospace';
      g.fillStyle = '#8de4c8';
      g.fillText('✓ deployed to the doghouse', 43, 393);
      g.fillStyle = '#a5b4cf';
      g.fillText('  author: good boy', 43, 453);
    }
    code.needsUpdate = true;
  }
  function start(next) {
    clearLine();
    name = next;
    if (next === 'application') {
      pawPage ??= texture(440, 622, (g, w, h) => {
        g.drawImage(originalPage.image, 0, 0);
        g.fillStyle = '#fffcf2';
        g.fillRect(0, 0, w, 124);
        g.fillStyle = '#24202b';
        g.font = '600 35px sans-serif';
        g.fillText('good boy', 28, 58);
        g.font = '20px sans-serif';
        g.fillText('chief happiness officer', 28, 89);
        g.fillStyle = '#b2582d';
        for (const [x, y, r] of [
          [368, 74, 21],
          [340, 53, 8],
          [355, 36, 9],
          [377, 34, 9],
          [395, 51, 8],
        ]) {
          g.beginPath();
          g.arc(x, y, r, 0, PI * 2);
          g.fill();
        }
      });
      sheetMaterial.map = pawPage;
    }
    age = 0;
    lastAge = -1;
    previous = clock();
    origin = dog.position.clone();
    initialYaw = dog.rotation.y;
    initialGuy = guy.position.clone();
    initialAngle = guy.rotation.y;
    atDesk = initialGuy.z < -0.9;
    base = null;
    if (next === 'run') {
      const path = [
        [-0.16, 0.02, -0.58],
        [-1.13, 0.02, -0.86],
        [-1.98, 0.02, -0.25],
        [-2.08, 0.02, 1.03],
        [-1.68, 0.02, 1.67],
        [-0.51, 0.02, 1.62],
        [-0.144, 0.02, 0.99],
        [-0.175, 0.02, 0.01],
        [-0.31, 0.02, -0.62],
        [-1.4, 0.02, -0.75],
        [-2.12, 0.02, 0.24],
        [-1.83, 0.02, 1.46],
        [-0.92, 0.025, 1.606],
        [-0.26, 0.04, 1.42],
        [0.14, 0.58, 1.22],
        [0.47, 0.56, 0.98],
        [0.46, 0.56, 0.3],
        [0.25, 0.62, -0.13],
        [-0.16, 0.07, -0.37],
        [-0.56, 0.02, -0.6],
        [-1.55, 0.02, -0.34],
        [-1.87, 0.02, 0.78],
        [-1.5, 0.02, 1.56],
        [-0.75, 0.16, 2.063],
      ];
      if (origin.z > 0.8) path.unshift([-0.13, 0.03, 0.43]);
      else if (origin.x > 0.4) path.unshift([0.3, 0.02, -1]);
      curve = new T.CatmullRomCurve3([origin, ...path.map((p) => new V(...p))]);
      curve.arcLengthDivisions = 540;
      if (!motion.matches) marks ??= prints();
    }
  }
  function stop() {
    if (name === 'run' && age > 6.8) settle();
    name = '';
    base = null;
    clearLine();
    monitor.map = desktop;
    sheetMaterial.map = originalPage;
    ceiling.color.set('#ffb35a');
    blue.color.set('#7bbaff');
    lavaLight.color.set('#ff3022');
    flash.visible = false;
    marks?.forEach((m) => (m.visible = false));
    impact = -1;
    ripple?.dispose();
    ripple = null;
    hand.visible = snack.visible = false;
  }
  const cue = (t) => lastAge < t && age >= t;
  function arm(l, e, h) {
    l.hand.position.copy(h);
    l.elbow.position.copy(e);
    between(l.arm, new V(0.204 * l.d, 0.46, 0), e, 0.079);
    between(l.fore, e, h, 0.055);
  }
  function dogPose(p, yaw, speed = 0) {
    dog.position.copy(p);
    dog.rotation.y = yaw;
    dogShadow.position.set(p.x, 0.018, p.z);
    dogShadow.visible = p.y < 0.22;
    const stride = age * 20;
    dogBody.position.y = 0.005 * sin(age * 4) + speed * 0.041 * abs(sin(stride));
    tail.rotation.y = sin(age * 19) * 0.89;
    face.rotation.set(-0.15 + 0.09 * sin(age * 7), 0, 0.12 * sin(age * 3));
    face.position.y = 0.4;
    for (const eye of dogEyes) eye.scale.y = 1;
    dogEars.forEach((ear, i) => (ear.rotation.z = (2 * i - 1) * (0.36 + 0.26 * speed * sin(stride - 1))));
    feet.forEach(([leg, d]) => {
      leg.visible = true;
      leg.rotation.x = d * 0.81 * speed * sin(stride);
    });
  }
  const jump = (t, a, b) => 4 * ramp(t, a, b) * (1 - ramp(t, a, b));
  function holdInMouth(k, yaw, unfold = 0) {
    if (k <= 0) return;
    paper.visible = true;
    face.localToWorld(paper.position.set(0.0, -0.035, 0.229));
    paper.position.y -= 0.088 * k;
    paper.position.z += 0.05 * k * cos(yaw);
    paper.position.x += 0.05 * k * sin(yaw);
    paper.rotation.set(-0.28 + 0.07 * sin(8 * age), yaw, -0.085 + 0.08 * sin(age * 6), 'YXZ');
    paper.scale.setScalar(k * (0.88 + 0.52 * unfold));
    folds[0].rotation.x = 2.98 * (1 - unfold);
    folds[2].rotation.x = -2.98 * (1 - unfold);
    paper.position.y -= unfold * 0.16;
  }
  function shake(cfg, t, amount) {
    if (t < 0 || t > 0.65 || motion.matches) return;
    cfg[3] += sin(t * 57) * Math.exp(-t * 8) * amount;
    cfg[1] += sin(t * 68) * Math.exp(-t * 8) * amount;
  }
  function blend(cfg, target, amount) {
    if (motion.matches) amount = amount > 0.5 ? 1 : 0;
    for (let i = 0; i < 7; i++) cfg[i] = i === 3 ? turn(cfg[i], target[i], amount) : mix(cfg[i], target[i], amount);
  }
  function frameShot(cfg, x, y, z, yaw, pitch, width, amount = 1, clip = 0.02) {
    const ratio = stage.clientWidth / stage.clientHeight;
    const widthFit = max(0.87, ratio / 1.415);
    blend(cfg, [x, y, z, yaw, pitch, width * widthFit, clip], amount);
  }
  function poke(cfg) {
    const t = age,
      wind = windowed(t, 0.13, 0.98, 1.22, 1.53),
      reach = windowed(t, 1.15, 1.53, 1.77, 2.52);
    const look = windowed(t, 0, 0.62, 2.5, 3.55);
    const yaw = cfg[3];
    torso.rotation.y = turn(torso.rotation.y, yaw - guy.rotation.y - 0.09, look);
    torso.rotation.x += (-0.13 * wind + 0.15 * reach) * look;
    head.rotation.y = mix(head.rotation.y, 0.09, look);
    head.rotation.x = mix(head.rotation.x, -0.14 + 0.15 * wind - 0.22 * reach, look);
    head.rotation.z = -0.131 * wind + 0.03 * reach;
    pupils.forEach((i) => (i.position.x = 0));
    brows[0].rotation.z += 0.44 * wind;
    lids.forEach((e) => (e.scale.y *= 1 - 0.56 * wind));
    const l = limbs[atDesk ? 0 : 1];
    const elbow = l.elbow.position.clone().lerp(new V(l.d * 0.305, 0.34 + 0.04 * wind, 0.11 - 0.09 * wind), look);
    const handPos = l.hand.position.clone().lerp(new V(l.d * 0.185, 0.51, 0.236), look);
    elbow.lerp(new V(l.d * 0.172, 0.465, 0.33), reach);
    handPos.lerp(new V(l.d * 0.044, 0.597, 0.625), reach);
    arm(l, elbow, handPos);
    flash.visible = look > 0.03;
    flash.position.copy(handPos);
    flash.rotation.set(-0.31, -0.27 * wind + 0.075 * reach, 0, 'YXZ');
    flash.scale.setScalar(look * (1 + 1.23 * reach));
    frameShot(
      cfg,
      guy.position.x,
      guy.position.y + 0.596,
      guy.position.z,
      yaw,
      0.205,
      1.91 - 0.51 * reach,
      look,
      cfg[6],
    );
    if (cue(0.09)) speak('elie', 'my turn.', 'text', 0.86);
    if (cue(1.52)) index.localToWorld(finger.set(0, 0, 1));
    if (t >= 1.52 && t < 2.53 && !motion.matches) {
      impact = t - 1.52;
      shake(cfg, impact, 0.099);
    }
    if (cue(2.42)) speak('elie', 'boop.', 'bark', 0.8);
  }
  function run(cfg) {
    const t = age;
    const f = ramp(t, 0.56, 7.26),
      speed = windowed(t, 0.48, 1.45, 6.35, 7.32);
    const p = curve.getPointAt(f),
      v = curve.getTangentAt(f);
    if (marks) {
      const step = curve.getLength() / 0.34;
      marks.forEach((m, i) => {
        const n = Math.floor(f * step) - i - 1;
        const q = n / step;
        const foot = curve.getPointAt(max(0, q));
        m.visible = n >= 0 && foot.y < 0.058 && t < 7.3;
        if (!m.visible) return;
        const d = curve.getTangentAt(q);
        const side = n % 2 ? 0.054 : -0.054;
        m.position.set(foot.x + d.z * side, 0.036, foot.z - d.x * side);
        m.rotation.y = atan2(d.x, d.z) + PI;
        m.material.opacity = 0.83 * (1 - (f * step - n) / 12) * speed;
      });
    }
    const yaw = turn(turn(initialYaw, atan2(v.x, v.z), ramp(t, 0.15, 0.78)), 0.48, ramp(t, 6.84, 7.48));
    const launch = jump(t, 0.38, 1.29);
    p.y += launch * 0.19 + 0.22 * jump(f, 0.535, 0.63) + 0.21 * jump(f, 0.68, 0.78) + 0.2 * jump(f, 0.965, 1);
    dogPose(p, yaw, speed);
    dogBody.rotation.z = 0.14 * speed * sin(t * 9);
    dogBody.rotation.x = -v.y * 0.43 * speed;
    dogBody.position.y -= 0.088 * jump(t, 0, 0.58) + 0.125 * ramp(t, 7.17, 7.53);
    if (t > 7.23) {
      feet.forEach(([leg, d]) => (leg.rotation.x = d * 0.85));
      dogEyes.forEach((e) => (e.scale.y = 1 - 0.92 * ramp(t, 7.31, 7.72)));
    }
    if (!blanket.visible) {
      head.rotation.y = turn(
        head.rotation.y,
        atan2(p.x - guy.position.x, p.z - guy.position.z) - guy.rotation.y - torso.rotation.y,
        0.55 * speed,
      );
      head.rotation.x += 0.22 * speed;
    }
    const wide = windowed(t, 0.02, 1.11, 6.12, 7.64);
    frameShot(
      cfg,
      -0.34 + 0.077 * p.x,
      0.71,
      0.35,
      0.75 + 0.189 * sin(t * 0.838),
      0.644 + 0.095 * sin(t * 0.9),
      8.36,
      wide,
    );
    frameShot(cfg, -0.75, 0.39, 2.063, 0.44, 0.47, 2.06, windowed(t, 6.28, 7.41, 7.97, 8.55));
    if (cue(0.05)) speak('dog', '!!!', 'loud', 0.61);
    if (cue(2.18)) speak('elie', blanket.visible ? '…in my dreams?' : 'what have you done.', 'text', 1.65);
    if (cue(4.59)) speak('dog', 'woooooof!', 'loud', 1.05);
    if (cue(7.38)) speak('dog', '…', 'text', 0.98);
    if (t > 7.12) settle();
  }
  function application(cfg) {
    const t = age;
    const p = new V(-0.75, 0.16, 2.063);
    p.lerp(origin, 1 - ramp(t, 0, 1.19));
    dogPose(p, turn(initialYaw, 0.26, ramp(t, 0.68, 1.68)), windowed(t, 0, 0.37, 0.93, 1.29));
    dogBody.position.y += 0.078 * jump(t, 1.55, 2.4) - 0.067 * jump(t, 1.02, 1.7);
    face.rotation.x += 1.13 * jump(t, 1.07, 2.14);
    face.rotation.z += 0.27 * jump(t, 2.13, 3.17);
    holdInMouth(ramp(t, 1.56, 1.98), 0.27, ramp(t, 2.35, 3.11));
    frameShot(cfg, -0.75, 0.48, 2.063, 0.33, 0.32, 1.92, ramp(t, 0.08, 1.37));
    frameShot(cfg, -0.69, 0.485, 2.32, 0.22, 0.21, 1.32, ramp(t, 2.22, 4.85));
    if (cue(0.05)) speak('elie', 'the dog is in charge.', 'text', 0.95);
    if (cue(2.12)) speak('dog', 'woof.', 'bark', 1.73);
  }
  function heist(cfg) {
    const t = age;
    const yaw = base[3],
      sx = sin(yaw),
      sz = cos(yaw);
    const pick = new V(0.11, 0.251, 0.199);
    torso.localToWorld(pick);
    const wait = new V(atDesk ? 0.66 : -0.124, 0.016, atDesk ? -1.26 : 0.58);
    const approach = ramp(t, 0.12, 2.23);
    const p = origin.clone().lerp(wait, approach);
    if (atDesk && origin.z > 0.9)
      p.x = mix(origin.x, -0.126, ramp(t, 0, 0.76)) + (wait.x + 0.126) * ramp(t, 1.32, 2.2);
    const leap = jump(t, 2.02, 3.19),
      deliver = ramp(t, 2.87, 4.34);
    const a = turn(atan2(pick.x - wait.x, pick.z - wait.z), yaw + 0.073, deliver);
    p.x += 0.29 * deliver * sx;
    p.z += 0.29 * deliver * sz;
    p.lerp(new V(pick.x - 0.42 * sin(a), pick.y - 0.365, pick.z - 0.42 * cos(a)), leap);
    dogPose(p, turn(initialYaw, a, ramp(t, 0.12, 0.87)), windowed(t, 0.2, 0.6, 1.75, 2.22) + jump(t, 3.1, 4.53));
    face.rotation.x += -0.23 * leap - 0.26 * deliver;
    dogBody.rotation.x = -0.19 * leap;
    head.rotation.x += 0.48 * windowed(t, 2.13, 2.64, 4.22, 5.25);
    torso.rotation.z -= 0.18 * jump(t, 2.36, 3.2);
    if (t < 2.6) {
      paper.visible = true;
      paper.position.copy(pick);
      paper.rotation.set(-0.12, torso.rotation.y + guy.rotation.y, -0.097, 'YXZ');
      paper.scale.setScalar(0.43);
      folds[0].rotation.x = -3;
      folds[2].rotation.x = 3;
    } else holdInMouth(0.49 + 0.51 * ramp(t, 2.6, 3.26), yaw, ramp(t, 4.2, 5.14));
    frameShot(
      cfg,
      mix(guy.position.x, p.x, 0.36),
      0.73,
      mix(guy.position.z, p.z, 0.36),
      yaw,
      0.33,
      3.32,
      windowed(t, 0, 0.77, 3.23, 4.39),
      base[6],
    );
    frameShot(cfg, p.x + 0.242 * sx, 0.355, p.z + 0.242 * sz, yaw, 0.171, 1.72, ramp(t, 3.25, 4.6), 13.24);
    if (cue(0.14)) speak('elie', 'that’s a firm no.', 'text', 1.3);
    if (cue(2.6)) speak('elie', 'hey!', 'bark', 0.89);
    if (cue(4.12)) speak('dog', 'psst.', 'hush', 1.43);
  }
  const route = new T.CatmullRomCurve3([
    new V(1.35, 0.562, -1.38),
    new V(0.789, 0.88, -1.29),
    new V(0.04, 0.88, -1.06),
    new V(-0.093, 0.88, 0.015),
    new V(-0.118, 0.85, 0.461),
    new V(0.488, 0.593, 0.555),
  ]);
  function intern(cfg) {
    const t = age;
    const typing = windowed(t, 0.88, 1.5, 3.25, 3.81),
      exit = ramp(t, 3.45, 5.66),
      restore = ramp(t, 11.44, 13.85);
    const start = atDesk ? 0 : 1 - ramp(t, 0, 1.66);
    const travel = mix(mix(start, 1, exit), atDesk ? 0 : 1, restore);
    const p = route.getPointAt(travel),
      walk = ramp(p.y, 0.62, 0.86);
    const slump = windowed(t, 5.4, 6.15, 11.34, 12.1);
    guy.position.copy(p);
    guyShadow.position.set(p.x, 0.014, p.z);
    const v = route.getTangentAt(travel);
    guy.rotation.y = turn(mix(-PI, -PI / 2, travel), atan2(v.x, v.z) + (t < 2.1 || t > 11.45 ? PI : 0), walk);
    guy.rotation.y = turn(guy.rotation.y, initialAngle, restore);
    guy.position.lerp(initialGuy, restore);
    pose(t * (1 + typing * 2), false, 1 - walk, typing, 0, walk, 0);
    bowl.visible = false;
    torso.rotation.y = 0;
    torso.rotation.x += typing * (0.077 + 0.031 * sin(t * 24));
    torso.rotation.z += 0.83 * slump;
    head.rotation.y = 0.072 * sin(t * 13);
    head.rotation.x = 0.248 * slump;
    lids.forEach((eye) => (eye.scale.y *= 1 - 0.96 * slump));
    if (typing > 0)
      for (const l of limbs) {
        const d = l.d;
        arm(
          l,
          new V(d * 0.26, 0.276, 0.153),
          new V(d * (0.14 + 0.06 * sin(t * 18)), 0.37 + 0.042 * sin(t * 30 + d * 2), 0.49),
        );
      }
    const atChair = ramp(t, 4.52, 5.32) * (1 - ramp(t, 10.64, 11.53));
    const near = windowed(t, 2.28, 4.7, 11.19, 13.61);
    const dp = origin
      .clone()
      .lerp(new V(0.78, 0.01, -1.285), near)
      .lerp(new V(1.34, 0.523, -1.519), atChair);
    dp.y += 0.25 * (jump(t, 4.48, 5.34) + jump(t, 10.61, 11.59));
    dogPose(dp, turn(initialYaw, -PI, near), near * (1 - atChair));
    dogBody.rotation.x = -0.63 * atChair;
    face.rotation.x = 0.498 * atChair;
    face.rotation.z = 0.13 * sin(t * 7);
    for (const [leg, d] of feet) {
      if (leg.position.z <= 0) continue;
      leg.rotation.x = mix(leg.rotation.x, -1.18 + 0.23 * sin(t * 20 + d * 1.5), atChair);
    }
    editor(ramp(t, 6.33, 9.82));
    frameShot(cfg, 1.3, 1.06, -1.715, -1.09, 0.315, 3.31, windowed(t, 0, 1.4, 3.16, 4.28), 11.57);
    frameShot(cfg, 0.56, 0.854, -0.275, 0.725, 0.502, 6.57, windowed(t, 3.14, 4.33, 5.57, 6.95));
    frameShot(cfg, 1.33, 1.139, -1.919, 0.56, 0.284, 1.86, windowed(t, 5.56, 6.94, 10.01, 11.52), 12.8);
    frameShot(cfg, 0.59, 0.78, -0.2, 0.72, 0.47, 6.7, windowed(t, 10.02, 11.47, 12.48, 13.88));
    if (cue(1.05)) speak('elie', 'one last commit.', 'text', 1.38);
    if (cue(4.65)) speak('dog', 'my shift!', 'bark', 1.08);
    if (cue(9.53)) speak('dog', 'shipped.', 'bark', 1.01);
  }
  function party(cfg) {
    const t = age,
      night = name === 'neighbors',
      cut = night ? 4.45 : 5.09;
    const k = windowed(t, 0.42, 1.93, cut, cut + 1.23);
    const beat = radio.state.beat * 2 * PI;
    const pulse = 0.5 + 0.5 * cos(beat);
    const bounce = k * (motion.matches ? 0.12 : 1);
    const dim = k * (motion.matches ? 0.1 : 0.53 + 0.42 * radio.state.energy);
    const toFloor = new V(-0.038, 0.89, atDesk ? -1.03 : 0.23);
    const up = windowed(t, 0.87, 2.1, cut, cut + 1.23);
    if (k > 0) {
      for (const z of snores) z.visible = false;
      guy.position.lerp(toFloor, up);
      guy.position.y += bounce * 0.082 * pulse;
      guyShadow.position.set(guy.position.x, 0.014, guy.position.z);
      guy.rotation.x *= 1 - up;
      guy.rotation.y = turn(guy.rotation.y, 0.57 + 0.2 * sin(beat * 0.5), up);
      if (up > 0.33) blanket.visible = false;
      if (up > 0.16) {
        pose(t, false, 1 - up, 0, 0, 0, 0);
        torso.rotation.z = 0.187 * bounce * sin(beat * 0.5);
        head.rotation.x = 0.15 + 0.254 * bounce * cos(beat);
        head.rotation.z = 0.09 * bounce * sin(beat);
        for (const l of limbs) {
          const d = l.d,
            w = 0.5 + 0.5 * d * cos(beat * 0.5);
          const e = l.elbow.position.clone().lerp(new V(0.4 * d, 0.48 + 0.12 * w, 0.133), up);
          const h = l.hand.position
            .clone()
            .lerp(new V(d * (0.42 + 0.1 * sin(beat * 0.5)), 0.31 + 0.64 * w, 0.26), up);
          arm(l, e, h);
        }
      }
      dog.position.y += 0.072 * pulse * bounce;
      face.rotation.z += 0.31 * sin(beat * 0.5) * bounce;
      face.rotation.x += 0.22 * cos(beat) * bounce;
      dogEyes.forEach((e) => (e.scale.y = max(e.scale.y, up)));
      dogEars.forEach((ear, i) => (ear.rotation.z += (i * 2 - 1) * 0.52 * pulse * bounce));
      tail.rotation.y += bounce * sin(beat * 2);
      ceiling.color.setHSL(0.92 + 0.09 * sin(beat * 0.25), 0.87, 0.65);
      ceiling.intensity += 5.1 * dim;
      blue.color.set('#7149ff');
      blue.intensity += 4.5 * dim;
      task.intensity += 2.8 * dim;
      lavaLight.color.set('#ff348a');
      lavaLight.intensity += 2.6 * dim;
      led.color.set(radio.state.color);
      shadeMat.color.set('#ffaae9');
    } else {
      ceiling.color.set('#ffb35a');
      blue.color.set('#7bbaff');
      lavaLight.color.set('#ff3022');
    }
    const wide = windowed(t, 0.05, 1.53, night ? 6.48 : 5.23, duration[name]);
    frameShot(cfg, -0.55, 1.14, 0.18, 0.625 + 0.097 * sin(t * 1.1), 0.408, 8.52, wide);
    projectLight.intensity = mix(projectLight.intensity, 1.96, wide);
    projectLight.position.lerp(new V(0.91, 2.1, 1.1), wide);
    if (night) {
      for (const [i, when] of [4.23, 4.59, 4.95].entries()) {
        if (cue(when)) {
          radio.knock();
          speak('wall', 'knock' + (i === 2 ? '!' : ''), 'knock', 0.33);
        }
        shake(cfg, t - when, 0.04);
      }
      if (cue(5.15)) radio.setVolume(27);
      if (cue(5.35)) speak('elie', 'neighbors.', 'text', 1.64);
    } else if (cue(3.21)) speak('dog', 'woof woof!', 'loud', 1.3);
  }
  function tick(cfg, state, focus) {
    flash.visible = false;
    impact = -1;
    tongue.visible = lip.visible = false;
    if (radio.backingVocals() && !name && (!focus || focus === 'dog')) bark('woof!', 2);
    if (!name) {
      const t = clock() - voice;
      if (t >= 0 && t < 2.8 && (focus === 'dog' || !focus)) {
        if (spoken) {
          face.rotation.z *= 0.11;
          face.rotation.y *= 0.09;
          face.rotation.x = -0.19;
          tail.rotation.y *= 0.11;
        } else if (strength > 0) {
          const wiggle = motion.matches ? 0 : windowed(t, 0, 0.12, 0.88, 1.58);
          const hop = (jump(t, 0, 0.42) * wiggle * strength) / 3;
          dogBody.position.y += 0.102 * hop;
          face.rotation.x -= 0.19 * hop;
          dogEars.forEach((ear, i) => (ear.rotation.z += (2 * i - 1) * 0.41 * hop));
          tail.rotation.y += sin(t * 22) * wiggle;
          tongue.visible = lip.visible = t < 1.03;
          tongue.position.y = -0.095 - 0.016 * sin(t * 24) * wiggle;
          tongue.position.z = 0.174;
        }
      }
      return;
    }
    const now = clock();
    lastAge = age;
    age += Math.min(0.15, now - previous) * (motion.matches ? 1.7 : 1);
    previous = now;
    base ??= cfg.slice();
    if (age >= duration[name]) {
      guestStory.finish(name);
      return;
    }
    hand.visible = snack.visible = hearts.visible = false;
    if (name === 'poke') poke(cfg);
    if (name === 'run') run(cfg);
    if (name === 'application') application(cfg);
    if (name === 'heist') heist(cfg);
    if (name === 'intern') intern(cfg);
    if (name === 'neighbors' || name === 'party') party(cfg);
    if (name === 'run' || name === 'application' || name === 'heist' || name === 'intern') {
      projectLight.intensity = 0.93;
      projectLight.position.set(cfg[0] + sin(cfg[3]) * 0.9, cfg[1] + 0.65, cfg[2] + cos(cfg[3]) * 0.9);
    }
  }
  function draw(camera) {
    subtitle(camera);
    if (impact >= 0) {
      ripple ??= glassRipple(renderer);
      ripple.render(sc, camera, pixel.copy(finger).project(camera), impact);
    } else renderer.render(sc, camera);
  }
  return { start, stop, tick, draw, bark, clearLine, portrait: () => passport(renderer, face, dogEyes) };
}
