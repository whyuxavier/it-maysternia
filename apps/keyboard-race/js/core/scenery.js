// Оточення траси: узбіччя з травою, деревами, кущами й ліхтарями (вигляд згори, піксель-арт).
// Узбіччя прокручується назад, коли твоя машинка їде, — так видно швидкість.
const TW = 160, TH = 10;
const cache = {};

function rng(seed) { return () => { seed = (seed * 1103515245 + 12345) >>> 0; return (seed >>> 8) / 16777216; }; }
function disc(g, cx, cy, r, col) { g.fillStyle = col; for (let y = -r; y <= r; y++) for (let x = -r; x <= r; x++) if (x * x + y * y <= r * r + r * 0.6) g.fillRect(cx + x, cy + y, 1, 1); }

// side: 'top' — дорога знизу тайла, 'bot' — дорога зверху.
export function tile(side) {
  if (cache[side]) return cache[side];
  const c = document.createElement('canvas'); c.width = TW; c.height = TH;
  const g = c.getContext('2d'), r = rng(side === 'top' ? 7 : 42);
  g.fillStyle = '#93cf6f'; g.fillRect(0, 0, TW, TH);
  for (let i = 0; i < 90; i++) { g.fillStyle = r() < .5 ? '#7fbf5e' : '#a6da84'; g.fillRect(r() * TW | 0, r() * TH | 0, 1 + (r() * 2 | 0), 1); }
  const roadY = side === 'top' ? TH - 1 : 0, farY = side === 'top' ? 3 : TH - 4;
  // ліхтарі біля дороги
  for (const x of [22, 102]) {
    g.fillStyle = '#6c7380'; g.fillRect(x, farY - 1, 2, 2);
    const dir = side === 'top' ? 1 : -1;
    for (let k = 1; k <= 4; k++) g.fillRect(x + 1, farY + dir * k, 1, 1);
    g.fillStyle = '#ffe066'; g.fillRect(x, farY + dir * 5, 3, 1);
  }
  // дерева, кущі, квіти — повторюються з кроком тайла, тому ставимо подалі від країв
  const items = side === 'top'
    ? [['tree', 8, 4], ['bush', 36, 6], ['tree', 55, 3], ['flow', 70, 6], ['tree', 82, 4], ['bush', 120, 5], ['tree', 138, 3], ['flow', 150, 7]]
    : [['bush', 10, 4], ['tree', 34, 5], ['flow', 46, 3], ['tree', 64, 6], ['bush', 88, 5], ['tree', 118, 5], ['flow', 130, 4], ['tree', 148, 6]];
  for (const [kind, x, y] of items) {
    if (kind === 'tree') {
      disc(g, x + 1, y + 1, 4, 'rgba(40,70,40,.35)');
      disc(g, x, y, 4, '#3d8b45'); disc(g, x - 1, y - 1, 2, '#58ad5a'); g.fillStyle = '#7cc876'; g.fillRect(x - 2, y - 2, 1, 1);
    } else if (kind === 'bush') {
      disc(g, x, y, 2, '#4a9e50'); disc(g, x + 3, y, 2, '#4a9e50'); g.fillStyle = '#6cbf66'; g.fillRect(x - 1, y - 1, 1, 1); g.fillRect(x + 2, y - 1, 1, 1);
    } else {
      const cols = ['#fff', '#ffd43b', '#ff8fab'];
      for (let k = 0; k < 4; k++) { g.fillStyle = cols[k % 3]; g.fillRect(x + (k * 3) % 7, y + (k % 2) * 2 - 1, 1, 1); }
    }
  }
  g.fillStyle = 'rgba(0,0,0,.12)'; g.fillRect(0, roadY, TW, 1);
  return (cache[side] = c.toDataURL());
}

// Поле навколо траси (фон сторінки) їде разом з узбіччям — увесь світ рухається, а не лише смужка.
function moveField(x) { if (document.body.classList.contains('bg-field')) document.body.style.backgroundPosition = `${x.toFixed(1)}px 0`; }
export function resetField() { document.body.style.backgroundPosition = ''; }
export const vergeHTML = side => `<div class="verge ${side}" aria-hidden="true"></div>`;

// Підключає узбіччя до траси. set(chars) — скільки проїхала твоя машинка; tick() — у кожному кадрі.
export function mountScenery(trackEl, still = false) {
  const vs = [...trackEl.querySelectorAll('.verge')];
  vs.forEach(v => { v.style.backgroundImage = `repeating-linear-gradient(90deg,#e8574f 0 14px,#fbfbfa 14px 28px), url(${tile(v.classList.contains('top') ? 'top' : 'bot')})`; });
  let cur = 0, target = 0;
  const apply = () => vs.forEach(v => {
    const x = cur.toFixed(1) + 'px';
    v.style.backgroundPosition = v.classList.contains('top') ? `${x} 100%, ${x} 0` : `${x} 0, ${x} 100%`;
  }) || moveField(cur);
  apply();
  return {
    set(chars) { target = -chars * 9; },
    jump(chars) { cur = target = -chars * 9; apply(); },
    tick() {
      if (still) return;
      if (Math.abs(target - cur) < .3) return;
      cur += (target - cur) * 0.12;
      apply();
    },
  };
}

// Вертикальне узбіччя для фону всього сайту: сторінка — це траса, а по краях трава з деревами.
// side: 'l' — дорога праворуч від тайла, 'r' — ліворуч. dark — приглушені кольори для темної теми.
export const PAGE_TW = 40, PAGE_TH = 120;
export function pageTile(side, dark = false) {
  const key = 'p' + side + (dark ? 'd' : '');
  if (cache[key]) return cache[key];
  const W = PAGE_TW, H = PAGE_TH;
  const c = document.createElement('canvas'); c.width = W; c.height = H;
  const g = c.getContext('2d'), r = rng(side === 'l' ? 11 : 29);
  g.fillStyle = '#93cf6f'; g.fillRect(0, 0, W, H);
  for (let i = 0; i < 260; i++) { g.fillStyle = r() < .5 ? '#7fbf5e' : '#a6da84'; g.fillRect(r() * W | 0, r() * H | 0, 1, 1 + (r() * 2 | 0)); }
  const near = x => side === 'l' ? W - 1 - x : x; // відстань від дороги → координата
  // ліхтарі біля дороги (на полі — без них)
  if (side !== 'f') for (const y of [18, 78]) {
    const bx = near(3), dir = side === 'l' ? 1 : -1;
    g.fillStyle = '#6c7380'; g.fillRect(bx - 1, y, 2, 2);
    for (let k = 1; k <= 4; k++) g.fillRect(bx + dir * k, y + 1, 1, 1);
    g.fillStyle = '#ffe066'; g.fillRect(bx + dir * 5, y, 1, 3);
  }
  const items = side === 'f'
    ? [['tree', 6, 10], ['flow', 30, 18], ['bush', 20, 40], ['tree', 33, 58], ['flow', 8, 74], ['tree', 16, 96], ['bush', 34, 110]]
    : side === 'l'
    ? [['tree', 10, 6], ['bush', 18, 34], ['tree', 24, 52], ['flow', 9, 64], ['tree', 12, 92], ['bush', 26, 104], ['flow', 30, 20], ['tree', 33, 76]]
    : [['bush', 12, 8], ['tree', 22, 26], ['flow', 9, 44], ['tree', 14, 60], ['tree', 30, 88], ['bush', 16, 108], ['flow', 28, 6], ['tree', 34, 44]];
  for (const [kind, d, y] of items) {
    const x = near(d);
    if (kind === 'tree') {
      disc(g, x + 1, y + 1, 4, 'rgba(40,70,40,.35)');
      disc(g, x, y, 4, '#3d8b45'); disc(g, x - 1, y - 1, 2, '#58ad5a'); g.fillStyle = '#7cc876'; g.fillRect(x - 2, y - 2, 1, 1);
    } else if (kind === 'bush') {
      disc(g, x, y, 2, '#4a9e50'); disc(g, x, y + 3, 2, '#4a9e50'); g.fillStyle = '#6cbf66'; g.fillRect(x - 1, y - 1, 1, 1); g.fillRect(x - 1, y + 2, 1, 1);
    } else {
      const cols = ['#fff', '#ffd43b', '#ff8fab'];
      for (let k = 0; k < 4; k++) { g.fillStyle = cols[k % 3]; g.fillRect(x + (k % 2) * 2 - 1, y + (k * 3) % 7, 1, 1); }
    }
  }
  if (side !== 'f') { g.fillStyle = 'rgba(0,0,0,.12)'; g.fillRect(near(0), 0, 1, H); }
  if (dark) { g.globalCompositeOperation = 'multiply'; g.fillStyle = '#8f8aa3'; g.fillRect(0, 0, W, H); }
  return (cache[key] = c.toDataURL());
}

// Ставить тайли узбіч у CSS-змінні сторінки.
export function mountPageVerges() {
  const st = document.documentElement.style;
  for (const side of ['l', 'r', 'f']) {
    st.setProperty(`--vg-${side}`, `url(${pageTile(side)})`);
    st.setProperty(`--vg-${side}-d`, `url(${pageTile(side, true)})`);
  }
}
