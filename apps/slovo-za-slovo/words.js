/* ================================================================
   Слово за слово — режими «Привид» і «Перетворення» (лише українська)
   Спирається на game.js: $, UI, Sound, Streak, STORAGE, plural, toMenu
   ================================================================ */
'use strict';
const Words = (() => {
/* ---------------- СЛОВНИК СЛОВОФОРМ ---------------- */
let WORDS = null, COMMON_F = null, A_LIST = null, loadingP = null;
function dec(s) {
  const out = []; let prev = '', i = 0; const n = s.length;
  while (i < n) {
    const k = parseInt(s[i], 16); i++; let j = i; while (j < n && s.charCodeAt(j) >= 128) j++;
    const w = prev.slice(0, k) + s.slice(i, j); out.push(w); prev = w; i = j;
  }
  return out.map(w => w.replace(/ʼ/g, "'"));
}
function load() {
  if (WORDS) return Promise.resolve();
  return loadingP || (loadingP = fetch('dict-forms.txt', { cache: 'force-cache' }).then(r => { if (!r.ok) throw new Error('forms'); return r.text(); }).then(txt => {
    const [a, b] = txt.trim().split('\n').map(dec);
    A_LIST = a; COMMON_F = new Set(a);
    const r = new Array(a.length + b.length); let i = 0, j = 0, k = 0;
    while (i < a.length && j < b.length) r[k++] = a[i] < b[j] ? a[i++] : b[j++];
    while (i < a.length) r[k++] = a[i++]; while (j < b.length) r[k++] = b[j++];
    WORDS = r;
  }).catch(e => { loadingP = null; throw e; }));
}
const lower = p => { let lo = 0, hi = WORDS.length; while (lo < hi) { const m = (lo + hi) >> 1; if (WORDS[m] < p) lo = m + 1; else hi = m; } return lo; };
const isWord = w => WORDS[lower(w)] === w;
function wordsWith(p, minLen, limit = 5000) { const r = []; for (let i = lower(p); i < WORDS.length && WORDS[i].startsWith(p) && r.length < limit; i++) if (WORDS[i].length >= minLen) r.push(WORDS[i]); return r; }

/* ---------------- ЗБЕРЕЖЕННЯ (ті самі ключі, що були в «Привиді») ---------------- */
const read = k => { try { return JSON.parse(localStorage.getItem(k) || '{}') || {}; } catch (e) { return {}; } };
const write = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) { /* ignore */ } };
const GK = 'pryvyd-v1', MK = 'pryvyd-morph-v1';
const ST = (() => {
  const s = read(GK), n = Array.isArray(s.names) ? s.names : [], str = (v, l) => typeof v === 'string' ? v.slice(0, l) : '';
  return { L: [3, 4, 5].includes(s.L) ? s.L : 4, names: [str(n[0], 16), str(n[1], 16)], me: str(s.me, 16), diff: [0, 1, 2].includes(s.diff) ? s.diff : 1, who: s.who === 1 ? 1 : 0, rec: str(s.rec, 24) };
})();
const MS = (() => {
  const s = read(MK), d = { lvl: [0, 1, 2].includes(s.lvl) ? s.lvl : 0, who: s.who === 1 ? 1 : 0, stars: {}, daily: typeof s.daily === 'string' ? s.daily : '' };
  if (s.stars && typeof s.stars === 'object') for (const k in s.stars) if ([1, 2, 3].includes(s.stars[k])) d.stars[k] = s.stars[k];
  return d;
})();
const saveG = () => write(GK, ST), saveM = () => write(MK, MS);
const stars = () => Object.values(MS.stars).reduce((a, b) => a + b, 0);

/* ---------------- ДРІБНИЦІ ---------------- */
const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const up = s => esc(s).toUpperCase();
const nW = n => n + ' ' + plural(n, 'wordsF');
const P = {
  check: '<path d="M5 12.5l4.5 4.5L19 7.5"/>', look: '<circle cx="11" cy="11" r="6"/><path d="M15.5 15.5L20 20"/>',
  flag: '<path d="M6 21V4M6 5h11l-2.5 4L17 13H6"/>', bulb: '<path d="M9 18h6M10 21h4M12 3a6 6 0 0 0-3.6 10.8c.7.6 1.1 1.3 1.1 2.2h5c0-.9.4-1.6 1.1-2.2A6 6 0 0 0 12 3z"/>',
  back: '<path d="M9 6h11v12H9l-6-6zM12 10l4 4M16 10l-4 4"/>'
};
const ico = (n, c = 'bi') => `<svg class="${c}" viewBox="0 0 24 24" aria-hidden="true">${P[n]}</svg>`;
const STAR = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3.2l2.7 5.5 6 .9-4.3 4.2 1 6-5.4-2.8-5.4 2.8 1-6L3.300 9.600l6-.9z"/></svg>';
const GHOST = '<svg class="gsvg" viewBox="0 0 48 52" aria-hidden="true"><path class="g-b" d="M24 3C12.500 3 5 11.500 5 23v23.500c0 2 2.200 3 3.700 1.700l4-3.500 4.600 4a2.600 2.600 0 0 0 3.400 0L24 46l3.300 2.700a2.600 2.600 0 0 0 3.400 0l4.600-4 4 3.500c1.500 1.300 3.700.3 3.700-1.700V23C43 11.500 35.500 3 24 3z"/><ellipse class="g-e" cx="17.500" cy="22" rx="3.200" ry="4.200"/><ellipse class="g-e" cx="30.500" cy="22" rx="3.200" ry="4.200"/><ellipse class="g-e" cx="24" cy="31.500" rx="2.800" ry="2.200"/></svg>';
const Snd = {
  key() { Sound.tone(560, .04, 'square', .05); }, place() { Sound.valid(3); }, ai() { Sound.tone(440, .07, 'triangle', .1); Sound.tone(587, .08, 'triangle', .1, null, .07); },
  check() { Sound.tone(300, .12, 'triangle', .1, 600); }, err() { Sound.invalid(); }, lose() { Sound.end(); }, win() { [523, 659, 784, 1047].forEach((f, i) => Sound.tone(f, .12, 'square', .08, null, i * .11)); }
};
function sheet(html) { $('wres-body').innerHTML = html; UI.modal('wres', true); }

/* ---------------- КЛАВІАТУРА ---------------- */
const ROWS = ['йцукенгшщзхї', 'фівапролджє', "ґячсмитьбю'"], UA = /^[абвгґдеєжзиіїйклмнопрстуфхцчшщьюя']$/;
const CODE = { KeyQ: 'й', KeyW: 'ц', KeyE: 'у', KeyR: 'к', KeyT: 'е', KeyY: 'н', KeyU: 'г', KeyI: 'ш', KeyO: 'щ', KeyP: 'з', BracketLeft: 'х', BracketRight: 'ї', KeyA: 'ф', KeyS: 'і', KeyD: 'в', KeyF: 'а', KeyG: 'п', KeyH: 'р', KeyJ: 'о', KeyK: 'л', KeyL: 'д', Semicolon: 'ж', Quote: 'є', KeyZ: 'я', KeyX: 'ч', KeyC: 'с', KeyV: 'м', KeyB: 'и', KeyN: 'т', KeyM: 'ь', Comma: 'б', Period: 'ю', Backquote: "'", Backslash: 'ґ' };
function buildKb(id, cb) {
  $(id).innerHTML = ROWS.map((r, i) => `<div class="kr">${[...r].map(c => `<button class="key" data-c="${c}">${c === "'" ? '’' : c}</button>`).join('')}${i === 2 ? `<button class="key bk" data-c="bk" aria-label="Стерти">${ico('back')}</button>` : ''}</div>`).join('');
  $(id).addEventListener('pointerdown', e => { const k = e.target.closest('.key'); if (!k) return; e.preventDefault(); press(k); cb(k.dataset.c); });
  $(id).addEventListener('click', e => { const k = e.target.closest('.key'); if (k && e.detail === 0) cb(k.dataset.c); });
  $(id).addEventListener('contextmenu', e => e.preventDefault());
}
const press = k => { k.classList.add('on'); setTimeout(() => k.classList.remove('on'), 110); };
const charOf = e => { const c = (e.key || '').toLowerCase().replace(/[’ʼ`]/, "'"); return UA.test(c) ? c : CODE[e.code] || ''; };

/* ================= ПРИВИД ================= */
const GL = [...'ПРИВИД'];
let G = null, aiT = 0, rounds = 0;
const isAI = p => G.pc && p === 1;
function startGhost(pc) {
  clearTimeout(aiT); rounds = 0;
  G = { pc, names: pc ? [ST.me || 'Ти', "Комп'ютер"] : [ST.names[0] || 'Гравець 1', ST.names[1] || 'Гравець 2'], diff: ST.diff, L: ST.L, ghosts: [0, 0], starter: 0, phase: 'play' };
  UI.closeModals(); UI.show('ghost'); newRound();
}
const startCache = {};
function pickStart(L) {
  if (!startCache[L]) { const c = {}; for (const w of COMMON_F) if (w.length >= L && w.length <= 12) c[w[0]] = (c[w[0]] || 0) + 1; startCache[L] = Object.entries(c).filter(([k, n]) => n >= 250 && k !== "'" && k !== 'ь'); }
  return wpick(startCache[L], ([, n]) => Math.sqrt(n))[0];
}
function wpick(a, f) { let s = 0; for (const x of a) s += f(x); let r = Math.random() * s; for (const x of a) { r -= f(x); if (r <= 0) return x; } return a[a.length - 1]; }
function buildTrie(start, L) {
  const root = { k: {}, e: 0, c: 0 };
  for (let i = lower(start); i < WORDS.length && WORDS[i][0] === start; i++) {
    const w = WORDS[i]; if (w.length < L) continue; const cm = COMMON_F.has(w) ? 1 : 0; let n = root; n.c += cm;
    for (let j = 1; j < w.length; j++) { n = n.k[w[j]] || (n.k[w[j]] = { k: {}, e: 0, c: 0 }); n.c += cm; } n.e = 1;
  }
  (function win(n) { let r = false; for (const ch in n.k) { const m = n.k[ch], wm = win(m); m.leaf = m.e && !Object.keys(m.k).length; if (!m.leaf && !wm) r = true; } n.w = r; return r; })(root);
  return root;
}
const nodeAt = f => { let n = G.trie; for (let j = 1; j < f.length; j++) { n = n && n.k[f[j]]; if (!n) return null; } return n; };
function newRound() {
  UI.modal('wres', false); G.L = ST.L; const s = pickStart(G.L);
  Object.assign(G, { frag: s, own: [-1], pending: '', answer: '', turn: G.starter, phase: 'play', answerer: -1, challenger: -1, trie: buildTrie(s, G.L) }); G.starter ^= 1;
  renderG(true); maybeAI();
}
function renderG(pop) {
  for (let p = 0; p < 2; p++) {
    const el = $('gp' + p); el.classList.toggle('on', (G.phase === 'play' && G.turn === p) || (G.phase === 'answer' && G.answerer === p));
    el.innerHTML = `<b>${esc(G.names[p])}</b><div class="gl" aria-label="Літер: ${G.ghosts[p]} з 6">${GL.map((c, i) => `<i class="${i < G.ghosts[p] ? 'got' : ''}">${c}</i>`).join('')}</div>`;
  }
  const L = [...G.frag].map((c, i) => ({ c, k: G.own[i] < 0 ? 'first' : 'o' + G.own[i] }));
  if (G.phase === 'play') { if (G.pending) L.push({ c: G.pending, k: 'pend' }); else if (!isAI(G.turn)) L.push({ c: '', k: 'slot' }); }
  if (G.phase === 'answer') { for (const c of G.answer) L.push({ c, k: 'pend' }); L.push({ c: '', k: 'slot' }); }
  const n = L.length, w = $('gword'), avail = w.parentElement.clientWidth - 32, gap = n > 8 ? 5 : 8;
  let per = n; if ((avail - gap * (n - 1)) / n < 36) per = Math.ceil(n / 2);
  const size = Math.max(22, Math.min(innerHeight < 560 ? 44 : innerWidth > 1500 ? 104 : 76, Math.floor((avail - gap * (per - 1)) / per)));
  w.style.setProperty('--t', size + 'px'); w.style.gap = gap + 'px'; w.style.width = per < n ? size * per + gap * (per - 1) + 1 + 'px' : '';
  w.innerHTML = L.map((l, i) => `<span class="wt ${l.k}${pop && i === n - 1 && l.c ? ' pop' : ''}">${l.c === "'" ? '’' : l.c}</span>`).join('');
  const st = $('gstat'), ac = $('gact'), nm = p => `<b>${esc(G.names[p])}</b>`; let kb = false;
  if (G.phase === 'play') {
    const ai = isAI(G.turn); st.innerHTML = ai ? `${nm(1)} думає…` : G.pc ? 'Твій хід' : `Хід: ${nm(G.turn)}`; kb = !ai;
    ac.innerHTML = `<button class="btn" id="g-ch" ${ai || G.frag.length < 2 ? 'disabled' : ''}>${ico('look')}Перевірка</button><button class="btn primary" id="g-ok" ${ai || !G.pending ? 'disabled' : ''}>${ico('check')}Поставити</button>`;
    $('g-ch').onclick = challenge; $('g-ok').onclick = confirmG;
  } else if (G.phase === 'answer') {
    st.innerHTML = `Перевірка! ${nm(G.answerer)}, допиши своє слово`; kb = true;
    ac.innerHTML = `<button class="btn" id="g-gv">${ico('flag')}Немає слова</button><button class="btn primary" id="g-ok" ${G.answer || validA(G.frag) ? '' : 'disabled'}>${ico('check')}Готово</button>`;
    $('g-gv').onclick = () => endRound(G.answerer, 'giveup'); $('g-ok').onclick = submitA;
  }
  else { st.textContent = ""; ac.querySelectorAll("button").forEach(b => { b.disabled = true; }); }
  $('gkb').classList.toggle('off', !kb);
}
function inputG(c) {
  if (!G) return;
  if (G.phase === 'play' && !isAI(G.turn)) { if (c === 'bk') { if (!G.pending) return; G.pending = ''; } else G.pending = c; Snd.key(); renderG(c !== 'bk'); }
  else if (G.phase === 'answer') { if (c === 'bk') { if (!G.answer) return; G.answer = G.answer.slice(0, -1); } else { if (G.frag.length + G.answer.length >= 24) return; G.answer += c; } Snd.key(); renderG(c !== 'bk'); }
}
function confirmG() { if (!G || G.phase !== 'play' || isAI(G.turn) || !G.pending) return; const c = G.pending; G.pending = ''; place(c); }
function place(c) {
  G.frag += c; G.own.push(G.turn); isAI(G.turn) ? Snd.ai() : Snd.place();
  if (isFinal(G.frag)) { renderG(true); endRound(G.turn, 'word'); return; }
  G.turn ^= 1; renderG(true); maybeAI();
}
function challenge() {
  if (!G || G.phase !== 'play' || isAI(G.turn) || G.frag.length < 2) return; Snd.check();
  const ch = G.turn, ans = ch ^ 1; G.challenger = ch; G.answerer = ans; G.pending = '';
  if (isAI(ans)) { G.phase = 'wait'; renderG(); $('gkb').classList.add('off'); $('gact').querySelectorAll('button').forEach(b => { b.disabled = true; }); $('gstat').textContent = 'Перевіряю…'; aiT = setTimeout(() => { const w = findWord(G.frag, false); if (w) endRound(ch, 'proved', w); else endRound(ans, 'noword'); }, 700); }
  else { G.phase = 'answer'; G.answer = ''; renderG(); }
}
const isFinal = f => { if (f.length < G.L) return false; const i = lower(f); return WORDS[i] === f && !(WORDS[i + 1] && WORDS[i + 1].startsWith(f)); };
const validA = w => w.length >= G.L && isWord(w);
function submitA() {
  if (!G || G.phase !== 'answer' || (!G.answer && !validA(G.frag))) return; const w = G.frag + G.answer;
  if (validA(w)) { endRound(G.challenger, 'proved', w); return; }
  Snd.err();
  if (G.pc) { endRound(G.answerer, 'noword', w); return; }
  G.phase = 'confirm';
  sheet(`<h2>Немає в словнику</h2><p class="big">${up(w)}</p><p class="sub">Таке слово існує? Вирішіть разом.</p><div class="res-btns"><button class="btn primary" id="c-yes">Зарахувати слово</button><button class="btn" id="c-no">Такого слова немає</button></div>`);
  $('c-no').onclick = () => endRound(G.answerer, 'noword', w); $('c-yes').onclick = () => endRound(G.challenger, 'proved', w);
}
function maybeAI() { if (!G || G.phase !== 'play' || !isAI(G.turn)) return; clearTimeout(aiT); aiT = setTimeout(aiMove, 650 + Math.random() * 500); }
function aiMove() {
  if (!G || G.phase !== 'play' || !isAI(G.turn)) return; const n = nodeAt(G.frag);
  if (!n || !Object.keys(n.k).length) { Snd.check(); G.challenger = 1; G.answerer = 0; G.phase = 'answer'; G.answer = ''; renderG(); UI.snack("Комп'ютер не вірить: перевірка!"); return; }
  const kids = Object.entries(n.k), safe = kids.filter(([, m]) => !m.leaf); let pick;
  const best = () => { const win = safe.filter(([, m]) => !m.w), pool = win.length ? win : safe; return pool.reduce((a, b) => b[1].c > a[1].c ? b : a); };
  if (!safe.length) {
    if (G.diff === 0 && Math.random() < .5) pick = kids[Math.floor(Math.random() * kids.length)];
    else { const ab = [...'аоеинтрсвлкмпуід'].filter(c => !n.k[c]); place(ab[Math.floor(Math.random() * ab.length)]); return; }
  } else if (G.diff === 2) pick = best();
  else if (G.diff === 1) pick = Math.random() < .55 ? best() : wpick(safe, ([, m]) => m.c + .3);
  else pick = Math.random() < .12 ? wpick(kids, ([, m]) => m.c + .2) : wpick(safe, ([, m]) => m.c + .1);
  place(pick[0]);
}
function findWord(f, longest) {
  const all = wordsWith(f, Math.max(G.L, f.length + 1)).filter(w => !RUDE.test(w)); if (!all.length) return !longest && f.length >= G.L && isWord(f) ? f : '';
  const cm = all.filter(w => COMMON_F.has(w)), pool = cm.length ? cm : all;
  if (longest) return pool.filter(w => w.length <= 16).sort((a, b) => b.length - a.length)[0] || '';
  const sh = pool.slice().sort((a, b) => a.length - b.length).slice(0, 6); return sh[Math.floor(Math.random() * sh.length)];
}
function endRound(loser, why, w) {
  clearTimeout(aiT); G.phase = 'result'; G.ghosts[loser]++; const n = G.ghosts[loser], nm = esc(G.names[loser]), shown = w || G.frag;
  const title = why === 'word' ? 'Слово складено' : why === 'proved' ? 'Слово є' : 'Слова немає';
  const line = why === 'word' ? `«${up(G.frag)}» далі вже не продовжити` : why === 'proved' ? `Слово «${up(w)}» існує` : why === 'noword' && w ? `«${up(w)}» немає в словнику` : `Слова на «${up(G.frag)}» немає`;
  const cand = why === 'word' ? G.frag : why === 'proved' ? w : ''; if (cand && cand.length > ST.rec.length) { ST.rec = cand; saveG(); }
  const base = why === 'proved' || why === 'word' ? '' : G.frag.slice(0, -1), ex = base ? findWord(base, true) : '';
  renderG();
  if (n >= GL.length) {
    const win = loser ^ 1; isAI(win) ? Snd.lose() : Snd.win(); G.phase = 'over'; Streak.onGame(); STORAGE.persist();
    sheet(`${GHOST}<h2>${isAI(win) ? "Переміг комп'ютер" : 'Перемога: ' + esc(G.names[win])}</h2><p class="sub">${line}</p><div class="res-btns"><button class="btn primary" id="g-again">Зіграти ще раз</button><button class="btn ghost" id="g-menu">Вийти в меню</button></div>`);
    $('g-again').onclick = () => startGhost(G.pc); $('g-menu').onclick = toMenu; return;
  }
  isAI(loser) ? Snd.win() : Snd.lose();
  sheet(`<h2>${title}</h2><p class="sub">${line}</p><div class="gl wide">${GL.map((c, i) => `<i class="${i < n ? 'got' : ''}${i === n - 1 ? ' new' : ''}">${c}</i>`).join('')}</div><p class="sub">${G.pc && !loser ? 'Тобі дістається літера' : nm + ' отримує літеру'} <b>${GL[n - 1]}</b></p>${ex && ex.length > shown.length ? `<p class="sub">Можна було: <b>${up(ex)}</b></p>` : ''}<div class="res-btns"><button class="btn primary" id="g-next">Далі</button></div>`);
  $('g-next').onclick = newRound;
}

/* ================= ПЕРЕТВОРЕННЯ ================= */
const PAIRS=[
 'жук-рак лев-лис крок-дрон ліс-сад дім-сад мак-сад рот-ніс лід-сік ніч-час ліс-дім мир-бій шар-дім дах-дім торт-борщ ваза-роза вода-вино нота-мова сміх-світ птах-краб гора-море грім-град міна-віра клен-крок слон-кран',
 'слон-краб рука-нога лиса-коза мама-тато море-поле миша-риба сова-риба рука-вухо сніг-плід лапа-нога сила-воля мова-роль душа-тіло вода-сіль вага-маса сова-коза лама-муха мапа-гора вата-мило роса-сіль доля-сила лава-діло дрон-план друг-брат кіт-лев рак-кіт дуб-ліс лоб-ніс син-дід дуб-сад бик-кіт млин-крок клас-урок',
 'муха-жаба кіт-мед зима-літо вода-лист кава-сіль сіно-поле кінь-миша кіно-роль вежа-хата сало-риба хата-село піна-море піца-каша кава-торт лиса-муха щур-кіт суп-сир сир-мед клас-друг небо-гора мука-слон'
].map(l=>l.split(' ').map(p=>p.split('-')));
/* слова, яких гра не радить у підказках і шляхах (ввести їх гравець може) */
const NOTIP=new Set('аве ага айви айві алан алло аль амін ану ані ари арт арчі баб баз бала бара барб бард баре бару барі баси баст бату бач бей бек бен берд бері бета била били бич блуд боа бомж бон бонд боні босе боці буша буші біні біс біса бісу вав ван вас вау вбив вбий вдар вжив вин виє вмер вод воу врат втім вуду віза габ габі гав гад гада гади гарі гаси гей гель гени гера гері геть гея геї гнав гов гола голу гоп грей грек грея грн гру губ гуде гуді гуп гурт гуру гус гуті гір дам дамо даси деки дель демо дена депо дери джеб джек джин динь доза док дон дона доне доню дощі дуй дупа дупи дупу дупі дура дури дусі дюк дюка дюку дядю еге еее ель елю емм ему еру есе ест жага жагу жак жди жду жер жере жид жида жиде жиди жил жиру жопа жопу зеро зет злу злі йон йона йоту кав кайл кайф кар кара кари карт карі кас кат ката кая кет кип кис кита клав клац клич кляп кой ком коми кому комі копа копи крек круг кук куки куті кхм кіло кілі кім лав лаз лай лан лана лат лева лез лей лен лені лес лети лиза лизи лизу лий лин лина лих лиш лона лора лорд лори лорі лося луна луну луї люба люби люд люка люку ляхи май майя маку мам мар мара мари марі мас мат мах мачо мгм меду мем мені мер мера мере мері мет миг мис мкс млн ммм мод мол мона мора мочи мочу муді муже мук мур мура мури мух мім мін мір мірі нащо ник нила норм ніг нік нім ого оді окей оком олію омар орал орда осла ота оту оті оце оцю оця оці пак пака пал панд панк пап парі пас пат пах паче паша паші пені пер перл песо пива пиво пий пик пики пику пили поди поем попа пою пре преш прим проб пса псам пси псом псуй пфф пхав пхай пір піт піта раб раба раби рагу рад раду рас раса раси расу рбт рев реви рей рейх рекс реми ремі реп рею риб риз рик рим рита риту ричи роз рому ромі рою роя руль руля русі рута ріж саке сакс салі сан сану сек сем сема семи сему семі сер сера сере сет сети сеча сечі сил синя сич сичу сичі скот слиз слуг смс сни сноб сову соло сос соул софи софі соха спа спор спот срав стер сук сука суки суко суку сум сіл сір танк тара таро тару тат тек тень тер тета тети тилу тими типа тиси тиф томі тоне тони тонн тоня тоні тора тору торі тофу тощо тою тпру трах тре трек трос труп трус туп тупа тупе тупи тупо тупу тупі тур тура туре тури туше тхне тьфу тяга тій тіл тім убив убий угу узор ума умгу урна урну урод уст ууу ушу фаза фан фарс фей фол фрак фрі фуга фунт фіг фіга філ філа філі фін хай хала хали хам хаме хан хана хани хану хані хаха хех хмар хмм хоп худа хук хули хулі хух хіти цими чад чані чао чар чари чека чеки чеку чех чехи чилі чию чия чиє чиї чорт чув чуда чума чуми чуму чур чую чує чім чіп шану шарм шарп шах шахи шви шефа шефе шефу шик шин шир шлюх шоб шона шор шрам штат щез юга югу юда юна юнг юних юрі юта юту юті ява яви яву яга ярд ярл ярла іона'.split(' '));
const RUDE=/^(жоп|дуп[аиіоу]|сук[аиоу]|сра[вклтнч]|курв|хул|ху[йєїя]|шлюх|жид|лайн|пизд|єба|бля)/;
const ABC='абвгґдеєжзиіїйклмнопрстуфхцчшщьюя';
const POOLS = {}, FULL = {};
const pool = n => POOLS[n] || (POOLS[n] = new Set(A_LIST.concat('карк').filter(w => w.length === n && !w.includes("'") && !NOTIP.has(w) && !RUDE.test(w))));
const full = n => FULL[n] || (FULL[n] = new Set(WORDS.filter(w => w.length === n && !RUDE.test(w))));
function near(w, S) { const r = []; for (let i = 0; i < w.length; i++) for (const c of ABC) if (c !== w[i]) { const v = w.slice(0, i) + c + w.slice(i + 1); if (S.has(v)) r.push(v); } return r; }
function distMap(goal, S) { const d = new Map([[goal, 0]]), q = [goal]; for (let i = 0; i < q.length; i++) for (const v of near(q[i], S)) if (!d.has(v)) { d.set(v, d.get(q[i]) + 1); q.push(v); } return d; }
function nextStep(w, d, S, used) { let b = ''; for (const v of near(w, S)) if (d.has(v) && !(used && used.includes(v)) && (!b || d.get(v) < d.get(b))) b = v; return b; }
function shortest(a, b) { const S = pool(a.length), d = distMap(b, S), r = [a]; while (r[r.length - 1] !== b) { const n = nextStep(r[r.length - 1], d, S); if (!n) return null; r.push(n); } return r; }
function today() { const n = new Date(); return { id: n.getFullYear() + '-' + (n.getMonth() + 1) + '-' + n.getDate(), i: Math.floor(Date.UTC(n.getFullYear(), n.getMonth(), n.getDate()) / 864e5) }; }
function dailyPair() { const L = PAIRS[1].concat(PAIRS[2].slice(0, -2)).filter(p => p[0].length === 4); return L[today().i * 11 % L.length]; }
let M = null, lastPair = '', starterM = 0, giveT = 0;
function pickPair() { const L = PAIRS[MS.lvl].filter(p => p.join('-') !== lastPair), fresh = MS.who ? L : L.filter(p => !MS.stars[p.join('-')]), Q = fresh.length ? fresh : L; return Q[Math.floor(Math.random() * Q.length)]; }
function startMorph(pair, daily) {
  lastPair = pair.join('-'); const best = shortest(pair[0], pair[1]), duo = !daily && !!MS.who;
  M = { from: pair[0], goal: pair[1], best, par: best.length - 1, words: [pair[0]], sel: 0, ch: '', hints: 0, left: [2, 2], told: '', msg: '', turn: 0, duo, daily: !!daily, over: false, names: [ST.names[0] || 'Гравець 1', ST.names[1] || 'Гравець 2'], dist: distMap(pair[1], pool(pair[1].length)) };
  if (duo) { M.turn = starterM; starterM ^= 1; } M.sel = firstDiff();
  UI.closeModals(); UI.show('morph'); renderM();
}
const cur = () => M.words[M.words.length - 1];
function firstDiff() { const w = cur(); for (let i = 0; i < w.length; i++) if (w[i] !== M.goal[i]) return i; return 0; }
function renderM(pop) {
  const w = cur(), n = M.words.length - 1;
  for (let p = 0; p < 2; p++) {
    const el = $('mp' + p); el.classList.toggle('on', M.duo && M.turn === p && !M.over);
    el.innerHTML = M.duo ? `<b>${esc(M.names[p])}</b><span>Підказок: ${M.left[p]}</span>` : p ? `<b>до ${M.par}</b><span>на 3 зірки</span>` : `<b>${n}</b><span>${plural(n, 'wordsF')}</span>`;
  }
  $('mchain').textContent = M.words.join(' → '); $('mchain').scrollLeft = 1e5;
  const st = $('mstat'); st.classList.toggle('bad', !!M.msg);
  if (M.over) st.textContent = ""; else if (M.msg) st.textContent = M.msg; else if (M.duo) st.innerHTML = `Хід: <b>${esc(M.names[M.turn])}</b>`; else st.textContent = M.ch ? 'Є таке слово? Постав!' : 'Заміни одну літеру';
  const row = (word, goal) => [...word].map((c, i) => {
    const sel = !goal && i === M.sel && !M.over, sh = sel && M.ch ? M.ch : c, hit = !sel && w[i] === M.goal[i], cls = `wt${hit ? ' hit' : ''}${sel ? ' sel' : ''}${sel && M.ch ? ' pend' : ''}${pop && !goal ? ' pop' : ''}`, mk = hit ? ico('check', 'mk') : '';
    return goal ? `<span class="${cls}">${sh}${mk}</span>` : `<button type="button" class="${cls}" data-i="${i}" aria-pressed="${sel}" aria-label="Літера ${i + 1}: ${sh}${hit ? ', на місці' : ''}">${sh}${mk}</button>`;
  }).join('');
  $('mrows').innerHTML = `<div class="mr cur">${row(w, false)}</div><div class="cap">Ціль</div><div class="mr goal">${row(M.goal, true)}</div>`;
  $('mact').innerHTML = `<button class="btn" id="m-give">${ico('flag')}Здаюсь</button><button class="btn" id="m-hint" ${M.duo && !M.left[M.turn] ? 'disabled' : ''}>${ico('bulb')}Підказка</button><button class="btn primary" id="m-ok" ${M.ch ? '' : 'disabled'}>${ico('check')}Поставити</button>`;
  $('m-give').onclick = giveUp; $('m-hint').onclick = hintM; $('m-ok').onclick = placeM;
}
function inputM(c) { if (!M || M.over) return; if (c === 'bk') { if (!M.ch) return; M.ch = ''; } else M.ch = c === cur()[M.sel] ? '' : c; M.msg = ''; Snd.key(); renderM(); }
function placeM() {
  if (!M || M.over || !M.ch) return; const w = cur(), v = w.slice(0, M.sel) + M.ch + w.slice(M.sel + 1);
  const bad = RUDE.test(v) || !isWord(v) ? `Слова «${v.toUpperCase()}» немає в словнику` : M.duo && M.words.includes(v) ? `«${v.toUpperCase()}» уже було` : '';
  M.ch = ''; if (bad) { Snd.err(); M.msg = bad; renderM(); return; }
  M.words.push(v); M.msg = ''; M.told = ''; if (v === M.goal) { finishM('goal'); return; }
  Snd.place(); if (M.duo) M.turn ^= 1; M.sel = firstDiff();
  if (M.duo && !near(v, full(v.length)).some(x => !M.words.includes(x))) { finishM('stuck'); return; }
  renderM(true);
}
function hintM() {
  if (!M || M.over || (M.duo && !M.left[M.turn])) return; const w = cur(), used = M.duo ? M.words : null; let v = M.told;
  if (!v) {
    v = nextStep(w, M.dist, pool(w.length), used); if (!v) { const S = full(w.length); v = nextStep(w, distMap(M.goal, S), S, used); }
    if (!v) { M.msg = 'Звідси підказки немає'; Snd.err(); renderM(); return; }
    M.told = v; M.hints++; if (M.duo) M.left[M.turn]--;
  }
  for (let i = 0; i < w.length; i++) if (w[i] !== v[i]) { M.sel = i; M.ch = v[i]; } M.msg = ''; Snd.check(); renderM();
}
function giveUp() {
  if (!M || M.over) return; const b = $('m-give');
  if (!b.dataset.ask) { b.dataset.ask = '1'; b.innerHTML = ico('flag') + 'Точно?'; clearTimeout(giveT); giveT = setTimeout(() => { if (b.isConnected) { delete b.dataset.ask; b.innerHTML = ico('flag') + 'Здаюсь'; } }, 2500); return; }
  finishM('give');
}
function finishM(why) {
  M.over = true; renderM(); const n = M.words.length - 1; Streak.onGame(); STORAGE.persist(); let top;
  if (M.duo) { const win = why === 'goal' ? M.turn : M.turn ^ 1; Snd.win(); top = `<h2>Перемога: ${esc(M.names[win])}</h2><p class="sub">${why === 'goal' ? `${nW(n)} на двох` : why === 'stuck' ? `Після «${up(cur())}» ходів немає` : `${esc(M.names[M.turn])} здається`}</p>`; }
  else if (why === 'goal') {
    const s = Math.max(1, (n <= M.par ? 3 : n <= M.par + 3 ? 2 : 1) - M.hints), k = M.from + '-' + M.goal;
    if (s > (MS.stars[k] || 0)) MS.stars[k] = s; if (M.daily) MS.daily = today().id; saveM(); Snd.win();
    top = `<h2>${up(M.from)} → ${up(M.goal)}</h2><div class="stars" role="img" aria-label="Зірок: ${s} з 3">${[0, 1, 2].map(i => `<i class="${i < s ? 'got' : ''}">${STAR}</i>`).join('')}</div><p class="sub"><b>${nW(n)}</b>${M.hints ? ` · підказок: ${M.hints}` : ''}</p>${n < M.par ? '<p class="sub">Коротше, ніж знала гра!</p>' : ''}`;
  } else { Snd.lose(); top = `<h2>${up(M.from)} → ${up(M.goal)}</h2><p class="sub">Написано: <b>${nW(n)}</b></p>`; }
  const alt = why !== 'goal' || n > M.par ? `<p class="g-title">Можна так, за ${nW(M.par)}</p><p class="route alt">${esc(M.best.join(' → '))}</p>` : '';
  sheet(`${top}${n ? `<p class="g-title">Ваш шлях</p><p class="route">${esc(M.words.join(' → '))}</p>`.replace('Ваш', M.duo ? 'Ваш' : 'Твій') : ''}${alt}<div class="res-btns"><button class="btn primary" id="m-next">Наступні слова</button><button class="btn ghost" id="m-menu">Вийти в меню</button></div>`);
  $('m-next').onclick = () => startMorph(pickPair()); $('m-menu').onclick = toMenu;
}

/* ---------------- ЕКРАНИ НАЛАШТУВАННЯ РЕЖИМІВ ---------------- */
function seg(id, get, set) {
  const el = $(id), sync = () => el.querySelectorAll('button').forEach(b => b.setAttribute('aria-checked', String(+b.dataset.v === get())));
  el.addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; set(+b.dataset.v); sync(); syncSetup(); Snd.key(); }); sync();
}
function syncSetup() {
  $('g-one').hidden = !!ST.who; $('g-two').hidden = !ST.who; $('g-diff-row').hidden = !!ST.who;
  $('m-two').hidden = !MS.who; $('m-daily').hidden = !!MS.who;
  const done = MS.daily === today().id; $('m-daily').querySelector('span').textContent = done ? 'Слово дня пройдено' : 'Слово дня';
}
async function ready() {
  if (WORDS) return true; UI.modal('loading', true); $('dlg-loading').querySelector('p').textContent = t('loading');
  try { await load(); return true; } catch (e) { UI.snack(t('load_error')); return false; } finally { UI.modal('loading', false); }
}
const val = id => $(id).value.trim().slice(0, 16);
function saveNames(a, b) { ST.names = [val(a), val(b)]; saveG(); ['g-n0', 'm-n0'].forEach(i => { $(i).value = ST.names[0]; }); ['g-n1', 'm-n1'].forEach(i => { $(i).value = ST.names[1]; }); }
function stop() { clearTimeout(aiT); clearTimeout(giveT); G = null; M = null; }
function init() {
  buildKb('gkb', inputG); buildKb('mkb', inputM);
  $('g-me').value = ST.me; saveNamesInit();
  seg('g-who', () => ST.who, v => { ST.who = v; saveG(); }); seg('g-diff', () => ST.diff, v => { ST.diff = v; saveG(); }); seg('g-len', () => ST.L, v => { ST.L = v; saveG(); });
  seg('m-who', () => MS.who, v => { MS.who = v; saveM(); }); seg('m-lvl', () => MS.lvl, v => { MS.lvl = v; saveM(); }); syncSetup();
  $('f-ghost').addEventListener('submit', async e => { e.preventDefault(); if (ST.who) saveNames('g-n0', 'g-n1'); else { ST.me = val('g-me'); saveG(); } if (await ready()) startGhost(!ST.who); });
  $('f-morph').addEventListener('submit', async e => { e.preventDefault(); if (MS.who) saveNames('m-n0', 'm-n1'); if (await ready()) startMorph(pickPair()); });
  $('m-daily').addEventListener('click', async () => { if (await ready()) startMorph(dailyPair(), true); });
  $('mrows').addEventListener('click', e => { const b = e.target.closest('.cur .wt'); if (!b || !M || M.over) return; M.sel = +b.dataset.i; M.ch = ''; M.msg = ''; Snd.key(); renderM(); });
  document.querySelectorAll('[data-ghost]').forEach(el => { el.innerHTML = GHOST; });
  addEventListener('resize', () => { if (G && UI.cur === 'ghost') renderG(); });
  document.addEventListener('visibilitychange', () => { if (document.hidden) { if (G && G.phase === 'play') clearTimeout(aiT); } else maybeAI(); });
  addEventListener('keydown', onKey);
}
function saveNamesInit() { $('g-n0').value = $('m-n0').value = ST.names[0]; $('g-n1').value = $('m-n1').value = ST.names[1]; }
function onKey(e) {
  const g = UI.cur === 'ghost' && G, m = UI.cur === 'morph' && M; if (!(g || m) || UI.panelOpen() || e.ctrlKey || e.metaKey || e.altKey) return;
  if (UI.modalOpen('wres') || UI.modalOpen('exit')) return;
  if (e.key === 'Tab') return;
  const kb = g ? 'gkb' : 'mkb', onBtn = document.activeElement && document.activeElement.closest('.acts, .cur, .top, .wtop');
  if (e.key === 'Enter') { if (onBtn && document.activeElement.matches(':focus-visible') && !(g ? G.pending || G.answer : M.ch)) return; e.preventDefault(); if (m) placeM(); else if (G.phase === 'play') confirmG(); else submitA(); return; }
  if (e.key === 'Backspace') { e.preventDefault(); (g ? inputG : inputM)('bk'); return; }
  if (g && e.key === ' ' && !onBtn) { e.preventDefault(); if (G.phase === 'play') challenge(); return; }
  if (m && !M.over && (e.key === 'ArrowLeft' || e.key === 'ArrowRight')) { e.preventDefault(); const L = M.goal.length; M.sel = (M.sel + (e.key === 'ArrowLeft' ? L - 1 : 1)) % L; M.ch = ''; M.msg = ''; renderM(); return; }
  const c = charOf(e); if (c) { e.preventDefault(); const k = $(kb).querySelector(`.key[data-c="${c}"]`); if (k) press(k); (g ? inputG : inputM)(c); }
}
/* чи є що втрачати, якщо вийти просто зараз */
const busy = () => !!((G && G.phase !== 'over' && (G.frag.length > 1 || G.ghosts[0] + G.ghosts[1])) || (M && !M.over && M.words.length > 1));
return { init, stop, stars, busy, load, syncSetup, rec: () => ST.rec, _t: { PAIRS, shortest, startMorph, startGhost, dailyPair, get G() { return G; }, get M() { return M; }, endRound: (...a) => endRound(...a), newRound: () => newRound() } };
})();
