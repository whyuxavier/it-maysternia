// Перегони: вибір траси, заїзд із ботами й «привидом» рекорду, гараж.
import { store } from '../core/store.js';
import { icon, esc, sound, announce } from '../core/ui.js';
import { createTypingBlock } from '../core/typing.js';
import { checkAchievements, totalStars, activity } from '../core/stats.js';
import { TRACKS, GROUPS, RIVALS, BOTS, RECORD_KINDS, RECORD_SEC } from '../content/tracks.js';
import { CARS, COLORS, carById, carEl } from '../core/cars.js';
import { setLast } from '../core/nav.js';

const R = () => store.data.race;
const lang = () => store.data.settings.typingLang;
const tKey = (l, id) => `${l}:${id}`;
const reduced = () => store.data.settings.motion === 'reduce' || (store.data.settings.motion === 'system' && matchMedia('(prefers-reduced-motion: reduce)').matches);
const starRow = (n, big = false) => `<span class="star-row${big ? ' big' : ''}" role="img" aria-label="${n} з 3 зірочок">${[0, 1, 2].map(i => `<span class="st${i < n ? ' on' : ''}">${icon('star')}</span>`).join('')}</span>`;
const myCar = () => { const c = carById(R().car); return totalStars() >= c.stars ? c : CARS[0]; };

export function render(el, { parts }) {
  if (parts[0] === 'garage') return renderGarage(el);
  const rk = parts[0] === 'record' && RECORD_KINDS.find(x => x.id === parts[1]);
  const t = rk || TRACKS.find(x => x.id === parts[0]);
  if (t) {
    let stop = null;
    const start = () => { stop && stop(); stop = rk ? renderRecord(el, rk, start) : renderRace(el, t, start); };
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
      <div><h1>Перегони</h1><p>Друкуй правильно — і твоя машинка мчить уперед. Обжени суперників і власний рекорд.</p></div>
      <a class="garage-btn" href="#/race/garage"><span data-car></span><span><b>Гараж</b><small>${icon('star')} ${stars}</small></span></a>
    </div>
    <div class="race-opts">
      <div class="field"><span class="lbl">Мова</span><div class="seg" role="group" aria-label="Мова">
        <button type="button" data-lang="uk" aria-pressed="${l === 'uk'}">Українська</button>
        <button type="button" data-lang="en" aria-pressed="${l === 'en'}">English</button></div></div>
      <div class="field"><span class="lbl">Суперники</span><div class="seg" role="group" aria-label="Суперники">
        ${RIVALS.map(r => `<button type="button" data-rival="${r.id}" aria-pressed="${R().rival === r.id}">${r.name}</button>`).join('')}</div></div>
    </div>
    <section class="record-card">
      <div><h2>${icon('clock')} Рекорд за ${RECORD_SEC} секунд</h2><p>Текст не закінчується — скільки встигнеш надрукувати?</p></div>
      <div class="rec-btns">${RECORD_KINDS.map(k => {
        const r = R().records[tKey(l, k.id)];
        return `<a class="rec-btn" href="#/race/record/${k.id}"><b>${k.name}</b><small>${r ? `Рекорд: ${r.chars} знаків` : 'Спробуй!'}</small></a>`;
      }).join('')}</div>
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
  el.querySelector('[data-car]').appendChild(carEl(myCar().id, R().color, 3));
  el.querySelectorAll('[data-lang]').forEach(b => b.addEventListener('click', () => { store.data.settings.typingLang = b.dataset.lang; store.save(); renderList(el); }));
  el.querySelectorAll('[data-rival]').forEach(b => b.addEventListener('click', () => { R().rival = b.dataset.rival; store.save(); renderList(el); }));
}

/* ---------- гараж ---------- */
function renderGarage(el) {
  setLast('Гараж');
  const stars = totalStars();
  const cur = myCar();
  el.innerHTML = `<div class="page">
    <a class="back" href="#/race">${icon('left')} Перегони</a>
    <div class="page-head"><div><h1>Гараж</h1><p>Збирай зірочки в перегонах і уроках — і відкривай нові машинки.</p></div>
      <span class="pill amber">${icon('star')} ${stars} зірочок</span></div>
    <div class="garage-show card"><div data-preview></div><b>${esc(cur.name)}</b></div>
    <h2>Машинки</h2>
    <div class="car-grid">${CARS.map(c => {
      const open = stars >= c.stars;
      return `<button type="button" class="car-card${c.id === cur.id ? ' sel' : ''}${open ? '' : ' locked'}" data-car="${c.id}" ${open ? '' : 'disabled'} aria-pressed="${c.id === cur.id}">
        <span class="cc-art"></span><span class="cc-name">${esc(c.name)}</span>
        ${open ? '' : `<span class="cc-lock">${icon('lock')} ${icon('star')} ${c.stars}</span>`}</button>`;
    }).join('')}</div>
    <h2>Колір</h2>
    ${cur.paintable ? `<div class="swatches">${COLORS.map(c => `<button type="button" class="sw${c === R().color ? ' sel' : ''}" data-color="${c}" style="background:${c}" aria-label="Колір ${c}" aria-pressed="${c === R().color}"></button>`).join('')}</div>`
      : `<p class="muted">У машинки «${esc(cur.name)}» свій фірмовий колір.</p>`}
  </div>`;
  el.querySelector('[data-preview]').appendChild(carEl(cur.id, R().color, 7));
  el.querySelectorAll('.car-card').forEach(b => b.querySelector('.cc-art').appendChild(carEl(b.dataset.car, R().color, 3)));
  el.querySelectorAll('.car-card:not([disabled])').forEach(b => b.addEventListener('click', () => { R().car = b.dataset.car; store.save(); sound('key'); renderGarage(el); }));
  el.querySelectorAll('[data-color]').forEach(b => b.addEventListener('click', () => { R().color = b.dataset.color; store.save(); sound('key'); renderGarage(el); }));
}

/* ---------- заїзд ---------- */
function renderRace(el, track, restart) {
  setLast(`Перегони: ${track.name}`);
  const l = lang();
  const key = tKey(l, track.id);
  const rival = RIVALS.find(r => r.id === R().rival) || RIVALS[1];
  const text = track.gen(l);
  const ghost = R().ghosts[key];
  const car = myCar();
  const racers = [
    { name: 'Ти', you: true, car: car.id, color: R().color },
    ...BOTS.map(b => ({ name: b.name, car: b.car, color: b.color, cpm: track.bot * b.k * rival.k, pos: 0, ph: Math.random() * 6, done: 0 })),
  ];
  if (ghost) racers.push({ name: 'Рекорд', ghost: true, car: car.id, color: R().color });

  el.innerHTML = `<div class="page race-page">
    <div class="race-head">
      <a class="back" href="#/race">${icon('left')} Траси</a>
      <h1>${esc(track.name)}</h1>
      <span class="pill">${esc(track.what)}</span>
      <span class="race-stats"><span><b data-cpm>0</b> зн/хв</span><span><b data-acc>100</b>%</span></span>
    </div>
    <div class="track${reduced() ? ' still' : ''}">
      ${racers.map((r, i) => `<div class="lane${r.you ? ' you' : ''}${r.ghost ? ' ghost' : ''}" data-lane="${i}"><span class="lane-name">${esc(r.name)}</span><div class="runner"></div></div>`).join('')}
      <div class="finish" aria-hidden="true"></div>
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
  let block = null, raf = 0, goAt = 0, last = 0, youFrac = 0, finished = false, samples = [], timers = [], alive = true;

  function place(r, frac) {
    const ln = r.el.parentElement;
    const w = ln.clientWidth - r.el.offsetLeft - r.el.offsetWidth - 48;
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
      text, lang: l, stopOnError: true, hands: false, stats: false, countChars: true,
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
    if (!finished && t / 200 >= samples.length) samples.push(Math.round(youFrac * 1000) / 1000);
    raf = requestAnimationFrame(loop);
  }

  function finish(st) {
    if (finished) return;
    finished = true;
    const ms = performance.now() - goAt;
    samples.push(1);
    activity();
    // місце: скільки ботів уже фінішували
    const ahead = racers.filter(r => !r.you && !r.ghost && r.done && r.done < ms).length;
    const pl = ahead + 1;
    const acc = Math.round(st.acc);
    const stars = 1 + (acc >= 90 ? 1 : 0) + (pl === 1 ? 1 : 0);
    const before = totalStars();
    const rec = R().tracks[key] || { stars: 0, bestCpm: 0, bestMs: 0, place: 0 };
    const newRecord = !ghost || ms < ghost.ms;
    R().tracks[key] = { stars: Math.max(rec.stars, stars), bestCpm: Math.max(rec.bestCpm, st.cpm), bestMs: rec.bestMs ? Math.min(rec.bestMs, Math.round(ms)) : Math.round(ms), place: rec.place ? Math.min(rec.place, pl) : pl };
    if (newRecord) R().ghosts[key] = { ms: Math.round(ms), s: samples.slice(0, 1500) };
    R().races++;
    if (pl === 1) R().wins++;
    store.save();
    const after = totalStars();
    const unlocked = CARS.filter(c => c.stars > before && c.stars <= after);
    checkAchievements();
    sound(pl === 1 ? 'finish' : 'success');
    timers.push(setTimeout(() => showResult({ pl, acc, cpm: st.cpm, ms, stars, newRecord: newRecord && !!ghost, firstGhost: !ghost, unlocked }), 700));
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
      <div class="btn-row">
        <button class="btn primary" type="button" data-again>${icon('repeat')} Ще раз</button>
        ${next ? `<a class="btn" href="#/race/${next.id}">${icon('right')} ${esc(next.name)}</a>` : ''}
        <a class="btn" href="#/race">${icon('flag')} Усі траси</a>
        ${res.unlocked.length ? `<a class="btn soft" href="#/race/garage">${icon('car')} Гараж</a>` : ''}
      </div>
    </div>`;
    if (res.unlocked.length) host.querySelector('[data-unlock]').prepend(carEl(res.unlocked[0].id, R().color, 2, 'pcar mini'));
    host.querySelector('[data-again]').addEventListener('click', restart);
    host.querySelector('h2').focus();
    announce(`${title}. Зірочок: ${res.stars}. ${res.cpm} знаків за хвилину, точність ${res.acc}%.`);
  }

  function onResize() { racers.forEach(r => { if (!r.you && !r.ghost && !goAt) place(r, 0); }); }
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

/* ---------- режим рекорду: 60 секунд ---------- */
function renderRecord(el, kind, restart) {
  setLast(`Рекорд: ${kind.name}`);
  const l = lang();
  const key = tKey(l, kind.id);
  const best = R().records[key];
  const car = myCar();
  const racers = [{ name: 'Ти', you: true, car: car.id, color: R().color }];
  if (best) racers.push({ name: 'Рекорд', ghost: true, car: car.id, color: R().color });
  // масштаб траси: трохи далі за рекорд, щоб було куди їхати
  const scale = Math.max(120, (best?.chars || 0) * 1.15);
  const text = kind.gen(l);

  el.innerHTML = `<div class="page race-page">
    <div class="race-head">
      <a class="back" href="#/race">${icon('left')} Траси</a>
      <h1>Рекорд: ${esc(kind.name)}</h1>
      <span class="race-stats"><span><b data-left>${RECORD_SEC}</b> с</span><span><b data-n>0</b> знаків</span><span><b data-acc>100</b>%</span></span>
    </div>
    <div class="track${reduced() ? ' still' : ''}">
      ${racers.map((r, i) => `<div class="lane${r.you ? ' you' : ''}${r.ghost ? ' ghost' : ''}"><span class="lane-name">${esc(r.name)}</span><div class="runner"></div></div>`).join('')}
      <div class="countdown" aria-live="assertive"></div>
    </div>
    <div data-typing><div class="tb-preview">${esc(text.slice(0, 120))}…</div></div>
  </div>`;
  el.querySelectorAll('.lane').forEach((ln, i) => { racers[i].el = ln.querySelector('.runner'); racers[i].el.appendChild(carEl(racers[i].car, racers[i].color, 3)); });
  const cd = el.querySelector('.countdown'), host = el.querySelector('[data-typing]');
  let block = null, raf = 0, goAt = 0, typed = 0, finished = false, samples = [], timers = [], alive = true;

  function place(r, chars) {
    const ln = r.el.parentElement;
    const w = ln.clientWidth - r.el.offsetLeft - r.el.offsetWidth - 20;
    r.el.style.transform = `translateX(${Math.min(1, chars / scale) * Math.max(0, w)}px)`;
  }
  racers.forEach(r => place(r, 0));
  ['3', '2', '1', 'Руш!'].forEach((s, i) => timers.push(setTimeout(() => {
    if (!alive) return;
    cd.textContent = s; cd.classList.remove('pop'); void cd.offsetWidth; cd.classList.add('pop');
    sound(i < 3 ? 'key' : 'success');
    if (i === 3) go();
  }, 300 + i * 700)));
  timers.push(setTimeout(() => { if (alive) cd.textContent = ''; }, 300 + 4 * 700 + 300));

  function go() {
    goAt = performance.now();
    host.innerHTML = '';
    block = createTypingBlock(host, {
      text, lang: l, stopOnError: true, hands: false, stats: false, countChars: true,
      startLabel: 'Натисни тут і друкуй',
      extend: () => ' ' + kind.gen(l),
      onProgress: p => {
        typed = p;
        el.querySelector('[data-n]').textContent = p;
        el.querySelector('[data-acc]').textContent = Math.round(block.stats().acc);
      },
      onFinish: st => finish(st),
    });
    timers.push(setTimeout(() => block && block.finish(), RECORD_SEC * 1000));
    raf = requestAnimationFrame(loop);
  }
  function loop(now) {
    if (!alive) return;
    const t = now - goAt;
    el.querySelector('[data-left]').textContent = Math.max(0, Math.ceil(RECORD_SEC - t / 1000));
    racers.forEach(r => {
      if (r.you) place(r, typed);
      else {
        const i = t / 200, a = best.s[Math.floor(i)], b = best.s[Math.floor(i) + 1];
        place(r, a === undefined ? best.chars : b === undefined ? a : a + (b - a) * (i % 1));
      }
    });
    if (!finished && t / 200 >= samples.length) samples.push(typed);
    raf = requestAnimationFrame(loop);
  }
  function finish(st) {
    if (finished) return;
    finished = true;
    activity();
    const chars = typed, acc = Math.round(st.acc);
    const isRec = !best || chars > best.chars;
    if (isRec && chars > 0) R().records[key] = { chars, acc, s: samples.slice(0, 400) };
    R().races++;
    store.save();
    checkAchievements();
    sound(isRec ? 'finish' : 'success');
    timers.push(setTimeout(() => {
      if (!alive) return;
      host.innerHTML = `<div class="result card">
        <h2 tabindex="-1">${isRec ? 'Новий рекорд!' : 'Час вийшов!'}</h2>
        <div class="res-nums"><span><b>${chars}</b> знаків за ${RECORD_SEC} с</span><span><b>${acc}%</b> точність</span>${best ? `<span><b>${Math.max(best.chars, chars)}</b> твій рекорд</span>` : ''}</div>
        <p class="res-note">${isRec ? (best ? `На ${chars - best.chars} знаків більше, ніж минулого разу!` : 'Тепер з тобою їздитиме «привид» цього рекорду.') : `До рекорду не вистачило ${best.chars - chars} знаків. Спробуй ще!`}</p>
        <div class="btn-row">
          <button class="btn primary" type="button" data-again>${icon('repeat')} Ще раз</button>
          ${RECORD_KINDS.filter(k => k !== kind).map(k => `<a class="btn" href="#/race/record/${k.id}">${icon('clock')} ${k.name}</a>`).join('')}
          <a class="btn" href="#/race">${icon('flag')} Усі траси</a>
        </div>
      </div>`;
      host.querySelector('[data-again]').addEventListener('click', restart);
      host.querySelector('h2').focus();
      announce(`${chars} знаків за ${RECORD_SEC} секунд, точність ${acc}%.`);
    }, 500));
  }
  return () => { alive = false; cancelAnimationFrame(raf); timers.forEach(clearTimeout); block && block.destroy(); };
}
