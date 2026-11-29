// Піксельні машинки (ті самі, що в MOUSE RACER), повернуті носом праворуч.
const K = '#16161d', GL = '#9be7ff';
const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
function mk(w, h, fn) { const c = document.createElement('canvas'); c.width = w; c.height = h; fn(c.getContext('2d')); return c; }
function shade(hex, a) { const n = parseInt(hex.slice(1), 16); const f = v => clamp(v + a, 0, 255); return `rgb(${f(n >> 16)},${f((n >> 8) & 255)},${f(n & 255)})`; }
function lights(g, w, h) { g.fillStyle = '#ffe45c'; g.fillRect(2, 1, 2, 1); g.fillRect(w - 4, 1, 2, 1); g.fillStyle = '#ff3b3b'; g.fillRect(2, h - 2, 2, 1); g.fillRect(w - 4, h - 2, 2, 1); }
function base(g, w, h, c, hood, trunk) {
  g.fillStyle = K; g.fillRect(1, 0, w - 2, h); g.fillRect(0, 3, w, 4); g.fillRect(0, h - 7, w, 4);
  g.fillStyle = c; g.fillRect(2, 1, w - 4, h - 2);
  g.fillStyle = shade(c, -34); g.fillRect(2, 1, 1, h - 2); g.fillRect(w - 3, 1, 1, h - 2);
  g.fillStyle = GL; g.fillRect(3, hood, w - 6, 3); g.fillRect(3, h - trunk - 2, w - 6, 2);
  g.fillStyle = shade(c, 30); g.fillRect(3, hood + 3, w - 6, h - trunk - hood - 5);
  lights(g, w, h);
}
const PAINT = {
  car(g, w, h, c, d) { base(g, w, h, c, d.hood, d.trunk); },
  sport(g, w, h, c, d) { base(g, w, h, c, d.hood, d.trunk); g.fillStyle = '#fff'; g.fillRect((w >> 1) - 1, 1, 2, d.hood - 1); g.fillRect((w >> 1) - 1, d.hood + 4, 2, h - d.hood - d.trunk - 6); g.fillStyle = K; g.fillRect(1, h - 2, w - 2, 1); },
  taxi(g, w, h, c, d) { base(g, w, h, c, d.hood, d.trunk); const ry = d.hood + 4; for (let x = 3; x < w - 3; x++) { g.fillStyle = x % 2 ? K : '#fff'; g.fillRect(x, ry, 1, 1); g.fillStyle = x % 2 ? '#fff' : K; g.fillRect(x, ry + 4, 1, 1); } g.fillStyle = K; g.fillRect(4, ry + 1, w - 8, 3); g.fillStyle = '#ff8c2b'; g.fillRect(5, ry + 2, w - 10, 1); },
  minivan(g, w, h, c, d) { base(g, w, h, c, d.hood, d.trunk); g.fillStyle = shade(c, -45); g.fillRect(4, d.hood + 4, 1, h - d.trunk - d.hood - 7); g.fillRect(w - 5, d.hood + 4, 1, h - d.trunk - d.hood - 7); },
  van(g, w, h, c) {
    g.fillStyle = K; g.fillRect(1, 0, w - 2, h); g.fillRect(0, 3, w, 4); g.fillRect(0, h - 8, w, 4);
    g.fillStyle = c; g.fillRect(2, 1, w - 4, 7); g.fillStyle = GL; g.fillRect(3, 3, w - 6, 3);
    g.fillStyle = '#f1f3f5'; g.fillRect(2, 9, w - 4, h - 10); g.fillStyle = '#ced4da'; g.fillRect(2, 9, 1, h - 10); g.fillRect(w - 3, 9, 1, h - 10);
    g.fillStyle = c; g.fillRect(4, 13, w - 8, 5); g.fillStyle = '#fff'; g.fillRect(5, 15, w - 10, 1); lights(g, w, h);
  },
  bus(g, w, h, c) {
    g.fillStyle = K; g.fillRect(1, 0, w - 2, h); g.fillRect(0, 5, w, 4); g.fillRect(0, h - 10, w, 4);
    g.fillStyle = c; g.fillRect(2, 1, w - 4, h - 2); g.fillStyle = shade(c, 34); g.fillRect(4, 6, w - 8, h - 9);
    g.fillStyle = GL; g.fillRect(3, 2, w - 6, 3); for (let y = 8; y < h - 5; y += 5) { g.fillRect(2, y, 1, 3); g.fillRect(w - 3, y, 1, 3); }
    g.fillStyle = shade(c, -50); g.fillRect(5, 9, w - 10, 4); g.fillRect(5, (h / 2 | 0) - 1, w - 10, 4); g.fillRect(5, h - 11, w - 10, 4); lights(g, w, h);
  },
  ambulance(g, w, h) {
    PAINT.van(g, w, h, '#f8f9fa'); g.fillStyle = '#f8f9fa'; g.fillRect(3, 9, w - 6, h - 10);
    g.fillStyle = '#e03131'; g.fillRect(2, 9, 1, h - 10); g.fillRect(w - 3, 9, 1, h - 10);
    const cx = w >> 1; g.fillRect(cx - 1, 13, 3, 9); g.fillRect(cx - 4, 16, 9, 3); g.fillStyle = K; g.fillRect(3, 7, w - 6, 2);
  },
  police(g, w, h) {
    base(g, w, h, '#f8f9fa', 6, 4); g.fillStyle = '#22252b'; g.fillRect(2, 1, w - 4, 5); g.fillRect(2, h - 4, w - 4, 3);
    g.fillStyle = '#3a86ff'; g.fillRect(2, 9, 1, 6); g.fillRect(w - 3, 9, 1, 6); lights(g, w, h); g.fillStyle = K; g.fillRect(3, 11, w - 6, 2);
    g.fillStyle = '#ff3b3b'; g.fillRect(3, 11, 2, 2); g.fillStyle = '#4dabf7'; g.fillRect(w - 5, 11, 2, 2);
  },
  fire(g, w, h) {
    g.fillStyle = K; g.fillRect(1, 0, w - 2, h); g.fillRect(0, 3, w, 4); g.fillRect(0, h - 14, w, 4); g.fillRect(0, h - 8, w, 4);
    g.fillStyle = '#e03131'; g.fillRect(2, 1, w - 4, h - 2); g.fillStyle = '#ced4da'; g.fillRect(2, 0, w - 4, 1);
    g.fillStyle = GL; g.fillRect(3, 3, w - 6, 3); g.fillStyle = K; g.fillRect(3, 7, w - 6, 2);
    g.fillStyle = '#ffd60a'; g.fillRect(2, 11, 1, h - 14); g.fillRect(w - 3, 11, 1, h - 14);
    g.fillStyle = '#dee2e6'; g.fillRect(5, 12, 1, h - 16); g.fillRect(w - 6, 12, 1, h - 16); for (let y = 13; y < h - 5; y += 3) g.fillRect(5, y, w - 10, 1);
    g.fillStyle = '#868e96'; g.fillRect(4, h - 4, w - 8, 2); lights(g, w, h);
  },
};

// Порядок = порядок відкриття в гаражі. stars — скільки зірочок потрібно.
export const CARS = [
  { id: 'sedan', name: 'Легковик', w: 12, h: 21, paint: 'car', hood: 6, trunk: 4, stars: 0, paintable: true },
  { id: 'mini', name: 'Малятко', w: 11, h: 17, paint: 'car', hood: 4, trunk: 3, stars: 3, paintable: true },
  { id: 'taxi', name: 'Таксі', w: 12, h: 21, paint: 'taxi', hood: 5, trunk: 4, stars: 6, color: '#ffc800' },
  { id: 'sport', name: 'Спорткар', w: 12, h: 20, paint: 'sport', hood: 7, trunk: 3, stars: 10, paintable: true },
  { id: 'minivan', name: 'Мінівен', w: 12, h: 23, paint: 'minivan', hood: 4, trunk: 2, stars: 14, paintable: true },
  { id: 'van', name: 'Фургон', w: 13, h: 26, paint: 'van', stars: 18, paintable: true },
  { id: 'police', name: 'Поліція', w: 12, h: 21, paint: 'police', stars: 23 },
  { id: 'ambulance', name: 'Швидка', w: 13, h: 27, paint: 'ambulance', stars: 28 },
  { id: 'bus', name: 'Автобус', w: 14, h: 42, paint: 'bus', stars: 34, paintable: true },
  { id: 'fire', name: 'Пожежна', w: 14, h: 36, paint: 'fire', stars: 40 },
];
export const COLORS = ['#e03131', '#1c7ed6', '#2f9e44', '#f08c00', '#7048e8', '#e64980', '#0ca678', '#ffd60a', '#495057', '#74c0fc'];
export const carById = id => CARS.find(c => c.id === id) || CARS[0];

const cache = new Map();
// Повертає canvas машинки носом праворуч у масштабі scale (1 піксель спрайта = scale пікселів).
export function carCanvas(id, color, scale = 3) {
  const d = carById(id);
  const c = d.paintable ? color : (d.color || color);
  const key = `${d.id}|${c}|${scale}`;
  if (cache.has(key)) return cache.get(key);
  const spr = mk(d.w, d.h, g => PAINT[d.paint](g, d.w, d.h, c, d));
  // спрайт носом угору → повертаємо на 90° за годинниковою стрілкою
  const out = mk(d.h * scale, d.w * scale, g => {
    g.imageSmoothingEnabled = false;
    g.translate(d.h * scale, 0);
    g.rotate(Math.PI / 2);
    g.drawImage(spr, 0, 0, d.w * scale, d.h * scale);
  });
  cache.set(key, out);
  return out;
}
// Копія canvas для вставлення в DOM (кешований не можна вставити двічі).
export function carEl(id, color, scale = 3, cls = 'pcar') {
  const src = carCanvas(id, color, scale);
  const c = document.createElement('canvas');
  c.width = src.width; c.height = src.height; c.className = cls;
  c.getContext('2d').drawImage(src, 0, 0);
  c.setAttribute('aria-hidden', 'true');
  return c;
}
export function carDataURL(id, color, scale = 3) { return carCanvas(id, color, scale).toDataURL(); }
