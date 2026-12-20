// Головна сторінка.
import { store } from '../core/store.js';
import { icon, plural } from '../core/ui.js';
import { CARS, carDataURL } from '../core/cars.js';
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
      <image href="${tile('top')}" x="20" y="28" width="480" height="30" preserveAspectRatio="none" style="image-rendering:pixelated"/>
      <image href="${tile('bot')}" x="20" y="194" width="480" height="30" preserveAspectRatio="none" style="image-rendering:pixelated"/>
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
        ${card('#/speed', 'gauge', 'mint', 'Швидкість друку', 'Заїзд на хвилину', best ? `Найкраще в перегонах: ${best} зн/хв` : 'Перевірити')}
        ${card('#/race/garage', 'car', 'lilac', 'Гараж', 'Машинки й кольори', `${icon('star')} ${stars}`)}
      </div>
    </section>
  </div>`;
  return mountRoadCars(el);
}

/* машинки їдуть самою дорогою-фоном сайту (вигляд згори) */
function mountRoadCars(el) {
  if (matchMedia('(prefers-reduced-motion: reduce)').matches || store.data.settings.motion === 'reduce') return null;
  const box = document.createElement('div'); box.className = 'road-cars'; box.setAttribute('aria-hidden', 'true');
  document.body.appendChild(box);
  const pool = [[myCarId(), store.data.race.color], ['mini', '#74c0fc'], ['sport', '#7048e8'], ['taxi', null], ['van', '#2f9e44'], ['police', null]];
  const cars = [];
  const lanes = [1 / 6, 1 / 2, 5 / 6];
  pool.forEach(([id, col], i) => {
    const c = CARS.find(x => x.id === id) ? id : 'sedan';
    const img = new Image(); img.src = carDataURL(c, col || '#e03131', 3); img.className = 'rc';
    box.appendChild(img);
    cars.push({ img, lane: lanes[i % 3], y: Math.random(), v: .05 + Math.random() * .05 + (i === 0 ? .03 : 0) });
  });
  let raf = 0, last = performance.now();
  const vg = () => parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--vg')) || Math.min(150, Math.max(10, innerWidth * .03 - 9));
  function tick(now) {
    const dt = Math.min(60, now - last) / 1000; last = now;
    if (!document.hidden) {
      const W = innerWidth, H = innerHeight, g = Math.max(10, Math.min(150, Math.max(W * .03 - 9, (W - 1180) / 2 - 12)));
      cars.forEach(c => {
        c.y -= c.v * dt; if (c.y < -.15) { c.y = 1.15; c.v = .05 + Math.random() * .06; }
        const x = g + (W - 2 * g) * c.lane;
        c.img.style.transform = `translate(${x - c.img.width / 2}px,${c.y * H}px) rotate(-90deg)`;
      });
    }
    raf = requestAnimationFrame(tick);
  }
  raf = requestAnimationFrame(tick);
  return () => { cancelAnimationFrame(raf); box.remove(); };
}

function card(href, ico, tone, title, text, go) {
  return `<a class="card module-card" href="${href}">
    <span class="m-ico mi-${tone}">${icon(ico)}</span>
    <h3>${title}</h3><p>${text}</p>
    <span class="go">${go} ${icon('right')}</span>
  </a>`;
}
