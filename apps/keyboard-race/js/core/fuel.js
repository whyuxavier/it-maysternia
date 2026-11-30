// Каністри бензину: заробляються в «Швидкості друку» та щоденному тренуванні, витрачаються в гаражі.
import { store } from './store.js';
import { CARS, COLORS, STAR_COLORS, EXCL_COLORS, COLOR_PRICE, carById } from './cars.js';
import { totalStars } from './stats.js';

const R = () => store.data.race;
export const fuel = () => store.data.fuel;
export function addFuel(n) { if (n > 0) { store.data.fuel += n; store.data.fuelEarned += n; store.save(); } return n; }

export const hasCar = c => (c.price ? R().owned.includes(c.id) : totalStars() >= (c.stars || 0));
export const hasColor = col => COLORS.includes(col) || R().paints.includes(col) || STAR_COLORS.some(x => x.c === col && totalStars() >= x.stars);
export const isExclColor = col => EXCL_COLORS.some(x => x.c === col);

// Службові машини раніше відкривалися зірочками — хто вже мав їх, лишає собі.
const LEGACY = { police: 23, ambulance: 28, fire: 40 };
export function grantLegacy() {
  const st = totalStars();
  let changed = false;
  for (const [id, need] of Object.entries(LEGACY)) if (st >= need && !R().owned.includes(id)) { R().owned.push(id); changed = true; }
  if (changed) store.save();
}
export function myCar() { const c = carById(R().car); return hasCar(c) ? c : CARS[0]; }
export function myColor() { return hasColor(R().color) ? R().color : COLORS[0]; }

// Повертає true, якщо покупка вдалася.
export function buyCar(c) {
  if (!c.price || hasCar(c) || fuel() < c.price) return false;
  store.data.fuel -= c.price; R().owned.push(c.id); R().car = c.id; store.save();
  return true;
}
export function buyColor(col) {
  if (hasColor(col) || fuel() < COLOR_PRICE) return false;
  store.data.fuel -= COLOR_PRICE; R().paints.push(col); R().color = col; store.save();
  return true;
}
export const fuelWord = n => {
  const a = n % 10, b = n % 100;
  return a === 1 && b !== 11 ? 'каністра' : a >= 2 && a <= 4 && (b < 12 || b > 14) ? 'каністри' : 'каністр';
};
