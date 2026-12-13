// Two original programmes for the TV, rendered locally without autoplay restrictions.
export function makeBroadcast(g) {
  const tau = 2 * Math.PI,
    { sin, cos, abs } = Math;
  function fill(c) {
    g.fillStyle = c;
    g.fill();
  }
  function box(c, x, y, w, h) {
    g.fillStyle = c;
    g.fillRect(x, y, w, h);
  }
  function oval(c, x, y, w, h = w, a = 0) {
    g.beginPath();
    g.ellipse(x, y, w, h, a, 0, tau);
    fill(c);
  }
  function path(c, d) {
    g.fillStyle = c;
    g.fill(new Path2D(d));
  }
  function sky(c, d, e) {
    const a = g.createLinearGradient(0, 0, 0, 435);
    a.addColorStop(0, c);
    a.addColorStop(0.63, d);
    a.addColorStop(1, e);
    box(a, 0, 0, 800, 440);
  }
  function roof(x, y, w, c, n) {
    box(c, x, y, w, 200);
    box(c, x + 12, y - 17, w - 24, 20);
    box(c, x + 26, y - 28, 10, 24);
    box(c, x + 46, y - 35, 8, 24);
    for (let i = 12; i < w - 9; i += 19)
      for (let j = 16; j < 95; j += 26) box((i + j + n) % 7 < 2 ? '#ffcd89' : '#16143555', x + i, y + j, 9, 16);
  }
  function bread(x, y, a, s) {
    g.save();
    g.translate(x, y);
    g.scale(s, s);
    g.rotate(a);
    path('#bc531f', 'M-39 17 Q-39 -27 1 -25 Q39 -22 40 17 L20 6 Q0 -8 -19 7Z');
    for (let i = -2; i <= 2; i++) {
      let px = 14 * i,
        py = -13 + 4 * i * i;
      oval('#e07b29', px, py, 10, 17 - abs(i) * 3, i * 0.32);
      oval('#ffcc62', px, py - 4, 9, 13 - abs(i) * 2, i * 0.32);
      oval('#ffe592', px - 2, py - 9, 6, 3, i * 0.42);
    }
    g.restore();
  }
  function hound(x, y, t, k, leap) {
    const dark = '#472143',
      cream = '#fff0cd',
      caramel = '#bd5829';
    g.save();
    g.translate(x, y);
    g.scale(k, k);
    g.rotate(-leap * 0.25);
    g.lineCap = 'round';
    g.lineWidth = 11;
    g.strokeStyle = cream;
    g.beginPath();
    g.moveTo(-42, 2);
    g.quadraticCurveTo(-74, 7, -73, -28 + 8 * sin(t * 16));
    g.stroke();
    for (let j = 0; j < 4; j++) {
      let d = j > 1 ? 1 : -1,
        z = j % 2 === 0 ? 1 : -1;
      g.save();
      g.translate(d * 32, 7);
      g.rotate(z * sin(t * 15 - d) * 0.93 - leap * 0.7 * d);
      g.lineWidth = 16;
      g.strokeStyle = z > 0 ? cream : '#d58456';
      g.beginPath();
      g.moveTo(0, 0);
      g.lineTo(1, 24);
      g.lineTo(10, 24);
      g.stroke();
      g.restore();
    }
    oval(cream, 0, 0, 58, 25);
    oval(caramel, -16, -11, 24, 16, 0.21);
    const a = sin(t * 12);
    g.translate(41, -19 + 4 * a);
    g.rotate(-0.08 - leap * 0.23);
    path('#fa3b3d', 'M-20 1 Q-59 -15 -92 0 L-83 -13 L-102 -21 Q-69 -38 -17 -16Z');
    oval('#d32e41', -10, 7, 9, 20, -0.42);
    oval(cream, 10, -16, 33, 32);
    oval(caramel, 17, -23, 18, 21);
    oval(caramel, -19, -25, 28, 12, -0.22 + 0.25 * a);
    oval(cream, 34, -8, 24, 16);
    oval(dark, 52, -15, 9, 7);
    oval(dark, 24, -22, 5, 7);
    oval('#fff', 26, -25, 2);
    oval('#f66b67', 44, 8, 6, 10, -0.5);
    g.restore();
  }
  function croissants(t) {
    sky('#5a4ba5', '#ff856a', '#ffe799');
    let u = (t % 16) / 16;
    oval('#ffdea1', 417, 191 + sin(u * tau) * 23, 99);
    for (let i = 0; i < 8; i++) {
      const x = ((((i * 143 - t * 14) % 1080) + 1080) % 1080) - 140,
        y = 41 + i * 21;
      oval('#fff1bc66', x, y, 60, 3);
      oval('#fff1bc55', x + 34, y - 5, 24, 5);
    }
    g.save();
    g.translate(685 - 920 * u, 23);
    path('#754174', 'M-5 5 L5 5 Q15 208 106 278 L60 278 Q0 193 -60 278 L-106 278 Q-15 208 -5 5Z');
    box('#754174', -30, 130, 60, 8);
    box('#754174', -61, 202, 122, 10);
    box('#754174', -1, -14, 2, 30);
    g.restore();
    for (let i = 0; i < 10; i++) roof(111 * i - ((t * 36) % 111), 260 + 38 * cos(i * 2), 112, '#723d67', i);
    for (let i = 0; i < 7; i++) roof(154 * i - ((t * 95) % 154), 311 + 25 * sin(i * 3), 155, '#402c5e', i);
    box('#241f47', 0, 362, 800, 80);
    box('#ab6270', 0, 362, 800, 6);
    for (let i = 0; i < 14; i++) box('#4c3459', i * 72 - ((t * 249) % 72), 370, 2, 68);
    const f = t % 4,
      leap = Math.max(0, Math.sin(((f - 1.6) * Math.PI) / 0.95)) * (f > 1.6 && f < 2.55 ? 1 : 0);
    const x = 238 + 48 * sin(t * 1.1),
      y = 317 - 111 * leap + abs(sin(t * 15)) * 7;
    oval('#1d183766', x, 362, 74 - leap * 27, 10);
    if (f < 2.13) bread(x + 100 + (2.13 - f) * 290, 154 + 11 * cos(t * 6), t * 3, 0.91);
    else if (f < 2.78)
      for (let i = 0; i < 13; i++) {
        let r = (f - 2.13) * 155;
        oval('#ffe9a2', x + 94 + cos(i * 2.39) * r, 161 + sin(i * 2.39) * r + r * 0.41, 4);
      }
    hound(x, y, t, 1.08, leap);
    for (let i = 0; i < 5; i++) {
      const x = ((((i * 314 - t * 460) % 1570) + 1570) % 1570) - 70;
      box('#161a38', x, 391, 21, 80);
    }
    box('#131733', 0, 391, 800, 8);
  }
  function sea(t) {
    sky('#5fc9cd', '#116794', '#181e52');
    for (let i = 0; i < 7; i++) {
      const x = 163 * i + 47 * sin(t * 0.4 + i);
      path('#c5ffff10', 'M' + x + ' 0 l70 0 -231 428 -112 0Z');
    }
    for (let i = 0; i < 60; i++)
      oval('#c7f7ff6b', ((i * 141) % 811) + sin(t + i) * 11, 440 - ((t * 37 + i * 73) % 440), 1 + (i % 4));
    for (let i = 0; i < 27; i++) {
      let x = 32 * i,
        y = 402 + 24 * cos(i * 2);
      oval('#14244b', x, y, 46, 38);
      for (let j = 0; j < 4; j++)
        oval(
          i % 2 ? '#126074' : '#193658',
          x + j * 6,
          y - 30,
          6,
          29 + 21 * sin(i * 0.36),
          sin(t * 1.6 + i * 0.11) * 0.4 + j * 0.19,
        );
    }
    for (let i = 0; i < 10; i++) {
      g.save();
      g.translate(((1069 * i + t * (59 + i * 8)) % 1120) - 150, 90 + i * 24 + sin(t * 2 + i) * 28);
      const s = 0.26 + i * 0.039;
      g.scale(s, s);
      const c = i % 2 ? '#ff9065' : '#ffd765';
      g.save();
      g.rotate(0.26 * sin(t * 9 + i));
      path(c, 'M-45 0 L-123 -51 Q-83 -3 -125 49Z');
      g.restore();
      oval(c, 0, 0, 86, 52);
      oval('#ffedc8', 11, 0, 12, 51, 0.1);
      oval('#ffedc8', -31, 0, 9, 46, 0.12);
      oval('#102340', 49, -6, 9);
      oval('#fff', 52, -9, 3);
      g.restore();
    }
  }
  function race(t) {
    box('#202b45', 0, 0, 203, 343);
    for (let i = 0; i < 12; i++) {
      let y = ((i * 35 + t * 146) % 420) - 36;
      box(i % 2 ? '#f8e4ba' : '#f45c42', 10, y, 12, 36);
      box(i % 2 ? '#f8e4ba' : '#f45c42', 181, y, 12, 36);
      box('#e4dfcb', 76, y, 3, 17);
      box('#e4dfcb', 127, y, 3, 17);
    }
    function car(x, y, c) {
      box('#101427', x - 19, y - 27, 38, 53);
      box(c, x - 16, y - 34, 32, 63);
      box('#223255', x - 13, y - 17, 26, 29);
      box(c, x - 11, y - 9, 22, 17);
      box('#ffedbc', x - 12, y - 32, 7, 5);
      box('#ffedbc', x + 5, y - 32, 7, 5);
      box('#fe3a54', x - 11, y + 25, 22, 4);
    }
    car(101 + 50 * sin(t * 2.5), 270, '#ffb128');
    for (let i = 0; i < 2; i++) {
      let f = (t * 140 + 231 * i) % 462;
      car(101 - (sin((t + (302 - f) / 140) * 2.5) > 0 ? 50 : -50), f - 44, '#4fc4df');
    }
  }
  function parkour(t) {
    const c = g.createLinearGradient(0, 0, 0, 343);
    c.addColorStop(0, '#616ceb');
    c.addColorStop(1, '#ffb399');
    box(c, 0, 0, 203, 343);
    for (let i = 0; i < 8; i++) {
      const y = ((i * 60 + t * 42) % 470) - 40;
      oval('#fff6de44', 65 + 79 * sin(i * 8), y, 58, 8);
    }
    const k = t * 1.95,
      j = Math.floor(k),
      f = k - j,
      spot = (i) => 101 + 59 * sin(i * 2.15);
    for (let i = j - 2; i <= j + 4; i++) {
      const y = 243 + (k - i) * 75,
        x = spot(i);
      box('#453985', x - 31, y, 62, 20);
      box('#2d254d', x + 18, y, 13, 20);
      box('#86fdf2', x - 31, y - 5, 62, 7);
      if (i > j) {
        g.save();
        g.translate(x, y - 34);
        g.rotate(0.7854);
        box('#ffeb56', -7, -7, 14, 14);
        box('#fff', -5, -5, 4, 4);
        g.restore();
      }
    }
    g.save();
    g.translate(spot(j) * (1 - f) + spot(j + 1) * f, 223 - 71 * 4 * f * (1 - f));
    g.rotate(1.57 * f);
    box('#ff8c43', -16, -16, 32, 32);
    box('#fff69d', -16, -16, 32, 5);
    for (let x of [-10, 4]) {
      box('#fff', x, -7, 7, 10);
      box('#262238', x + 2, -4, 4, 6);
    }
    g.restore();
  }
  function sand(t) {
    box('#eddfff', 0, 0, 203, 343);
    const f = (t * 0.48) % 1,
      cut = f * 254 - 16;
    for (let i = 0; i < 17; i++) {
      const y = 60 + i * 14,
        a = Math.min(1, Math.max(0, (cut - i * 14) / 24));
      g.save();
      g.translate(100 + 15 * a, y + 21 * a);
      g.rotate(0.086 * a);
      const col = (161 + i * 13) % 360;
      for (let j = 0; j < 2; j++) {
        g.beginPath();
        g.roundRect(-69, -7 + j * 6, 138, 17, 5);
        fill('hsl(' + col + ' 74% ' + (j ? 68 : 47) + '%)');
      }
      for (let j = 0; j < 32; j++) box('#fff6', -66 + ((j * 83 + i * 54) % 128), (i * 54 + j * 32) % 11, 1.3, 1.2);
      g.restore();
    }
    const y = 65 + cut;
    oval('#5e387445', 100, y + 12, 92, 12);
    const grad = g.createLinearGradient(0, y - 18, 0, y + 10);
    grad.addColorStop(0, '#9394be');
    grad.addColorStop(0.48, 'white');
    grad.addColorStop(1, '#706d9f');
    box(grad, 7, y - 18, 188, 28);
    box('#fff', 7, y + 9, 188, 3);
  }
  function orbit(t) {
    box('#171434', 0, 0, 203, 343);
    g.save();
    g.translate(101, 171);
    for (let i = 0; i < 13; i++) {
      const a = t * 2.5 + i * 0.28,
        r = 18 + i * 9;
      g.lineWidth = 4;
      g.beginPath();
      g.arc(0, 0, r, a + 0.65, a + tau - 0.5);
      g.strokeStyle = 'hsl(' + ((i * 15 + t * 43) % 360) + ' 81% 65%)';
      g.stroke();
    }
    for (let j = 12; j >= 0; j--) {
      const z = t - 0.012 * j,
        u = z * 2.5,
        a = u + Math.sin(z * 1.3) * 2.1,
        d = 126 * abs(sin(z * 1.3));
      g.globalAlpha = 1 - j / 13;
      oval('#fff7ab', cos(a) * d, sin(a) * d, 11 - j * 0.66);
    }
    g.restore();
  }
  const makers = [race, parkour, sand, orbit];
  const slots = [
    [693, 220, 184, 312],
    [111, 213, 167, 280],
    [335, 340, 185, 173],
    [491, 98, 172, 171],
    [297, 89, 176, 145],
    [525, 328, 126, 207],
    [110, 213, 174, 138],
    [696, 214, 166, 135],
    [412, 221, 167, 265],
  ];
  return (t, ch, weights) => {
    g.save();
    g.setTransform(1, 0, 0, 1, 0, 0);
    if (ch % 2 === 0) croissants(t);
    else sea(t);
    for (let i = 0; i < 9; i++) {
      const f = weights[i];
      if (f <= 0.005) continue;
      let [x, y, w, h] = slots[i];
      if (i === 6) y = 350;
      if (i === 7) y = 83;
      g.save();
      g.translate(x, y);
      g.scale(f, f);
      g.translate(-w / 2, -h / 2);
      g.fillStyle = '#fffc';
      g.shadowColor = '#080a2260';
      g.shadowBlur = 15;
      g.beginPath();
      g.roundRect(-2, -2, w + 4, h + 4, 11);
      g.fill();
      g.shadowBlur = 0;
      g.beginPath();
      g.roundRect(0, 0, w, h, 10);
      g.clip();
      const k = Math.max(w / 203, h / 343);
      g.translate((w - 203 * k) / 2, (h - 343 * k) / 2);
      g.scale(k, k);
      makers[i % 4](t + i * 3.1);
      g.restore();
    }
    g.restore();
  };
}
