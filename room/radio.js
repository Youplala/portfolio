import { makeFoley } from './foley.js';
// See public/room/music/credits.md for sources and licensing.
// The last two columns locate the beat grid in the encoded audio (bpm, offset in seconds).
const stations = [
  {
    name: 'café jazz',
    color: '#ffc079',
    songs: [
      ['bossa antigua', '1700069', 283, 70.04, 0.35],
      ['george street shuffle', '1300035', 268, 153, 0.025],
    ],
  },
  {
    name: 'deep focus',
    color: '#89e4cd',
    songs: [
      ['groove grove', '1200054', 205, 70, 0.04],
      ['chill', '1100375', 230, 75, 0.784],
    ],
  },
  {
    name: 'night drive',
    color: '#d5b0ff',
    songs: [
      ['miami viceroy', '1700019', 267, 124, 0.421],
      ['brain dance', '2300006', 214, 124, 0.002],
    ],
  },
];
const icons = {
  play: 'M7 3.8Q7 2 9 3.2L21 11Q22.5 12 21 13L9 20.8Q7 22 7 20.2Z',
  pause: 'M5 4h5v16H5zM14 4h5v16h-5z',
  previous: 'M4 5h3v14H4zM20 5v14L8 12Z',
  next: 'M17 5h3v14h-3zM4 5v14l12-7Z',
  volume: 'M2 9h4l6-5v16l-6-5H2zM15 8q4 4 0 8l-1-1.6q2.5-2.4 0-4.8zM18 5q7 7 0 14l-1.3-1.5q5.5-5.5 0-11z',
  mute: 'M2 9h4l6-5v16l-6-5H2zM15 10l1-1 2.5 2.5L21 9l1 1-2.5 2.5L22 15l-1 1-2.5-2.5L16 16l-1-1 2.5-2.5Z',
};
const icon = (name) => '<svg aria-hidden="true" viewBox="0 0 24 24"><path d="' + icons[name] + '"/></svg>';
const time = (t) => Math.floor(t / 60) + ':' + String(Math.floor(t % 60)).padStart(2, '0');
const button = (name) =>
  '<button data-key="' + name + '" aria-label="' + name + ' track">' + icon(name) + '</button>';
const amount = (n) => Math.max(0, Math.min(1, n));

export function makeRadio() {
  const audio = new Audio();
  audio.preload = 'none';
  const chip = document.querySelector('#now-playing');
  const spot = document.querySelector('.spot[data-p="music"]');
  const meter = chip.querySelectorAll('i');
  const panel = document.createElement('div');
  panel.className = 'player';
  panel.innerHTML =
    '<nav aria-label="choose a mood" class="stations glass">' +
    stations.map((s) => '<button>' + s.name + '</button>').join('') +
    '</nav>' +
    '<div class="deck glass"><div class="record" aria-hidden="true"></div>' +
    '<div class="song"><strong></strong><div><a target="_blank" rel="noopener" class="artist">kevin macleod</a> · <a target="_blank" rel="noopener" href="https://creativecommons.org/licenses/by/4.0/">cc by 4.0</a></div></div>' +
    '<div class="transport">' +
    button('previous') +
    button('play') +
    button('next') +
    '</div>' +
    '<div class="level">' +
    button('volume') +
    '<input type="range" min="0" max="100" aria-label="volume"><span></span></div>' +
    '<label class="seek"><span>0:00</span><input type="range" aria-label="track position" min="0" max="100" step="0.1"><span></span></label></div>';
  const get = (selector) => panel.querySelector(selector);
  const title = get('strong'),
    credit = get('.artist'),
    volume = get('.level input'),
    seek = get('.seek input');
  const play = get('[data-key="play"]'),
    mute = get('[data-key="volume"]');
  const tabs = panel.querySelectorAll('.stations button');
  let context,
    gain,
    balance,
    filter,
    analyser,
    bins,
    status = 'idle',
    selected = false,
    request = 0;
  let station = 0,
    track = 0,
    level = 35,
    savedLevel = 35,
    energy = 0;
  const song = () => stations[station].songs[track];
  let foley,
    hits = 0,
    nextWoof = -1,
    lastWoof = -1,
    barkAt = -1,
    soloUntil = -1;
  const beat = () => ((audio.currentTime - song()[4]) * song()[3]) / 60;
  function resetMix() {
    hits = 0;
    nextWoof = lastWoof = barkAt = soloUntil = -1;
  }
  function woof(manual = true) {
    if (!state.sounding || !foley) return false;
    const b = beat(),
      target = Math.ceil(b * 2) / 2;
    // Count each pat, but only sing once per eighth-note even during a flurry of taps.
    if (manual && ++hits >= 4) {
      nextWoof = Math.floor(target) + 2;
      soloUntil = nextWoof + 24;
      if (hits === 4) update();
    }
    if (target === lastWoof || barkAt >= 0) return false;
    const delay = ((target - b) * 60) / song()[3];
    foley.woof(delay, manual ? hits % 2 : target % 4 !== 0);
    barkAt = context.currentTime + delay;
    lastWoof = target;
    return true;
  }
  const active = () => status === 'playing' || status === 'starting';
  const state = {
    get station() {
      return station;
    },
    get color() {
      return stations[station].color;
    },
    get volume() {
      return level;
    },
    get active() {
      return active();
    },
    get sounding() {
      return status === 'playing' && level > 0;
    },
    get energy() {
      return energy;
    },
    get beat() {
      return beat();
    },
    get remix() {
      return hits >= 4;
    },
  };

  function updateTime() {
    const total = audio.duration,
      pos = audio.currentTime;
    seek.disabled = !Number.isFinite(total) || total <= 0;
    seek.max = seek.disabled ? song()[2] : total;
    seek.value = pos;
    seek.style.setProperty('--played', (100 * pos) / seek.max + '%');
    seek.previousElementSibling.textContent = time(pos);
    seek.nextElementSibling.textContent = time(+seek.max);
    seek.setAttribute('aria-valuetext', time(pos) + ' of ' + time(+seek.max));
  }
  function update() {
    const [titleText, id] = song();
    const name = titleText + (hits >= 4 ? ' (feat. dog)' : '');
    const label = active() ? 'pause music' : 'play music';
    title.textContent = status === 'error' ? 'can’t play · try again' : name;
    credit.href = 'https://incompetech.com/music/royalty-free/index.html?isrc=USUAN' + id;
    tabs.forEach((tab, i) => tab.setAttribute('aria-pressed', String(i === station)));
    panel.classList.toggle('spinning', state.sounding);
    panel.classList.toggle('buffering', status === 'starting');
    play.innerHTML = icon(active() ? 'pause' : 'play');
    play.setAttribute('aria-label', label);
    play.title = label;
    chip.hidden = !selected || status === 'error';
    chip.classList.toggle('idle', !active());
    chip.setAttribute('aria-label', label + ' · ' + name);
    chip.title = label + ' · ' + name;
    chip.lastElementChild.textContent = hits >= 4 ? 'feat. dog' : name;
    spot.classList.toggle('singing', state.sounding);
    spot.firstElementChild.textContent = 'marshall · ' + (active() ? name : 'play music');
    for (const element of [chip, panel, spot]) element.style.setProperty('--tone', state.color);
    volume.value = level;
    volume.style.setProperty('--played', level + '%');
    volume.nextElementSibling.textContent = level + '%';
    mute.innerHTML = icon(level ? 'volume' : 'mute');
    mute.setAttribute('aria-label', level ? 'mute music' : 'unmute music');
    updateTime();
  }

  // Keep the entire sound graph dormant until the visitor presses a control.
  function connect() {
    const AudioEngine = window.AudioContext || window.webkitAudioContext;
    if (!AudioEngine) {
      audio.volume = level / 100;
      return;
    }
    if (!context) {
      context = new AudioEngine();
      gain = context.createGain();
      gain.gain.value = 0;
      filter = context.createBiquadFilter();
      filter.type = 'lowpass';
      filter.frequency.value = 20000;
      filter.Q.value = -3;
      foley = makeFoley(context, filter);
      balance = context.createStereoPanner?.();
      analyser = context.createAnalyser();
      analyser.fftSize = 1024;
      analyser.smoothingTimeConstant = 0.56;
      bins = new Uint8Array(analyser.frequencyBinCount);
      context.createMediaElementSource(audio).connect(analyser).connect(filter);
      if (balance) filter.connect(balance).connect(gain);
      else filter.connect(gain);
      gain.connect(context.destination);
    }
    return context.resume();
  }
  function setVolume(value) {
    const wasMuted = level === 0;
    level = Math.round(100 * amount(value / 100));
    if (level) savedLevel = level;
    if (!context && selected) audio.volume = level / 100;
    volume.value = level;
    volume.style.setProperty('--played', level + '%');
    volume.nextElementSibling.textContent = level + '%';
    if (wasMuted !== (level === 0)) update();
  }
  function pause() {
    request++;
    audio.pause();
    status = 'paused';
    update();
  }
  async function start(change = false) {
    const op = ++request;
    try {
      const unlock = connect();
      if (change || !selected || status === 'error') {
        resetMix();
        audio.src = './room/music/' + song()[0].replaceAll(' ', '-') + '.mp3';
        selected = true;
      }
      status = 'starting';
      update();
      await Promise.all([unlock, audio.play()]);
    } catch (error) {
      if (op !== request) return;
      audio.pause();
      status = 'error';
      update();
    }
  }
  const toggle = () => (active() ? pause() : start());
  const skip = (dir) => {
    const n = stations[station].songs.length;
    track = (track + dir + n) % n;
    start(true);
  };
  function choose(i) {
    if (i === station && selected) {
      if (!active()) start();
      return;
    }
    station = i;
    track = 0;
    start(true);
  }
  const actions = {
    play: toggle,
    previous: () => skip(-1),
    next: () => skip(1),
    mood: () => choose((station + 1) % stations.length),
    volume: () => setVolume(level ? 0 : savedLevel),
  };
  chip.onclick = toggle;
  tabs.forEach((b, i) => (b.onclick = () => choose(i)));
  for (const b of panel.querySelectorAll('[data-key]')) b.onclick = actions[b.dataset.key];
  volume.oninput = () => setVolume(+volume.value);
  seek.oninput = () => {
    resetMix();
    audio.currentTime = +seek.value;
    update();
  };
  audio.onended = () => skip(1);
  audio.onplaying = () => {
    if (!audio.paused) {
      status = 'playing';
      update();
    }
  };
  audio.onwaiting = () => {
    if (active()) {
      status = 'starting';
      update();
    }
  };
  audio.onpause = () => {
    if (audio.paused && !audio.ended && active()) {
      status = 'paused';
      update();
    }
  };
  audio.onerror = () => {
    status = 'error';
    update();
  };
  audio.ontimeupdate = audio.ondurationchange = updateTime;
  window.addEventListener('pagehide', pause);

  function sample(pan, near, dt, reduced) {
    if (!context || !active()) {
      energy = 0;
      return;
    }
    const t = context.currentTime;
    // The listener moves with the camera. Keep the stereo field comfortable on headphones.
    gain.gain.setTargetAtTime((level / 100) * (0.71 + 0.29 * near), t, 0.038);
    filter.frequency.setTargetAtTime(9300 + 10700 * near, t, 0.09);
    if (balance) balance.pan.setTargetAtTime(0.44 * Math.max(-1, Math.min(1, pan)), t, 0.12);
    if (reduced || !state.sounding) {
      energy = 0;
      return;
    }
    analyser.getByteFrequencyData(bins);
    const bass = amount(((bins[1] + bins[2] + bins[3] + bins[4]) / 4 - 85) / 152);
    energy += (bass - energy) * (1 - Math.exp(-dt * (bass > energy ? 34 : 9)));
    if (!chip.hidden && !panel.isConnected)
      meter.forEach((bar, i) => {
        bar.style.transform = 'scaleY(' + (0.22 + 0.78 * amount((bins[[2, 5, 12, 24][i]] - 48) / 167)) + ')';
      });
  }
  function open(details, minute) {
    if (!selected) station = minute < 360 ? 1 : minute < 720 ? 0 : minute < 1080 ? 1 : 2;
    details.replaceChildren(panel);
    update();
  }
  function backingVocals() {
    if (!context || !state.sounding) {
      barkAt = -1;
      return false;
    }
    const b = beat();
    if (hits >= 4 && b >= soloUntil) {
      resetMix();
      update();
    }
    if (nextWoof > 0 && b >= nextWoof - 0.18) {
      if (b < nextWoof) woof(false);
      nextWoof += nextWoof % 4 === 0 ? 1 : nextWoof % 4 === 1 ? 3 : 2;
    }
    if (barkAt < 0 || context.currentTime < barkAt) return false;
    barkAt = -1;
    return true;
  }
  return {
    state,
    actions,
    open,
    sample,
    setVolume,
    woof,
    backingVocals,
    knock: () => {
      if (state.sounding) foley?.knock();
    },
  };
}
