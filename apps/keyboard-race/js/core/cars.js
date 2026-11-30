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
  // ---- ексклюзиви за каністри ----
  supercar(g, w, h, c) {
    g.fillStyle = K; g.fillRect(1, 0, w - 2, h); g.fillRect(0, 3, w, 5); g.fillRect(0, h - 8, w, 5);
    g.fillStyle = c; g.fillRect(2, 1, w - 4, h - 2);
    g.fillStyle = shade(c, 40); g.fillRect(3, 2, w - 6, 5);
    g.fillStyle = shade(c, -40); g.fillRect(2, 1, 1, h - 2); g.fillRect(w - 3, 1, 1, h - 2);
    g.fillStyle = GL; g.fillRect(3, 7, w - 6, 3); g.fillRect(4, 10, w - 8, 1);
    g.fillStyle = K; for (let y = 12; y < h - 5; y += 2) g.fillRect(4, y, w - 8, 1);
    g.fillStyle = K; g.fillRect(2, 9, 1, 3); g.fillRect(w - 3, 9, 1, 3);
    g.fillStyle = K; g.fillRect(0, h - 3, w, 3); g.fillStyle = shade(c, -20); g.fillRect(1, h - 2, w - 2, 1);
    g.fillStyle = '#ffe45c'; g.fillRect(2, 1, 2, 1); g.fillRect(w - 4, 1, 2, 1);
  },
  moto(g, w, h, c) {
    const m = w >> 1;
    g.fillStyle = K; g.fillRect(m - 1, 0, 3, 5); g.fillRect(m - 1, h - 5, 3, 5);
    g.fillStyle = '#5c5f66'; g.fillRect(m, 1, 1, 3); g.fillRect(m, h - 4, 1, 3);
    g.fillStyle = K; g.fillRect(0, 5, w, 1); g.fillRect(m - 2, 3, 5, h - 7);
    g.fillStyle = c; g.fillRect(m - 1, 3, 3, h - 7); g.fillRect(m - 2, 6, 5, 3);
    g.fillStyle = shade(c, 40); g.fillRect(m, 4, 1, 4);
    g.fillStyle = '#343a40'; g.fillRect(m - 2, 10, 5, 3);
    g.fillStyle = K; g.fillRect(m - 1, 8, 3, 3); g.fillStyle = '#f8f9fa'; g.fillRect(m - 1, 8, 3, 2); g.fillStyle = GL; g.fillRect(m - 1, 8, 3, 1);
    g.fillStyle = '#ffe45c'; g.fillRect(m, 2, 1, 1); g.fillStyle = '#ff3b3b'; g.fillRect(m, h - 6, 1, 1);
  },
  f1(g, w, h, c) {
    const m = w >> 1;
    g.fillStyle = K; g.fillRect(0, 3, 3, 6); g.fillRect(w - 3, 3, 3, 6); g.fillRect(0, h - 10, 4, 7); g.fillRect(w - 4, h - 10, 4, 7);
    g.fillStyle = '#5c5f66'; g.fillRect(1, 4, 1, 4); g.fillRect(w - 2, 4, 1, 4); g.fillRect(1, h - 9, 2, 5); g.fillRect(w - 3, h - 9, 2, 5);
    g.fillStyle = K; g.fillRect(1, 0, w - 2, 3); g.fillRect(m - 2, 2, 5, 11); g.fillRect(m - 4, 11, 9, h - 15);
    g.fillStyle = c; g.fillRect(2, 1, w - 4, 1); g.fillRect(m - 1, 2, 3, 11); g.fillRect(m - 3, 12, 7, h - 17);
    g.fillStyle = shade(c, 45); g.fillRect(m, 3, 1, 8);
    g.fillStyle = K; g.fillRect(m - 1, 12, 3, 5); g.fillStyle = '#ffd60a'; g.fillRect(m - 1, 13, 3, 2); g.fillStyle = GL; g.fillRect(m - 1, 13, 3, 1);
    g.fillStyle = shade(c, -45); g.fillRect(m - 3, 18, 1, h - 23); g.fillRect(m + 3, 18, 1, h - 23);
    g.fillStyle = K; g.fillRect(1, h - 3, w - 2, 3); g.fillStyle = c; g.fillRect(2, h - 2, w - 4, 1);
    g.fillStyle = '#ff3b3b'; g.fillRect(m, h - 4, 1, 1);
  },
  tank(g, w, h, c) {
    const m = w >> 1, top = 6;
    g.fillStyle = K; g.fillRect(0, top, 4, h - top); g.fillRect(w - 4, top, 4, h - top);
    g.fillStyle = '#5c5f66'; for (let y = top + 1; y < h - 1; y += 2) { g.fillRect(1, y, 2, 1); g.fillRect(w - 3, y, 2, 1); }
    g.fillStyle = K; g.fillRect(3, top + 1, w - 6, h - top - 1);
    g.fillStyle = c; g.fillRect(4, top + 1, w - 8, h - top - 2);
    g.fillStyle = shade(c, -35); g.fillRect(4, h - 4, w - 8, 3);
    g.fillStyle = K; g.fillRect(3, top + 6, w - 6, 9);
    g.fillStyle = shade(c, 28); g.fillRect(4, top + 7, w - 8, 7);
    g.fillStyle = shade(c, -30); g.fillRect(m - 1, top + 9, 2, 2);
    g.fillStyle = K; g.fillRect(m - 1, 0, 2, top + 7); g.fillRect(m - 2, 0, 4, 2);
  },
};

// Порядок = порядок відкриття в гаражі. stars — скільки зірочок потрібно; price — ціна в каністрах (ексклюзиви).
export const CARS = [
  // звичайні — від маленьких до великих, відкриваються зірочками
  { id: 'sedan', name: 'Легковик', w: 12, h: 21, paint: 'car', hood: 6, trunk: 4, stars: 0, paintable: true },
  { id: 'mini', name: 'Міні', w: 11, h: 17, paint: 'car', hood: 4, trunk: 3, stars: 3, paintable: true },
  { id: 'sport', name: 'Купе', w: 12, h: 20, paint: 'sport', hood: 7, trunk: 3, stars: 6, paintable: true },
  { id: 'taxi', name: 'Таксі', w: 12, h: 21, paint: 'taxi', hood: 5, trunk: 4, stars: 10, color: '#ffc800' },
  { id: 'minivan', name: 'Мінівен', w: 12, h: 23, paint: 'minivan', hood: 4, trunk: 2, stars: 15, paintable: true },
  { id: 'van', name: 'Фургон', w: 13, h: 26, paint: 'van', stars: 21, paintable: true },
  { id: 'bus', name: 'Автобус', w: 14, h: 42, paint: 'bus', stars: 28, paintable: true },
  // ексклюзиви за каністри: швидкісні, службові, танк
  { id: 'moto', name: 'Мотоцикл', w: 7, h: 18, paint: 'moto', price: 10, paintable: true },
  { id: 'supercar', name: 'Спорткар', w: 13, h: 22, paint: 'supercar', price: 15, paintable: true },
  { id: 'f1', name: 'Болід', w: 15, h: 28, paint: 'f1', price: 20, paintable: true },
  { id: 'police', name: 'Поліція', w: 12, h: 21, paint: 'police', price: 25 },
  { id: 'ambulance', name: 'Швидка', w: 13, h: 27, paint: 'ambulance', price: 30 },
  { id: 'fire', name: 'Пожежна', w: 14, h: 36, paint: 'fire', price: 35 },
  { id: 'tank', name: 'Танк', w: 14, h: 26, paint: 'tank', price: 40, paintable: true },
];
// Ексклюзивні кольори за каністри.
export const COLOR_PRICE = 5;
export const EXCL_COLORS = [
  { c: '#e8b923', name: 'Золотий' },
  { c: '#c3cad3', name: 'Срібний' },
  { c: '#2bd96b', name: 'Неоновий' },
  { c: '#2b2b33', name: 'Вугільний' },
  { c: '#c77dff', name: 'Бузковий' },
  { c: '#ff6b1a', name: 'Вогняний' },
];
// Кольори: три основні (RGB) — одразу; решта відкривається зірочками з заїздів.
export const COLORS = ['#e03131', '#2f9e44', '#1c7ed6'];
export const STAR_COLORS = [
  { c: '#ffd60a', name: 'Жовтий', stars: 2 },
  { c: '#f08c00', name: 'Помаранчевий', stars: 4 },
  { c: '#74c0fc', name: 'Блакитний', stars: 7 },
  { c: '#e64980', name: 'Рожевий', stars: 10 },
  { c: '#7048e8', name: 'Фіолетовий', stars: 14 },
  { c: '#0ca678', name: 'Смарагдовий', stars: 18 },
  { c: '#5c7a3a', name: 'Хакі', stars: 22 },
  { c: '#495057', name: 'Графітовий', stars: 27 },
];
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
