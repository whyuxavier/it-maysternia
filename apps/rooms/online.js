// Спільний зв'язок для онлайн-заїздів ІТ-Майстерні (Клавіатурні й Мишкові перегони, кабінет).
// Лише звичайні HTTP-запити — працює і там, де шкільна мережа блокує WebSocket.
export const SB_URL = 'https://tgeafyyjiguzvyfcaqdl.supabase.co', SB_KEY = 'sb_publishable_42ttXYzTtHoj624QWL8iKQ_KrQ9XaM9';
const APPS = { keyboard: 'keyboard-race', mouse: 'mouse-racer' };
export const GAME_NAMES = { keyboard: 'Клавіатурні перегони', mouse: 'Мишкові перегони' };
export const gameURL = (game, code) => new URL(`../${APPS[game]}/${game === 'keyboard' ? '#/online' : '#online'}${code ? '/' + code : ''}`, import.meta.url).href;

export async function rpc(fn, args, token) {
  let r;
  try {
    r = await fetch(`${SB_URL}/rest/v1/rpc/${fn}`, { method: 'POST', headers: { apikey: SB_KEY, 'Content-Type': 'application/json', ...(token ? { Authorization: 'Bearer ' + token } : {}) }, body: JSON.stringify(args), signal: AbortSignal.timeout ? AbortSignal.timeout(9000) : undefined });
  } catch (e) { throw new Error('net'); }
  const t = await r.text(), j = t ? JSON.parse(t) : null;
  if (!r.ok) throw new Error((j && j.message) || 'HTTP ' + r.status);
  return j;
}
const ERR = [
  [/^net$/, 'Немає зв’язку з інтернетом. Перевір мережу й спробуй ще раз.'],
  [/race not found|class not found/, 'Такого коду немає. Перевір цифри.'],
  [/class closed/, 'Учитель закрив вхід у клас.'],
  [/is full/, 'Тут уже немає вільних місць.'],
  [/name required/, 'Напиши своє ім’я.'],
  [/other game/, 'Цей код від іншої гри.'],
  [/no players/, 'Ще ніхто не приєднався.'],
  [/too many/, 'Зараз забагато заїздів. Спробуй за хвилину.'],
];
export const errText = e => (ERR.find(x => x[0].test(e.message)) || [0, 'Не вийшло. Спробуй ще раз.'])[1];
export const isGone = e => /not in race|not in class|race not found/.test(e.message);

// Ім'я за замовчуванням: останнє введене або учень, який увійшов у Майстерні.
export function savedName() {
  try {
    const n = localStorage.getItem('itm-online-name'); if (n) return n;
    const p = JSON.parse(localStorage.getItem('itm-profiles') || '{}'), me = JSON.parse(localStorage.getItem('itm-me') || 'null');
    return (me && p[me.id] && p[me.id].name || '').slice(0, 30);
  } catch (e) { return ''; }
}
export const saveName = n => { try { localStorage.setItem('itm-online-name', n); } catch (e) { /* */ } };
const mem = (k, v) => { try { if (v === undefined) return JSON.parse(sessionStorage.getItem(k) || 'null'); v === null ? sessionStorage.removeItem(k) : sessionStorage.setItem(k, JSON.stringify(v)); } catch (e) { return null; } };

// Місця: хто за цей час набрав більше. Хто встиг увесь текст — за часом.
export function ranking(players, game) {
  const l = players.filter(p => p.in);
  return l.sort((a, b) => game === 'keyboard' ? b.p - a.p || (a.d ?? 1e9) - (b.d ?? 1e9) : b.p - a.p);
}

// Опитування стану з єдиним годинником сервера.
class Poller {
  constructor(onState, onLost) { this.onState = onState; this.onLost = onLost; this.cfg = null; this.round = null; this.offs = []; this.offset = 0; this.alive = true; this.fails = 0; this.state = null; }
  now() { return Date.now() + this.offset; }
  // Скільки мс від старту (до старту — від'ємне).
  elapsed() { return this.state && this.state.start ? this.now() - this.state.start : -1e9; }
  async once() {
    const t0 = Date.now();
    const s = await this.ask(this.round);
    if (!this.alive || !s) return s;
    const t1 = Date.now();
    // найточніша оцінка — з найшвидшої відповіді
    this.offs.push({ rtt: t1 - t0, o: s.now - (t0 + t1) / 2 }); if (this.offs.length > 12) this.offs.shift();
    this.offset = this.offs.slice().sort((a, b) => a.rtt - b.rtt)[0].o;
    if (s.cfg) { this.cfg = s.cfg; this.round = s.round; }
    s.cfg = this.cfg; this.state = s; this.fails = 0;
    this.onState(s);
    return s;
  }
  delay() {
    const s = this.state; if (!s) return 1000;
    const n = s.players.length;
    if (s.status === 'run') return n > 16 ? 1500 : n > 6 ? 1100 : 750;
    return 1300;
  }
  run() {
    const step = async () => {
      if (!this.alive) return;
      try { await this.once(); }
      catch (e) { if (!this.alive) return; if (isGone(e)) { this.stop(); return this.onLost(e); } this.fails++; this.onFail && this.onFail(this.fails); }
      if (this.alive) this.timer = setTimeout(step, this.delay() + Math.min(4000, this.fails * 700));
    };
    step();
  }
  stop() { this.alive = false; clearTimeout(this.timer); }
}

// Гравець. mine() повертає {pos, st, done} для поточного заїзду.
export class Player extends Poller {
  constructor({ game, onState, onLost }) { super(onState, onLost); this.game = game; this.mine = () => ({ pos: 0, st: {}, done: null }); }
  async join(code, name, car, color) {
    const j = await rpc('itm_race_join', { p_code: code, p_name: name, p_car: car, p_color: color, p_game: this.game });
    this.token = j.token; this.id = j.id; this.code = j.code; mem('itm-race-' + this.game, { t: j.token, id: j.id, code: j.code }); this.run();
  }
  // Після оновлення сторінки повертає в той самий заїзд.
  static async resume(game, code) { const m = mem('itm-race-' + game); return m && m.code === code ? m : null; }
  attach(m) { this.token = m.t; this.id = m.id; this.code = m.code; this.run(); }
  ask(known) { const m = this.mine() || {}; return rpc('itm_race_tick', { p_token: this.token, p_round: this.round || 0, p_pos: m.pos || 0, p_st: m.st || {}, p_done: m.done == null ? null : Math.round(m.done), p_known: known }); }
  // Нова машинка: запити йдуть по черзі, відправляється лише останній вибір.
  setCar(car, color) {
    this.look = [car, color];
    this.sending = this.sending || (async () => {
      try { while (this.look) { const [c, k] = this.look; this.look = null; await rpc('itm_race_car', { p_token: this.token, p_car: c, p_color: k }); } }
      finally { this.sending = null; }
      if (this.alive) await this.once();
    })();
    return this.sending;
  }
  leave() { this.stop(); mem('itm-race-' + this.game, null); return rpc('itm_race_leave', { p_token: this.token }).catch(() => {}); }
}
// Ведучий: друг, що створив заїзд (ключ), або вчитель (сеанс входу).
export class Host extends Poller {
  constructor({ code, key, auth, onState, onLost }) { super(onState || (() => {}), onLost || (() => {})); this.code = code; this.key = key || null; this.auth = auth; }
  async act(action, cfg, player) { const s = await rpc('itm_race_host', { p_code: this.code, p_host: this.key, p_action: action, p_cfg: cfg || null, p_player: player || null, p_known: this.round }, this.auth && await this.auth()); return s; }
  ask() { return this.act('watch'); }
}
export const hostKey = (code, key) => mem('itm-host-' + code, key);

// Учень класу: чекає на заїзд від учителя.
export async function joinClass(code, name) { const j = await rpc('itm_class_join', { p_code: code, p_name: name }); mem('itm-class', j); return j; }
export const myClass = () => mem('itm-class');
export const leaveClass = () => mem('itm-class', null);
export function waitClass(token, game, onRace, onInfo, onLost) {
  let alive = true, t;
  const step = async () => {
    if (!alive) return;
    try { const j = await rpc('itm_class_poll', { p_token: token }); if (!alive) return; onInfo(j); const r = j.races.find(x => x.game === game && x.status !== 'end'); if (r) { alive = false; return onRace(r.code, j.name); } onInfo(j, j.races.find(x => x.game !== game && x.status !== 'end')); }
    catch (e) { if (alive && isGone(e)) { alive = false; leaveClass(); return onLost(e); } }
    if (alive) t = setTimeout(step, 2500);
  };
  step();
  return () => { alive = false; clearTimeout(t); };
}

// Заїзд друку на час: спільний текст для всіх, довший, ніж хтось устигне набрати.
export const KB_WHAT = [['w1', 'Легкі слова'], ['w2', 'Складніші слова'], ['s', 'Речення']];
export const RACE_DUR = [[60, '1 хв'], [90, '1,5 хв'], [120, '2 хв']];
export async function keyboardCfg({ lang, what, dur }) {
  const { generate } = await import('../keyboard-race/js/core/generate.js');
  const text = generate({ lang, mode: what === 's' ? 'sentences' : 'words', level: what === 'w2' ? 'intermediate' : 'beginner', caps: what === 's', punct: what === 's', numbers: false, order: 'random', custom: '' }, dur * 11).trim();
  return { lang, what, text, dur };
}
// Скільки знаків набрав гравець (p.p — частка спільного тексту).
export const chars = (p, cfg) => Math.round(Math.min(1, p.p) * cfg.text.length);
export const mouseCfg = dur => ({ dur });
