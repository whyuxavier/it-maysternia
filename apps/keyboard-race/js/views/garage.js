// Гараж: окрема сторінка (#/race/garage) і вікно в онлайн-заїзді.
import { store } from '../core/store.js';
import { icon, esc, sound, toast, confirmDialog, modal, closeModal } from '../core/ui.js';
import { checkAchievements, raceStars } from '../core/stats.js';
import { CARS, COLORS, STAR_COLORS, EXCL_COLORS, COLOR_PRICE, carEl } from '../core/cars.js';
import { fuel, hasCar, hasColor, myCar, myColor, buyCar, buyColor, fuelWord, grantLegacy } from '../core/fuel.js';
import { setLast } from '../core/nav.js';

const R = () => store.data.race;

export function renderGarage(el) {
  setLast('Гараж');
  draw(el, { say: (msg, ic) => toast(msg, { icon: ic }), ask: confirmDialog, onChange() {} });
}

// Гараж у вікні поверх лобі: onChange — після кожної зміни машинки чи кольору.
let session = null;
export function openGarage(onChange) {
  closeGarage();
  const me = session = { onChange };
  const open = (msg, ic) => {
    let asking = false;
    const m = modal({ title: 'Гараж', body: '<div class="garage-dlg"></div>', wide: true, onClose: () => { if (!asking && session === me) session = null; } });
    const root = m.body.firstElementChild;
    const say = (text, i) => { const n = root.querySelector('[data-say]'); n.innerHTML = `${icon(i)} ${esc(text)}`; n.hidden = false; n.scrollIntoView({ block: 'nearest' }); };
    draw(root, {
      dialog: true, say, onChange,
      // Діалог може бути лише один, тож на час запитання гараж ховається й повертається.
      ask: async (...a) => { asking = true; const ok = await confirmDialog(...a); if (session !== me) return null; return ok; },
      reopen: open,
    });
    if (msg) say(msg, ic);
  };
  open();
}
export function closeGarage() { if (!session) return; session = null; closeModal(); }

function draw(el, o) {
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
  el.innerHTML = `<div class="${o.dialog ? '' : 'page '}garage-page">
    ${o.dialog ? '<p class="res-note unlock" data-say role="status" hidden></p>' : `<a class="back" href="#/race">${icon('left')} Перегони</a>
    <h1>Гараж</h1>`}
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
  const need = n => o.say(`Не вистачає ${n} ${fuelWord(n)}. Заробляй їх у «Швидкості друку» та щоденному тренуванні.`, 'fuel');
  const again = (sel, msg, ic) => { draw(el, o); el.querySelector(sel)?.focus({ preventScroll: true }); if (msg) o.say(msg, ic); };
  // Після запитання про купівлю: у вікні — відкрити гараж знову, на сторінці — просто перемалювати.
  const back = (sel, msg, ic) => (o.reopen ? o.reopen(msg, ic) : again(sel, msg, ic));
  el.querySelectorAll('.car-card:not([disabled])').forEach(b => b.addEventListener('click', async () => {
    const c = CARS.find(x => x.id === b.dataset.car), sel = `[data-car="${c.id}"]`;
    if (hasCar(c)) { R().car = c.id; store.save(); sound('key'); o.onChange(); return again(sel); }
    if (fuel() < c.price) return need(c.price - fuel());
    const ok = await o.ask(`Купити «${c.name}»?`, `Це коштує ${c.price} ${fuelWord(c.price)}. У тебе ${fuel()}.`, 'Купити');
    if (ok === null) return;
    if (!ok) { if (o.reopen) o.reopen(); return; }
    buyCar(c); sound('finish'); checkAchievements(); o.onChange();
    back(sel, `«${c.name}» тепер у твоєму гаражі!`, 'car');
  }));
  el.querySelectorAll('[data-color]:not([disabled])').forEach(b => b.addEventListener('click', async () => {
    const c = b.dataset.color, sel = `[data-color="${c}"]`;
    if (!b.dataset.excl) { R().color = c; store.save(); sound('key'); o.onChange(); return again(sel); }
    const name = EXCL_COLORS.find(x => x.c === c).name;
    if (fuel() < COLOR_PRICE) return need(COLOR_PRICE - fuel());
    const ok = await o.ask(`Купити ${name.toLowerCase()} колір?`, `Це коштує ${COLOR_PRICE} каністр. У тебе ${fuel()}.`, 'Купити');
    if (ok === null) return;
    if (!ok) { if (o.reopen) o.reopen(); return; }
    buyColor(c); sound('finish'); o.onChange(); back(sel);
  }));
}
