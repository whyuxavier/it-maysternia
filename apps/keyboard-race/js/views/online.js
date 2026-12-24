// Онлайн-заїзд: з другом за кодом або з класом за кодом учителя.
import { store } from '../core/store.js';
import { icon, esc, sound, announce, toast } from '../core/ui.js';
import { createTypingBlock } from '../core/typing.js';
import { markDone, activity, raceStars, checkAchievements } from '../core/stats.js';
import { carEl, CARS, STAR_COLORS } from '../core/cars.js';
import { myCar, myColor, addFuel, fuelWord, syncStarFuel } from '../core/fuel.js';
import { vergeHTML, mountScenery, resetField } from '../core/scenery.js';
import { setLast } from '../core/nav.js';
import { openGarage, closeGarage } from './garage.js';
import * as net from '../../../rooms/online.js?v=3';

const reduced = () => store.data.settings.motion === 'reduce' || (store.data.settings.motion === 'system' && matchMedia('(prefers-reduced-motion: reduce)').matches);
const MAX_LANES = 6;

export function render(el, { parts, query }) {
  setLast('Онлайн-заїзд');
  let player = null, host = null, stopWait = null, race = null, alive = true, phase = '', lastKey = '';
  const opt = { lang: store.data.settings.typingLang, what: 'w1', dur: 60 };
  const code = (parts[0] || '').replace(/\D/g, '');
  start();
  return () => { alive = false; closeGarage(); stopWait && stopWait(); race && race.stop(); if (player) player.stop(); field(false); };

  function field(on) { document.body.classList.toggle('bg-field', on); if (!on) resetField(); }

  async function start() {
    if (code.length === 5) {
      const m = await net.Player.resume('keyboard', code);
      if (!alive) return;
      if (m) return attach(m);
    }
    const c = net.myClass();
    if (c && !code) return waitTeacher(c);
    showEntry(code);
  }

  /* ---------- гараж, поки чекаємо ---------- */
  function garageBtn() { return `<button class="btn" type="button" data-garage>${icon('car')} Гараж</button>`; }
  function bindGarage(root) { root.querySelector('[data-garage]')?.addEventListener('click', () => openGarage(() => { showMyCar(); sendCar(); })); }
  function showMyCar() { el.querySelector('[data-car]')?.replaceChildren(carEl(myCar().id, myColor(), 4)); }
  function sendCar() { player && player.setCar(myCar().id, myColor()).catch(e => { if (alive && !net.isGone(e)) toast(net.errText(e), { icon: 'warn' }); }); }

  /* ---------- вхід ---------- */
  function showEntry(pre = '', err = '') {
    phase = 'entry'; field(false); closeGarage();
    el.innerHTML = `<div class="page">
      <div class="page-head"><h1>Онлайн-заїзд</h1></div>
      <div class="field onl-name"><label for="onName">Твоє ім’я</label><input type="text" id="onName" maxlength="30" autocomplete="off" value="${esc(net.savedName())}"></div>
      <div class="onl-two">
        <form class="card" data-join>
          <h2>${icon('flag')} Маю код</h2>
          <p class="muted">Код заїзду від друга або код класу від учителя.</p>
          <input type="text" class="onl-code" inputmode="numeric" maxlength="7" autocomplete="off" aria-label="Код" placeholder="00000" value="${esc(pre)}">
          <button class="btn primary" type="submit">Увійти</button>
        </form>
        <form class="card" data-new>
          <h2>${icon('users')} Новий заїзд</h2>
          ${segs()}
          <button class="btn primary" type="submit">Створити</button>
        </form>
      </div>
      <p class="onl-err" role="alert">${esc(err)}</p>
    </div>`;
    bindSegs(el);
    const nameEl = el.querySelector('#onName'), codeEl = el.querySelector('.onl-code'), errEl = el.querySelector('.onl-err');
    codeEl.addEventListener('input', () => { codeEl.value = codeEl.value.replace(/\D/g, '').slice(0, 6); });
    const name = () => { const n = nameEl.value.trim(); if (!n) { errEl.textContent = 'Напиши своє ім’я.'; nameEl.focus(); return null; } net.saveName(n); return n; };
    const guard = async (form, fn) => { const b = form.querySelector('[type=submit]'); b.disabled = true; errEl.textContent = ''; try { await fn(); } catch (e) { if (alive && phase === 'entry') { b.disabled = false; errEl.textContent = net.errText(e); } } };
    el.querySelector('[data-join]').addEventListener('submit', e => {
      e.preventDefault();
      const n = name(); if (!n) return;
      const c = codeEl.value;
      if (c.length !== 5 && c.length !== 6) { errEl.textContent = 'Код заїзду — 5 цифр, код класу — 6.'; codeEl.focus(); return; }
      guard(e.target, async () => { if (c.length === 6) waitTeacher(await net.joinClass(c, n)); else await joinRace(c, n); });
    });
    el.querySelector('[data-new]').addEventListener('submit', e => {
      e.preventDefault();
      const n = name(); if (!n) return;
      guard(e.target, async () => {
        const r = await net.rpc('itm_race_create', { p_game: 'keyboard', p_cfg: await net.keyboardCfg(opt), p_class: null });
        net.hostKey(r.code, r.host);
        await joinRace(r.code, n);
      });
    });
    (nameEl.value ? codeEl : nameEl).focus();
  }
  function segs() {
    const seg = (k, list, v, lbl) => `<div class="field"><span class="lbl">${lbl}</span><div class="seg" role="group" aria-label="${lbl}">${list.map(([a, b]) => `<button type="button" data-o="${k}" data-v="${a}" aria-pressed="${String(a) === String(v)}">${b}</button>`).join('')}</div></div>`;
    return seg('lang', [['uk', 'Українська'], ['en', 'English']], opt.lang, 'Мова') + seg('what', net.KB_WHAT, opt.what, 'Що друкувати') + seg('dur', net.RACE_DUR, opt.dur, 'Час');
  }
  function bindSegs(root) {
    root.querySelectorAll('[data-o]').forEach(b => b.addEventListener('click', () => {
      opt[b.dataset.o] = b.dataset.o === 'dur' ? +b.dataset.v : b.dataset.v;
      root.querySelectorAll(`[data-o="${b.dataset.o}"]`).forEach(x => x.setAttribute('aria-pressed', String(x === b)));
    }));
  }

  /* ---------- клас: чекаємо на вчителя ---------- */
  function waitTeacher(c) {
    phase = 'class'; field(false);
    el.innerHTML = `<div class="page"><div class="card onl-wait">
      <span data-car></span><h1>${esc(c.cls)}</h1><p><b>${esc(c.name)}</b>, ти в класі. Заїзд почне вчитель.</p><p class="muted" data-other></p>
      <div class="btn-row">${garageBtn()}<a class="btn" href="#/race">${icon('flag')} Потренуватися</a><button class="btn ghost" type="button" data-out>Вийти з класу</button></div>
    </div></div>`;
    showMyCar(); bindGarage(el);
    el.querySelector('[data-out]').addEventListener('click', () => { stopWait && stopWait(); net.leaveClass(); showEntry(); });
    stopWait && stopWait();
    stopWait = net.waitClass(c.token, 'keyboard',
      (code, name) => joinRace(code, name).catch(e => { if (alive) { toast(net.errText(e), { icon: 'warn' }); setTimeout(() => alive && waitTeacher(c), 3000); } }),
      (j, other) => { const o = el.querySelector('[data-other]'); if (o) o.innerHTML = other ? `Учитель запустив іншу гру: <a href="${net.gameURL(other.game)}">${net.GAME_NAMES[other.game]}</a>` : ''; },
      () => showEntry('', 'Тебе прибрали з класу. Увійди ще раз.'));
  }

  /* ---------- заїзд ---------- */
  async function joinRace(c, name) {
    const p = make();
    const id = myCar().id, col = myColor();
    await p.join(c, name, id, col);
    player = p; begin();
    if (id !== myCar().id || col !== myColor()) sendCar(); // змінив машинку, поки входив
  }
  function attach(m) { player = make(); player.attach(m); begin(); }
  function make() { return new net.Player({ game: 'keyboard', onState: s => alive && onState(s), onLost: () => { if (!alive) return; race && race.stop(); race = null; player = null; const c = net.myClass(); if (c) waitTeacher(c); else showEntry('', 'Заїзд завершено.'); } }); }
  function begin() {
    lastKey = ''; phase = '';
    const k = net.hostKey(player.code);
    host = k ? new net.Host({ code: player.code, key: k }) : null;
    history.replaceState(null, '', '#/online/' + player.code);
  }
  async function leave() {
    race && race.stop(); race = null;
    const p = player; player = null; if (p) await p.leave();
    history.replaceState(null, '', '#/online');
    const c = net.myClass(); net.leaveClass();
    if (alive) showEntry(); if (c) toast('Ти вийшов із класу');
  }
  function hostDo(action, cfg) { return host.act(action, cfg).then(() => player && player.once()).catch(e => toast(net.errText(e), { icon: 'warn' })); }

  function onState(s) {
    const me = s.players.find(p => p.id === s.me);
    if (s.status === 'run' && me && me.in && !(race && race.round === s.round)) { closeGarage(); race && race.stop(); race = startRace(s); phase = 'race'; }
    if (race && race.round === s.round && s.status !== 'lobby') { race.state(s); if (s.status === 'end' && phase !== 'res') { phase = 'res'; race.end(s); } else if (phase === 'res') race.results(s); return; }
    if (race) { race.stop(); race = null; }
    lobby(s, me);
  }

  function lobby(s, me) {
    const late = s.status !== 'lobby';
    if (phase !== 'lobby') {
      phase = 'lobby'; field(false); lastKey = '';
      el.innerHTML = `<div class="page"><div class="page-head"><h1>Онлайн-заїзд</h1><button class="btn ghost" type="button" data-out>Вийти</button></div>
        <div class="card onl-lobby">
          ${s.cls ? '' : `<div class="onl-share"><div class="onl-big" aria-label="Код заїзду">${s.code}</div><button class="btn small" type="button" data-copy>${icon('upload')} Копіювати посилання</button></div>`}
          <p class="onl-msg" data-msg role="status"></p>
          <ul class="onl-list" data-list></ul>
          <div class="btn-row">${host ? `<button class="btn primary" type="button" data-go>${icon('flag')} На старт!</button>` : ''}${garageBtn()}</div>
        </div></div>`;
      el.querySelector('[data-out]').addEventListener('click', leave);
      el.querySelector('[data-copy]')?.addEventListener('click', async () => { const u = net.gameURL('keyboard', s.code); try { await navigator.clipboard.writeText(u); toast('Посилання скопійовано'); } catch (e) { toast(u, { duration: 9000 }); } });
      bindGarage(el);
      el.querySelector('[data-go]')?.addEventListener('click', () => hostDo('start'));
    }
    const n = s.players.filter(p => p.on).length;
    el.querySelector('[data-msg]').textContent = late ? 'Заїзд уже йде. Поїдеш у наступному.' : host ? (n < 2 ? 'Надішли код другові й чекай на нього тут.' : 'Усі готові? Тисни «На старт!»') : s.cls ? 'Чекаємо на старт від учителя.' : 'Чекаємо, поки друг дасть старт.';
    const go = el.querySelector('[data-go]'); if (go) go.disabled = n < 2 || late;
    const key = s.players.map(p => p.id + p.on + p.c + p.k).join();
    if (key !== lastKey) {
      if (lastKey && s.players.length > lastKey.split(',').length) sound('success');
      lastKey = key;
      const ul = el.querySelector('[data-list]'); ul.innerHTML = '';
      s.players.forEach(p => { const li = document.createElement('li'); if (!p.on) li.className = 'off'; if (p.id === s.me) li.classList.add('you'); li.appendChild(car(p, 2)); li.insertAdjacentHTML('beforeend', `<span>${esc(p.n)}</span>`); ul.appendChild(li); });
    }
  }
  function car(p, z) { return carEl(CARS.some(c => c.id === p.c) ? p.c : 'sedan', p.k, z); }

  function startRace(s0) {
    const text = s0.cfg.text, lang = s0.cfg.lang === 'en' ? 'en' : 'uk', round = s0.round, dur = s0.cfg.dur * 1000;
    let block = null, raf = 0, on = true, frac = 0, done = null, acc = 100, cpm = 0, cur = s0, shown = '', step = '', fin = false, gx = 0, left = '';
    const view = new Map(); // id → {pos, el, lane}
    field(true);
    el.innerHTML = `<div class="page race-page">
      <div class="race-head"><h1>Онлайн-заїзд</h1><button class="btn ghost small" type="button" data-out>Вийти</button>
        <span class="race-stats"><span class="pl-chip" title="Місце"><b data-pl>1</b>/<span data-of></span></span><span><b data-cpm>0</b> зн/хв</span><span><b data-acc>100</b>%</span></span></div>
      <div class="track onl-track${reduced() ? ' still' : ''}">${vergeHTML('top')}<div class="road"><div data-lanes></div></div>${vergeHTML('bot')}<div class="onl-time" role="timer" aria-label="Залишилось часу"><b data-left>${s0.cfg.dur}</b> с</div><div class="countdown" aria-live="assertive"></div></div>
      <div data-typing><div class="tb-preview">${esc(text.slice(0, 150))}…</div></div></div>`;
    const page = el.querySelector('.race-page'), lanes = el.querySelector('[data-lanes]'), cd = el.querySelector('.countdown'), hostEl = el.querySelector('[data-typing]');
    const scen = mountScenery(el.querySelector('.track'), reduced());
    const setGx = () => { gx = Math.max(0, Math.round((innerWidth - page.clientWidth) / 2)); page.style.setProperty('--gx', gx + 'px'); };
    setGx(); addEventListener('resize', setGx);
    el.querySelector('[data-out]').addEventListener('click', leave);
    player.mine = () => ({ pos: frac, st: { a: acc, c: cpm }, done });

    function pickLanes(s) {
      const r = net.ranking(s.players.slice(), 'keyboard'), me = r.find(p => p.id === s.me);
      const l = r.length <= MAX_LANES ? s.players.filter(p => p.in) : [me, ...r.filter(p => p !== me).slice(0, MAX_LANES - 1)];
      const ids = l.map(p => p.id).join();
      if (ids === shown) return;
      shown = ids; lanes.innerHTML = '';
      l.forEach(p => {
        const d = document.createElement('div'); d.className = 'lane' + (p.id === s.me ? ' you' : '');
        d.innerHTML = `<span class="lane-name">${esc(p.id === s.me ? 'Ти' : p.n)}</span><div class="runner"></div>`;
        d.querySelector('.runner').appendChild(car(p, 3)); lanes.appendChild(d);
        const v = view.get(p.id) || { pos: 0 }; v.lane = d; v.el = d.querySelector('.runner'); v.look = p.c + p.k; view.set(p.id, v);
      });
    }
    function state(s) {
      cur = s; pickLanes(s);
      s.players.forEach(p => { const v = view.get(p.id); if (v && v.look !== p.c + p.k) { v.look = p.c + p.k; v.el.replaceChildren(car(p, 3)); } });
      const r = net.ranking(s.players.map(p => p.id === s.me ? { ...p, p: Math.max(p.p, frac), d: p.d ?? done } : p), 'keyboard');
      const pl = r.findIndex(p => p.id === s.me) + 1, pe = el.querySelector('[data-pl]');
      if (pe) { pe.textContent = pl; pe.parentElement.classList.toggle('lead', pl === 1); el.querySelector('[data-of]').textContent = r.length; }
      r.forEach((p, i) => { const v = view.get(p.id); if (v && v.lane && p.d != null) { v.lane.classList.add('fin'); v.lane.dataset.place = i + 1; } });
    }
    // Місце на дорозі: перші знаки везуть далеко, далі — щораз менше, тож за край ніхто не виїде.
    // Коли час вийшов, лідер доїжджає до краю, решта — відповідно до набраного.
    function where(p) {
      const x = p.id === cur.me ? Math.max(frac, p.p) : p.p;
      if (cur.status === 'end') return x / Math.max(.0001, ...cur.players.filter(q => q.in).map(q => q.id === cur.me ? Math.max(frac, q.p) : q.p));
      return 1 - Math.exp(-x * text.length / (dur / 1000 * 2.6));
    }
    function timeUp() {
      fin = true; done = dur; cpm = Math.round(frac * text.length / dur * 60000);
      block.destroy(); block = null; markDone(); activity(); sound('finish');
      hostEl.innerHTML = '<div class="card onl-done"><h2>Час вийшов!</h2></div>';
      player.once().catch(() => {});
    }
    function loop() {
      if (!on) return;
      const t = player ? player.elapsed() : 0;
      if (!block && !fin) {
        const n = Math.ceil(-t / 1000), txt = t >= 0 ? 'Руш!' : n <= 3 ? String(n) : 'Готуйся';
        if (txt !== step) { step = txt; cd.textContent = txt; cd.classList.toggle('small', n > 3 && t < 0); cd.classList.remove('pop'); void cd.offsetWidth; cd.classList.add('pop'); if (n <= 3) sound(t >= 0 ? 'success' : 'key'); }
        if (t >= 0) { setTimeout(() => { if (on) cd.textContent = ''; }, 500); go(); }
      }
      const sec = String(Math.max(0, Math.ceil((dur - Math.max(0, t)) / 1000)));
      if (sec !== left && cur.status !== 'end') { left = sec; const e = el.querySelector('[data-left]'); if (e) { e.textContent = sec; e.parentElement.classList.toggle('hot', +sec <= 10); } }
      if (block && !fin && t >= dur) timeUp();
      cur.players.forEach(p => {
        const v = view.get(p.id); if (!v || !v.el.isConnected) return;
        v.pos += (where(p) - v.pos) * (p.id === cur.me && !fin ? .2 : .06);
        const w = v.lane.clientWidth - v.el.offsetLeft - v.el.offsetWidth - 58 - gx;
        v.el.style.transform = `translateX(${Math.max(0, v.pos) * Math.max(0, w)}px)`;
      });
      scen.set(frac * text.length); scen.tick();
      raf = requestAnimationFrame(loop);
    }
    function go() {
      hostEl.innerHTML = '';
      block = createTypingBlock(hostEl, { text, lang, stopOnError: true, stats: false, startLabel: 'Натисни тут і друкуй',
        onProgress: (p, len) => { if (!block || fin) return; frac = Math.min(p / len, .999); const st = block.stats(); cpm = st.cpm; acc = Math.round(st.acc); el.querySelector('[data-cpm]').textContent = cpm; el.querySelector('[data-acc]').textContent = acc; },
        onFinish: st => {
          if (fin) return;
          acc = Math.round(st.acc); cpm = st.cpm; fin = true;
          if (cur.status === 'end') return;
          frac = 1; done = Math.max(1, player.elapsed()); markDone(); activity(); sound('finish');
          hostEl.innerHTML = '<div class="card onl-done"><h2>Фініш!</h2><p class="muted">Чекаємо на інших…</p></div>';
          player.once().catch(() => {});
        } });
    }
    function end(s) {
      fin = true; if (block) block.destroy(); block = null; cd.textContent = '';
      const r = net.ranking(s.players.slice(), 'keyboard'), pl = r.findIndex(p => p.id === s.me) + 1;
      if (done != null && frac > 0 && acc >= 90 && r.length > 1) { const f = pl === 1 ? 3 : pl <= 3 ? 2 : 1; addFuel(f); toast(`+${f} ${fuelWord(f)} бензину за заїзд`, { icon: 'fuel' }); }
      // Призове місце — одна зірочка за заїзд: нею відкриваються машинки й кольори.
      let prize = '';
      if (pl <= 3 && frac > 0 && r.length > 1) {
        const was = raceStars(); store.data.race.online++; store.save(); syncStarFuel(); checkAchievements();
        const now = raceStars(), fresh = x => x.stars > was && x.stars <= now;
        const got = CARS.filter(x => !x.price && fresh(x)), paints = STAR_COLORS.filter(fresh);
        prize = `<p class="res-note unlock">${icon('star')} +1 зірочка за ${pl} місце</p>`
          + (got.length ? `<p class="res-note unlock">${icon('car')} У гаражі нова машинка: ${got.map(x => esc(x.name)).join(', ')}!</p>` : '')
          + (paints.length ? `<p class="res-note unlock">${paints.map(x => `<span class="sw-dot" style="background:${x.c}"></span>`).join('')} Новий колір: ${paints.map(x => esc(x.name.toLowerCase())).join(', ')}!</p>` : '');
      }
      if (pl === 1) sound('finish');
      hostEl.innerHTML = `<div class="result card"><h2 tabindex="-1">${pl === 1 ? 'Перше місце!' : pl + ' місце'}</h2>${prize}<ol class="onl-table" data-tab></ol>
        ${host ? `<div class="onl-again">${segs()}</div>` : ''}
        <div class="btn-row">${host ? `<button class="btn primary" type="button" data-again>${icon('repeat')} Ще раз</button>` : `<span class="muted">${s.cls ? 'Чекаємо, що далі скаже вчитель.' : 'Чекаємо, чи буде ще заїзд.'}</span>`}${garageBtn()}<button class="btn" type="button" data-out2>Вийти</button></div></div>`;
      if (host) { bindSegs(hostEl); hostEl.querySelector('[data-again]').addEventListener('click', async e => { e.currentTarget.disabled = true; hostDo('again', await net.keyboardCfg(opt)); }); }
      bindGarage(hostEl);
      hostEl.querySelector('[data-out2]').addEventListener('click', leave);
      results(s); hostEl.querySelector('h2').focus({ preventScroll: true });
      announce(`${pl} місце з ${r.length}`);
    }
    function results(s) {
      const t = hostEl.querySelector('[data-tab]'); if (!t) return;
      t.innerHTML = net.ranking(s.players.slice(), 'keyboard').map((p, i) => `<li class="${p.id === s.me ? 'you' : ''}"><b>${i + 1}</b><span>${esc(p.n)}</span><em>${net.chars(p, s.cfg)} зн</em><small>${p.s.c ? p.s.c + ' зн/хв · ' + p.s.a + '%' : ''}</small></li>`).join('');
    }
    state(s0); raf = requestAnimationFrame(loop);
    return { round, state, end, results, stop() { on = false; if (player) player.mine = () => ({}); cancelAnimationFrame(raf); removeEventListener('resize', setGx); block && block.destroy(); } };
  }
}
