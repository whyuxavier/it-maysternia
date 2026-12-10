// Швидкість друку = заїзд на час: налаштування, тест на трасі з суперниками й привидом рекорду, результати, каністри.
import { store } from '../core/store.js';
import { icon, esc, fmtTime, announce, sound } from '../core/ui.js';
import { createTypingBlock } from '../core/typing.js';
import { generate, generateAdaptive } from '../core/generate.js';
import { weakChars, checkAchievements, markDone } from '../core/stats.js';
import { LANG_NAMES } from '../core/layouts.js';
import { setLast } from '../core/nav.js';
import { nextLessonIndex } from './home.js';
import { RIVALS, BOTS } from '../content/tracks.js';
import { carEl } from '../core/cars.js';
import { myCar, myColor, addFuel, fuel, fuelWord } from '../core/fuel.js';
import { vergeHTML, mountScenery } from '../core/scenery.js';

// Базова швидкість ботів (зн/хв), поки немає власного рекорду.
const BOT_BASE = { beginner: 70, intermediate: 100, advanced: 130, custom: 70 };
const reduced = () => store.data.settings.motion === 'reduce' || (store.data.settings.motion === 'system' && matchMedia('(prefers-reduced-motion: reduce)').matches);
const ghostKey = (lang, cfg, dur) => `${lang}:${cfg.mode}_${cfg.level}_${dur}`;

const MODES = { chars: 'Символи', words: 'Слова', sentences: 'Речення', text: 'Текст' };
const LEVELS = { beginner: 'Початковий', intermediate: 'Середній', advanced: 'Складний', custom: 'Свій' };
const DURATIONS = [[30, '30 с'], [60, '1 хв'], [120, '2 хв'], [300, '5 хв'], [0, 'Без обмеження']];

function defaultCfg() {
  return { lang: store.data.settings.typingLang, mode: 'words', level: 'beginner', duration: 60, caps: false, punct: false, numbers: false, order: 'random', custom: '' };
}
function getCfg() {
  const c = { ...defaultCfg(), ...(store.data.settings.speedCfg || {}) };
  if (!MODES[c.mode]) c.mode = 'words';
  if (!LEVELS[c.level]) c.level = 'beginner';
  if (!DURATIONS.some(d => d[0] === c.duration)) c.duration = 60;
  if (!['uk', 'en'].includes(c.lang)) c.lang = 'uk';
  return c;
}

export function render(el, { query }) {
  let cfg = getCfg();
  let block = null, stopRace = null;
  setLast('Швидкість друку');
  if (query.weak) return startTest({ weak: true, lang: query.lang === 'en' ? 'en' : query.lang === 'uk' ? 'uk' : cfg.lang });
  showConfig();
  return () => { stopRace && stopRace(); block && block.destroy(); };

  function seg(name, opts, value) {
    return `<div class="seg" role="group" aria-label="${esc(name)}">${opts.map(([v, l]) => `<button type="button" data-k="${name}" data-v="${v}" aria-pressed="${String(v) === String(value)}">${esc(l)}</button>`).join('')}</div>`;
  }

  function showConfig() {
    stopRace && stopRace(); stopRace = null;
    if (block) { block.destroy(); block = null; }
    const weak = weakChars(cfg.lang, 5);
    const rec = store.data.records[cfg.lang];
    const hist = store.data.speed.filter(r => r.lang === cfg.lang).slice(-5).reverse();
    el.innerHTML = `<div class="page">
      <div class="page-head"><div><h1>Швидкість друку</h1><p>Заїзд на час: обери, що друкувати, і змагайся із суперниками та власним рекордом. Таймер почнеться з першого натискання. За кожен заїзд — каністри бензину для гаража.</p></div>
      <div class="balance">${rec ? `<span class="record">${icon('award')} Рекорд: ${rec.wpm} сл/хв · ${rec.acc}%</span>` : ''}<a class="fuel-pill" href="#/race/garage" title="Гараж">${icon('fuel')} ${fuel()} ${fuelWord(fuel())}</a></div></div>
      <div class="card">
        <div class="cfg-grid">
          <div class="field"><span class="lbl">Мова</span>${seg('lang', [['uk', 'Українська'], ['en', 'English']], cfg.lang)}</div>
          <div class="field"><span class="lbl">Що друкувати</span>${seg('mode', Object.entries(MODES), cfg.mode)}</div>
          <div class="field"><span class="lbl">Рівень</span>${seg('level', Object.entries(LEVELS), cfg.level)}</div>
          <div class="field"><span class="lbl">Тривалість</span>${seg('duration', DURATIONS, cfg.duration)}</div>
          <div class="field"><span class="lbl">Суперники</span>${seg('rival', RIVALS.map(r => [r.id, r.name]), store.data.race.rival)}</div>
          <div class="field" ${cfg.level === 'custom' ? '' : 'hidden'} data-custom>
            <label for="customLetters">Літери чи знаки для тренування</label>
            <input type="text" id="customLetters" value="${esc(cfg.custom)}" placeholder="${cfg.lang === 'uk' ? 'наприклад: ж ї ґ' : 'e.g.: q z x'}" maxlength="30" autocomplete="off">
            <small>Вправи міститимуть слова з цими літерами.</small>
          </div>
          <div class="field"><span class="lbl">Додатково</span>
            <label class="chk"><input type="checkbox" data-opt="caps" ${cfg.caps ? 'checked' : ''}> Великі літери</label>
            <label class="chk"><input type="checkbox" data-opt="punct" ${cfg.punct ? 'checked' : ''}> Розділові знаки</label>
            <label class="chk"><input type="checkbox" data-opt="numbers" ${cfg.numbers ? 'checked' : ''}> Цифри</label>
          </div>
          <div class="field"><span class="lbl">Порядок вправ</span>${seg('order', [['random', 'Випадковий'], ['seq', 'По черзі']], cfg.order)}</div>
        </div>
        <div class="btn-row" style="margin-top:1.4rem">
          <button class="btn primary" type="button" data-start>${icon('play')} На старт!</button>
          ${(() => { const g = cfg.duration && store.data.race.records[ghostKey(cfg.lang, cfg, cfg.duration)]; return g ? `<span class="muted">${icon('award')} Рекорд цього заїзду: ${g.chars} знаків — з тобою поїде його привид</span>` : ''; })()}
        </div>
      </div>
      <div class="section">
        <div class="card">
          <h3>Тренування слабких символів</h3>
          ${weak.length ? `<p class="muted">Найчастіше помилки в цих символах. Вправа складена саме з них.</p>
            <div class="weak-list" style="margin-bottom:1rem">${weak.map(w => `<span class="weak-ch"><b>${esc(w.c)}</b><span>${Math.round(w.rate * 100)}% помилок</span></span>`).join('')}</div>
            <button class="btn soft" type="button" data-weak>${icon('target')} Тренувати слабкі символи</button>`
          : `<p class="muted">Поки що недостатньо даних. Пройдіть кілька тестів — і тут з’явиться персональна вправа.</p>`}
        </div>
        <div class="card">
          <h3>Останні результати · ${LANG_NAMES[cfg.lang]}</h3>
          ${hist.length ? `<table class="t"><thead><tr><th>Дата</th><th>сл/хв</th><th>зн/хв</th><th>Точність</th></tr></thead><tbody>
            ${hist.map(r => `<tr><td>${new Date(r.at).toLocaleDateString('uk-UA')}</td><td>${r.wpm}</td><td>${r.cpm}</td><td>${r.acc}%</td></tr>`).join('')}</tbody></table>`
          : '<p class="muted">Ще немає результатів.</p>'}
        </div>
      </div>
    </div>`;
    el.querySelectorAll('[data-k]').forEach(b => b.addEventListener('click', () => {
      const k = b.dataset.k; let v = b.dataset.v;
      if (k === 'duration') v = Number(v);
      if (k === 'rival') store.data.race.rival = v; else cfg[k] = v;
      if (k === 'lang') { store.data.settings.typingLang = v; dispatchEvent(new Event('ka:lang')); }
      if (k === 'level' && v === 'custom' && !cfg.custom) cfg.custom = '';
      saveCfg();
      const focusKey = `[data-k="${k}"][data-v="${b.dataset.v}"]`;
      showConfig();
      el.querySelector(focusKey)?.focus();
    }));
    el.querySelectorAll('[data-opt]').forEach(c => c.addEventListener('change', () => { cfg[c.dataset.opt] = c.checked; saveCfg(); }));
    el.querySelector('#customLetters')?.addEventListener('input', e => { cfg.custom = e.target.value; saveCfg(); });
    el.querySelector('[data-start]').addEventListener('click', () => {
      if (cfg.level === 'custom' && !cfg.custom.replace(/\s/g, '')) { el.querySelector('#customLetters').focus(); announce('Введіть літери для тренування'); return; }
      startTest({});
    });
    el.querySelector('[data-weak]')?.addEventListener('click', () => startTest({ weak: true, lang: cfg.lang }));
  }
  function saveCfg() { store.data.settings.speedCfg = { ...cfg }; store.save(); }

  function startTest({ weak = false, lang = cfg.lang, chars = null }) {
    const testLang = weak ? lang : cfg.lang;
    const weakSet = weak ? (chars && chars.length ? chars : weakChars(testLang, 5).map(w => w.c)) : [];
    const duration = weak ? 0 : cfg.duration;
    const unlimitedSize = { chars: 120, words: 220, sentences: 260, text: 0 }[cfg.mode];
    const approx = duration ? Math.max(300, duration * 9) : unlimitedSize;
    const text = weak ? generateAdaptive(testLang, weakSet, 260) : generate(cfg, approx);
    const extend = duration ? () => ' ' + generate({ ...cfg, order: 'random' }, 300) : null;
    const title = weak ? `Тренування слабких символів: ${weakSet.join(' ') || 'загальне'}` : `${MODES[cfg.mode]} · ${LEVELS[cfg.level]} · ${duration ? DURATIONS.find(d => d[0] === duration)[1] : 'без обмеження'}`;
    el.innerHTML = `<div class="page">
      <div class="lesson-bar">
        <button class="btn ghost small" type="button" data-back aria-label="Змінити налаштування" title="Змінити налаштування">${icon('left')}<span class="lbl">Змінити налаштування</span></button>
        <h1 class="lesson-bar-title">${weak ? 'Слабкі символи' : 'Заїзд на швидкість'}</h1>
        <span class="pill green">${LANG_NAMES[testLang]}</span>
        <span class="muted lesson-bar-note" title="${esc(title)}">${esc(title)}</span>
        <button class="btn small" type="button" data-restart aria-label="Почати заново" title="Почати заново">${icon('repeat')}<span class="lbl">Почати заново</span></button>
        <button class="btn ghost small" type="button" data-stop>Завершити</button>
      </div>
      <div class="speed-track" data-track></div>
      <div data-host></div>
    </div>`;
    el.querySelector('[data-back]').addEventListener('click', () => { showConfig(); window.scrollTo(0, 0); });
    el.querySelector('[data-restart]').addEventListener('click', () => startTest({ weak, lang, chars }));
    el.querySelector('[data-stop]').addEventListener('click', () => block && block.finish());
    stopRace && stopRace();
    const gk = !weak && duration ? ghostKey(testLang, cfg, duration) : null;
    const race = startRace(el.querySelector('[data-track]'), { lang: testLang, level: weak ? 'beginner' : cfg.level, duration, len: text.length, gk });
    stopRace = race.stop;
    block = createTypingBlock(el.querySelector('[data-host]'), {
      text, lang: testLang, timeLimit: duration, extend, stopOnError: false, stats: 'full', anchor: el.querySelector('.lesson-bar'),
      onProgress: () => race.progress(block.stats().correct),
      onFinish: (st, info) => { const r = race.finish(st.correct); showResults(st, info, { weak, lang: testLang, title, chars: weakSet, race: r }); },
    });
  }

  // Траса над полем друку: ти, два боти й привид рекорду (для заїздів на час).
  function startRace(host, { lang, level, duration, len, gk }) {
    const R = store.data.race;
    const rival = RIVALS.find(r => r.id === R.rival) || RIVALS[1];
    const base = Math.min(450, Math.max(40, store.data.records[lang]?.cpm || BOT_BASE[level] || 70));
    const ghost = gk ? R.records[gk] : null;
    const car = myCar(), color = myColor();
    const racers = [
      { name: 'Ти', you: true, car: car.id, color, chars: 0 },
      ...BOTS.map(b => ({ name: b.name, car: b.car, color: b.color, cpm: base * b.k * rival.k, chars: 0, ph: Math.random() * 6, done: 0 })),
    ];
    if (ghost) racers.push({ name: 'Рекорд', ghost: true, car: car.id, color, chars: 0 });
    const timed = duration > 0;
    // довжина траси: щоб до кінця часу ніхто не врізався у фініш
    const scale = timed ? Math.max(60, (ghost?.chars || 0) * 1.12, ...racers.filter(r => r.cpm).map(r => r.cpm * duration / 60 * 1.25)) : len;
    const still = reduced();
    host.innerHTML = `<div class="track compact${still ? ' still' : ''}">
      ${vergeHTML('top')}<div class="road">
      ${racers.map(r => `<div class="lane${r.you ? ' you' : ''}${r.ghost ? ' ghost' : ''}"><span class="lane-name">${esc(r.name)}</span><div class="runner"></div></div>`).join('')}
      ${timed ? '' : '<div class="finish" aria-hidden="true"></div>'}</div>${vergeHTML('bot')}
    </div>`;
    host.querySelectorAll('.lane').forEach((ln, i) => { racers[i].el = ln.querySelector('.runner'); racers[i].el.appendChild(carEl(racers[i].car, racers[i].color, 2)); });
    const scen = mountScenery(host.querySelector('.track'), still);
    let t0 = 0, last = 0, raf = 0, alive = true, you = 0, ended = false;
    const samples = [];
    // На час: доїхав до краю — машинка відкочується назад і мчить знову (що швидше друкуєш, то частіше).
    const BACK = 0.35;
    const place = r => {
      const w = r.el.parentElement.clientWidth - r.el.offsetLeft - r.el.offsetWidth - (timed ? 14 : 40);
      let p = r.chars / scale - (r.back || 0);
      if (timed && p >= 1) {
        r.back = (r.back || 0) + BACK; p -= BACK; r.laps = (r.laps || 0) + 1;
        r.el.classList.add('bounce');
        clearTimeout(r.bt); r.bt = setTimeout(() => r.el.classList.remove('bounce'), 560);
        const nm = r.el.parentElement.querySelector('.lane-name');
        if (nm) nm.textContent = `${r.name} · коло ${r.laps + 1}`;
        if (r.you) sound('success');
      }
      r.el.style.transform = `translateX(${Math.min(1, Math.max(0, p)) * Math.max(0, w)}px)`;
    };
    racers.forEach(place);
    function loop(now) {
      if (!alive) return;
      const t = now - t0, dt = Math.min(100, now - last); last = now;
      racers.forEach(r => {
        if (r.you) r.chars = you;
        else if (r.ghost) { const i = t / 500, a = ghost.s[Math.floor(i)], b = ghost.s[Math.floor(i) + 1]; r.chars = a === undefined ? ghost.chars : b === undefined ? a : a + (b - a) * (i % 1); }
        else if (!r.done) {
          r.chars += (r.cpm / 60000) * dt * (1 + 0.18 * Math.sin(t / 650 + r.ph));
          if (!timed && r.chars >= len) { r.chars = len; r.done = t; }
        }
        place(r);
      });
      scen.set(you); scen.tick();
      if (t / 500 >= samples.length) samples.push(you);
      raf = requestAnimationFrame(loop);
    }
    const onResize = () => racers.forEach(place);
    addEventListener('resize', onResize);
    const stop = () => { alive = false; cancelAnimationFrame(raf); removeEventListener('resize', onResize); };
    return {
      stop,
      progress(c) { you = c; if (!t0) { t0 = last = performance.now(); raf = requestAnimationFrame(loop); } },
      finish(c) {
        if (ended) return null;
        ended = true; you = c;
        const ms = t0 ? performance.now() - t0 : 0;
        stop();
        racers.forEach(r => { if (r.you) r.chars = timed ? c : len; place(r); });
        if (!t0) return null;
        // місце: на час — хто проїхав більше; до фінішу — хто фінішував раніше
        const bots = racers.filter(r => !r.you && !r.ghost);
        const ahead = timed ? bots.filter(r => r.chars > c).length : bots.filter(r => r.done && r.done < ms).length;
        let newRec = false;
        if (gk && c > 0 && (!ghost || c > ghost.chars)) { samples.push(c); R.records[gk] = { chars: c, acc: 0, s: samples.slice(0, 800) }; newRec = true; }
        const pl = ahead + 1;
        R.races++;
        if (pl === 1) R.wins++;
        store.save();
        return { pl, of: bots.length + 1, newRec, hadGhost: !!ghost, ghostChars: ghost?.chars || 0 };
      },
    };
  }

  function showResults(st, info, meta) {
    stopRace = null;
    const d = store.data;
    const race = meta.race;
    const valid = st.sec >= 10 || st.keystrokes >= 20;
    const prev = d.records[meta.lang];
    let isRecord = false;
    if (valid) {
      d.speed.push({ at: Date.now(), lang: meta.lang, mode: meta.weak ? 'weak' : cfg.mode, level: meta.weak ? 'adaptive' : cfg.level, wpm: st.wpm, gross: st.gross, cpm: st.cpm, acc: st.acc, errors: st.errors, correct: st.correct, incorrect: st.uncorrected, sec: st.sec });
      if (d.speed.length > 500) d.speed.splice(0, d.speed.length - 500);
      if (!prev || st.wpm > prev.wpm) { d.records[meta.lang] = { wpm: st.wpm, cpm: st.cpm, acc: st.acc, at: Date.now() }; isRecord = !!prev; }
      store.save();
      markDone();
    }
    // каністри: 1 за заїзд (від 15 секунд), +1 за точність від 90%, +1 за перше місце або новий рекорд
    let earned = 0;
    const why = [];
    if (valid && st.sec >= 15) {
      earned = 1; why.push('заїзд');
      if (st.acc >= 90) { earned++; why.push('точність від 90%'); }
      if ((race && race.pl === 1) || isRecord || (race && race.newRec && race.hadGhost)) { earned++; why.push(race && race.pl === 1 ? 'перше місце' : 'новий рекорд'); }
      addFuel(earned);
      checkAchievements();
    }
    const sessionWeak = Object.entries(info.session).filter(([, s]) => s.e > 0).sort((a, b) => b[1].e - a[1].e || b[1].e / b[1].h - a[1].e / a[1].h).slice(0, 6);
    const recos = [];
    if (st.acc < 90) recos.push('Сповільніться трохи: точність важливіша за швидкість. Коли помилок стане менше, швидкість зросте сама.');
    if (sessionWeak.length) recos.push(`Потренуйте символи ${sessionWeak.slice(0, 3).map(([c]) => `«${c}»`).join(', ')} — для цього є персональна вправа.`);
    if (st.wpm < 15 && !meta.weak) recos.push(`Поверніться до уроків «Уроки друку»: урок ${nextLessonIndex(meta.lang) + 1} допоможе закріпити правильні рухи пальців.`);
    if (st.acc >= 95 && st.wpm >= 20 && cfg.level !== 'advanced') recos.push('Чудова точність! Спробуйте складніший рівень або увімкніть великі літери й розділові знаки.');
    if (!recos.length) recos.push('Тренуйтеся щодня по 5–10 хвилин — це найкращий спосіб стабільно покращувати результат.');
    window.scrollTo(0, 0);

    el.innerHTML = `<div class="page">
      <div class="page-head"><div><h1>Результат</h1><p>${esc(meta.title)}</p></div>
      ${isRecord ? `<span class="record">${icon('award')} Новий особистий рекорд!</span>` : ''}</div>
      ${earned ? `<p class="fuel-note" style="margin-bottom:1rem">${icon('fuel')} +${earned} ${fuelWord(earned)} (${why.join(', ')}). Усього: ${fuel()}. <a href="#/race/garage">До гаража</a></p>` : ''}
      ${!valid ? `<div class="notice warn" style="margin-bottom:1rem">${icon('info')}<p>Тест був дуже коротким, тому результат не збережено в історії.</p></div>` : ''}
      <div class="tiles">
        ${race ? `<div class="tile place${race.pl === 1 ? ' accent' : ''}"><b>${race.pl === 1 ? icon('award') : ''}${race.pl} з ${race.of}</b><span>місце в заїзді${race.newRec && race.hadGhost ? ` · рекорд +${st.correct - race.ghostChars} зн.` : ''}</span></div>` : ''}
        <div class="tile${race ? '' : ' accent'}"><b>${st.wpm}</b><span>слів за хвилину (чиста швидкість)</span></div>
        <div class="tile"><b>${st.cpm}</b><span>знаків за хвилину</span></div>
        <div class="tile"><b>${st.acc}%</b><span>точність</span></div>
        <div class="tile"><b>${fmtTime(st.sec)}</b><span>час</span></div>
        <div class="tile"><b>${st.correct}</b><span>правильних знаків</span></div>
        <div class="tile"><b>${st.uncorrected}</b><span>невиправлених помилок</span></div>
        <div class="tile"><b>${st.errors}</b><span>усього помилок</span></div>
        <div class="tile"><b>${st.gross}</b><span>валова швидкість, сл/хв</span></div>
      </div>
      <p class="muted" style="margin-top:.6rem;font-size:.92rem">${prev ? `Попередній рекорд: ${prev.wpm} сл/хв, ${prev.acc}%. ${st.wpm >= prev.wpm ? 'Ви його перевершили!' : `До рекорду — ${prev.wpm - st.wpm} сл/хв.`}` : 'Це ваш перший результат — тепер буде з чим порівнювати.'} <a href="#/help?s=formulas">Як рахується швидкість?</a></p>
      <div class="section">
        <div class="card"><h3>Найслабші символи цього тесту</h3>
          ${sessionWeak.length ? `<div class="weak-list">${sessionWeak.map(([c, s]) => `<span class="weak-ch"><b>${esc(c)}</b><span>${s.e} ${s.e === 1 ? 'помилка' : 'помилки'}</span></span>`).join('')}</div>` : '<p>Жодної помилки — бездоганно!</p>'}
          <h3 style="margin-top:1.2rem">Поради</h3><ul style="padding-left:1.2rem;margin:0">${recos.map(r => `<li>${esc(r)}</li>`).join('')}</ul>
        </div>
      </div>
      <div class="btn-row section">
        <button class="btn primary" type="button" data-again>${icon('repeat')} Ще раз</button>
        ${sessionWeak.length || weakChars(meta.lang).length ? `<button class="btn soft" type="button" data-weak>${icon('target')} Тренувати слабкі символи</button>` : ''}
        <button class="btn" type="button" data-cfg>Змінити налаштування</button>
      </div>
    </div>`;
    el.querySelector('[data-again]').addEventListener('click', () => startTest(meta.weak ? { weak: true, lang: meta.lang, chars: meta.chars } : {}));
    el.querySelector('[data-weak]')?.addEventListener('click', () => startTest({ weak: true, lang: meta.lang, chars: [...new Set([...sessionWeak.map(([c]) => c), ...weakChars(meta.lang, 5).map(w => w.c)])].slice(0, 5) }));
    el.querySelector('[data-cfg]').addEventListener('click', showConfig);
    el.querySelector('h1').setAttribute('tabindex', '-1');
    el.querySelector('h1').focus();
    announce(`Результат: ${race ? `${race.pl} місце. ` : ''}${st.wpm} слів за хвилину, точність ${st.acc}%.${earned ? ` Зароблено каністр: ${earned}.` : ''}`);
  }
}
