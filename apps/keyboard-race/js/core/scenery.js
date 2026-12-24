// Оточення траси: узбіччя з травою, деревами, кущами й ліхтарями (вигляд згори, піксель-арт).
// Узбіччя прокручується назад, коли твоя машинка їде, — так видно швидкість.
const cache = {};

function rng(seed) { return () => { seed = (seed * 1103515245 + 12345) >>> 0; return (seed >>> 8) / 16777216; }; }
function disc(g, cx, cy, r, col) { g.fillStyle = col; for (let y = -r; y <= r; y++) for (let x = -r; x <= r; x++) if (x * x + y * y <= r * r + r * 0.6) g.fillRect(cx + x, cy + y, 1, 1); }

/* ---------- чанки: поле складається з різних квадратиків, а не з одного повторюваного малюнка ---------- */
const px = (g, x, y, col, w = 1, h = 1) => { g.fillStyle = col; g.fillRect(x, y, w, h); };
const DRAW = {
  tree(g, x, y, R = 4) {
    disc(g, x + 1, y + 1, R, 'rgba(40,70,40,.35)');
    disc(g, x, y, R, '#3d8b45'); disc(g, x - 1, y - 1, R - 2, '#58ad5a'); px(g, x - 2, y - 2, '#7cc876');
  },
  bush(g, x, y) { disc(g, x, y, 2, '#4a9e50'); disc(g, x + 3, y, 2, '#4a9e50'); px(g, x - 1, y - 1, '#6cbf66'); px(g, x + 2, y - 1, '#6cbf66'); },
  shrub(g, x, y) { disc(g, x, y, 2, '#4a9e50'); px(g, x - 1, y - 1, '#6cbf66'); },
  flow(g, x, y, r) { const cols = ['#fff', '#ffd43b', '#ff8fab']; const n = r() * 3 | 0; for (let k = 0; k < 4; k++) px(g, x + (k * 3) % 7 - 3, y + (k % 2) * 2 - 1, cols[(k + n) % 3]); },
  tuft(g, x, y) { px(g, x - 1, y, '#6fb04f', 1, 2); px(g, x, y - 1, '#6fb04f', 1, 3); px(g, x + 1, y, '#6fb04f', 1, 2); },
  stone(g, x, y) { px(g, x - 1, y + 1, 'rgba(40,70,40,.3)', 4, 1); px(g, x - 1, y - 1, '#a9b0b8', 3, 2); px(g, x - 1, y - 1, '#ced3d9', 2, 1); },
};
// Що може бути в чанку: [назва, як часто, [предмет, x, y, розмір]…]; x та y — частки чанка.
const FIELD = [
  ['grass', 9], ['tuft', 5, ['tuft', .3, .4], ['tuft', .7, .65]], ['flow', 2, ['flow', .5, .5]], ['flow2', 1, ['flow', .3, .3], ['flow', .65, .7], ['tuft', .7, .3]],
  ['shrub', 2, ['shrub', .5, .5]], ['bush', 2, ['bush', .45, .5], ['tuft', .75, .8]], ['tree', 3, ['tree', .5, .5]], ['small', 2, ['tree', .5, .5, 3], ['flow', .7, .82]],
  ['grove', 1, ['tree', .3, .35], ['tree', .7, .66, 3], ['shrub', .25, .8]], ['big', 1, ['tree', .5, .5, 5]], ['stone', 1, ['stone', .5, .55], ['tuft', .7, .4]],
];
// Узбіччя траси — вузька смужка: по одному предмету на чанк.
const VERGE = [['grass', 4], ['tuft', 3, ['tuft', .5, .5]], ['flow', 2, ['flow', .5, .5]], ['shrub', 2, ['shrub', .5, .5]], ['bush', 2, ['bush', .4, .5]], ['tree', 4, ['tree', .5, .45]], ['small', 2, ['tree', .5, .5, 3]], ['stone', 1, ['stone', .5, .5]]];

// Малює мапу cols×rows чанків. Однакові предмети не стоять поруч, навіть на стику повтору.
function chunks(g, kinds, cols, rows, cw, ch, r) {
  const W = cols * cw, H = rows * ch, map = [];
  px(g, 0, 0, '#93cf6f', W, H);
  for (let i = W * H / 18; i > 0; i--) px(g, r() * W | 0, r() * H | 0, r() < .5 ? '#7fbf5e' : '#a6da84', 1 + (r() * 2 | 0), 1);
  const total = kinds.reduce((a, k) => a + k[1], 0);
  const roll = () => { let n = r() * total; return kinds.find(k => (n -= k[1]) < 0) || kinds[0]; };
  const at = (x, y) => map[((y + rows) % rows) * cols + (x + cols) % cols];
  for (let y = 0; y < rows; y++) for (let x = 0; x < cols; x++) {
    let k, n = 0;
    do k = roll(); while (n++ < 12 && k[0] !== 'grass' && [at(x - 1, y), at(x, y - 1), at(x + 1, y), at(x, y + 1)].includes(k));
    map[y * cols + x] = k;
    const flip = r() < .5, jx = (r() - .5) * cw * .55, jy = (r() - .5) * (ch > 10 ? ch * .55 : 2);
    const fit = (v, len) => (len > 12 ? Math.max(6, Math.min(len - 7, v)) : v); // предмет не вилазить за свій чанк
    for (const [what, fx, fy, size] of k.slice(2)) DRAW[what](g, Math.round(x * cw + fit((flip ? 1 - fx : fx) * cw + jx, cw)), Math.round(y * ch + fit(fy * ch + jy, ch)), size || (what === 'flow' ? r : undefined));
  }
}
function canvas(w, h) { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; }

// Узбіччя траси. side: 'top' — дорога знизу тайла, 'bot' — дорога зверху.
export const VERGE_W = 640, VERGE_H = 10; // у пікселях малюнка; на екрані ×3
export function tile(side) {
  if (cache[side]) return cache[side];
  const c = canvas(VERGE_W, VERGE_H), g = c.getContext('2d'), top = side === 'top';
  chunks(g, VERGE, VERGE_W / 20, 1, 20, VERGE_H, rng(top ? 7 : 42));
  // ліхтарі біля дороги — рівним кроком, на межі чанків
  const farY = top ? 3 : VERGE_H - 4, dir = top ? 1 : -1;
  for (let x = 79; x < VERGE_W; x += 80) {
    px(g, x, farY - 1, '#6c7380', 2, 2);
    for (let k = 1; k <= 4; k++) px(g, x + 1, farY + dir * k, '#6c7380');
    px(g, x, farY + dir * 5, '#ffe066', 3, 1);
  }
  px(g, 0, top ? VERGE_H - 1 : 0, 'rgba(0,0,0,.12)', VERGE_W, 1);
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

// Фон сайту. side: 'l' і 'r' — вертикальні узбіччя (дорога праворуч / ліворуч), 'f' — поле навколо траси.
// dark — приглушені кольори для темної теми. Розміри на екрані (×3) — у css/kids.css.
export function pageTile(side, dark = false) {
  const key = 'p' + side + (dark ? 'd' : '');
  if (cache[key]) return cache[key];
  const field = side === 'f', W = field ? 480 : 40, H = field ? 288 : 480;
  const c = canvas(W, H), g = c.getContext('2d');
  if (field) chunks(g, FIELD, 20, 12, 24, 24, rng(5));
  else {
    chunks(g, FIELD, 2, 24, 20, 20, rng(side === 'l' ? 11 : 29));
    const near = x => side === 'l' ? W - 1 - x : x, dir = side === 'l' ? 1 : -1; // відстань від дороги → координата
    for (let y = 19; y < H; y += 60) {
      px(g, near(3) - 1, y, '#6c7380', 2, 2);
      for (let k = 1; k <= 4; k++) px(g, near(3) + dir * k, y + 1, '#6c7380');
      px(g, near(3) + dir * 5, y, '#ffe066', 1, 3);
    }
    px(g, near(0), 0, 'rgba(0,0,0,.12)', 1, H);
  }
  if (dark) { g.globalCompositeOperation = 'multiply'; px(g, 0, 0, '#8f8aa3', W, H); }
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
