import { catalog } from './catalog.js';
import { openResume } from './resume.js';
import { sunRow } from './sun.js';
import { guestBook, dogResume } from './visitors.js';
const viewURL = './room/paris.webp';

const q = (s) => document.querySelector(s),
  slider = q('.time input'),
  now = q('#now'),
  onair = q('#onair'),
  dlg = q('dialog'),
  content = q('.content');
const fmt = new Intl.DateTimeFormat('fr-FR', {
  timeZone: 'Europe/Paris',
  hour: '2-digit',
  minute: '2-digit',
  hourCycle: 'h23',
});
let live = true,
  renderParisClock;
// The tab doubles as a Paris clock for visitors. Crawlers keep the static title from the HTML.
const tabClock = !/bot|crawl|spider|slurp|preview|lighthouse|headless/i.test(navigator.userAgent);
const pad = (n) => String(n).padStart(2, '0');
function update() {
  if (live) {
    let [h, m] = fmt.format(new Date()).split(':').map(Number);
    slider.value = h * 60 + m;
  }
  const t = Math.floor(+slider.value),
    clock = pad(Math.floor(t / 60)) + ':' + pad(t % 60);
  q('.time output').textContent = clock;
  now.classList.toggle('live', live);
  onair.classList.toggle('live', live);
  onair.title = live ? 'the room follows paris time, live' : 'back to live';
  onair.setAttribute('aria-label', live ? 'live: the room follows paris time' : 'back to live paris time');
  if (tabClock) {
    const [rise, set] = sunRow(),
      sky = t >= rise && t < set ? '☀︎ ' : '☾ ';
    document.title = live ? sky + clock + ' · elie’s place, paris' : 'elie’s place, paris';
  }
  if (renderParisClock) renderParisClock(+slider.value);
}
update();
setInterval(() => {
  if (live) update();
}, 1000);
const motion = matchMedia('(prefers-reduced-motion: reduce)');

const projects = {
  drip: ['dripin', 'dripin_screenshot', 'https://dripin.app/'],
  paris: ['paris go', 'paris-go_screenshot', 'https://parisgo.eliebrosset.com/'],
  pc: ['parisdle', '', 'https://parisdle.eliebrosset.com/'],
  art: ['homeart', 'homeart_screenshot', ''],
  lunch: ['on mange où ?', '', 'https://github.com/Youplala/onmangeou'],
  tv: ['rotyourtv', '', 'https://github.com/Youplala/rotyourtv'],
  music: ['marshall', '', ''],
  dog: ['elie & co.', '', ''],
  cv: ['elie brosset', '', 'https://rxresu.me/eliebrosset/ai-product-engineer-portfolio'],
};
const anchor = (text, url) => '<a target="_blank" rel="noopener" href="' + url + '">' + text + ' ↗</a>';
function catalogView() {
  return (
    '<div class="catalog"><h2>elie · paris</h2><p>software engineer @ advanced schema (louis vuitton) by day, shipping side projects by night.</p><nav><button data-p="cv">my cv ↗</button>' +
    anchor('github', 'https://github.com/Youplala') +
    anchor('linkedin', 'https://www.linkedin.com/in/eliebrosset') +
    anchor('x', 'https://x.com/eliebrosset') +
    '</nav>' +
    catalog
      .map((item) => {
        const [main, ...extra] = item.links;
        const title =
          item.id && real
            ? '<button data-p="' + item.id + '">' + item.name + ' ↗</button>'
            : main
              ? anchor(item.name, main[1])
              : '<strong>' + item.name + '</strong>';
        return (
          '<div class="row"><span>' +
          item.icon +
          '</span>' +
          title +
          '<span class="summary">' +
          item.desc +
          '</span><div>' +
          extra.map((a) => anchor(...a)).join('') +
          '</div></div>'
        );
      })
      .join('') +
    '</div>'
  );
}
function openPaper() {
  if (!dlg.open) openResume(dlg, content, projects.cv[2]);
}
function show(p, ask = false) {
  if (p !== 'all' && real) {
    if (dlg.open) dlg.close();
    if (p === current && p === 'cv') guestStory.request();
    else visit(p, true, ask);
    return;
  }

  if (p === 'cv') {
    if (guestStory.asleep() || guestStory.moods.annoyedUntil > performance.now() / 1000) {
      content.innerHTML = '<div class="list"><h2>shhh.</h2><p>try again a little later.</p></div>';
      if (!dlg.open) dlg.showModal();
    } else {
      if (dlg.open) dlg.close();
      openPaper();
    }
    return;
  }
  if (p === 'all') {
    content.innerHTML = catalogView();
    if (!dlg.open) dlg.showModal();
    dlg.scrollTop = 0;
  }
}
document.addEventListener('click', (e) => {
  const b = e.target.closest('[data-p]');
  if (b) {
    closeBio();
    show(b.dataset.p, !b.classList.contains('spot') && !b.classList.contains('meet'));
  }
  if (e.target === dlg || e.target.closest('.close')) dlg.close();
});
dlg.onclose = () => {
  if (!dlg.open) content.replaceChildren();
};

let real = false,
  home = null,
  playing = false,
  minute = +slider.value,
  prev = 0;
const stage = q('.stage'),
  play = q('#play');
const details = q('#details'),
  back = q('#back');
let current = '';

// The visitor has a private copy of the scene. The public timeline is never changed.
const guestStory = (() => {
  const memory = guestBook();
  let firstHello = true,
    firstPet = true,
    film = '',
    lastLoud = false,
    loudFor = 0;
  const skip = document.createElement('button');
  skip.className = 'glass skip-scene';
  skip.textContent = 'skip ›';
  skip.hidden = true;
  skip.onclick = () => finish(film);
  q('header').append(skip);
  const bubble = document.createElement('div');
  bubble.id = 'speech';
  bubble.setAttribute('aria-hidden', 'true');
  document.querySelector('main').append(bubble);
  let key = '',
    box = null;
  function anchor(x, y, w, h, scale) {
    if (current !== 'cv') return;
    const token = [w, h, innerWidth, innerHeight, bubble.textContent, bubble.className].join('.');
    if (key !== token) {
      key = token;
      const rect = stage.getBoundingClientRect();
      box = { x: rect.left, y: rect.top, bw: bubble.offsetWidth, bh: bubble.offsetHeight };
    }
    const { bw, bh } = box,
      px = box.x + x,
      py = box.y + y;
    const above = innerWidth < 740 || px + scale * 0.33 + bw > innerWidth - 24;
    const bx = above ? Math.min(innerWidth - bw - 14, Math.max(14, px - bw * 0.58)) : px + scale * 0.325;
    const by = above ? Math.max(70, py - 0.44 * scale - bh - 21) : Math.max(85, py - bh - 0.015 * scale);
    bubble.classList.toggle('above', above);
    bubble.style.transform = 'translate3d(' + bx.toFixed(1) + 'px,' + by.toFixed(1) + 'px,0)';
  }
  const moods = {
    kind: 'idle',
    since: 0,
    annoyedUntil: 0,
    requests: [],
    pokes: [],
    naps: 0,
    peace: 0,
    hasCV: false,
  };
  let timer = 0,
    coffee = 0,
    treats = [],
    dogPets = 0,
    pats = [],
    coffees = [],
    oddWoof = false,
    pendingRun = false;
  const time = () => performance.now() / 1000;
  const seconds = () => time() - moods.since;
  const asleep = () => {
    const m = routine(minute);
    return m < 445.12 || m > 1409.88;
  };
  const annoyed = () => moods.annoyedUntil > time();
  function set(kind) {
    moods.kind = kind;
    moods.since = time();
  }
  function stop() {
    if (film) endScene();
    pendingRun = false;
    home?.cinema.clearLine();
    clearTimeout(timer);
    clearTimeout(coffee);
    set('idle');
  }
  const recent = (list, span) => list.filter((v) => time() - v < span);
  function roll(name) {
    if (film || dlg.open) return;
    clearTimeout(timer);
    clearTimeout(coffee);
    pendingRun = false;
    film = name;
    main.dataset.film = name;
    skip.hidden = false;
    details.inert = true;
    set('film');
    home.cinema.start(name);
  }
  function endScene() {
    if (film === 'neighbors') home.stereo.radio.setVolume(27);
    film = '';
    delete main.dataset.film;
    skip.hidden = true;
    details.inert = false;
    home.cinema.stop();
  }
  function finish(name) {
    if (!name || name !== film) return;
    const portrait = name === 'application' ? home.cinema.portrait() : null;
    endScene();
    set('hello');
    if (current === 'cv') {
      if (name === 'application') {
        moods.naps = 0;
        night(false);
        say('the dog applied for my job.');
        dogResume(dlg, content, portrait);
      } else if (name === 'heist') {
        moods.annoyedUntil = 0;
        moods.hasCV = true;
        say('seriously?');
        controls();
        openPaper();
      } else {
        if (name === 'poke') moods.annoyedUntil = time() + 18;
        moods.pokes = [];
        controls();
        say(name === 'poke' ? 'how does that feel?' : 'he shipped it. i need a nap.');
      }
    } else if (current === 'dog') {
      say('battery at 1%. absolutely worth it.');
      home.cinema.bark('zzZ', 0);
    }
    back.focus({ preventScroll: true });
  }
  function say(words) {
    if (!(current === 'cv' || current === 'dog')) return;
    const el = details.querySelector('p');
    el.textContent = words;
    if (current === 'cv') {
      bubble.textContent = words;
      if (!motion.matches)
        bubble.animate(
          [
            { opacity: 0, scale: '.79', translate: '-4px 8px' },
            { opacity: 1, scale: '1.03', offset: 0.73 },
            { opacity: 1, scale: 1, translate: 'none' },
          ],
          {
            duration: 390,
            delay: moods.kind === 'hello' || moods.kind === 'sleep' ? 320 : 0,
            fill: 'backwards',
            easing: 'ease-out',
          },
        );
    }
    if (!motion.matches)
      el.animate(
        [
          { opacity: 0.32, transform: 'translateY(4px)' },
          { opacity: 1, transform: 'translateY(0)' },
        ],
        { duration: 245, easing: 'ease-out' },
      );
  }
  function action(label, fn, primary = false) {
    const b = document.createElement('button');
    b.className = 'glass' + (primary ? ' cta' : '');
    b.textContent = label;
    b.onclick = fn;
    details.querySelector('.actions').appendChild(b);
    return b;
  }
  function controls() {
    const area = details.querySelector('.actions');
    if (current !== 'cv' || !area) return;
    area.replaceChildren();
    if (asleep()) {
      action('psst…', tap, true);
      action('skip to morning', morning);
    } else if (annoyed()) {
      action('ask again', request, true);
      action('poke', tap);
      action('peace offering ☕', offer);
    } else {
      action(moods.hasCV ? 'see my cv' : 'ask for my cv', request, true);
      action('poke', tap);
      action('bring coffee', offer);
    }
    const mail = document.createElement('a');
    mail.className = 'glass';
    mail.href = 'mailto:contact@eliebrosset.com';
    mail.textContent = 'email ↗';
    area.append(mail);
  }
  function night(tapped) {
    clearTimeout(timer);
    if (tapped) {
      moods.naps++;
      set('snooze');
      if (moods.naps >= 3) {
        roll('application');
        return;
      }
    } else set('sleep');
    const lines = [
      'shhh. “one last commit” was three hours ago.',
      'five more minutes.',
      'git stash. good night.',
      'the dog is in charge until morning.',
    ];
    say(lines[Math.min(3, moods.naps)]);
    controls();
  }
  function refuse() {
    clearTimeout(timer);
    clearTimeout(coffee);
    moods.annoyedUntil = time() + 24;
    set('nope');
    say('nope. the cv goes back in the pocket.');
    controls();
    timer = setTimeout(() => {
      if (current === 'cv' && !asleep()) {
        set('hello');
        say('okay. truce?');
        controls();
      }
    }, 24200);
  }
  function request() {
    if (current !== 'cv' || film) return;
    if (asleep()) {
      night(true);
      return;
    }
    moods.requests = recent(moods.requests, 13);
    moods.requests.push(time());
    if (annoyed()) {
      if (moods.requests.length >= 3) {
        moods.requests = [];
        roll('heist');
        return;
      }
      set('nope');
      say('still no. i do accept coffee, though.');
      return;
    }
    if (moods.kind === 'coffee' && seconds() < 2.12) {
      say('one sip first.');
      return;
    }
    if (moods.hasCV && moods.kind !== 'give') {
      openPaper();
      return;
    }
    if (moods.kind === 'give' || moods.requests.length >= 3) {
      refuse();
      return;
    }
    set('give');
    say('hang on, i think i have a copy right here.');
    clearTimeout(timer);
    timer = setTimeout(
      () => {
        if (current !== 'cv' || moods.kind !== 'give' || annoyed()) return;
        if (asleep()) {
          night(false);
          return;
        }
        moods.hasCV = true;
        set('handed');
        say('there you go. fresh out of the laundry.');
        controls();
        openPaper();
      },
      motion.matches ? 55 : 2490,
    );
  }
  function tap() {
    if (current !== 'cv' || film) return;
    if (asleep()) {
      night(true);
      return;
    }
    if (moods.kind === 'coffee') return;
    moods.pokes = recent(moods.pokes, 14);
    moods.pokes.push(time());
    const n = moods.pokes.length;
    if (n === 8) {
      memory.remember('pokes');
      roll('poke');
      return;
    }
    if (n === 3 || moods.kind === 'give') {
      refuse();
      if (n === 3) say('i’m trying to work here.');
      return;
    }
    if (annoyed()) {
      set('nope');
      say(n >= 7 ? '…' : n >= 5 ? 'okay. my turn.' : 'i know you’re still there.');
      return;
    }
    set('poke');
    say(moods.pokes.length === 1 ? 'oh. hey.' : 'i was one bracket away from shipping that.');
  }
  function offer() {
    if (current !== 'cv' || moods.kind === 'coffee' || asleep() || film) return;
    clearTimeout(timer);
    clearTimeout(coffee);
    moods.annoyedUntil = 0;
    moods.pokes = [];
    moods.requests = [];
    moods.peace++;
    coffees = recent(coffees, 55);
    coffees.push(time());
    set('coffee');
    say(
      coffees.length === 3
        ? 'i can hear the pixels.'
        : moods.peace === 1
          ? 'okay. now we’re talking.'
          : 'this is becoming a very productive evening.',
    );
    const area = details.querySelector('.actions');
    area.replaceChildren();
    action('☕', () => {}).disabled = true;
    coffee = setTimeout(
      () => {
        if (current !== 'cv') return;
        if (coffees.length >= 3) {
          coffees = [];
          roll('intern');
          return;
        }
        set('hello');
        say('thanks. what did you want to see?');
        controls();
      },
      motion.matches ? 130 : 2460,
    );
  }
  function morning() {
    if (current !== 'cv') return;
    live = false;
    togglePlay(false);
    minute = 578;
    slider.value = minute;
    update();
    home.reframe();
    set('hello');
    moods.naps = 0;
    controls();
    say('morning. coffee’s still hot.');
  }
  function meet(ask) {
    stop();
    const h = details.querySelector('h2');
    h.textContent = 'elie brosset';
    if (asleep()) {
      night(false);
      return;
    }
    if (annoyed()) {
      set('nope');
      controls();
      say('still debugging. have you got a coffee?');
      return;
    }
    set('hello');
    controls();
    const hello = firstHello && memory.greeting;
    firstHello = false;
    if (ask) request();
    else if (hello) say(hello);
    else say(routine(minute) > 1210 ? 'just one more commit. probably.' : 'i build software in paris. what’s up?');
  }
  function dog() {
    const actions = details.querySelector('.actions');
    actions.replaceChildren();
    details.querySelector('h2').textContent = 'employee of the month';
    say(
      firstPet && memory.fed
        ? 'he’s been waiting for you.'
        : asleep()
          ? 'currently on the night shift.'
          : 'head of quality control. paid in treats.',
    );
    firstPet = false;
    home.cinema.bark(asleep() ? 'zzZ' : 'woof!', 0);
    action('pet the dog', pat, true);
    action('give a treat', feed);
  }
  function zoomies(delay) {
    treats = recent(treats, 45);
    pats = recent(pats, 45);
    if (treats.length < 3 || pats.length < 5) return;
    pats = [];
    treats = [];
    pendingRun = true;
    say('wait. where did all that energy go?');
    timer = setTimeout(() => {
      if (current === 'dog') roll('run');
      pendingRun = false;
    }, delay);
  }
  function pat() {
    if (current !== 'dog' || film || pendingRun) return;
    dogPets++;
    pats.push(time());
    home.action();
    const count = recent(pats, 4.5).length;
    const radio = home.stereo.radio;
    if (!oddWoof && (Math.random() < 0.02 || dogPets >= 12) && !radio.state.sounding) {
      oddWoof = true;
      home.cinema.bark('nobody will believe you.', -1);
      say('…');
      zoomies(2600);
      return;
    }
    if (!radio.woof())
      home.cinema.bark(count >= 4 ? 'woooooof!' : count >= 2 ? 'woof woof!' : 'woof!', Math.min(3, count));
    const lines = [
      'the tail says yes.',
      'that’s the spot.',
      'your pull request has been approved.',
      'you’re both getting very little work done.',
    ];
    say(radio.state.remix ? 'well, now he’s on the record.' : lines[(dogPets - 1) % lines.length]);
    zoomies(740);
  }
  function feed() {
    if (current !== 'dog' || film || pendingRun) return;
    treats = recent(treats, 45);
    if (treats.length && time() - treats.at(-1) < 1.36) return;
    if (treats.length >= 3) {
      home.action();
      home.cinema.bark('please?', 1);
      say('treat budget exceeded. unlimited ear scratches, though.');
      return;
    }
    treats.push(time());
    memory.remember('fed');
    home.treat();
    home.cinema.bark('nom nom nom', 1, 0.8);
    say(['crunch.', 'one for the road.', 'last one. pinky promise.'][treats.length - 1]);
    zoomies(1330);
  }
  function react() {
    if (current === 'dog') pat();
    else if (current === 'cv') tap();
  }
  function sync() {
    const audio = home.stereo.radio.state;
    const loud = audio.sounding && audio.volume === 100;
    if (!loud || current !== 'music') {
      lastLoud = false;
      loudFor = 0;
    }
    if (film || dlg.open) return;
    if (loud && !lastLoud && current === 'music') {
      if (!loudFor) loudFor = time();
      if (time() - loudFor > 0.42) {
        lastLoud = true;
        roll(minute >= 1320 || minute < 420 ? 'neighbors' : 'party');
      }
    }
    if (current !== 'cv') return;
    const resting = moods.kind === 'sleep' || moods.kind === 'snooze';
    if (asleep() !== resting) {
      stop();
      meet(false);
      home.reframe();
    } else if (moods.kind === 'nope' && !annoyed()) {
      set('hello');
      say('okay. truce?');
      controls();
    }
  }
  return { moods, seconds, asleep, meet, request, stop, react, dog, sync, anchor, finish };
})();

// Each stop has a particular gesture. The film and the clock run independently.
const main = q('main'),
  reel = q('#reel'),
  webDesk = q('#browser');
const stops = ['drip', 'paris', 'pc', 'art', 'lunch', 'tv'];
const lines = {
  drip: 'photograph your clothes. dripy puts together outfits from what you already own.',
  paris: 'stand where a photographer stood in 1970 and take the same picture today.',
  pc: 'five photos from 1970. can you find the exact spots on a map of paris?',
  art: 'see a print at actual size on your wall before you buy it.',
  lunch: 'swipe through lunch spots with your coworkers until everyone agrees.',
  tv: "stack up to nine brainrot clips over any netflix show on android tv. yes it's useless",
};
function startBrowser() {
  if (!webDesk.querySelector('iframe')) {
    const f = document.createElement('iframe');
    f.title = 'parisdle · daily game';
    f.referrerPolicy = 'no-referrer';
    f.addEventListener('load', () => (webDesk.querySelector('.loading').hidden = true));
    f.src = projects.pc[2];
    webDesk.append(f);
  }
  webDesk.hidden = false;
}
function shrinkScreen() {
  main.classList.remove('expanded');
  webDesk.querySelector('button').setAttribute('aria-label', 'expand browser');
  if (current !== 'pc') {
    webDesk.inert = true;
    webDesk.style.opacity = 0;
    webDesk.hidden = true;
  }
}
function expandScreen() {
  if (main.classList.contains('expanded')) {
    shrinkScreen();
    return;
  }
  main.classList.add('expanded');
  webDesk.querySelector('button').setAttribute('aria-label', 'shrink browser');
}
webDesk.querySelector('button').onclick = expandScreen;
function changeStop(n) {
  const k = stops.indexOf(current);
  if (k !== -1) visit(stops[(k + n + stops.length) % stops.length]);
}
const viewfinder = document.createElement('div');
viewfinder.id = 'viewfinder';
viewfinder.setAttribute('aria-hidden', 'true');
stage.append(viewfinder);
viewfinder.innerHTML = '<i></i><i></i><i></i><i></i><div>＋</div><small>paris go &nbsp; / &nbsp; 35 mm</small>';
const souvenir = document.createElement('canvas');
souvenir.id = 'souvenir';
souvenir.width = 1100;
souvenir.height = 932;
souvenir.hidden = true;
souvenir.setAttribute('aria-label', 'illustrated souvenir of the rooftops of paris');
stage.append(souvenir);
const scenery = new Image();
scenery.src = viewURL;
let downloadURL = '';
function postcard(save) {
  if (current !== 'paris' || !home.hasPrint()) return;
  const ctx = souvenir.getContext('2d'),
    stamp = 'paris · ' + q('.time output').textContent;
  const clock = Math.floor(+slider.value),
    [rise, set] = home.sunHours();
  ctx.fillStyle = '#fffcf1';
  ctx.fillRect(0, 0, 1100, 932);
  const height = scenery.height / 2;
  ctx.drawImage(
    scenery,
    1,
    clock < rise || clock > set ? height + 1 : 1,
    scenery.width - 2,
    height - 2,
    38,
    38,
    1024,
    768,
  );
  ctx.fillStyle = '#152037';
  ctx.font = 'italic 49px Georgia';
  ctx.fillText('un bonjour de paris', 46, 882);
  ctx.font = '25px monospace';
  ctx.textAlign = 'right';
  ctx.fillText(stamp + '   /   eliebrosset.com', 1051, 879);
  ctx.textAlign = 'left';
  souvenir.hidden = false;
  souvenir.toBlob((blob) => {
    if (!blob || current !== 'paris' || !save.isConnected || souvenir.hidden) return;
    if (downloadURL) URL.revokeObjectURL(downloadURL);
    downloadURL = URL.createObjectURL(blob);
    save.href = downloadURL;
    save.hidden = false;
  }, 'image/png');
}
reel.firstElementChild.onclick = () => changeStop(-1);
reel.lastElementChild.onclick = () => changeStop(1);
window.addEventListener('keydown', (e) => {
  if (
    !current ||
    dlg.open ||
    main.classList.contains('expanded') ||
    e.target.tagName === 'INPUT' ||
    e.altKey ||
    e.ctrlKey ||
    e.metaKey
  )
    return;
  if (current === 'tv' && (/^[0-9]$/.test(e.key) || /^Digit[0-9]$/.test(e.code))) {
    remote(Number(e.code.startsWith('Digit') ? e.code.slice(-1) : e.key));
    return;
  }
  if (current === 'music') return;
  if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') {
    e.preventDefault();
    changeStop(e.key === 'ArrowRight' ? 1 : -1);
  }
});
function remote(n) {
  const total = home.clips(n),
    box = details.querySelector('.remote');
  box.querySelector('output').textContent = total + (total === 1 ? ' clip' : ' clips');
  box.firstElementChild.disabled = total === 0;
  box.lastElementChild.disabled = total === 9;
  details.querySelector('.cta').textContent = total ? 'stop all' : 'add clips';
}
function visit(p, record = true, ask = false) {
  if (p === current) return;
  guestStory.stop();
  if (record) {
    const op = current ? 'replaceState' : 'pushState';
    try {
      history[op]({ project: p, inRoom: !current || !!history.state?.inRoom }, '', '#project-' + p);
    } catch {}
  }
  current = p;
  closeBio();
  shrinkScreen();
  souvenir.hidden = true;
  home.focus(p);
  main.classList.add('visiting');
  main.dataset.room = p;
  back.hidden = false;
  stage.querySelectorAll('.spot').forEach((b) => (b.disabled = true));
  const [name, src, url] = projects[p],
    i = stops.indexOf(p);
  reel.hidden = i < 0;
  reel.querySelector('span').textContent = pad(i + 1) + ' / 06';
  details.hidden = false;
  details.classList.remove('enter');
  details.innerHTML = '<h2>' + name + '</h2><p>' + (lines[p] || '') + '</p><div class="actions"></div>';
  const actions = details.lastElementChild;
  function button(label, fn, primary = false) {
    const b = document.createElement('button');
    b.className = 'glass' + (primary ? ' cta' : '');
    b.textContent = label;
    b.onclick = fn;
    actions.appendChild(b);
    return b;
  }
  function photo() {
    content.innerHTML = '<img class="shot" alt="' + name + ' · app preview" src="./' + src + '.png">';
    dlg.showModal();
    dlg.scrollTop = 0;
  }
  const act = () => home.action();
  if (p === 'music') home.stereo.open(details, minute);
  if (p === 'dog') guestStory.dog();
  if (p === 'cv') guestStory.meet(ask);
  if (p === 'pc') {
    startBrowser();
    button('play larger ⤢', expandScreen, true);
  }
  if (p === 'drip') button('dress elie', act, true);
  if (p === 'paris') {
    const shutter = button(
      'take a photo',
      () => {
        act();
        shutter.textContent = home.hasPrint() ? 'retake' : 'take a photo';
        save.hidden = souvenir.hidden = true;
        if (home.hasPrint()) {
          if (!motion.matches)
            viewfinder.animate([{ background: '#fff9' }, { background: 'transparent' }], {
              duration: 380,
              easing: 'ease-out',
            });
          if (scenery.complete && scenery.naturalWidth) postcard(save);
          else scenery.onload = () => postcard(save);
        }
      },
      true,
    );
    const save = document.createElement('a');
    save.download = 'un-bonjour-de-paris.png';
    save.className = 'glass';
    save.hidden = true;
    save.textContent = 'save postcard ↓';
    actions.append(save);
  }
  if (p === 'art') {
    button('change print', act, true);
    button('resize', () => home.scaleArt());
  }
  if (p === 'lunch') {
    const counter = document.createElement('span');
    counter.id = 'vote';
    counter.setAttribute('role', 'status');
    button('← pass', () => home.vote(-1));
    button('yes please →', () => home.vote(1), true);
    actions.append(counter);
  }
  if (p === 'tv') {
    const bar = document.createElement('div');
    bar.className = 'remote glass';
    bar.innerHTML =
      '<button aria-label="remove a clip">−</button><output aria-label="brainrot clips"></output><button aria-label="add a clip">+</button>';
    actions.append(bar);
    bar.firstElementChild.onclick = () => remote(home.clips() - 1);
    bar.lastElementChild.onclick = () => remote(home.clips() + 1);
    button('stop all', () => remote(home.clips() ? 0 : 2), true);
    button('switch channel', () => home.channel());
    remote(home.clips());
  }
  if (src && p !== 'cv') button('see the app', photo);
  if (url && p !== 'cv') {
    const a = document.createElement('a');
    a.target = '_blank';
    a.rel = 'noopener';
    a.href = url;
    a.className = 'glass';
    a.textContent = (p === 'pc' ? 'new tab' : p === 'lunch' || p === 'tv' ? 'github' : 'open project') + ' ↗';
    actions.append(a);
  }
  void details.offsetWidth;
  details.classList.add('enter');
  back.focus({ preventScroll: true });
}

const bio = q('#bio'),
  byline = q('.brand');
function closeBio(focus = false) {
  if (bio.hidden) return;
  bio.hidden = true;
  byline.setAttribute('aria-expanded', 'false');
  if (focus) byline.focus({ preventScroll: true });
}
byline.onclick = () => {
  if (!bio.hidden) {
    closeBio();
    return;
  }
  bio.hidden = false;
  byline.setAttribute('aria-expanded', 'true');
};
bio.querySelector('button').onclick = () => closeBio(true);
document.addEventListener('pointerdown', (e) => {
  if (!bio.contains(e.target) && !byline.contains(e.target)) closeBio();
});
function initParisClock() {
  const rail = q('.dayline'),
    orb = q('.sunDot'),
    tooltip = q('#scrub'),
    icon = orb.querySelector('svg');
  const hhmm = (m) => pad(Math.floor(m / 60)) + ':' + pad(Math.floor(m % 60));
  const horizon = 24,
    delta = 14;
  let dawn = -1,
    dusk = -1,
    previous;
  const y = (m) =>
    m <= dawn || m >= dusk ? horizon : horizon - delta * Math.sin((Math.PI * (m - dawn)) / (dusk - dawn));
  const x = (m) => (m / 1439) * 320;
  function setup(r, s) {
    dawn = r;
    dusk = s;
    let curve = 'M0 ' + horizon + ' H' + x(r);
    for (let i = 1; i <= 60; i++) {
      let m = r + ((s - r) * i) / 60;
      curve += ' L' + x(m) + ' ' + y(m);
    }
    q('#sunpath').setAttribute('d', curve + ' H320');
    q('#daylight').setAttribute('d', curve + ' L' + x(s) + ' 39 H' + x(r) + 'Z');
    const stops = [
      [0, '#818ec1'],
      [r - 110, '#959cd3'],
      [r - 34, '#f3a292'],
      [r + 18, '#ffb866'],
      [(r + s) / 2, '#ffebbb'],
      [s - 24, '#ffc471'],
      [s + 28, '#ff9668'],
      [s + 104, '#b390d3'],
      [1439, '#818ec1'],
    ];
    q('#tints').innerHTML = stops
      .map(([m, c]) => '<stop offset="' + m / 1439 + '" stop-color="' + c + '"/>')
      .join('');
    let beats = '';
    for (let i = 0; i <= 48; i++)
      beats += 'M' + (i * 320) / 48 + ' 38v-' + (i % 12 === 0 ? 6 : i % 2 === 0 ? 3.5 : 1.6);
    q('#ruler').setAttribute('d', beats);
    rail.title = 'sunrise ' + hhmm(r) + ' · sunset ' + hhmm(s) + ' · paris';
  }
  const sun =
    '<circle cx="12" cy="12" r="5.6"/><path d="M12 1v2m0 18v2M1 12h2m18 0h2M4.2 4.2l1.5 1.5m12.6 12.6 1.5 1.5m0-15.6-1.5 1.5M5.7 18.3l-1.5 1.5" stroke="currentColor" stroke-width="1.7" stroke-linecap="round"/>';
  const moon = '<path d="M20.9 15.4A9.8 9.8 0 0 1 8.6 3.1a9.9 9.9 0 1 0 12.3 12.3Z"/>';
  renderParisClock = (m) => {
    const [r, s] = home.sunHours();
    if (r !== dawn || s !== dusk) setup(r, s);
    const day = m >= r && m < s;
    rail.style.setProperty('--pos', (m / 1439) * 100 + '%');
    rail.style.setProperty('--height', y(m) + 'px');
    if (day !== previous) {
      orb.classList.toggle('day', day);
      icon.innerHTML = day ? sun : moon;
      previous = day;
    }
    const u = routine(m);
    const text = hhmm(m),
      label =
        Math.abs(m - r) < 15
          ? 'sunrise'
          : Math.abs(m - s) < 15
            ? 'sunset'
            : u < 445 || u > 1410
              ? 'sleep'
              : u < 475 || (u > 748 && u < 804) || (u > 1154 && u < 1210)
                ? 'meal'
                : (u > 1014 && u < 1320) || u >= 1397
                  ? 'sofa'
                  : 'desk';
    const descriptor = text + ' · ' + label;
    if (tooltip.textContent !== descriptor) {
      tooltip.textContent = descriptor;
      slider.setAttribute('aria-valuetext', descriptor);
    }
  };
}

function restoreRoom() {
  if (!current) return;

  guestStory.stop();
  const last = current;
  current = '';
  home.focus('');
  delete main.dataset.room;
  shrinkScreen();
  q('main').classList.remove('visiting');
  back.hidden = true;
  details.hidden = true;
  details.replaceChildren();
  q('#reel').hidden = true;
  stage.querySelectorAll('.spot').forEach((b) => (b.disabled = false));
  stage.querySelector('[data-p="' + last + '"]').focus({ preventScroll: true });
}
function goBack() {
  if (history.state?.inRoom) {
    history.back();
    return;
  }
  if (location.hash.startsWith('#project-'))
    try {
      history.replaceState(null, '', location.pathname + location.search);
    } catch {}
  restoreRoom();
}
back.onclick = goBack;
window.addEventListener('keydown', (e) => {
  if (e.key === 'Escape' && !dlg.open) {
    if (!q('#bio').hidden) closeBio(true);
    else if (q('main').classList.contains('expanded')) shrinkScreen();
    else if (current) goBack();
    else if (real) home.reset();
  }
});
window.addEventListener('popstate', (e) => {
  if (dlg.open) dlg.close();
  if (real && e.state?.project && projects[e.state.project]) visit(e.state.project, false);
  else restoreRoom();
});

async function startHome() {
  try {
    const { createHome } = await import('./apartment.js');
    home = createHome(stage, show, { motion, main, webDesk, details, guestStory, viewURL });
    real = true;
    stage.classList.add('real');
    home.resize();
    home.frame(performance.now(), minute, motion.matches);
  } catch (err) {
    console.warn(err);
    real = false;
    stage.hidden = true;
    q('footer').hidden = true;
    const page = document.createElement('section');
    page.className = 'fallback';
    page.innerHTML = catalogView();
    q('main').append(page);
    q('header').hidden = true;
  }
}
function togglePlay(p) {
  playing = p;
  play
    .querySelector('path')
    .setAttribute(
      'd',
      p ? 'M6 4h4v16H6zM14 4h4v16h-4z' : 'M7 5.2Q7 3 9 4.3L20 11Q21.7 12 20 13L9 19.7Q7 21 7 18.8Z',
    );
  const label = p ? 'pause' : 'play through the day';
  play.setAttribute('aria-label', label);
  play.title = label;
}
play.onclick = () => {
  live = false;
  togglePlay(!playing);
  update();
};
now.onclick = () => {
  togglePlay(false);
  live = true;
  update();
  minute = +slider.value;
};
onair.onclick = () => {
  if (!live) now.click();
};
slider.oninput = () => {
  togglePlay(false);
  live = false;
  minute = +slider.value;
  update();
};
let lastDraw = -100;
function tick(ms) {
  const dt = Math.min(0.09, (ms - prev) / 1000);
  prev = ms;
  if (playing) {
    let inTransit = transit.some((n) => Math.floor(minute) === n);
    let rate = inTransit ? 0.17 : 11;
    const next = minute + dt * rate;
    minute = (Math.floor(next) > Math.floor(minute) ? Math.floor(next) : next) % 1440;
    slider.value = minute;
    update();
  } else if (live) {
    const d = new Date();
    minute = +slider.value + (d.getSeconds() + d.getMilliseconds() / 1000) / 60;
  } else if (!slider.matches(':active')) {
    const previous = Math.floor(minute);
    minute = (minute + dt * (transit.includes(previous) ? 0.17 : 1 / 60)) % 1440;
    if (Math.floor(minute) !== previous) {
      slider.value = minute;
      update();
    }
  }
  if (
    real &&
    !document.hidden &&
    ms - lastDraw >=
      (motion.matches
        ? 63
        : dlg.open || main.classList.contains('expanded')
          ? 49
          : current || playing || slider.matches(':active')
            ? 13
            : 30)
  ) {
    lastDraw = ms;
    home.frame(ms, routine(minute), motion.matches, minute);
    guestStory.sync();
  }
  requestAnimationFrame(tick);
}
const transit = [445, 475, 748, 804, 1014, 1320, 1397, 1409];
const dayFmt = new Intl.DateTimeFormat('sv-SE', { timeZone: 'Europe/Paris' });
let lastDateCheck = -1;
const parisDate = () => dayFmt.format(new Date());
let dateUsed = '',
  timeline = [];
function routine(m) {
  if (playing || !live) return m;
  const mark = Math.floor(Date.now() / 60000),
    date = mark !== lastDateCheck ? parisDate() : dateUsed;
  lastDateCheck = mark;
  if (date !== dateUsed) {
    dateUsed = date;
    const day = Date.parse(date + 'T12:00Z'),
      weekend = [0, 6].includes(new Date(day).getUTCDay());
    const group = [0, 0, 1, 1, 2, 3, 4, 4];
    const delta = [17, 22, 25, 24, 12].map(
      (r, i) =>
        Math.round(r * Math.sin(Math.floor(day / 86400000) * 2.381 + i * 8.373)) + (weekend && i === 0 ? 47 : 0),
    );
    timeline = [
      [0, 0],
      ...transit.flatMap((n, i) => [
        [n + delta[group[i]], n],
        [n + delta[group[i]] + 0.1, n + 1],
      ]),
      [1440, 1440],
    ];
  }
  for (let i = 1; i < timeline.length; i++) {
    let [e, b] = timeline[i],
      [s, a] = timeline[i - 1];
    if (m <= e) return a + ((b - a) * (m - s)) / (e - s);
  }
  return m;
}
async function boot() {
  await startHome();
  if (real) {
    initParisClock();
    update();
  }
  if (location.hash === '#tour') {
    live = false;
    minute = 746;
    slider.value = minute;
    update();
    togglePlay(true);
  }
  if (location.hash === '#visit') {
    live = false;
    minute = 578;
    slider.value = minute;
    update();
  }
  if (real && location.hash.startsWith('#project-') && projects[location.hash.slice(9)])
    visit(location.hash.slice(9), false);
  if (real) requestAnimationFrame(tick);
}
boot();
