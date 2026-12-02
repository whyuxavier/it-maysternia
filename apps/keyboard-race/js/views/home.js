// Головна сторінка.
import { store } from '../core/store.js';
import { icon, esc, dayKey, plural } from '../core/ui.js';
import { CARS, carDataURL } from '../core/cars.js';
import { COURSES } from '../content/lessons.js';
import { SHORTCUTS } from '../content/shortcuts.js';
import { lessonsDone, mastered, dailyFlame, totalStars, raceStars } from '../core/stats.js';

export function nextLessonIndex(lang) {
  const c = COURSES[lang];
  for (let i = 0; i < c.length; i++) if (!store.data.lessons[`${lang}:${i}`]?.done) return i;
  return c.length - 1;
}

function heroArt() {
  // Вигляд згори: три доріжки, піксельні машинки, фініш і клавіатура з підсвіченою клавішею.
  const you = carDataURL(myCarId(), store.data.race.color, 1);
  const b1 = carDataURL('mini', '#74c0fc', 1), b2 = carDataURL('sport', '#7048e8', 1);
  const lane = (y, img, x, w, h, cls) => `<g class="${cls}"><image href="${img}" x="${x}" y="${y + (44 - h * 2.4) / 2}" width="${w * 2.4}" height="${h * 2.4}" style="image-rendering:pixelated"/></g>`;
  const car = id => { const c = CARS.find(x => x.id === id) || CARS[0]; return [c.h, c.w]; };
  const [yw, yh] = car(myCarId()), [m1w, m1h] = car('mini'), [m2w, m2h] = car('sport');
  let keys = '';
  const rows = [{ y: 268, x0: 78, n: 11 }, { y: 304, x0: 92, n: 10 }, { y: 340, x0: 110, n: 9 }];
  rows.forEach((r, ri) => { for (let i = 0; i < r.n; i++) {
    const hot = ri === 1 && i === 3;
    keys += `<rect x="${r.x0 + i * 34}" y="${r.y}" width="29" height="29" rx="7" fill="${hot ? '#eba497' : '#fbfbfa'}" ${hot ? '' : 'stroke="rgba(59,52,80,.10)"'}/>`;
    if (hot) keys += `<text x="${r.x0 + i * 34 + 14.5}" y="${r.y + 20}" text-anchor="middle" font-family="Rubik,sans-serif" font-weight="800" font-size="16" fill="#3b3450">${store.data.settings.typingLang === 'en' ? 'F' : 'А'}</text>`;
  } });
  return `<svg viewBox="0 0 520 400" role="img" aria-label="Перегони: машинки мчать до фінішу, а на клавіатурі підсвічено клавішу">
    <defs>
      <filter id="hs" x="-10%" y="-10%" width="120%" height="130%"><feDropShadow dx="0" dy="3" stdDeviation="2.5" flood-color="#3c3848" flood-opacity=".22"/></filter>
      <pattern id="ck" width="12" height="12" patternUnits="userSpaceOnUse"><rect width="12" height="12" fill="#fbfbfa"/><rect width="6" height="6" fill="#3b3450"/><rect x="6" y="6" width="6" height="6" fill="#3b3450"/></pattern>
    </defs>
    <rect x="20" y="40" width="480" height="172" rx="22" fill="#cfd3e2" filter="url(#hs)"/>
    <path d="M40 96h420M40 154h420" stroke="#fbfbfa" stroke-width="4" stroke-dasharray="18 14" stroke-linecap="round"/>
    <rect x="452" y="40" width="24" height="172" fill="url(#ck)"/>
    <g class="hero-cars">
      ${lane(50, b2, 250, m2w, m2h, 'c2')}
      ${lane(108, you, 330, yw, yh, 'c1')}
      ${lane(166, b1, 190, m1w, m1h, 'c3')}
      <path d="M296 130h22M284 138h30M300 122h14" stroke="#f6c6a6" stroke-width="4" stroke-linecap="round"/>
    </g>
    <rect x="58" y="250" width="404" height="134" rx="22" fill="#e4dcf5" filter="url(#hs)"/>
    ${keys}
  </svg>`;
}

const myCarId = () => { const c = CARS.find(x => x.id === store.data.race.car); return c && (c.price ? store.data.race.owned.includes(c.id) : raceStars() >= c.stars) ? c.id : 'sedan'; };

export function render(el) {
  const d = store.data;
  const lang = d.settings.typingLang;
  const next = nextLessonIndex(lang);
  const stars = totalStars();
  const fl = dailyFlame();
  const masteredN = SHORTCUTS.filter(s => mastered(s.id)).length;
  const dailyDone = !!d.daily[dayKey()];
  const best = Math.max(0, ...Object.values(d.race.tracks).map(t => t.bestCpm || 0));

  el.innerHTML = `<div class="page">
    <section class="hero" aria-labelledby="hero-title">
      <div class="hero-text">
        <h1 id="hero-title">Клавіатурні перегони</h1>
        <p class="hero-lead">Друкуй без помилок — і машинка мчить до фінішу. Вчись тримати пальці правильно та обганяй суперників.</p>
        <div class="hero-actions">
          <a class="btn primary" href="#/race">${icon('flag')} Почати перегони</a>
          <a class="btn" href="#/academy/${lang}/${next}">${icon('hands')} Уроки друку</a>
        </div>
      </div>
      <div class="hero-art">${heroArt()}</div>
    </section>

    <section class="section" aria-labelledby="mod-title">
      <h2 id="mod-title">Обери режим</h2>
      <div class="grid mods">
        ${card('#/race', 'flag', 'coral', 'Перегони', '23 траси: літери, склади, слова й речення.', stars ? `${stars} ${plural(stars, 'зірочка', 'зірочки', 'зірочок')}` : 'Рушити')}
        ${card('#/academy', 'hands', 'sky', 'Уроки друку', 'Крок за кроком вчимося друкувати всіма пальцями.', `${lessonsDone(lang)} з ${COURSES[lang].length} уроків`)}
        ${card('#/explorer', 'keyboard', 'butter', 'Знайомство з клавіатурою', 'Що робить кожна клавіша, і гра «Знайди клавішу».', `Вивчено клавіш: ${d.keys.length}`)}
        ${card('#/speed', 'gauge', 'mint', 'Швидкість друку', 'Заїзд на час із суперниками. Заробляй каністри бензину!', best ? `Найкраще в перегонах: ${best} зн/хв` : 'Перевірити')}
        ${card('#/daily', 'calendar', 'peach', 'Щоденне тренування', 'Кілька хвилин щодня — і вогник горить.', dailyDone ? 'Сьогодні виконано' : fl.n ? `${fl.n} ${plural(fl.n, 'день', 'дні', 'днів')} поспіль` : 'Почати')}
        ${card('#/shortcuts', 'combo', 'lilac', 'Комбінації клавіш', 'Ctrl + C, Ctrl + V та інші корисні поєднання.', `Освоєно ${masteredN} з ${SHORTCUTS.length}`)}
        ${card('#/free', 'pencil', 'pink', 'Вільний друк', 'Пиши що хочеш — клавіатура підкаже, що ти натискаєш.', 'Писати')}
        ${card('#/race/garage', 'car', 'sky', 'Гараж', 'Машинки за зірочки, ексклюзиви — за каністри.', `${icon('star')} ${stars}`)}
      </div>
    </section>
  </div>`;
}

function card(href, ico, tone, title, text, go) {
  return `<a class="card module-card" href="${href}">
    <span class="m-ico mi-${tone}">${icon(ico)}</span>
    <h3>${title}</h3><p>${text}</p>
    <span class="go">${go} ${icon('right')}</span>
  </a>`;
}
