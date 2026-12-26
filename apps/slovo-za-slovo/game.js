/* ================================================================
   Слово за слово — режим WordShaker 4×4 (uk / en) і спільна оболонка
   Sections: CONFIG · I18N · STORAGE · DICT · RNG · LETTERS · SOUND ·
             BOARD · INPUT · GAME · CARD · UI · INIT
   ================================================================ */
'use strict';

/* ---------------- CONFIG ---------------- */
const CONFIG = {
  ROUND_SEC: 180,
  MIN_LEN: 3,
  MAX_LEN: 7,
  POINTS: { 3: 1, 4: 2, 5: 3, 6: 4, 7: 5 },
  MIN_WORDS: { uk: 40, en: 45 },     // board quality: all dictionary words
  MIN_COMMON: { uk: 10, en: 14 },     // board quality: everyday words from COMMON
  GEN_TRIES: 60,
  DICT_FILE: { uk: 'dict-uk.txt', en: 'dict-en.txt' },
  GITHUB: 'https://github.com/whyuxavier/it-maysternia/tree/main/apps/slovo-za-slovo',
  STORAGE_KEY: 'wordshaker98'
};
// Debug: ?time=20 shortens the round, ?day=2026-12-24 fakes the daily date (testing only)
const _q = new URLSearchParams(location.search);
if (_q.get('time')) CONFIG.ROUND_SEC = Math.max(3, parseInt(_q.get('time'), 10) || 180);

/* ---------------- I18N ---------------- */
const T = {
  uk: {
    brand: 'Слово за слово', tagline: 'Три гри про слова: сам, удвох або проти комп’ютера.', board: 'WordShaker', board_sub: 'Знайди якомога більше слів за 3 хвилини', rules_board: 'Правила',
    menu: 'Меню', sound: 'Звук', stats: 'Статистика',
    daily: 'Щоденне завдання', daily_sub: '', daily_done: 'Сьогодні: {s}',
    daily_again: 'Переглянути результат', free: 'Вільна гра',
    tab_rules: 'Правила', tab_score: 'Бали', controls: 'Керування',
    rules: [
      'Складай слова, проводячи пальцем або мишею по сусідніх літерах — по горизонталі, вертикалі й діагоналі.',
      'Кожну плитку можна використати лише раз в одному слові.',
      'Слово — від 3 до 7 літер, у словнику в початковій формі: «липа», «кіт», «читати» — так; «лип», «кота», «читав» — ні.',
      'Власні назви, скорочення й слова через дефіс не приймаються.',
      'Раунд триває 3 хвилини. Чим довше слово — тим більше балів.',
      'Щоденне завдання — одна дошка на день для всіх гравців і одна спроба. Порівнюйте результати з друзями.'
    ],
    about_controls: [
      'Миша або палець: затисни на літері й веди по сусідніх плитках, відпусти — слово перевіряється.',
      'Можна торкатися плиток по одній, а потім натиснути «Готово» або ще раз останню плитку.',
      'Клавіатура: Backspace — прибрати літеру, Enter — здати слово, Esc — пауза.'
    ],
    about_desc: 'Три гри про слова: WordShaker на дошці 4×4, «Привид», де слово складають по літері, і «Перетворення» одного слова на інше.',
    about_dict: 'Словники: ВЕСУМ (brown-uk/dict_uk, CC BY-NC-SA 4.0; у WordShaker — початкові форми слів, в інших режимах — усі) та ENABLE (public domain).',
    letters_short: '{n} літ.',
    s_games: 'Ігор у WordShaker', s_best: 'Рекорд WordShaker', s_words: 'Слів знайдено', s_longest: 'Найдовше у WordShaker', s_streak: 'Серія днів', s_daily: 'Щоденних', s_ghost: 'Найдовше в «Привиді»', s_stars: 'Зірок у «Перетворенні»',
    found: 'Знайдені слова', clear: 'Очистити', submit: 'Готово',
    pause: 'Пауза', resume: 'Продовжити', restart: 'Заново', to_menu: 'Вийти в меню', finish: 'Завершити',
    generating: 'Перемішую літери…', st_play: 'Веди по сусідніх літерах',
    msg_ok: '+{n}', msg_short: 'Мінімум 3 літери', msg_long: 'Максимум 7 літер',
    msg_nodict: 'Немає у словнику', msg_dup: 'Вже знайдено',
    share: 'Поділитися', again: 'Зіграти ще раз', play_here: 'Грай тут:', details: 'Усі слова', missed: 'Можна було скласти', no_words: 'Жодного слова',
    next_in: 'Нове завдання через {t}', h: 'год', m: 'хв', next_h: 'Наступне через {h} год', res_next: 'Наступна дошка через {h} год', res_missed: 'Не знайдено', copy_img: 'Копіювати картинку', save_img: 'Зберегти картинку', sys_share: 'Інші застосунки', img_copied: 'Картинку скопійовано', close: 'Закрити',
    shared_dl: 'Картинку збережено, текст скопійовано', shared_copy: 'Текст скопійовано',
    loading: 'Завантаження словника…', load_error: 'Не вдалося завантажити словник',
    card_daily: 'Щоденне завдання', card_free: 'Вільна гра', card_longest: 'найдовше', card_best: 'Новий рекорд',
    pts: ['бал', 'бали', 'балів'], wordsF: ['слово', 'слова', 'слів'], daysF: ['день', 'дні', 'днів'],
    streak: 'Серія: {n}'
  },
  en: {
    brand: 'WordShaker', tagline: 'Find as many words as you can on a 4×4 board in three minutes.', board: 'Play', board_sub: '4×4 board, 3 minutes', rules_board: 'Rules',
    menu: 'Menu', sound: 'Sound', stats: 'Statistics',
    daily: 'Daily puzzle', daily_sub: '', daily_done: 'Today: {s}',
    daily_again: 'View result', free: 'Free play',
    tab_rules: 'Rules', tab_score: 'Scoring', controls: 'Controls',
    rules: [
      'Build words by swiping across adjacent letters — horizontally, vertically or diagonally.',
      'Each tile can be used only once in a word.',
      'Words must be 3 to 7 letters long and present in the dictionary.',
      'Proper names, abbreviations and hyphenated words are not accepted.',
      'A round lasts 3 minutes. Longer words earn more points.',
      'Daily puzzle — the same board for every player, one try per day. Compare results with friends.'
    ],
    about_controls: [
      'Mouse or finger: press on a letter and drag across adjacent tiles, release to submit.',
      'You can also tap tiles one by one, then “Submit” or tap the last tile again.',
      'Keyboard: Backspace removes a letter, Enter submits, Esc pauses.'
    ],
    about_desc: 'A word game: a 4×4 board of 16 letters that always hides everyday words. Build as many as you can in 3 minutes. Ukrainian and English are separate modes with their own dictionaries.',
    about_dict: 'Dictionaries: VESUM (brown-uk/dict_uk, CC BY-NC-SA 4.0; base forms only) and ENABLE (public domain).',
    letters_short: '{n} let.',
    s_games: 'Games played', s_best: 'Best score', s_words: 'Words found', s_longest: 'Longest word', s_streak: 'Day streak', s_daily: 'Dailies',
    found: 'Found words', clear: 'Clear', submit: 'Submit',
    pause: 'Pause', resume: 'Resume', restart: 'Restart', to_menu: 'Exit to menu', finish: 'Finish',
    generating: 'Shaking letters…', st_play: 'Swipe across adjacent letters',
    msg_ok: '+{n}', msg_short: 'At least 3 letters', msg_long: 'At most 7 letters',
    msg_nodict: 'Not in the dictionary', msg_dup: 'Already found',
    share: 'Share', again: 'Play again', play_here: 'Play here:', details: 'All words', missed: 'You could have found', no_words: 'No words',
    next_in: 'Next puzzle in {t}', h: 'h', m: 'min', next_h: 'Next in {h} h', res_next: 'Next board in {h} h', res_missed: 'Not found', copy_img: 'Copy image', save_img: 'Save image', sys_share: 'Other apps', img_copied: 'Image copied', close: 'Close',
    shared_dl: 'Image saved, text copied', shared_copy: 'Text copied',
    loading: 'Loading dictionary…', load_error: 'Could not load the dictionary',
    card_daily: 'Daily puzzle', card_free: 'Free play', card_longest: 'longest', card_best: 'New best',
    pts: ['point', 'points', 'points'], wordsF: ['word', 'words', 'words'], daysF: ['day', 'days', 'days'],
    streak: 'Streak: {n}'
  }
};
let UI_LANG = 'uk';
function t(key, vars) {
  let s = (T[UI_LANG] && T[UI_LANG][key]) ?? T.uk[key] ?? key;
  if (typeof s === 'string' && vars) for (const k in vars) s = s.replace('{' + k + '}', vars[k]);
  return s;
}
function plural(n, key) {
  const f = t(key);
  if (UI_LANG !== 'uk') return n === 1 ? f[0] : f[2];
  const a = n % 10, b = n % 100;
  if (a === 1 && b !== 11) return f[0];
  if (a >= 2 && a <= 4 && (b < 12 || b > 14)) return f[1];
  return f[2];
}

/* ---------------- DATES ---------------- */
const fmtKey = d => d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
/* Щоденна дошка оновлюється двічі на добу: о 03:00 і о 15:00 (локальний час).
   Ключ періоду: «YYYY-MM-DD» + «a» (03:00–14:59) або «p» (15:00–02:59 наступного дня). */
const SHIFT = 3 * 3600e3;               // зсув: день «починається» о 03:00
function periodKey(ms = Date.now()) {
  const s = new Date(ms - SHIFT);
  return fmtKey(s) + (s.getHours() >= 12 ? 'p' : 'a');
}
function dayKey() {
  const q = _q.get('day');
  return q && /^\d{4}-\d{2}-\d{2}[ap]?$/.test(q) ? (q.length === 10 ? q + 'a' : q) : periodKey();
}
function prevDayKey(key) {
  const date = key.slice(0, 10), half = key.slice(10);
  if (half === 'p') return date + 'a';
  const [y, m, d] = date.split('-').map(Number);
  return fmtKey(new Date(y, m - 1, d - 1)) + 'p';
}
// наступна зміна дошки (03:00 або 15:00)
function nextBoundary(now = new Date()) {
  const y = now.getFullYear(), m = now.getMonth(), d = now.getDate();
  const cands = [new Date(y, m, d, 3), new Date(y, m, d, 15), new Date(y, m, d + 1, 3)];
  return cands.find(c => c > now);
}
function dayLabel(key) {
  const [y, m, d] = key.slice(0, 10).split('-').map(Number);
  return new Date(y, m - 1, d).toLocaleDateString(UI_LANG === 'uk' ? 'uk-UA' : 'en-GB', { day: 'numeric', month: 'long' });
}

/* ---------------- STORAGE ---------------- */
const STORAGE = {
  data: null,
  defaults() {
    const st = () => ({ games: 0, best: 0, words: 0, longest: '' });
    const dl = () => ({ last: null, streak: 0, bestStreak: 0, played: 0 });
    return { sound: false, lang: 'uk', stats: { uk: st(), en: st() }, daily: { uk: dl(), en: dl() }, streak: { count: 0, dayStart: 0, last: 0, best: 0 } };
  },
  load() {
    const d = this.defaults();
    try {
      const raw = JSON.parse(localStorage.getItem(CONFIG.STORAGE_KEY) || '{}');
      if (typeof raw.sound === 'boolean') d.sound = raw.sound;
      if (raw.lang === 'uk' || raw.lang === 'en') d.lang = raw.lang;
      const sk = raw.streak;
      if (sk && typeof sk === 'object') { const n = v => Math.max(0, Number(v) || 0); d.streak = { count: n(sk.count), dayStart: n(sk.dayStart), last: n(sk.last), best: n(sk.best) }; }
      for (const l of ['uk', 'en']) {
        const s = raw.stats && raw.stats[l];
        if (s) {
          d.stats[l].games = Math.max(0, s.games | 0);
          d.stats[l].best = Math.max(0, s.best | 0);
          d.stats[l].words = Math.max(0, s.words | 0);
          d.stats[l].longest = typeof s.longest === 'string' ? s.longest : '';
        }
        const y = raw.daily && raw.daily[l];
        if (y && typeof y === 'object') {
          d.daily[l].streak = Math.max(0, y.streak | 0);
          d.daily[l].bestStreak = Math.max(0, y.bestStreak | 0);
          d.daily[l].played = Math.max(0, y.played | 0);
          if (y.last && typeof y.last === 'object' && typeof y.last.date === 'string') d.daily[l].last = y.last;
        }
      }
    } catch (e) { /* ignore */ }
    this.data = d;
    return d;
  },
  persist() { try { localStorage.setItem(CONFIG.STORAGE_KEY, JSON.stringify(this.data)); } catch (e) { /* ignore */ } }
};

/* ---------------- STREAK (вогник) ----------------
   Серія: після кожної гри (будь-якої) вікно 24 години. Якщо від останньої гри минуло більше 24 год — серія обнуляється.
   Кожні 24 год безперервної гри додають +1 день. */
const STREAK_MS = 24 * 3600e3;
const FLAME = '<svg viewBox="0 0 24 24" aria-hidden="true"><path class="fl-o" d="M12 2c1 3.5 5 5.5 5 11a5 5 0 0 1-10 0c0-2.4 1.2-4 2.4-5.2.2 1.7.9 2.8 2 3.4C11 8.5 11.3 5 12 2z"/><path class="fl-i" d="M12 12c.6 1.6 2 2.6 2 4.6a2 2 0 0 1-4 0c0-1.2.7-2 1.4-2.8.1.8.4 1.2.8 1.4 0-1 0-2.2-.2-3.2z"/></svg>';
const Streak = {
  active(now = Date.now()) { const s = STORAGE.data.streak; return s.last && now - s.last <= STREAK_MS ? s.count : 0; },
  onGame(now = Date.now()) {
    const s = STORAGE.data.streak;
    if (!s.last || now - s.last > STREAK_MS) { s.count = 1; s.dayStart = now; }
    else if (now - s.dayStart >= STREAK_MS) { s.count += 1; s.dayStart = now; }
    s.last = now; s.best = Math.max(s.best, s.count);
  }
};
// години до наступної дошки (03:00 / 15:00), щонайменше 1
function hoursToNext() { return Math.max(1, Math.ceil((nextBoundary(new Date()) - Date.now()) / 3600e3)); }

/* ---------------- DICT ----------------
   Sorted word array per language + binary search for exact and prefix lookups. */
const DICT = {
  words: { uk: null, en: null },
  loading: {},
  normalize(w, lang) {
    w = String(w).toLowerCase().trim();
    if (lang === 'uk') w = w.replace(/[’'`]/g, '');
    return w;
  },
  async load(lang) {
    if (this.words[lang]) return this.words[lang];
    if (this.loading[lang]) return this.loading[lang];
    this.loading[lang] = (async () => {
      const res = await fetch(CONFIG.DICT_FILE[lang], { cache: 'force-cache' });
      if (!res.ok) throw new Error('dict ' + lang);
      const txt = await res.text();
      const arr = txt.split('\n').map(s => s.trim()).filter(Boolean);
      // ensure sorted by UTF-16 code units (JS default comparison)
      let sorted = true;
      for (let i = 1; i < arr.length; i++) if (arr[i - 1] > arr[i]) { sorted = false; break; }
      if (!sorted) arr.sort();
      this.words[lang] = arr;
      return arr;
    })();
    return this.loading[lang];
  },
  lowerBound(arr, s) {
    let lo = 0, hi = arr.length;
    while (lo < hi) { const mid = (lo + hi) >>> 1; if (arr[mid] < s) lo = mid + 1; else hi = mid; }
    return lo;
  },
  has(lang, w) {
    const arr = this.words[lang]; if (!arr) return false;
    const i = this.lowerBound(arr, w);
    return i < arr.length && arr[i] === w;
  },
  hasPrefix(lang, p) {
    const arr = this.words[lang]; if (!arr) return false;
    const i = this.lowerBound(arr, p);
    return i < arr.length && arr[i].startsWith(p);
  }
};

/* ---------------- RNG ----------------
   Board generation uses rand(); the daily puzzle swaps in a seeded generator so that
   every player gets the same board for the same date and language. */
const RNG = {
  fn: Math.random,
  seed(str) {
    let h = 1779033703 ^ str.length;
    for (let i = 0; i < str.length; i++) { h = Math.imul(h ^ str.charCodeAt(i), 3432918353); h = (h << 13) | (h >>> 19); }
    let a = h >>> 0;
    this.fn = () => {   // mulberry32
      a = (a + 0x6D2B79F5) | 0;
      let r = Math.imul(a ^ (a >>> 15), 1 | a);
      r = (r + Math.imul(r ^ (r >>> 7), 61 | r)) ^ r;
      return ((r ^ (r >>> 14)) >>> 0) / 4294967296;
    };
  },
  reset() { this.fn = Math.random; }
};
const rand = () => RNG.fn();
function shuffle(a) {
  for (let i = a.length - 1; i > 0; i--) { const j = (rand() * (i + 1)) | 0; [a[i], a[j]] = [a[j], a[i]]; }
  return a;
}

/* ---------------- LETTERS ----------------
   Frequency weights derived from the bundled dictionaries (per mille). */
const LETTERS = {
  uk: { alphabet: 'абвгґдеєжзиіїйклмнопрстуфхцчшщьюя', vowels: 'аеєиіїоуюя',
    weights: { 'а': 88, 'б': 20, 'в': 45, 'г': 17, 'ґ': 1, 'д': 26, 'е': 45, 'є': 8, 'ж': 9, 'з': 22, 'и': 65, 'і': 54, 'ї': 4, 'й': 12, 'к': 43, 'л': 43, 'м': 40, 'н': 56, 'о': 77, 'п': 30, 'р': 49, 'с': 36, 'т': 45, 'у': 55, 'ф': 5, 'х': 16, 'ц': 8, 'ч': 16, 'ш': 15, 'щ': 4, 'ь': 10, 'ю': 18, 'я': 18 } },
  en: { alphabet: 'abcdefghijklmnopqrstuvwxyz', vowels: 'aeiouy',
    weights: { a: 82, b: 24, c: 35, d: 42, e: 117, f: 16, g: 30, h: 25, i: 70, j: 3, k: 16, l: 55, m: 29, n: 55, o: 61, p: 30, q: 2, r: 71, s: 93, t: 55, u: 38, v: 10, w: 13, x: 4, y: 20, z: 5 } },
  _table: {},
  table(lang) {
    if (this._table[lang]) return this._table[lang];
    const w = this[lang].weights, keys = Object.keys(w), cum = [];
    let total = 0;
    for (const k of keys) { total += Math.pow(w[k], 0.85); cum.push(total); }
    return (this._table[lang] = { keys, cum, total });
  },
  random(lang) {
    const tb = this.table(lang), r = rand() * tb.total;
    for (let i = 0; i < tb.cum.length; i++) if (r < tb.cum[i]) return tb.keys[i];
    return tb.keys[tb.keys.length - 1];
  }
};

/* ---------------- COMMON WORDS ----------------
   Everyday words (all present in the dictionaries). The generator plants several of
   them on the board and rates boards by how many of them can be found, so a player
   always has real, familiar words to discover — not only rare word forms. */
const COMMON = {
  uk: (
    'бал бик бук біб бік бір вік віл газ гай гра дах два дим дощ дуб дід дім жук зад зуб йти кит куб кут кущ кіт ' +
    'лев лин лис лоб луг лід ліс мак мед мир мох низ ніж ніс ніч око оса пан пес піч раз рак рис рот ріг рік сад ' +
    'син сир сом сон сто суп сік сім тин тон три тік хол хор цар чай час чиж шия щур іти авто баба бити борщ брат ' +
    'буря бути ваза вата вежа верх вити вовк вода воля вухо віра вірш гора горб граб град гриб грім дати дача двір ' +
    'день диня доба друг жаба жара жити жито зала звук зима злий змія зоря кава кадр каша клас клен ключ коза коло ' +
    'кора коса краб край крик кров круг кріт куля куща кіно кінь лава липа лист лити лось лоша луки люди літо ліфт ' +
    'мама мапа мати маяк межа мета мило мити мить миша млин мова море морж мрія мука муха мідь міст небо нива нога ' +
    'нота нуль обід овес овоч один олія онук орел пава пані парк пити плач плюс пляж поле пояс птах риба рись рити ' +
    'ритм рожа роза роль роса рука ріка сало село сенс сила скло слон смак сміх сніг сова став степ стіл сума схід ' +
    'сіль тато теля тигр торт тхір тіло урок фото хата хліб хлів храм цирк чути шарф шафа шити шлях шовк шпак щука ' +
    'юнга ягня яйце якір ідея іній їжак їсти актор акула аґрус балка банан банка баран башта берег бобер брати ' +
    'брова бузок буква булка буряк бусол бігти білий білка вагон везти верба весна вечір видра вишня вміти вовна ' +
    'водій волос вулик вівця відро вікно віник вісім вітер гараж глина голка голос голуб гопак горох горіх граки ' +
    'грати груди груша гусак гуска гілка гість декан дзвін дошка дубок думка дятел живіт жираф залік замок запах ' +
    'захід заєць зебра земля зерно знати зошит зірка кавун кажан казан казка какао калач карта качка кермо кефір ' +
    'килим книга коала кобза колір комар короп кошик кубик курка кухар кухня кучер кішка лампа ласка лимон листя ' +
    'ложка любов лягти ліжко лікар лінія літак мавпа малий масло метал милий миска мишка могти мороз моряк мотор ' +
    'музей мідія мінус місто мішок надія намет народ наука нести нитка новий норка носок озеро окунь олень осока ' +
    'осінь павич палац панда папір парта пекар пекти пенал перед пилка пиріг плече плита площа полин попіл поріг ' +
    'потяг похід поїзд право принц пілот пісня пісок радіо рамка ранок рибак рости рудий ручка річка салат сарай ' +
    'свиня свято серце синій сквер слива слово смола сокіл сонце сонях сосна спати спина стіна сукня сумка сусід ' +
    'сухий сходи сцена сірий сісти табір таксі театр тепло тихий томат торба точка трава труба туман туфлі тітка ' +
    'узвар учень фарба форма фільм хвиля хмара холод хрест хутір хімія центр цифра цукор цуцик чабан чапля чашка ' +
    'числа човен шапка шишка школа шкіра шофер шість щастя щогла щітка ягода ялина індик іспит бабуся балкон бачити ' +
    'бджола береза бублик важкий варити вершки взуття вогонь ворона встати вулиця вітряк гарбуз гарний глечик ' +
    'глобус глядач година голова горище горщик гучний гіркий гітара дерево десять диплом дитина добрий довгий ' +
    'донька дорога другий думати дядько дідусь жасмин жовтий жолудь задача зайчик залізо затока знайти знімок ' +
    'зозуля золото йогурт кавуна казати калина камінь карась квиток квітка кидати кислий класти коваль колесо ' +
    'коліно комора компас компот копати корова король корінь кошара кошеня крейда куртка кухоль кістка лебідь ' +
    'легкий лежати лекція лелека летіти лисиця листок ловити лопата любити лялька лікоть лісник літера ліхтар ' +
    'малина матрос машина мокрий молоко морква мураха місяць неділя ніготь огірок оливка острів оцінка очерет ' +
    'палець пальто папуга паркан пастух пасіка перець персик перший пилити писати питати пливти плисти пляшка ' +
    'поверх полиця порося правда півень північ підвал равлик ракета ранець ректор робити рубати рушник рюкзак ' +
    'садити свічка середа сестра сидіти синиця скриня снігур собака соболь сокира солдат сорока срібло старий ' +
    'сторож стояти страус субота сумний суниця сірник танець теплий тераса тисяча тополя турист тюлень флейта ' +
    'фізика хазяїн ховрах хотіти цвісти церква цибуля чайник часник чекати четвер чистий читати чоботи чорний ' +
    'чотири школяр шукати яблуко ялинка яструб ґудзик абрикос автобус алгебра бандура барабан брудний вареник ' +
    'ведмідь великий верблюд веселий виделка високий вогнище вчитель вітрило горлиця гребінь дельфін діброва ' +
    'дівчина зелений капуста капітан картина квадрат квасоля кенгуру ковбаса коробка коровай котлета кравець ' +
    'криниця кропива кімната лисичка малюнок млинець молодий молоток низький олівець опеньок оркестр пензель ' +
    'пиріжок писанка плакати подруга приклад пшениця південь пінгвін радість рибалка ромашка різниця сильний ' +
    'сказати скрипка слабкий смачний смерека сметана соловей солоний сопілка сорочка співати стовбур студент ' +
    'стілець тарілка телефон тиждень трамвай тюльпан учитель фортеця хвилина хлопець цукерка швидкий іграшка ' +
    'історія'
  ).split(' '),
  en: (
    'ace act add age ago aim air all and ant any ape ark arm art ash ask ate awe axe bad bag ban bat bay bed bee ' +
    'beg bet big bin bit box boy bug bun bus but can cap car cat cop cow coy cup cut dad dam day den dig dim dip ' +
    'dog dot dry dug ear eat egg elf elk emu end eye fan fat fig fin fit fox fun gas get got gun gut ham hat hay ' +
    'hen him hip hit hop hot hug hut ice ill ink jam jet jig joy jug keg key kin kit lag lay leg let lip lit lot ' +
    'man map mat may men met mom mop mud mug nag net new not nun nut oak oat oil old one owl pan pat pay pea peg ' +
    'pen pet pie pig pin pit pop pot rag ram ran rat ray red rim rip rod rot rug run rut sad sag sat say sea set ' +
    'sin sip sit six sky son soy sum sun tag tan tea ten tin tip toe top toy tug two van vat vet wag way web wet ' +
    'wig win wit yam yet zip aunt baby back ball bank beam bean bear beat bell belt best bike bird blue boat boil ' +
    'bone book boot bowl bulb bush cake calm camp card cave city clan clay coal coat code coil coin cold cook corn ' +
    'crop dark data date dawn deal dear deep deer dent desk dice disk doll door drop drum duck dust east exam face ' +
    'farm fast fear feat feed fire fish five flat foil foot fork four free frog gain game gate gear girl goal goat ' +
    'gold good gray hair hand hard hate head heal hear heat heel hero hill home hook hope horn hour iron join jump ' +
    'keep kind king kite knee lake lamp late leaf left lent life lily lime line lion lock long loud love mail main ' +
    'mate meal meat milk moon nail near neat neck need nest nice nine noon nose note page pail pain park path pear ' +
    'peel pink plan play plum plus pond rail rain rate read real reed rent rest rice ring road rock roof room root ' +
    'rope rose sail salt sand scan seal seat seed sent ship shoe shop silk sing site skin slow snow sock sofa soft ' +
    'soil song soup sour star stem step stop swim tail tale talk tall team tear tent test tide time toil town tree ' +
    'vain walk wall warm wave wear weed week west wind wolf wood wool word year zero actor angry apple baker beach ' +
    'black blood brain brave bread brown chain chair chalk chess class clock cloth cloud coast color cream dance ' +
    'dream dress drink earth eight faint funny glass glove grade grain grape grass green happy heart honey house ' +
    'joint juice knife lemon light mango melon month mouse mouth movie music night noise north nurse ocean olive ' +
    'onion paint paper peach phone photo piano pilot plane plant plate point pupil queen quiet radio rider right ' +
    'river robot round ruler saint scarf seven shape sheep shirt shore short sleep small smart smoke south spent ' +
    'spoil spoon stain start state steal steam steel stone storm sugar sweet table three tooth tower train truck ' +
    'uncle voice watch water wheel white woman write artist bridge butter carrot castle cheese choice coffee doctor ' +
    'driver farmer flower forest friend garlic guitar island lesson letter pencil pepper player potato prince ' +
    'puzzle reader runner sailor school screen singer tomato winner writer fishing painter student teacher'
  ).split(' '),
  _set: {},
  set(lang) { return this._set[lang] || (this._set[lang] = new Set(this[lang])); }
};

/* ---------------- SOUND ---------------- */
const Sound = {
  ctx: null, on: false,
  unlock() {
    if (!this.ctx) { try { this.ctx = new (window.AudioContext || window.webkitAudioContext)(); } catch (e) { return; } }
    if (this.ctx.state === 'suspended') this.ctx.resume();
  },
  tone(f, dur, type = 'square', vol = .12, f2, delay = 0) {
    if (!this.on || !this.ctx) return;
    try {
      const o = this.ctx.createOscillator(), g = this.ctx.createGain(), t0 = this.ctx.currentTime + delay;
      o.type = type; o.frequency.setValueAtTime(f, t0);
      if (f2) o.frequency.exponentialRampToValueAtTime(f2, t0 + dur);
      g.gain.setValueAtTime(vol, t0); g.gain.exponentialRampToValueAtTime(0.001, t0 + dur);
      o.connect(g).connect(this.ctx.destination); o.start(t0); o.stop(t0 + dur + .02);
    } catch (e) { /* ignore */ }
  },
  tileStop() { this.tone(900 + Math.random() * 300, .06, 'square', .06, 500); },
  select(n) { this.tone(440 + n * 60, .07, 'square', .08); },
  valid(n) { this.tone(660, .09, 'square', .1); this.tone(880, .12, 'square', .1, 1100, .09); if (n >= 5) this.tone(1320, .14, 'square', .1, 1760, .2); },
  invalid() { this.tone(180, .18, 'sawtooth', .09, 120); },
  tick() { this.tone(1000, .04, 'square', .05); },
  end() { this.tone(523, .15, 'square', .1); this.tone(392, .15, 'square', .1, null, .15); this.tone(262, .35, 'square', .1, null, .3); },
  click() { this.tone(600, .03, 'square', .05); }
};

/* ---------------- BOARD ---------------- */
const Board = {
  letters: [], lang: 'uk', ready: false, count: 0, all: null, common: [],
  neighbors(i) {
    const r = (i / 4) | 0, c = i % 4, out = [];
    for (let dr = -1; dr <= 1; dr++) for (let dc = -1; dc <= 1; dc++) {
      if (!dr && !dc) continue;
      const rr = r + dr, cc = c + dc;
      if (rr >= 0 && rr < 4 && cc >= 0 && cc < 4) out.push(rr * 4 + cc);
    }
    return out;
  },
  adjacent(a, b) {
    const ra = (a / 4) | 0, ca = a % 4, rb = (b / 4) | 0, cb = b % 4;
    return a !== b && Math.abs(ra - rb) <= 1 && Math.abs(ca - cb) <= 1;
  },
  // random self-avoiding path for `word`; may reuse a cell that already holds the same letter
  plantWord(cells, word) {
    const tryFrom = (i, k, used) => {
      if (used.includes(i)) return null;
      if (cells[i] && cells[i] !== word[k]) return null;
      const next = used.concat(i);
      if (k === word.length - 1) return next;
      for (const n of shuffle(this.neighbors(i))) { const r = tryFrom(n, k + 1, next); if (r) return r; }
      return null;
    };
    for (const s of shuffle([...Array(16).keys()])) {
      const path = tryFrom(s, 0, []);
      if (path) { path.forEach((c, k) => { cells[c] = word[k]; }); return true; }
    }
    return false;
  },
  pick(list, minLen, maxLen) {
    const pool = list.filter(w => w.length >= minLen && w.length <= maxLen);
    return pool[(rand() * pool.length) | 0];
  },
  // plant 3–5 everyday words, then fill the gaps with frequent letters
  seededLetters(lang) {
    const L = LETTERS[lang], list = COMMON[lang], cells = new Array(16).fill(null);
    const plan = [[5, 6], [4, 5], [3, 4], [3, 4], [3, 5]];
    for (const [a, b] of plan) {
      if (cells.filter(Boolean).length >= 12) break;
      for (let k = 0; k < 6; k++) { if (this.plantWord(cells, this.pick(list, a, b))) break; }
    }
    // fill empty cells, keeping a sane vowel balance (5–8 vowels on the board)
    for (let i = 0; i < 16; i++) if (!cells[i]) {
      const v = cells.filter(ch => ch && L.vowels.includes(ch)).length;
      let ch;
      for (let k = 0; k < 20; k++) {
        ch = LETTERS.random(lang);
        const isV = L.vowels.includes(ch);
        if (v >= 8 && isV) continue;
        if (v < 5 && !isV && rand() < .6) continue;
        if (cells.filter(c => c === ch).length >= 2) continue;
        break;
      }
      cells[i] = ch;
    }
    return cells;
  },
  // all distinct dictionary words on a board (capped for speed)
  findWords(letters, lang, cap = 600) {
    const found = new Set(), used = new Array(16).fill(false);
    const dfs = (i, prefix) => {
      if (found.size >= cap) return;
      const p = prefix + letters[i];
      if (!DICT.hasPrefix(lang, p)) return;
      if (p.length >= CONFIG.MIN_LEN && DICT.has(lang, p)) found.add(p);
      if (p.length >= CONFIG.MAX_LEN) return;
      used[i] = true;
      for (const n of this.neighbors(i)) if (!used[n]) dfs(n, p);
      used[i] = false;
    };
    for (let i = 0; i < 16; i++) dfs(i, '');
    return found;
  },
  rate(letters, lang) {
    const all = this.findWords(letters, lang), cs = COMMON.set(lang);
    const common = [...all].filter(w => cs.has(w));
    const long = common.filter(w => w.length >= 5).length;
    return { letters, all, common, count: all.size,
      score: common.length * 4 + long * 6 + Math.min(all.size, 120) / 6 };
  },
  // seed: string for the daily puzzle (deterministic, no time limit), or null for free play
  generate(lang, seed) {
    let best = null;
    const t0 = Date.now();
    if (seed) RNG.seed(seed);
    try {
      for (let tr = 0; tr < CONFIG.GEN_TRIES; tr++) {
        const r = this.rate(this.seededLetters(lang), lang);
        if (!best || r.score > best.score) best = r;
        const good = best.common.length >= CONFIG.MIN_COMMON[lang] && best.count >= CONFIG.MIN_WORDS[lang];
        if (good && tr >= 5) break;
        if (!seed && Date.now() - t0 > 600) break;
      }
    } finally { RNG.reset(); }
    this.letters = best.letters; this.lang = lang; this.count = best.count;
    this.all = best.all; this.common = best.common; this.ready = false;
    return best;
  }
};

/* ---------------- GAME STATE ---------------- */
const Game = {
  lang: 'uk', mode: 'free', date: '', running: false, paused: false, endAt: 0, remaining: 0, timer: null,
  score: 0, words: [], wordSet: new Set(), paths: {}, sel: [], lastTick: -1,
  reset(lang, mode) {
    this.lang = lang; this.mode = mode; this.date = dayKey();
    this.score = 0; this.words = []; this.wordSet = new Set(); this.paths = {}; this.sel = [];
    this.running = false; this.paused = false; this.remaining = CONFIG.ROUND_SEC * 1000; this.lastTick = -1;
  },
  currentWord() { return this.sel.map(i => Board.letters[i]).join(''); },
  points(w) { return CONFIG.POINTS[w.length] || 0; },
  validate(w) {
    if (w.length < CONFIG.MIN_LEN) return { ok: false, msg: 'msg_short' };
    if (w.length > CONFIG.MAX_LEN) return { ok: false, msg: 'msg_long' };
    if (this.wordSet.has(w)) return { ok: false, msg: 'msg_dup' };
    if (!DICT.has(this.lang, w)) return { ok: false, msg: 'msg_nodict' };
    return { ok: true };
  },
  accept(w) {
    const pts = this.points(w);
    this.score += pts; this.words.push(w); this.wordSet.add(w); this.paths[w] = this.sel.slice();
    return pts;
  },
  longest() { return this.words.reduce((a, b) => b.length > a.length ? b : a, ''); }
};

/* ---------------- RESULT CARD ----------------
   A vertical 9:16 PNG for sharing (with a place for the game link). The daily card hides the letters (no spoilers):
   it shows only the shape of the longest word on an empty board. */
const Card = {
  rr(x, X, Y, W, H, R) { x.beginPath(); x.moveTo(X + R, Y); x.arcTo(X + W, Y, X + W, Y + H, R); x.arcTo(X + W, Y + H, X, Y + H, R); x.arcTo(X, Y + H, X, Y, R); x.arcTo(X, Y, X + W, Y, R); x.closePath(); },
  async draw(r) {
    try { await Promise.all([document.fonts.load('800 100px Onest'), document.fonts.load('600 40px Onest')]); } catch (e) { /* ignore */ }
    const W = 1080, H = 1920, c = document.createElement('canvas'); c.width = W; c.height = H;
    const x = c.getContext('2d'), F = '"Onest", system-ui, sans-serif';
    const C = { bg: '#eef1fe', card: '#ffffff', ink: '#18181b', muted: '#71717a', line: '#e4e4e7', tile: '#f4f4f2', acc: '#4c6ef5', soft: '#e8edff' };
    const daily = r.mode === 'daily';
    x.fillStyle = C.bg; x.fillRect(0, 0, W, H);
    x.fillStyle = C.card; this.rr(x, 60, 60, 960, 1800, 56); x.fill();

    // шапка: логотип, назва, режим і дата
    x.fillStyle = C.acc; this.rr(x, 120, 120, 72, 72, 18); x.fill();
    x.fillStyle = '#fff';
    [[134, 134, 1], [166, 134, .45], [134, 166, .45], [166, 166, 1]].forEach(([a, b, o]) => { x.globalAlpha = o; this.rr(x, a, b, 22, 22, 6); x.fill(); });
    x.globalAlpha = 1;
    x.textBaseline = 'middle'; x.textAlign = 'left'; x.fillStyle = C.ink; x.font = `700 50px ${F}`;
    x.fillText(t('brand'), 220, 156);
    x.textAlign = 'left'; x.fillStyle = C.muted; x.font = `500 34px ${F}`;
    x.fillText(daily ? t('card_daily') : t('card_free'), 120, 252);
    x.textAlign = 'right'; x.fillStyle = C.ink; x.font = `600 34px ${F}`;
    x.fillText(dayLabel(r.date) + (r.lang === 'en' ? ' · EN' : ''), 960, 252);
    x.fillStyle = C.line; x.fillRect(120, 300, 840, 2);

    // рахунок у центрі
    x.textAlign = 'center'; x.textBaseline = 'alphabetic';
    x.fillStyle = C.ink; x.font = `800 ${r.score >= 1000 ? 210 : r.score >= 100 ? 260 : 330}px ${F}`;
    x.fillText(String(r.score), 540, 612);
    x.fillStyle = C.muted; x.font = `500 48px ${F}`;
    x.fillText(plural(r.score, 'pts'), 540, 682);

    // слова і найдовше слово
    x.fillStyle = C.ink; x.font = `700 50px ${F}`;
    x.fillText(`${r.words.length} ${plural(r.words.length, 'wordsF')}`, 540, 762);
    if (r.longest) {
      x.fillStyle = C.muted; x.font = `500 36px ${F}`;
      x.fillText(t('card_longest'), 540, 828);
      x.fillStyle = C.ink; x.font = `800 50px ${F}`;
      x.fillText(daily ? `${r.longest.length} ${plural(r.longest.length, 'lettersF')}` : r.longest.toUpperCase(), 540, 882);
    }
    // серія або новий рекорд
    const pill = daily && r.streak ? `${t('streak', { n: r.streak })} ${plural(r.streak, 'daysF')}` : (r.newBest ? t('card_best') : '');
    if (pill) {
      x.font = `700 34px ${F}`;
      const w = x.measureText(pill).width + 60;
      x.fillStyle = C.soft; this.rr(x, 540 - w / 2, 908, w, 70, 35); x.fill();
      x.fillStyle = C.acc; x.textBaseline = 'middle'; x.fillText(pill, 540, 943);
      x.textBaseline = 'alphabetic';
    }

    // дошка 4×4
    const ts = 140, g = 16, bx = 540 - (ts * 4 + g * 3) / 2, by = 1010;
    const ctr = i => [bx + (i % 4) * (ts + g) + ts / 2, by + ((i / 4) | 0) * (ts + g) + ts / 2];
    const path = r.path || [];
    for (let i = 0; i < 16; i++) {
      if (path.includes(i)) continue;
      const [cx, cy] = ctr(i);
      x.fillStyle = C.tile; this.rr(x, cx - ts / 2, cy - ts / 2, ts, ts, 28); x.fill();
    }
    if (path.length > 1) {
      x.strokeStyle = C.acc; x.lineWidth = 26; x.lineCap = 'round'; x.lineJoin = 'round';
      x.beginPath(); path.forEach((p, k) => { const [cx, cy] = ctr(p); k ? x.lineTo(cx, cy) : x.moveTo(cx, cy); }); x.stroke();
    }
    path.forEach(p => { const [cx, cy] = ctr(p); x.fillStyle = C.acc; this.rr(x, cx - ts / 2, cy - ts / 2, ts, ts, 28); x.fill(); });
    if (!daily && r.letters) {
      x.textAlign = 'center'; x.textBaseline = 'middle'; x.font = `700 84px ${F}`;
      for (let i = 0; i < 16; i++) { const [cx, cy] = ctr(i); x.fillStyle = path.includes(i) ? '#fff' : C.ink; x.fillText(r.letters[i].toUpperCase(), cx, cy + 4); }
    }

    // місце для посилання на гру
    const url = (location.origin + location.pathname).replace(/^https?:\/\//, '');
    x.fillStyle = C.line; x.fillRect(120, 1668, 840, 2);
    x.textAlign = 'center'; x.textBaseline = 'alphabetic';
    x.fillStyle = C.muted; x.font = `500 40px ${F}`;
    x.fillText(t('play_here'), 540, 1728);
    x.fillStyle = C.acc; this.rr(x, 120, 1750, 840, 84, 28); x.fill();
    x.fillStyle = '#fff'; x.textBaseline = 'middle'; x.font = `700 38px ${F}`;
    let shown = url; while (x.measureText(shown).width > 780 && shown.length > 4) shown = shown.slice(0, -2) + '…';
    x.fillText(shown, 540, 1792);
    return c;
  },
  text(r) {
    const daily = r.mode === 'daily';
    const lw = r.longest ? ` · ${t('card_longest')}: ${daily ? `${r.longest.length} ${plural(r.longest.length, 'lettersF')}` : r.longest.toUpperCase()}` : '';
    const lines = [
      `${t('brand')} — ${daily ? t('card_daily') : t('card_free')}, ${dayLabel(r.date)}`,
      `${r.score} ${plural(r.score, 'pts')} · ${r.words.length} ${plural(r.words.length, 'wordsF')}${lw}`
    ];
    if (daily && r.streak > 1) lines.push(`${t('streak', { n: r.streak })} ${plural(r.streak, 'daysF')}`);
    lines.push(location.origin + location.pathname);
    return lines.join('\n');
  }
};
T.uk.lettersF = ['літера', 'літери', 'літер'];
T.en.lettersF = ['letter', 'letters', 'letters'];

/* ---------------- UI ---------------- */
const $ = id => document.getElementById(id);
const UI = {
  screens: {}, cur: 'menu', result: null, cardBlob: null,
  init() { document.querySelectorAll('.screen').forEach(s => this.screens[s.dataset.screen] = s); },
  show(name) {
    for (const k in this.screens) this.screens[k].hidden = (k !== name);
    this.cur = name;
    document.body.classList.toggle('in-game', name !== 'menu');
    window.scrollTo(0, 0);
  },
  modal(id, open) {
    const m = $('dlg-' + id); m.hidden = !open;
    if (open) { const f = m.querySelector('.btn.primary, .btn'); f && f.focus({ preventScroll: true }); }
  },
  modalOpen(id) { return !$('dlg-' + id).hidden; },
  closeModals() { document.querySelectorAll('.modal').forEach(m => { m.hidden = true; }); clearInterval(this._nextT); },
  panel(open) {
    $('panel').hidden = !open; $('scrim').hidden = !open;
    if (open) { this.renderStats(); $('btn-panel-close').focus({ preventScroll: true }); }
  },
  panelOpen() { return !$('panel').hidden; },
  applyLang() {
    document.documentElement.lang = UI_LANG;
    document.querySelectorAll('[data-i18n]').forEach(el => { el.textContent = t(el.dataset.i18n); });
    document.querySelectorAll('[data-i18n-title]').forEach(el => { el.title = t(el.dataset.i18nTitle); el.setAttribute('aria-label', el.title); });
    document.querySelectorAll('#lang-seg button').forEach(b => b.setAttribute('aria-checked', String(b.dataset.lang === UI_LANG)));
    const ol = $('rules-list'); ol.innerHTML = '';
    for (const r of t('rules')) { const li = document.createElement('li'); li.textContent = r; ol.appendChild(li); }
    const ul = $('about-controls'); ul.innerHTML = '';
    for (const c of t('about_controls')) { const li = document.createElement('li'); li.textContent = c; ul.appendChild(li); }
    let h = '';
    for (let n = CONFIG.MIN_LEN; n <= CONFIG.MAX_LEN; n++) h += `<div><b>${CONFIG.POINTS[n]}</b>${t('letters_short', { n })}</div>`;
    $('score-row').innerHTML = h;
    $('about-desc').textContent = t('about_desc');
    $('about-dict').textContent = t('about_dict');
    document.querySelectorAll('.uk-only').forEach(el => { el.hidden = UI_LANG !== 'uk'; });
    document.title = UI_LANG === 'uk' ? 'Слово за слово — гра в слова онлайн українською' : 'WordShaker — word game';
    this.renderDailyBtn();
    this.renderStats();
    this.updateHud();
  },
  renderDailyBtn() {
    const last = STORAGE.data.daily[UI_LANG].last, done = last && last.date === dayKey();
    $('daily-label').textContent = t('daily');
    $('daily-sub').textContent = done ? t('next_h', { h: hoursToNext() }) : '';
    $('btn-daily').classList.toggle('primary', !done);
    $('btn-play').classList.toggle('primary', !!done);
    this.renderStreak();
  },
  renderStreak() {
    const n = Streak.active(), el = $('streak');
    el.innerHTML = FLAME + `<span>${t('streak', { n })} ${plural(n, 'daysF')}</span>`;
    el.classList.toggle('off', !n);
  },
  renderHero() {
    const preset = UI_LANG === 'uk'
      ? { letters: 'слонклонкленклей', path: [4, 10, 15], word: 'СЛОН → КЛЕЙ', plus: 0 }
      : { letters: 'wordkesanltirsmp', path: [0, 1, 2, 3, 6], word: 'WORDS', plus: 3 };
    const tiles = $('hero-tiles'), lets = $('hero-letters');
    tiles.innerHTML = ''; lets.innerHTML = '';
    const x0 = 38, y0 = 114, sz = 62, gap = 12, NS = 'http://www.w3.org/2000/svg';
    const ctr = i => [x0 + (i % 4) * (sz + gap) + sz / 2, y0 + ((i / 4) | 0) * (sz + gap) + sz / 2];
    preset.letters.split('').forEach((ch, i) => {
      const [cx, cy] = ctr(i), k = preset.path.indexOf(i), on = k >= 0 ? ' on' : '';
      const g = document.createElementNS(NS, 'g'); g.setAttribute('class', 'h-cell'); g.style.setProperty('--i', i);
      g.innerHTML = `<rect class="h-tile${on}" style="--k:${k}" x="${cx - sz / 2}" y="${cy - sz / 2}" width="${sz}" height="${sz}" rx="15"/>`;
      tiles.appendChild(g);
      const tg = document.createElementNS(NS, 'g'); tg.setAttribute('class', 'h-cell'); tg.style.setProperty('--i', i);
      tg.innerHTML = `<text class="h-let${on}" style="--k:${k}" x="${cx}" y="${cy + 1}">${ch.toUpperCase()}</text>`;
      lets.appendChild(tg);
    });
    let len = 0, prev = null;
    const pts = preset.path.map(i => { const p = ctr(i); if (prev) len += Math.hypot(p[0] - prev[0], p[1] - prev[1]); prev = p; return p.join(','); });
    const pl = $('hero-path'); pl.setAttribute('points', pts.join(' ')); pl.style.setProperty('--len', Math.ceil(len));
    $('hero-word').textContent = preset.word;
    $('hero-word').setAttribute('x', preset.plus ? 164 : 180); $('hero-plus').textContent = preset.plus ? '+' + preset.plus : '';
    // replay the one-shot animation when the language changes
    const hero = $('hero'); hero.style.display = 'none'; void hero.offsetWidth; hero.style.display = '';
  },
  renderStats() {
    const s = STORAGE.data.stats[UI_LANG], d = STORAGE.data.daily[UI_LANG];
    const cells = [['s_games', s.games], ['s_best', s.best], ['s_words', s.words], ['s_longest', s.longest ? s.longest : '—'],
      ['s_daily', d.played], ['s_streak', Streak.active()]];
    if (UI_LANG === 'uk') cells.push(['s_ghost', Words.rec() || '—'], ['s_stars', Words.stars()]);
    $('stats-grid').innerHTML = cells.map(([k, v]) => `<div><b>${v}</b><span>${t(k)}</span></div>`).join('');
  },
  setSound(on) {
    Sound.on = on; STORAGE.data.sound = on; STORAGE.persist();
    $('chk-sound').checked = on;
  },
  toast(msg, cls) {
    const el = $('toast'); el.textContent = msg; el.className = 'toast show' + (cls ? ' ' + cls : '');
    clearTimeout(this._toastT);
    this._toastT = setTimeout(() => { el.classList.remove('show'); }, cls ? 900 : 1600);
  },
  snack(msg) {
    const el = $('snack'); el.textContent = msg; el.hidden = false;
    clearTimeout(this._snackT); this._snackT = setTimeout(() => { el.hidden = true; }, 2600);
  },
  fmtTime(ms) {
    const s = Math.max(0, Math.ceil(ms / 1000));
    return ((s / 60) | 0) + ':' + String(s % 60).padStart(2, '0');
  },
  /* ---- grid ---- */
  tiles: [],
  buildGrid() {
    const g = $('grid'); g.innerHTML = ''; this.tiles = [];
    for (let i = 0; i < 16; i++) {
      const d = document.createElement('div');
      d.className = 'tile'; d.dataset.i = i;
      g.appendChild(d); this.tiles.push(d);
    }
  },
  drawPath() {
    const wrap = $('grid-wrap'), svg = $('path-svg');
    svg.setAttribute('viewBox', `0 0 ${wrap.clientWidth} ${wrap.clientHeight}`);
    const wr = wrap.getBoundingClientRect();
    const pts = Game.sel.map(i => {
      const r = this.tiles[i].getBoundingClientRect();
      return (r.left - wr.left + r.width / 2) + ',' + (r.top - wr.top + r.height / 2);
    });
    $('path-line').setAttribute('points', pts.join(' '));
  },
  refreshSel() {
    this.tiles.forEach((el, i) => el.classList.toggle('on', Game.sel.includes(i)));
    $('cur-word').textContent = Game.currentWord();
    if (Game.sel.length) $('toast').classList.remove('show');
    this.drawPath();
  },
  flash(cls) {
    const wf = $('word-field'); wf.classList.remove('ok', 'bad'); void wf.offsetWidth; wf.classList.add(cls);
    const sel = Game.sel.slice();
    sel.forEach(i => this.tiles[i].classList.add('flash-' + cls));
    setTimeout(() => { wf.classList.remove(cls); sel.forEach(i => this.tiles[i].classList.remove('flash-' + cls)); }, cls === 'ok' ? 350 : 420);
  },
  updateHud() {
    $('hud-score').textContent = Game.score;
    $('hud-score-l').textContent = plural(Game.score, 'pts');
    $('hud-words').textContent = Game.words.length;
  },
  addFoundWord(w, pts) {
    const li = document.createElement('li');
    li.innerHTML = `${w}<sup>+${pts}</sup>`;
    li.classList.add('new');
    $('found-list').prepend(li);
    setTimeout(() => li.classList.remove('new'), 700);
  },
  /* ---- letter generation animation ---- */
  async animateBoard() {
    const L = LETTERS[Board.lang].alphabet, tiles = this.tiles;
    Board.ready = false;
    tiles.forEach(el => { el.className = 'tile spin'; el.textContent = ''; });
    const order = [...Array(16).keys()].sort(() => Math.random() - .5);
    const stopAt = new Array(16);
    order.forEach((idx, k) => { stopAt[idx] = 500 + k * 45 + Math.random() * 150; });
    const total = Math.max(...stopAt), t0 = performance.now(), stopped = new Array(16).fill(false);
    const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
    await new Promise(resolve => {
      let lastFrame = 0;
      const frame = now => {
        const el = now - t0;
        if (now - lastFrame > 45) {
          lastFrame = now;
          for (let i = 0; i < 16; i++) {
            if (stopped[i]) continue;
            if (el >= stopAt[i] || reduced) {
              stopped[i] = true; tiles[i].textContent = Board.letters[i]; tiles[i].className = 'tile stop'; Sound.tileStop();
            } else tiles[i].textContent = L[(Math.random() * L.length) | 0];
          }
        }
        if (stopped.every(Boolean) || el > total + 100) {
          for (let i = 0; i < 16; i++) if (!stopped[i]) { tiles[i].textContent = Board.letters[i]; tiles[i].className = 'tile'; }
          resolve();
        } else requestAnimationFrame(frame);
      };
      requestAnimationFrame(frame);
    });
    setTimeout(() => tiles.forEach(el => el.classList.remove('stop')), 250);
    Board.ready = true;
  },
  /* ---- results ---- */
  showResults(r) {
    this.result = r; this.cardBlob = null;
    $('btn-again').textContent = r.mode === 'daily' ? t('free') : t('again');
    $('res-score').textContent = r.score;
    $('res-score-l').textContent = plural(r.score, 'pts');
    const n = r.words.length;
    $('res-meta').textContent = `${n} ${plural(n, 'wordsF')}` + (r.longest ? ` · ${t('card_longest')}: ${r.longest.toUpperCase()}` : '');
    const sk = Streak.active(), sEl = $('res-streak');
    sEl.hidden = !sk;
    if (sk) sEl.innerHTML = FLAME + `<span>${t('streak', { n: sk })} ${plural(sk, 'daysF')}</span>`;
    const missed = r.missed || [];
    $('res-missed-wrap').hidden = !missed.length;
    $('res-missed-title').textContent = t('res_missed');
    $('res-missed').innerHTML = missed.map(w => `<span>${w}</span>`).join('');
    this.updateNext(r);
    this.modal('board', false);
    this.modal('results', true);
  },
  updateNext(r) {
    const ni = $('next-in'); clearInterval(this._nextT);
    if (r && r.mode === 'daily') {
      const upd = () => { ni.textContent = t('res_next', { h: hoursToNext() }); };
      upd(); this._nextT = setInterval(upd, 30000); ni.hidden = false;
    } else ni.hidden = true;
  },
  async share() {
    const r = this.result; if (!r) return;
    const text = Card.text(r), url = location.origin + location.pathname, enc = encodeURIComponent;
    $('sh-tg').href = `https://t.me/share/url?url=${enc(url)}&text=${enc(text)}`;
    $('sh-fb').href = `https://www.facebook.com/sharer/sharer.php?u=${enc(url)}`;
    $('sh-x').href = `https://twitter.com/intent/tweet?text=${enc(text)}`;
    $('sh-wa').href = `https://wa.me/?text=${enc(text)}`;
    this.modal('share', true);
    if (!this.cardBlob) {
      const c = await Card.draw(r);
      const blob = await new Promise(res => c.toBlob(res, 'image/png'));
      if (this.result !== r) return;
      this.cardBlob = blob;
    }
    $('card-img').src = URL.createObjectURL(this.cardBlob);
    $('btn-sys-share').hidden = !(navigator.canShare && navigator.canShare({ files: [this.shareFile()] }));
  },
  shareFile() { return new File([this.cardBlob], `slovo-${this.result.date}.png`, { type: 'image/png' }); },
  async copyImg() {
    if (!this.cardBlob) return;
    try { await navigator.clipboard.write([new ClipboardItem({ 'image/png': this.cardBlob })]); this.snack(t('img_copied')); }
    catch (e) { this.saveImg(); }
  },
  saveImg() {
    if (!this.cardBlob) return;
    const file = this.shareFile(), a = document.createElement('a');
    a.href = URL.createObjectURL(file); a.download = file.name;
    document.body.appendChild(a); a.click(); a.remove();
    this.snack(t('shared_dl'));
  },
  async sysShare() {
    if (!this.cardBlob) return;
    try { await navigator.share({ files: [this.shareFile()], text: Card.text(this.result) }); } catch (e) { /* скасовано */ }
  }
};

/* ---------------- INPUT ---------------- */
const Input = {
  down: false, dragged: false, startWasLast: false, lastHover: -1,
  init() {
    const wrap = $('grid-wrap');
    wrap.addEventListener('pointerdown', e => this.onDown(e));
    wrap.addEventListener('pointermove', e => this.onMove(e));
    wrap.addEventListener('pointerup', e => this.onUp(e));
    wrap.addEventListener('pointercancel', () => { this.down = false; });
    wrap.addEventListener('contextmenu', e => e.preventDefault());
    wrap.addEventListener('touchmove', e => e.preventDefault(), { passive: false });
    document.addEventListener('keydown', e => this.onKey(e));
  },
  tileAt(x, y) {
    const el = document.elementFromPoint(x, y);
    const tile = el && el.closest ? el.closest('.tile') : null;
    if (!tile) return -1;
    // ignore the outer 12% of a tile so diagonal drags do not pick up corners
    const r = tile.getBoundingClientRect(), m = r.width * 0.12;
    if (x < r.left + m || x > r.right - m || y < r.top + m || y > r.bottom - m) return -1;
    return +tile.dataset.i;
  },
  canPlay() { return Game.running && !Game.paused && Board.ready; },
  add(i) {
    const s = Game.sel;
    if (s.includes(i)) return false;
    if (s.length && !Board.adjacent(s[s.length - 1], i)) return false;
    if (s.length >= CONFIG.MAX_LEN) return false;
    s.push(i); Sound.select(s.length); UI.refreshSel(); return true;
  },
  onDown(e) {
    if (!this.canPlay()) return;
    Sound.unlock();
    const i = this.tileAt(e.clientX, e.clientY);
    if (i < 0) return;
    e.preventDefault();
    try { $('grid-wrap').setPointerCapture(e.pointerId); } catch (err) { /* ignore */ }
    this.down = true; this.dragged = false; this.lastHover = i;
    const s = Game.sel, last = s[s.length - 1];
    this.startWasLast = (last === i);
    if (s.includes(i)) {
      if (i === s[s.length - 2]) { s.pop(); UI.refreshSel(); this.startWasLast = false; }   // backtrack
      else if (i !== last) { Game.sel = [i]; UI.refreshSel(); this.startWasLast = false; }
    } else if (!this.add(i)) { Game.sel = [i]; Sound.select(1); UI.refreshSel(); }
  },
  onMove(e) {
    if (!this.down || !this.canPlay()) return;
    const i = this.tileAt(e.clientX, e.clientY);
    if (i < 0 || i === this.lastHover) return;
    this.lastHover = i;
    const s = Game.sel;
    if (s.includes(i)) {
      if (i === s[s.length - 2]) { s.pop(); UI.refreshSel(); this.dragged = true; }
      return;
    }
    if (this.add(i)) this.dragged = true;
  },
  onUp() {
    if (!this.down) return;
    this.down = false;
    if (!this.canPlay()) return;
    if (this.dragged) { Round.submit(); return; }
    if (this.startWasLast && Game.sel.length >= 2) Round.submit();   // tap the last tile again = submit
  },
  onKey(e) {
    if (e.key === 'Escape') {
      if (UI.panelOpen()) { closePanel(); e.preventDefault(); return; }
      const setup = ['board', 'ghost', 'morph', 'exit'].find(id => UI.modalOpen(id));
      if (setup) { UI.modal(setup, false); e.preventDefault(); return; }
      if (UI.cur === 'ghost' || UI.cur === 'morph') { if (!UI.modalOpen('wres')) leave(); e.preventDefault(); return; }
      if (UI.cur === 'game' && Game.running) { if (Game.paused) Round.resume(); else Round.pause(); e.preventDefault(); }
      return;
    }
    if (UI.cur !== 'game' || !this.canPlay()) return;
    if (e.key === 'Enter') { Round.submit(); e.preventDefault(); }
    else if (e.key === 'Backspace') { Game.sel.pop(); UI.refreshSel(); e.preventDefault(); }
  }
};

/* ---------------- ROUND FLOW ---------------- */
const Round = {
  async start(lang, mode) {
    UI_LANG = lang;
    UI.closeModals();
    Game.reset(lang, mode);
    UI.applyLang();
    UI.show('game');
    UI.buildGrid();
    $('found-list').innerHTML = '';
    UI.refreshSel();
    $('hud-time').textContent = UI.fmtTime(Game.remaining); $('hud-time').classList.remove('warn');
    $('btn-restart').hidden = mode === 'daily';
    $('btn-pause-menu').textContent = mode === 'daily' ? t('finish') : t('to_menu');
    UI.toast(t('generating'));
    await new Promise(r => setTimeout(r, 30));   // let the screen paint before the (possibly heavy) generation
    Board.generate(lang, mode === 'daily' ? `wordshaker:${Game.date}:${lang}` : null);
    await UI.animateBoard();
    UI.toast(t('st_play'));
    Game.running = true; Game.paused = false;
    Game.endAt = performance.now() + Game.remaining;
    this.startTimer();
  },
  startTimer() {
    clearInterval(Game.timer);
    Game.timer = setInterval(() => this.tick(), 200);
    this.tick();
  },
  tick() {
    if (!Game.running || Game.paused) return;
    Game.remaining = Game.endAt - performance.now();
    const el = $('hud-time');
    el.textContent = UI.fmtTime(Game.remaining);
    const s = Math.ceil(Game.remaining / 1000);
    el.classList.toggle('warn', s <= 10);
    if (s <= 10 && s !== Game.lastTick && s > 0) { Game.lastTick = s; Sound.tick(); }
    if (Game.remaining <= 0) this.end();
  },
  submit() {
    if (!Game.running || Game.paused || !Board.ready) return;
    const w = DICT.normalize(Game.currentWord(), Game.lang);
    if (!w) return;
    const v = Game.validate(w);
    if (v.ok) {
      const pts = Game.accept(w);
      UI.flash('ok'); UI.updateHud(); UI.addFoundWord(w, pts); Sound.valid(w.length);
      setTimeout(() => UI.toast(t('msg_ok', { n: pts }), 'good'), 130);
    } else {
      UI.flash('bad'); Sound.invalid();
      setTimeout(() => UI.toast(t(v.msg), 'bad'), 210);
    }
    setTimeout(() => { Game.sel = []; UI.refreshSel(); }, v.ok ? 120 : 200);
  },
  pause() {
    if (!Game.running || Game.paused) return;
    Game.paused = true; Game.remaining = Game.endAt - performance.now();
    if (!UI.panelOpen()) UI.modal('pause', true);
  },
  resume() {
    if (!Game.running || !Game.paused) return;
    Game.paused = false; Game.endAt = performance.now() + Game.remaining;
    UI.modal('pause', false);
    this.tick();
  },
  end() {
    clearInterval(Game.timer); Game.running = false; Game.paused = false;
    UI.closeModals();
    Game.sel = []; UI.refreshSel();
    $('hud-time').textContent = '0:00';
    Sound.end();
    const lang = Game.lang, st = STORAGE.data.stats[lang], lw = Game.longest();
    st.games += 1; st.words += Game.words.length;
    if (lw.length > (st.longest || '').length) st.longest = lw;
    const newBest = Game.score > st.best;
    if (newBest) st.best = Game.score;
    const missed = (Board.common || []).filter(w => !Game.wordSet.has(w))
      .sort((a, b) => b.length - a.length || a.localeCompare(b)).slice(0, 12);
    const r = { mode: Game.mode, date: Game.date, lang, score: Game.score, words: Game.words.slice(), longest: lw,
      path: lw ? Game.paths[lw] : [], letters: Board.letters.slice(), missed, newBest, streak: 0 };
    Streak.onGame();
    r.streak = Streak.active();
    if (Game.mode === 'daily') { const d = STORAGE.data.daily[lang]; d.played += 1; d.last = r; }
    STORAGE.persist();
    UI.showResults(r);
  },
  stop() { clearInterval(Game.timer); Game.running = false; Game.paused = false; }
};

/* ---------------- NAVIGATION / INIT ---------------- */
function toMenu() {
  Round.stop(); Words.stop(); Words.syncSetup(); UI.closeModals();
  UI.show('menu'); UI.applyLang(); UI.renderHero();
}
/* вихід із «Привида» й «Перетворення»: питаємо, лише коли є що втрачати */
function leave() { if (Words.busy()) UI.modal('exit', true); else toMenu(); }
function closePanel() {
  UI.panel(false);
  if (UI.cur === 'game' && Game.running && Game.paused) UI.modal('pause', true);
}
async function ensureDict(lang) {
  if (DICT.words[lang]) return true;
  UI.modal('loading', true);
  try { await DICT.load(lang); return true; }
  catch (e) { UI.snack(t('load_error')); return false; }
  finally { UI.modal('loading', false); }
}
async function play(mode) {
  Sound.unlock();
  const lang = STORAGE.data.lang;
  if (mode === 'daily') {
    const last = STORAGE.data.daily[lang].last;
    if (last && last.date === dayKey()) { UI.showResults(last); return; }
  }
  if (!(await ensureDict(lang))) return;
  Round.start(lang, mode);
}
function setLang(lang) {
  if (lang === UI_LANG) return;
  STORAGE.data.lang = lang; STORAGE.persist();
  UI_LANG = lang; UI.applyLang(); UI.renderHero(); Sound.click();
  DICT.load(lang).catch(() => {});
}

function init() {
  STORAGE.load();
  Words.init();
  UI.init();
  Input.init();
  UI_LANG = STORAGE.data.lang;
  UI.setSound(STORAGE.data.sound);
  UI.applyLang();
  UI.renderHero();
  UI.show('menu');

  document.querySelectorAll('#lang-seg button').forEach(b => b.addEventListener('click', () => setLang(b.dataset.lang)));
  $('chk-sound').addEventListener('change', e => { Sound.unlock(); UI.setSound(e.target.checked); Sound.click(); });
  document.querySelectorAll('.mode').forEach(b => b.addEventListener('click', () => {
    Sound.unlock(); Sound.click(); UI.modal(b.dataset.m, true);
    if (b.dataset.m !== 'board') Words.load().catch(() => {});
  }));
  ['board', 'ghost', 'morph', 'exit'].forEach(id => {
    const m = $('dlg-' + id), close = () => UI.modal(id, false);
    m.addEventListener('click', e => { if (e.target === m || e.target.closest('[data-close]')) close(); });
  });
  document.querySelectorAll('[data-leave]').forEach(b => b.addEventListener('click', () => { Sound.click(); leave(); }));
  $('btn-exit').addEventListener('click', toMenu);
  $('btn-daily').addEventListener('click', () => play('daily'));
  $('btn-play').addEventListener('click', () => play('free'));
  $('btn-menu').addEventListener('click', () => { Sound.click(); if (UI.cur === 'game' && Game.running) { Round.pause(); UI.modal('pause', false); } $('lang-row').hidden = UI.cur !== 'menu'; UI.panel(true); });
  $('btn-panel-close').addEventListener('click', closePanel);
  $('scrim').addEventListener('click', closePanel);
  $('btn-clear').addEventListener('click', () => { Game.sel = []; UI.refreshSel(); Sound.click(); });
  $('btn-submit').addEventListener('click', () => Round.submit());
  $('btn-pause').addEventListener('click', () => { Sound.click(); Round.pause(); });
  $('btn-resume').addEventListener('click', () => { Sound.click(); Round.resume(); });
  $('btn-restart').addEventListener('click', () => { Sound.click(); Round.stop(); Round.start(Game.lang, 'free'); });
  $('btn-pause-menu').addEventListener('click', () => { if (Game.mode === 'daily' && Game.running) Round.end(); else toMenu(); });
  $('btn-share').addEventListener('click', () => { Sound.click(); UI.share(); });
  $('btn-share-close').addEventListener('click', () => UI.modal('share', false));
  $('dlg-share').addEventListener('click', e => { if (e.target.id === 'dlg-share') UI.modal('share', false); });
  $('btn-copy-img').addEventListener('click', () => UI.copyImg());
  $('btn-save-img').addEventListener('click', () => UI.saveImg());
  $('btn-sys-share').addEventListener('click', () => UI.sysShare());
  $('btn-again').addEventListener('click', () => { Sound.click(); play('free'); });
  $('btn-res-menu').addEventListener('click', toMenu);
  $('dlg-results').addEventListener('click', e => { if (e.target.id === 'dlg-results') toMenu(); });

  document.addEventListener('visibilitychange', () => { if (document.hidden) Round.pause(); });
  window.addEventListener('blur', () => Round.pause());
  window.addEventListener('resize', () => { if (UI.cur === 'game') UI.drawPath(); });
  document.addEventListener('pointerdown', () => Sound.unlock(), { once: true, capture: true });

  // refresh the daily button at each 03:00 / 15:00 change
  setInterval(() => { if (UI.cur === 'menu') UI.renderDailyBtn(); }, 60000);
  DICT.load(UI_LANG).catch(() => {});
}
document.addEventListener('DOMContentLoaded', init);

// exposed for tests
window.WS = { CONFIG, DICT, Board, Game, Round, UI, Input, LETTERS, COMMON, Card, RNG, STORAGE };
