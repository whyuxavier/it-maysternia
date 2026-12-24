// Головна сторінка.
import { store } from '../core/store.js';
import { icon, plural } from '../core/ui.js';
import { CARS, carDataURL, carEl } from '../core/cars.js';
import { tile } from '../core/scenery.js';
import { COURSES } from '../content/lessons.js';
import { lessonsDone, totalStars, raceStars } from '../core/stats.js';

export function nextLessonIndex(lang) {
  const c = COURSES[lang];
  for (let i = 0; i < c.length; i++) if (!store.data.lessons[`${lang}:${i}`]?.done) return i;
  return c.length - 1;
}

function heroArt() {
  // Вигляд згори: три доріжки, піксельні машинки, фініш і клавіатура з підсвіченою клавішею.
  const you = carDataURL(myCarId(), store.data.race.color, 1);
  const b1 = carDataURL('mini', '#74c0fc', 1), b2 = carDataURL('sport', '#7048e8', 1);
  const lane = (y, img, x, w, h, cls) => `<g class="${cls}"><image href="${img}" x="${x}" y="${y + (45 - h * 2.4) / 2}" width="${w * 2.4}" height="${h * 2.4}" style="image-rendering:pixelated"/></g>`;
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
    <clipPath id="hTrack"><rect x="20" y="28" width="480" height="196" rx="22"/></clipPath>
    <pattern id="hCurb" width="28" height="5" patternUnits="userSpaceOnUse"><rect width="14" height="5" fill="#e8574f"/><rect x="14" width="14" height="5" fill="#fbfbfa"/></pattern>
    <rect x="20" y="28" width="480" height="196" rx="22" fill="#93cf6f" filter="url(#hs)"/>
    <g clip-path="url(#hTrack)">
      <svg x="20" y="28" width="480" height="30" viewBox="0 0 160 10"><image href="${tile('top')}" width="640" height="10" style="image-rendering:pixelated"/></svg>
      <svg x="20" y="194" width="480" height="30" viewBox="0 0 160 10"><image href="${tile('bot')}" width="640" height="10" style="image-rendering:pixelated"/></svg>
      <rect x="20" y="58" width="480" height="136" fill="#b9bdcc"/>
      <rect x="20" y="53" width="480" height="5" fill="url(#hCurb)"/>
      <rect x="20" y="194" width="480" height="5" fill="url(#hCurb)"/>
      <path d="M36 103h416M36 148h416" stroke="#fbfbfa" stroke-width="4" stroke-dasharray="18 14" stroke-linecap="round"/>
      <rect x="452" y="58" width="24" height="136" fill="url(#ck)"/>
    <g class="hero-cars">
      ${lane(58, b2, 250, m2w, m2h, 'c2')}
      ${lane(103, you, 330, yw, yh, 'c1')}
      ${lane(148, b1, 190, m1w, m1h, 'c3')}
      <path d="M296 126h22M284 134h30M300 118h14" stroke="#f6c6a6" stroke-width="4" stroke-linecap="round"/>
    </g>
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
  const best = Math.max(0, ...Object.values(d.race.tracks).map(t => t.bestCpm || 0));

  el.innerHTML = `<div class="page">
    <section class="hero hero-road" aria-labelledby="hero-title">
      <div class="hero-panel">
        <h1 id="hero-title">Клавіатурні перегони</h1>
        <p class="hero-lead">Друкуй без помилок — і машинка мчить до фінішу.</p>
        <div class="hero-actions">
          <a class="btn primary" href="#/race">${icon('flag')} Почати перегони</a>
          <a class="btn" href="#/academy/${lang}/${next}">${icon('hands')} Уроки друку</a>
        </div>
      </div>
    </section>

    <section class="section" aria-labelledby="mod-title">
      <h2 id="mod-title">Обери режим</h2>
      <div class="grid mods">
        ${card('#/race', 'flag', 'coral', 'Перегони', 'Від літер до речень', stars ? `${stars} ${plural(stars, 'зірочка', 'зірочки', 'зірочок')}` : 'Рушити')}
        ${card('#/academy', 'hands', 'sky', 'Уроки друку', 'Друк усіма пальцями', `${lessonsDone(lang)} з ${COURSES[lang].length} уроків`)}
        ${card('#/explorer', 'keyboard', 'butter', 'Знайомство з клавіатурою', 'Що робить кожна клавіша', `Вивчено клавіш: ${d.keys.length}`)}
        ${card('#/online', 'car', 'peach', 'Онлайн-заїзд', 'З другом або з класом', 'Змагатися')}
        ${card('#/speed', 'gauge', 'mint', 'Швидкість друку', 'Заїзд на хвилину', best ? `Найкраще в перегонах: ${best} зн/хв` : 'Перевірити')}
        ${card('#/race/garage', 'car', 'lilac', 'Гараж', 'Машинки й кольори', `${icon('star')} ${stars}`)}
      </div>
    </section>
  </div>`;
  return mountHomeTrack(el);
}

/* Траса під панеллю: дорога, узбіччя й поле їдуть назад, машинки змагаються на місці.
   Рухаються лише transform-и через Web Animations: такі анімації веде відеокарта окремо від сторінки,
   тож вони не завмирають, поки сторінку прокручують. */
const SPEED = 288; // px за секунду
function mountHomeTrack(el) {
  const hero = el.querySelector('.hero-road');
  const racers = [[myCarId(), store.data.race.color], ['mini', '#74c0fc'], ['sport', '#7048e8']];
  const verge = side => `<div class="hv ${side}"><i class="hv-t" style="background-image:url(${tile(side)})"></i><i class="hv-c"></i></div>`;
  hero.insertAdjacentHTML('beforeend', `<div class="track home-track" aria-hidden="true">${verge('top')}<div class="road">${racers.map((_, i) => `<div class="lane">${i ? '<i class="h-dash"></i>' : ''}<div class="runner"></div></div>`).join('')}</div>${verge('bot')}</div>`);
  const track = hero.querySelector('.home-track');
  const field = document.createElement('div');
  field.className = 'home-field'; field.setAttribute('aria-hidden', 'true');
  field.innerHTML = '<i></i>';
  document.body.prepend(field);
  const runs = [...track.querySelectorAll('.runner')];
  runs.forEach((r, i) => { const c = carEl(racers[i][0], racers[i][1], 3); c.style.marginLeft = -(c.width / 2 + 6) + 'px'; r.appendChild(c); });

  // місце машинки на дорозі: плавні хвилі, що за T секунд повертаються на початок
  const T = 40, W = 2 * Math.PI / T, waves = [2, 3, 4].sort(() => Math.random() - .5);
  const ph = racers.map((_, i) => ({ a: Math.random() * 6.28, k: waves[i], base: i === 0 ? .5 : .38 + i * .08 }));
  const at = (p, t) => `translateX(${((p.base + Math.sin(W * p.k * t + p.a) * .1 + Math.sin(W * t + p.a * 2) * .06) * 100).toFixed(2)}%)`;
  const still = matchMedia('(prefers-reduced-motion: reduce)').matches || store.data.settings.motion === 'reduce';
  if (still) runs.forEach((r, i) => { r.style.transform = at(ph[i], 0); });
  else {
    const loop = (node, dist) => node.animate([{ transform: 'translateX(0)' }, { transform: `translateX(-${dist}px)` }], { duration: dist / SPEED * 1000, iterations: Infinity });
    const small = matchMedia('(max-width:640px)').matches;
    loop(field.firstChild, 1440);
    track.querySelectorAll('.hv-t').forEach(n => loop(n, small ? 1536 : 1920));
    track.querySelectorAll('.hv-c').forEach(n => loop(n, small ? 484 : 476));
    track.querySelectorAll('.h-dash').forEach(n => loop(n, 480));
    runs.forEach((r, i) => r.animate(Array.from({ length: 81 }, (_, n) => ({ transform: at(ph[i], n * T / 80) })), { duration: T * 1000, iterations: Infinity }));
  }
  return () => field.remove();
}

function card(href, ico, tone, title, text, go) {
  return `<a class="card module-card" href="${href}">
    <span class="m-ico mi-${tone}">${icon(ico)}</span>
    <h3>${title}</h3><p>${text}</p>
    <span class="go">${go} ${icon('right')}</span>
  </a>`;
}
