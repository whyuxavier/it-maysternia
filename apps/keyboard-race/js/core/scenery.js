// Оточення траси: узбіччя з травою, деревами, кущами й ліхтарями (вигляд згори, піксель-арт).
// Узбіччя прокручується назад, коли твоя машинка їде, — так видно швидкість.
const TW = 160, TH = 10;
const cache = {};

function rng(seed) { return () => { seed = (seed * 1103515245 + 12345) >>> 0; return (seed >>> 8) / 16777216; }; }
function disc(g, cx, cy, r, col) { g.fillStyle = col; for (let y = -r; y <= r; y++) for (let x = -r; x <= r; x++) if (x * x + y * y <= r * r + r * 0.6) g.fillRect(cx + x, cy + y, 1, 1); }

// side: 'top' — дорога знизу тайла, 'bot' — дорога зверху.
function tile(side) {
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

export const vergeHTML = side => `<div class="verge ${side}" aria-hidden="true"></div>`;

// Підключає узбіччя до траси. set(chars) — скільки проїхала твоя машинка; tick() — у кожному кадрі.
export function mountScenery(trackEl, still = false) {
  const vs = [...trackEl.querySelectorAll('.verge')];
  vs.forEach(v => { v.style.backgroundImage = `repeating-linear-gradient(90deg,#e8574f 0 14px,#fbfbfa 14px 28px), url(${tile(v.classList.contains('top') ? 'top' : 'bot')})`; });
  let cur = 0, target = 0;
  const apply = () => vs.forEach(v => {
    const x = cur.toFixed(1) + 'px';
    v.style.backgroundPosition = v.classList.contains('top') ? `${x} 100%, ${x} 0` : `${x} 0, ${x} 100%`;
  });
  apply();
  return {
    set(chars) { target = -chars * 9; },
    tick() {
      if (still) return;
      if (Math.abs(target - cur) < .3) return;
      cur += (target - cur) * 0.12;
      apply();
    },
  };
}
