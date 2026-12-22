// Точка входу: налаштування, навігація, маршрутизація, PWA.
import { store } from './core/store.js';
import { $, $$, hydrateIcons, icon, modal, toast, stopSpeech, esc, sound, flameArt, plural } from './core/ui.js';
import { checkAchievements, dailyFlame } from './core/stats.js';
import { syncStarFuel } from './core/fuel.js';
import { initPWA } from './core/pwa.js';
import { mountPageVerges } from './core/scenery.js';
import { REPO_URL } from './core/nav.js';
import * as home from './views/home.js';
import * as academy from './views/academy.js';
import * as speed from './views/speed.js';
import * as shortcuts from './views/shortcuts.js';
import * as explorer from './views/explorer.js';
import * as race from './views/race.js';
import * as online from './views/online.js';
import * as free from './views/free.js';
import * as daily from './views/daily.js';
import * as achievements from './views/achievements.js';
import * as settings from './views/settings.js';
import * as help from './views/help.js';

const ROUTES = { home, race, online, academy, speed, shortcuts, explorer, free, daily, achievements, settings, help };

store.load();
mountPageVerges();
applySettings();
matchMedia('(prefers-color-scheme: dark)').addEventListener('change', () => { if (store.data.settings.theme === 'system') applySettings(); });
hydrateIcons();

/* ---------- налаштування вигляду ---------- */
export function applySettings() {
  const s = store.data.settings;
  const root = document.documentElement;
  const dark = s.theme === 'dark' || (s.theme === 'system' && matchMedia('(prefers-color-scheme: dark)').matches);
  root.dataset.theme = dark ? 'dark' : 'light';
  document.querySelector('meta[name="theme-color"]')?.setAttribute('content', dark ? '#15151A' : '#FFF6DF');
  root.dataset.contrast = s.contrast ? 'on' : 'off';
  root.dataset.large = s.large ? 'on' : 'off';
  root.dataset.motion = s.motion;
  root.style.fontSize = (s.fontScale * 100) + '%';
  const sb = $('#soundBtn');
  if (sb) {
    sb.setAttribute('aria-pressed', String(!!s.sound));
    sb.title = s.sound ? 'Вимкнути звук' : 'Увімкнути звук';
    sb.querySelector('[data-ico], .ico').outerHTML = icon(s.sound ? 'sound' : 'mute');
    sb.querySelector('.lbl').textContent = s.sound ? 'Звук увімкнено' : 'Звук вимкнено';
  }
}
window.addEventListener('ka:settings', applySettings);

/* ---------- шапка ---------- */
$('#soundBtn').addEventListener('click', () => {
  store.data.settings.sound = !store.data.settings.sound;
  store.save();
  applySettings();
});
$('#infoBtn').addEventListener('click', showInfo);

/* ---------- швидкий перемикач мови друку (УКР / ENG) ---------- */
const langSw = $('#langSw');
function paintLang() {
  if (!langSw) return;
  const l = store.data.settings.typingLang;
  langSw.setAttribute('aria-checked', String(l === 'en'));
  langSw.querySelectorAll('.lang-t').forEach(t => t.classList.toggle('on', t.dataset.l === l));
}
export function setTypingLang(l) {
  const s = store.data.settings;
  if (s.typingLang === l) return paintLang();
  s.typingLang = l;
  if (s.speedCfg) s.speedCfg.lang = l;
  store.save();
  paintLang();
  const { name, parts, query } = parse();
  // В уроках і на сторінці з ?lang= — переходимо до списку уроків обраної мови.
  if (name === 'academy' && (parts.length >= 2 || query.lang)) location.hash = `#/academy?lang=${l}`;
  else route();
}
langSw && langSw.addEventListener('click', () => { setTypingLang(store.data.settings.typingLang === 'en' ? 'uk' : 'en'); sound('key'); });
langSw && langSw.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); langSw.click(); } });
window.addEventListener('ka:lang', paintLang);
window.addEventListener('ka:settings', paintLang);

const sidebar = $('#sidebar'), scrim = $('#scrim'), menuBtn = $('#menuBtn');
function setMenu(open) {
  sidebar.classList.toggle('open', open);
  scrim.hidden = !open;
  menuBtn.setAttribute('aria-expanded', String(open));
  if (open) sidebar.querySelector('a')?.focus();
}
menuBtn.addEventListener('click', () => setMenu(!sidebar.classList.contains('open')));
scrim.addEventListener('click', () => { setMenu(false); menuBtn.focus(); });
document.addEventListener('keydown', e => { if (e.key === 'Escape' && sidebar.classList.contains('open')) { setMenu(false); menuBtn.focus(); } });

function studentName() {
  // Учень, який увійшов у каталозі ІТ-Майстерні (той самий сайт — спільне сховище).
  try {
    const prof = JSON.parse(localStorage.getItem('itm-profiles') || '{}') || {};
    const me = JSON.parse(localStorage.getItem('itm-me') || 'null');
    if (me && prof[me.id] && Date.now() - me.t < 90 * 60e3) return `${prof[me.id].name}${prof[me.id].cls ? ', ' + prof[me.id].cls : ''}`;
  } catch (e) { /* */ }
  return '';
}

export function showInfo() {
  const s = store.data.settings;
  const who = studentName();
  const dlg = modal({
    title: 'Панель керування',
    body: `
      <p>Тренажер клавіатури для дітей: перегони друку, уроки й знайомство з клавіатурою.</p>
      <div class="panel-grid">
        <div class="panel-row"><span>Тема</span><div class="seg" role="group" aria-label="Тема">
          <button type="button" data-th="light" aria-pressed="${s.theme === 'light'}">Світла</button><button type="button" data-th="dark" aria-pressed="${s.theme === 'dark'}">Темна</button><button type="button" data-th="system" aria-pressed="${s.theme === 'system'}">Як у системі</button></div></div>
        <div class="panel-row"><span>${icon('sound')} Звук</span><button type="button" class="switch" data-snd aria-pressed="${!!s.sound}"><span></span></button></div>
        <div class="panel-row vol-row"><span>Гучність</span><input type="range" class="vol" data-vol min="0" max="100" step="5" value="${Math.round((s.volume ?? .8) * 100)}" aria-label="Гучність" style="--v:${Math.round((s.volume ?? .8) * 100)}%"></div>
        <div class="panel-row"><span>${icon('keyboard')} Мова друку</span><div class="seg" role="group" aria-label="Мова друку">
          <button type="button" data-lng="uk" aria-pressed="${s.typingLang === 'uk'}">УКР</button><button type="button" data-lng="en" aria-pressed="${s.typingLang === 'en'}">ENG</button></div></div>
        <div class="panel-row"><span>${icon('hands')} Учень</span><b>${who ? esc(who) : 'Гість'}</b></div>
      </div>
      ${who ? '' : '<p class="muted small-note">Увійди в ІТ-Майстерні — і прогрес збережеться під твоїм іменем.</p>'}
      <h3>Правила перегонів</h3>
      <ul>
        <li>Друкуй текст під трасою — кожна правильна літера штовхає машинку вперед. У трасах «Літери» й «Склади» справжні слова розбиті на літери чи склади, а крапочка показує межу між словами.</li>
        <li>Помилка зупиняє машинку, доки не натиснеш правильну клавішу.</li>
        <li>Зірочки: фініш, точність від 90%, перше місце.</li>
        <li>«Рекорд» — це привид твого найкращого заїзду на цій трасі.</li>
        <li>«Швидкість друку» — заїзд на час із суперниками й привидом рекорду.</li>
        <li>Вогник у шапці запалюється, коли за день пройдено хоч щось: урок, вправу, заїзд чи гру. Пропустиш день — згасне.</li>
        <li>Каністри бензину: у «Швидкості друку» 1–3 за заїзд (точність від 90%, перше місце чи рекорд), у щоденному тренуванні 2–7 — що довше горить вогник, то більше.</li>
      </ul>
      <h3>Керування</h3>
      <ul>
        <li><b>Клавіатура:</b> друкуй літери; підсвічена клавіша й колір показують, яким пальцем натискати.</li>
        <li><kbd class="kc">Esc</kbd> — вийти з поля друку.</li>
      </ul>
      <p style="margin-top:1rem"><a class="gh-link" href="../../" target="_top" style="margin:0 8px 8px 0"><img src="../../favicon.svg" alt="" width="20" height="20" style="flex:none">ІТ-Майстерня</a><a class="gh-link" href="${REPO_URL}" target="_blank" rel="noopener">${icon('github')} Репозиторій на GitHub <span class="star">${icon('star')}</span></a></p>`,
  });
  const b = dlg.body;
  b.querySelector('[data-snd]').addEventListener('click', e => {
    s.sound = !s.sound; store.save(); applySettings();
    e.currentTarget.setAttribute('aria-pressed', String(!!s.sound));
    sound('key');
  });
  const vol = b.querySelector('[data-vol]');
  vol.addEventListener('input', () => { s.volume = vol.value / 100; vol.style.setProperty('--v', vol.value + '%'); if (!s.sound && s.volume > 0) { s.sound = true; b.querySelector('[data-snd]').setAttribute('aria-pressed', 'true'); applySettings(); } store.save(); });
  vol.addEventListener('change', () => sound('success'));
  b.querySelectorAll('[data-th]').forEach(btn => btn.addEventListener('click', () => {
    s.theme = btn.dataset.th; store.save(); applySettings();
    b.querySelectorAll('[data-th]').forEach(x => x.setAttribute('aria-pressed', String(x === btn)));
  }));
  b.querySelectorAll('[data-lng]').forEach(btn => btn.addEventListener('click', () => {
    b.querySelectorAll('[data-lng]').forEach(x => x.setAttribute('aria-pressed', String(x === btn)));
    setTypingLang(btn.dataset.lng);
  }));
}

/* ---------- маршрутизація ---------- */
let cleanup = null;
function parse() {
  const h = location.hash.replace(/^#\/?/, '');
  const [path, qs] = h.split('?');
  const parts = path.split('/').filter(Boolean).map(decodeURIComponent);
  const query = Object.fromEntries(new URLSearchParams(qs || ''));
  return { name: parts[0] || 'home', parts: parts.slice(1), query };
}
/* ---------- вогник у шапці: горить, якщо сьогодні пройдено хоч щось ---------- */
const FLAME_TIP = {
  lit: n => `Вогник горить ${n} ${plural(n, 'день', 'дні', 'днів')} поспіль. Повертайся завтра!`,
  risk: n => `Вогник горить ${n} ${plural(n, 'день', 'дні', 'днів')}. Пройди сьогодні будь-що: урок, вправу, заїзд чи гру, інакше він згасне!`,
  out: () => 'Вогник згас. Пройди урок, вправу, заїзд чи гру — і запали його знову.',
  new: () => 'Запали вогник: проходь щодня хоч один урок, вправу, заїзд чи гру.',
};
export function renderFlame() {
  const b = $('#flameBtn');
  if (!b) return;
  const f = dailyFlame();
  b.className = `flame-chip fl-${f.state}`;
  b.title = FLAME_TIP[f.state](f.n);
  b.setAttribute('aria-label', b.title);
  b.innerHTML = `${flameArt(f.state)}<b>${f.n}</b>${f.state === 'risk' ? '<span class="fc-dot" aria-hidden="true"></span>' : ''}`;
}

function route() {
  syncStarFuel();
  renderFlame();
  paintLang();
  const { name, parts, query } = parse();
  const view = ROUTES[name] || home;
  const navName = name === 'race' && parts[0] === 'garage' ? 'garage' : name;
  document.body.style.backgroundPosition = '';
  document.body.classList.toggle('bg-field', view === home || (name === 'race' && !!parts[0] && parts[0] !== 'garage'));
  if (cleanup) { try { cleanup(); } catch (e) { console.error(e); } cleanup = null; }
  stopSpeech();
  const main = $('#view');
  main.innerHTML = '';
  $$('#sidebar a').forEach(a => a.toggleAttribute('aria-current', a.dataset.nav === (ROUTES[name] ? navName : 'home')));
  $$('#sidebar a[aria-current]').forEach(a => a.setAttribute('aria-current', 'page'));
  setMenu(false);
  try {
    cleanup = view.render(main, { parts, query }) || null;
  } catch (e) {
    console.error(e);
    main.innerHTML = `<div class="page"><div class="card"><h2>Щось пішло не так</h2><p>Цю сторінку не вдалося показати. Ваш прогрес у безпеці.</p><a class="btn primary" href="#/home">На головну</a></div></div>`;
  }
  hydrateIcons(main);
  const h1 = main.querySelector('h1');
  document.title = (h1 ? h1.textContent.trim() + ' — ' : '') + 'Клавіатурні перегони';
  window.scrollTo(0, 0);
  if (!main.contains(document.activeElement)) main.focus({ preventScroll: true });
}
window.addEventListener('hashchange', route);
window.addEventListener('ka:flame', renderFlame);

window.addEventListener('ka:storage-error', () => toast('Не вдається зберегти прогрес: браузер обмежив сховище. Звільніть місце або вимкніть режим «інкогніто».', { duration: 8000, icon: 'warn' }));

route();
checkAchievements();
initPWA();
// Для дітей без вступного майстра: головна сама пояснює, з чого почати.
