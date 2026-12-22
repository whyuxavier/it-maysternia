// Перегони: вибір траси, заїзд із ботами й «привидом» рекорду, гараж.
import { store } from '../core/store.js';
import { icon, esc, sound, announce, toast, confirmDialog } from '../core/ui.js';
import { createTypingBlock } from '../core/typing.js';
import { checkAchievements, totalStars, raceStars, activity, markDone } from '../core/stats.js';
import { TRACKS, GROUPS, RIVALS, BOTS } from '../content/tracks.js';
import { CARS, COLORS, STAR_COLORS, EXCL_COLORS, COLOR_PRICE, carEl } from '../core/cars.js';
import { fuel, hasCar, hasColor, myCar, myColor, buyCar, buyColor, fuelWord, grantLegacy, syncStarFuel } from '../core/fuel.js';
import { vergeHTML, mountScenery } from '../core/scenery.js';
import { setLast } from '../core/nav.js';

const R = () => store.data.race;
const lang = () => store.data.settings.typingLang;
const tKey = (l, id) => `${l}:${id}`;
const reduced = () => store.data.settings.motion === 'reduce' || (store.data.settings.motion === 'system' && matchMedia('(prefers-reduced-motion: reduce)').matches);
const starRow = (n, big = false) => `<span class="star-row${big ? ' big' : ''}" role="img" aria-label="${n} з 3 зірочок">${[0, 1, 2].map(i => `<span class="st${i < n ? ' on' : ''}">${icon('star')}</span>`).join('')}</span>`;

export function render(el, { parts }) {
  if (parts[0] === 'garage') return renderGarage(el);
  // колишній режим «Рекорд за 60 секунд» тепер живе у «Швидкості друку»
  if (parts[0] === 'record') { location.replace('#/speed'); return; }
  const t = TRACKS.find(x => x.id === parts[0]);
  if (t) {
    let stop = null;
    const start = () => { stop && stop(); stop = renderRace(el, t, start); };
    start();
    return () => stop && stop();
  }
  return renderList(el);
}

/* ---------- список трас ---------- */
function renderList(el) {
  setLast('Перегони');
  const l = lang();
  const stars = totalStars();
  el.innerHTML = `<div class="page">
    <div class="page-head">
      <div><h1>Перегони</h1></div>
      <a class="garage-btn" href="#/race/garage"><span data-car></span><span><b>Гараж</b><small>${icon('star')} ${stars} · ${icon('fuel')} ${fuel()}</small></span></a>
    </div>
    <div class="race-opts">
      <div class="field"><span class="lbl">Суперники</span><div class="seg" role="group" aria-label="Суперники">
        ${RIVALS.map(r => `<button type="button" data-rival="${r.id}" aria-pressed="${R().rival === r.id}">${r.name}</button>`).join('')}</div></div>
    </div>
    <section class="speed-banner">
      <div><h2>${icon('gauge')} Заїзд на час</h2><p>Скільки встигнеш за хвилину?</p></div>
      <a class="btn primary" href="#/speed">${icon('flag')} Поїхали</a>
    </section>
    <section class="speed-banner onl-banner">
      <div><h2>${icon('car')} Онлайн-заїзд</h2><p>Змагайся з другом або всім класом.</p></div>
      <a class="btn primary" href="#/online">${icon('flag')} Змагатися</a>
    </section>
    ${GROUPS.map(g => `<h2 class="group-title">${esc(g.name)}</h2>
    <div class="track-grid">
      ${g.tracks.map(t => {
        const i = TRACKS.indexOf(t);
        const r = R().tracks[tKey(l, t.id)];
        return `<a class="track-card" href="#/race/${t.id}">
          <span class="tc-num">${i + 1}</span>
          <span class="tc-body"><span class="tc-name">${esc(t.name)}</span><span class="tc-what">${esc(t.what)}</span></span>
          <span class="tc-side">${starRow(r?.stars || 0)}${r?.bestCpm ? `<small>${r.bestCpm} зн/хв</small>` : ''}</span>
        </a>`;
      }).join('')}
    </div>`).join('')}
  </div>`;
  el.querySelector('[data-car]').appendChild(carEl(myCar().id, myColor(), 3));
  el.querySelectorAll('[data-lang]').forEach(b => b.addEventListener('click', () => { store.data.settings.typingLang = b.dataset.lang; store.save(); dispatchEvent(new Event('ka:lang')); renderList(el); }));
  el.querySelectorAll('[data-rival]').forEach(b => b.addEventListener('click', () => { R().rival = b.dataset.rival; store.save(); renderList(el); }));
}

/* ---------- гараж ---------- */
function renderGarage(el) {
  setLast('Гараж');
  grantLegacy();
  const stars = raceStars();
  const cur = myCar(), col = myColor();
  const fl = fuel();
  const regular = CARS.filter(c => !c.price), excl = CARS.filter(c => c.price);
  const card = c => {
    const open = hasCar(c);
    const cls = `car-card${c.price ? ' excl' : ''}${c.id === cur.id ? ' sel' : ''}${open ? '' : ' locked'}${!open && c.price && fl < c.price ? ' cant' : ''}`;
    const lock = open ? '' : c.price ? `<span class="cc-price">${icon('fuel')} ${c.price}</span>` : `<span class="cc-lock">${icon('star')} ${c.stars}</span>`;
    const label = open ? esc(c.name) : c.price ? `${esc(c.name)}: купити за ${c.price} ${fuelWord(c.price)}` : `${esc(c.name)}: потрібно ${c.stars} зірочок`;
    return `<button type="button" class="${cls}" data-car="${c.id}" ${open || c.price ? '' : 'disabled'} aria-pressed="${c.id === cur.id}" aria-label="${label}">
      <span class="cc-art"></span><span class="cc-name">${esc(c.name)}</span>${lock}</button>`;
  };
  const swatch = (x, excl) => {
    const own = hasColor(x.c);
    const price = own ? '' : excl ? `<span class="sw-price">${icon('fuel')} ${COLOR_PRICE}</span>` : `<span class="sw-price">${icon('star')} ${x.stars}</span>`;
    return `<span class="sw-wrap"><button type="button" class="sw${x.c === col ? ' sel' : ''}${own ? '' : ' locked'}" data-color="${x.c}" ${!own && !excl ? 'disabled' : ''} ${excl && !own ? 'data-excl="1"' : ''} style="background:${x.c}" aria-label="${esc(x.name)}${own ? '' : excl ? `: ${COLOR_PRICE} каністр` : `: ${x.stars} зірочок`}" aria-pressed="${x.c === col}" title="${esc(x.name)}"></button>${price}</span>`;
  };
  const NAMES = { '#e03131': 'Червоний', '#2f9e44': 'Зелений', '#1c7ed6': 'Синій' };
  el.innerHTML = `<div class="page garage-page">
    <a class="back" href="#/race">${icon('left')} Перегони</a>
    <h1>Гараж</h1>
    <div class="gar">
      <aside class="gar-side">
        <div class="gar-road"><div data-preview></div></div>
        <b class="gar-name">${esc(cur.name)}</b>
        <div class="balance"><span class="pill amber" title="Зірочки">${icon('star')} ${stars}</span><span class="fuel-pill" title="Каністри бензину">${icon('fuel')} ${fl}</span></div>
      </aside>
      <div class="gar-main">
        <div class="car-grid">${regular.concat(excl).map(card).join('')}</div>
        ${cur.paintable ? `<div class="swatches">${COLORS.map(c => ({ c, name: NAMES[c] })).concat(STAR_COLORS).map(x => swatch(x, false)).join('')}${EXCL_COLORS.map(x => swatch(x, true)).join('')}</div>`
          : `<p class="muted gar-own">Фірмовий колір</p>`}
      </div>
    </div>
  </div>`;
  el.querySelector('[data-preview]').appendChild(carEl(cur.id, col, 6));
  el.querySelectorAll('.car-card').forEach(b => { const c = CARS.find(x => x.id === b.dataset.car); b.querySelector('.cc-art').appendChild(carEl(b.dataset.car, col, c && c.h > 30 ? 2 : 3)); });
  const need = n => toast(`Не вистачає ${n} ${fuelWord(n)}. Заробляй їх у «Швидкості друку» та щоденному тренуванні.`, { icon: 'fuel' });
  el.querySelectorAll('.car-card:not([disabled])').forEach(b => b.addEventListener('click', async () => {
    const c = CARS.find(x => x.id === b.dataset.car);
    if (!hasCar(c)) {
      if (fuel() < c.price) return need(c.price - fuel());
      if (!(await confirmDialog(`Купити «${c.name}»?`, `Це коштує ${c.price} ${fuelWord(c.price)}. У тебе ${fuel()}.`, 'Купити'))) return;
      buyCar(c); sound('finish'); toast(`«${c.name}» тепер у твоєму гаражі!`, { icon: 'car' });
      checkAchievements();
    } else { R().car = c.id; store.save(); sound('key'); }
    renderGarage(el);
  }));
  el.querySelectorAll('[data-color]:not([disabled])').forEach(b => b.addEventListener('click', async () => {
    const c = b.dataset.color;
    if (b.dataset.excl) {
      const name = EXCL_COLORS.find(x => x.c === c).name;
      if (fuel() < COLOR_PRICE) return need(COLOR_PRICE - fuel());
      if (!(await confirmDialog(`Купити ${name.toLowerCase()} колір?`, `Це коштує ${COLOR_PRICE} каністр. У тебе ${fuel()}.`, 'Купити'))) return;
      buyColor(c); sound('finish');
    } else { R().color = c; store.save(); sound('key'); }
    renderGarage(el);
  }));
}

/* ---------- заїзд ---------- */
function renderRace(el, track, restart) {
  setLast(`Перегони: ${track.name}`);
  const l = lang();
  const key = tKey(l, track.id);
  const rival = RIVALS.find(r => r.id === R().rival) || RIVALS[1];
  const text = track.gen(l);
  const ghost = R().ghosts[key];
  const car = myCar(), color = myColor();
  const racers = [
    { name: 'Ти', you: true, car: car.id, color },
    ...BOTS.map(b => ({ name: b.name, car: b.car, color: b.color, cpm: track.bot * b.k * rival.k, pos: 0, ph: Math.random() * 6, done: 0 })),
  ];
  if (ghost) racers.push({ name: 'Рекорд', ghost: true, car: car.id, color });

  el.innerHTML = `<div class="page race-page">
    <div class="race-head">
      <a class="back" href="#/race">${icon('left')} Траси</a>
      <h1>${esc(track.name)}</h1>
      <span class="pill">${esc(track.what)}</span>
      <span class="race-stats"><span class="pl-chip" title="Місце"><b data-pl>1</b>/${racers.filter(r => !r.ghost).length}</span><span><b data-cpm>0</b> зн/хв</span><span><b data-acc>100</b>%</span></span>
    </div>
    <div class="track${reduced() ? ' still' : ''}">
      ${vergeHTML('top')}<div class="road">
      ${racers.map((r, i) => `<div class="lane${r.you ? ' you' : ''}${r.ghost ? ' ghost' : ''}" data-lane="${i}"><span class="lane-name">${esc(r.name)}</span><div class="runner"></div></div>`).join('')}
      <div class="finish" aria-hidden="true"></div></div>${vergeHTML('bot')}
      <div class="countdown" aria-live="assertive"></div>
    </div>
    <div data-typing><div class="tb-preview">${esc(text)}</div></div>
  </div>`;

  const lanes = [...el.querySelectorAll('.lane')];
  lanes.forEach((ln, i) => {
    const c = carEl(racers[i].car, racers[i].color, 3);
    ln.querySelector('.runner').appendChild(c);
    racers[i].el = ln.querySelector('.runner');
  });
  const cd = el.querySelector('.countdown');
  const host = el.querySelector('[data-typing]');
  const scen = mountScenery(el.querySelector('.track'), reduced());
  let block = null, raf = 0, goAt = 0, last = 0, youFrac = 0, finished = false, samples = [], timers = [], alive = true;

  const page = el.querySelector('.race-page');
  let gx = 0;
  const setGx = () => { gx = Math.max(0, Math.round((innerWidth - page.clientWidth) / 2)); page.style.setProperty('--gx', gx + 'px'); };
  setGx();
  function place(r, frac) {
    const ln = r.el.parentElement;
    const w = ln.clientWidth - r.el.offsetLeft - r.el.offsetWidth - 48 - gx;
    r.el.style.transform = `translateX(${Math.max(0, frac) * Math.max(0, w)}px)`;
  }
  racers.forEach(r => place(r, 0));

  // відлік 3-2-1
  const steps = ['3', '2', '1', 'Руш!'];
  steps.forEach((s, i) => timers.push(setTimeout(() => {
    if (!alive) return;
    cd.textContent = s;
    cd.classList.remove('pop'); void cd.offsetWidth; cd.classList.add('pop');
    sound(i < 3 ? 'key' : 'success');
    if (i === 3) go();
  }, 300 + i * 700)));
  timers.push(setTimeout(() => { if (alive) cd.textContent = ''; }, 300 + 4 * 700 + 300));

  function go() {
    goAt = performance.now(); last = goAt;
    host.innerHTML = '';
    block = createTypingBlock(host, {
      text, lang: l, stopOnError: true, stats: false, countChars: true,
      startLabel: 'Натисни тут і друкуй',
      onProgress: (p, len) => {
        youFrac = p / len;
        const st = block.stats();
        el.querySelector('[data-cpm]').textContent = st.cpm;
        el.querySelector('[data-acc]').textContent = Math.round(st.acc);
      },
      onFinish: st => finish(st),
    });
    raf = requestAnimationFrame(loop);
  }

  function loop(now) {
    if (!alive) return;
    const t = now - goAt, dt = Math.min(100, now - last); last = now;
    scen.set(youFrac * text.length); scen.tick();
    racers.forEach(r => {
      if (r.you) place(r, youFrac);
      else if (r.ghost) {
        const i = t / 200, a = ghost.s[Math.floor(i)], b = ghost.s[Math.floor(i) + 1];
        const f = a === undefined ? 1 : b === undefined ? a : a + (b - a) * (i % 1);
        place(r, t >= ghost.ms ? 1 : f);
      } else {
        if (!r.done) {
          r.pos += (r.cpm / 60000) * dt * (1 + 0.18 * Math.sin(t / 650 + r.ph));
          if (r.pos >= text.length) { r.pos = text.length; r.done = t; }
        }
        place(r, r.pos / text.length);
      }
    });
    if (!finished) {
      const yp = youFrac * text.length;
      const pl = 1 + racers.filter(r => !r.you && !r.ghost && (r.done || r.pos > yp)).length;
      const pe = el.querySelector('[data-pl]'); if (pe && pe.textContent != pl) { pe.textContent = pl; pe.parentElement.classList.toggle('lead', pl === 1); }
    }
    racers.forEach((r, i) => { if (!r.you && !r.ghost && r.done && !r.badge) { r.badge = 1 + racers.filter(x => !x.ghost && x !== r && (x.done && x.done < r.done)).length; lanes[i].classList.add('fin'); lanes[i].dataset.place = r.badge; } });
    if (!finished && t / 200 >= samples.length) samples.push(Math.round(youFrac * 1000) / 1000);
    raf = requestAnimationFrame(loop);
  }

  function finish(st) {
    if (finished) return;
    finished = true;
    markDone();
    const ms = performance.now() - goAt;
    samples.push(1);
    activity();
    // місце: скільки ботів уже фінішували
    const ahead = racers.filter(r => !r.you && !r.ghost && r.done && r.done < ms).length;
    const pl = ahead + 1;
    const yl = lanes[racers.findIndex(r => r.you)]; if (yl) { yl.classList.add('fin'); yl.dataset.place = pl; }
    const acc = Math.round(st.acc);
    const stars = 1 + (acc >= 90 ? 1 : 0) + (pl === 1 ? 1 : 0);
    const before = raceStars();
    const rec = R().tracks[key] || { stars: 0, bestCpm: 0, bestMs: 0, place: 0 };
    const newRecord = !ghost || ms < ghost.ms;
    R().tracks[key] = { stars: Math.max(rec.stars, stars), bestCpm: Math.max(rec.bestCpm, st.cpm), bestMs: rec.bestMs ? Math.min(rec.bestMs, Math.round(ms)) : Math.round(ms), place: rec.place ? Math.min(rec.place, pl) : pl };
    if (newRecord) R().ghosts[key] = { ms: Math.round(ms), s: samples.slice(0, 1500) };
    R().races++;
    if (pl === 1) R().wins++;
    store.save();
    const after = raceStars();
    const unlocked = CARS.filter(c => !c.price && c.stars > before && c.stars <= after);
    const newColors = STAR_COLORS.filter(x => x.stars > before && x.stars <= after);
    checkAchievements();
    const sf = syncStarFuel();
    if (sf) timers.push(setTimeout(() => toast(`+${sf} ${fuelWord(sf)} бензину за зірочки`), 1600));
    sound(pl === 1 ? 'finish' : 'success');
    timers.push(setTimeout(() => showResult({ pl, acc, cpm: st.cpm, ms, stars, newRecord: newRecord && !!ghost, firstGhost: !ghost, unlocked, newColors }), 700));
  }

  function showResult(res) {
    if (!alive) return;
    const idx = TRACKS.indexOf(track);
    const next = TRACKS[idx + 1];
    const title = res.pl === 1 ? 'Перше місце!' : `${res.pl} місце`;
    host.innerHTML = `<div class="result card">
      <h2 tabindex="-1">${title}</h2>
      ${starRow(res.stars, true)}
      <ul class="res-why">
        <li class="on">${icon('flag')} Фініш</li>
        <li class="${res.acc >= 90 ? 'on' : ''}">${icon('target')} Точність від 90%</li>
        <li class="${res.pl === 1 ? 'on' : ''}">${icon('award')} Перше місце</li>
      </ul>
      <div class="res-nums"><span><b>${res.cpm}</b> знаків за хвилину</span><span><b>${res.acc}%</b> точність</span><span><b>${(res.ms / 1000).toFixed(1)} с</b> час</span></div>
      ${res.newRecord ? `<p class="res-note">${icon('sparkle')} Новий рекорд! Тепер «привид» їздитиме з твоїм найкращим часом.</p>` : res.firstGhost ? `<p class="res-note">${icon('sparkle')} Наступного разу з тобою поїде «привид» цього заїзду — спробуй його обігнати.</p>` : ''}
      ${res.unlocked.length ? `<p class="res-note unlock" data-unlock>У гаражі нова машинка: ${res.unlocked.map(c => esc(c.name)).join(', ')}!</p>` : ''}
      ${res.newColors.length ? `<p class="res-note unlock">${res.newColors.map(x => `<span class="sw-dot" style="background:${x.c}"></span>`).join('')} Новий колір: ${res.newColors.map(x => esc(x.name.toLowerCase())).join(', ')}!</p>` : ''}
      <div class="btn-row">
        <button class="btn primary" type="button" data-again>${icon('repeat')} Ще раз</button>
        ${next ? `<a class="btn" href="#/race/${next.id}">${icon('right')} ${esc(next.name)}</a>` : ''}
        <a class="btn" href="#/race">${icon('flag')} Усі траси</a>
        ${res.unlocked.length || res.newColors.length ? `<a class="btn soft" href="#/race/garage">${icon('car')} Гараж</a>` : ''}
      </div>
    </div>`;
    if (res.unlocked.length) host.querySelector('[data-unlock]').prepend(carEl(res.unlocked[0].id, color, 2, 'pcar mini'));
    host.querySelector('[data-again]').addEventListener('click', restart);
    host.querySelector('h2').focus();
    announce(`${title}. Зірочок: ${res.stars}. ${res.cpm} знаків за хвилину, точність ${res.acc}%.`);
  }

  function onResize() { setGx(); racers.forEach(r => { if (!r.you && !r.ghost && !goAt) place(r, 0); }); }
  addEventListener('resize', onResize);
  function cleanup() {
    alive = false;
    cancelAnimationFrame(raf);
    timers.forEach(clearTimeout);
    removeEventListener('resize', onResize);
    block && block.destroy();
  }
  return cleanup;
}
