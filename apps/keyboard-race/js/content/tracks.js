// Траси перегонів. bot — базова швидкість суперників (знаків за хвилину).
const shuffle = a => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };

// Випадкові елементи загальною довжиною близько chars знаків (без повторів, поки вистачає списку)
function fill(list, chars, sep = ' ') {
  let out = '', pool = [], prev = null;
  for (;;) {
    if (!pool.length) { pool = shuffle(list); if (pool[0] === prev && pool.length > 1) pool.push(pool.shift()); }
    const x = pool.shift();
    if (out && out.length + x.length / 2 > chars) return out;
    out += (out ? sep : '') + x;
    prev = x;
  }
}

const W = {
  uk: {
    // Слова, поділені на склади (дефіс = межа складу). Траси «Літери» розбивають ці ж слова на окремі літери.
    yHome: ['во-да', 'ла-па', 'па-ра', 'ла-ва', 'лі-па', 'по-ра', 'жа-ло', 'фа-ра', 'ві-ра', 'ді-ва', 'ла-да', 'лі-ра', 'ді-ло', 'по-ло-ва', 'дро-ва', 'пра-ва', 'о-ра-ла', 'по-да-ла', 'жар', 'лід', 'рід', 'дар'],
    yTop: ['ку-ку', 'ко-за', 'ка-ша', 'гу-си', 'ще-ня', 'шко-ла', 'ку-хня', 'на-ше', 'кі-шка', 'зай-ці', 'гу-ска', 'хо-кей', 'ко-ше-ня', 'зе-ле-ний', 'ца-ри-ця', 'ко-зе-ня', 'ку-ле-ша', 'гри-би'],
    yBottom: ['ма-ма', 'ми-ша', 'ти-ша', 'ма-ти', 'си-то', 'та-то', 'мі-сто', 'ма-сло', 'ми-ска', 'ме-та', 'со-ба-ка', 'бі-лка', 'то-ма-ти', 'час-ник', 'са-ни', 'бо-чка', 'сму-га', 'ти-гри'],
    yAll: ['ма-ма', 'па-ра-со-ля', 'ми-ша', 'кла-ві-а-ту-ра', 'но-ут-бук', 'мо-ні-тор', 'ко-ле-са', 'ма-ши-на', 'ра-ке-та', 'ро-бот', 'ка-лен-дар', 'со-ба-ка', 'го-ди-нник', 'ве-ло-си-пед', 'ма-ли-на', 'ко-ле-со', 'шо-ко-лад', 'ба-ле-ри-на', 'па-ро-плав', 'гар-буз'],
    yLong: ['ін-фор-ма-ти-ка', 'гі-пер-бо-лі-за-ці-я', 'кла-ві-а-ту-ра', 'пре-зен-та-ці-я', 'ал-го-ритм', 'про-гра-му-ван-ня', 'ма-те-ма-ти-ка', 'бі-блі-о-те-ка', 'те-ле-ві-зор', 'ка-ру-сель', 'ди-но-зав-ри', 'по-до-ро-жу-ва-ти', 'ар-хі-тек-ту-ра', 'а-кво-рі-ум', 'кос-мо-нав-ти'],
    yCap: ['О-ле-на', 'Та-рас', 'Ма-рі-я', 'Ки-їв', 'У-кра-ї-на', 'Со-фі-я', 'Ан-дрій', 'Бог-дан', 'Пол-та-ва', 'О-де-са', 'Хар-ків', 'Дні-про', 'Кар-па-ти', 'Ма-ксим', 'І-ри-на', 'Львів'],
    w3: ['кіт', 'дім', 'сад', 'ліс', 'мак', 'сир', 'лев', 'сон', 'кит', 'рік', 'мед', 'сік', 'ніс', 'дуб', 'лук', 'мир', 'пес', 'код', 'дощ', 'жук', 'віз', 'суп', 'чай', 'бік', 'гай', 'дах', 'зуб', 'луг', 'м\'яч', 'ніч', 'рак', 'рух', 'сом', 'час', 'шум', 'щит'],
    w4: ['мама', 'тато', 'сова', 'коза', 'вода', 'рука', 'нота', 'риба', 'миша', 'файл', 'клас', 'пора', 'лист', 'гора', 'поле', 'лама', 'роса', 'слон', 'вовк', 'гриб', 'день', 'двір', 'звук', 'перо', 'коло', 'мова', 'міст', 'пара', 'сало', 'сила', 'хліб', 'сніг', 'море', 'небо', 'зима', 'липа', 'каша', 'кран', 'стіл'],
    w5: ['школа', 'олівець', 'ручка', 'зошит', 'весна', 'дошка', 'парта', 'книга', 'груша', 'вишня', 'кавун', 'подруга', 'вулиця', 'вікно', 'хмара', 'зірка', 'літак', 'осінь', 'гроза', 'ранок', 'вечір', 'пісня', 'казка', 'місто', 'річка', 'сонце', 'лелека', 'ракета', 'робот', 'квітка', 'малюк'],
    wPc: ['миша', 'файл', 'папка', 'екран', 'курсор', 'клавіша', 'монітор', 'принтер', 'пароль', 'браузер', 'сайт', 'гра', 'код', 'робот', 'програма', 'ноутбук', 'планшет', 'кнопка', 'вікно', 'меню'],
    wAnimals: ['кіт', 'пес', 'лисиця', 'ведмідь', 'заєць', 'їжак', 'сова', 'черепаха', 'жираф', 'слон', 'тигр', 'кролик', 'папуга', 'дельфін', 'білка', 'вовк', 'лелека', 'метелик', 'бджола', 'панда'],
    wLong: ['клавіатура', 'програма', 'інтернет', 'малюнок', 'перегони', 'машинка', 'швидкість', 'учитель', 'навушники', 'алгоритм', 'таблиця', 'документ', 'перерва', 'футбол', 'подарунок', 'велосипед', 'шоколад', 'математика', 'бібліотека', 'кольорові', 'комп\'ютер', 'презентація', 'холодильник', 'фотографія', 'телевізор', 'черепаха', 'полуниця', 'снігопад', 'канікули', 'парашут', 'мандрівка', 'відповідь'],
    wNames: ['Київ', 'Львів', 'Одеса', 'Дніпро', 'Харків', 'Бориспіль', 'Полтава', 'Олена', 'Тарас', 'Марія', 'Андрій', 'Софія', 'Максим', 'Ірина', 'Богдан', 'Україна', 'Карпати', 'Дунай', 'Світлана', 'Остап'],
    s1: ['Кіт спить.', 'Сонце світить.', 'Діти грають.', 'Пес гавкає.', 'Ми читаємо.', 'Іде сніг.', 'Мама співає.', 'Тато працює.', 'Птах летить.', 'Я друкую.', 'Риба пливе.', 'Вітер дме.', 'Вік живи, вік учись.', 'Вовка ноги годують.', 'Тримай язик за зубами.', 'Не вішай носа.', 'Час летить.'],
    sSchool: ['Ми їдемо до школи.', 'Наш клас грає в перегони.', 'Мишка лежить біля клавіатури.', 'Діти пишуть код.', 'На уроці ми малюємо.', 'Учитель вмикає ноутбук.', 'Я відкриваю нову папку.', 'Ми зберігаємо файл.', 'На перерві всі грають.', 'Мій друг сидить поруч.', 'Без труда нема плода.', 'Повторення мати навчання.', 'На уроці не лови ґав.', 'Очі бояться, а руки роблять.'],
    sNature: ['Сова сидить на дубі.', 'Сонце світить над лісом.', 'Влітку ми їздимо на море.', 'Восени листя жовтіє.', 'Взимку падає білий сніг.', 'Навесні цвітуть сади.', 'У річці плавають риби.', 'На небі пливуть хмари.', 'Їжак ховається в траві.', 'Лелеки летять додому.', 'Бурі бобри брід перебрели.', 'Крапля і камінь точить.', 'Ходить квочка коло кілочка.', 'Хитру сороку спіймати морока.'],
    sComma: ['Мама, тато і я гуляємо.', 'Кіт, пес і папуга дружать.', 'Ранок, сонце, свіже повітря.', 'Червоний, жовтий, синій.', 'Миша, клавіатура, монітор.', 'Олено, допоможи мені.', 'Друже, ходімо грати.', 'Сніг, мороз і санчата.', 'Зробив діло, гуляй сміло.', 'Що посієш, те й пожнеш.', 'Кричав Архип, Архип охрип.', 'Краще пізно, ніж ніколи.'],
    sAsk: ['Привіт, друже! Як справи?', 'Увага, старт! Хто перший?', 'Ой, яка швидка машинка!', 'Ти готовий? Тоді вперед!', 'Хто швидший: ти чи робот?', 'Молодець, так тримати!', 'Де мій зошит?', 'Котра година?', 'Яка гарна погода!', 'Ура, канікули!', 'Чого ніс повісив?', 'Не лови ґав!', 'Язик проковтнув?', 'Не кажи гоп!'],
    sNums: ['У класі 25 учнів.', 'Урок почнеться о 9 годині.', 'У мене 3 олівці.', 'Ми пройшли 10 рівнів.', 'На полиці 7 книжок.', 'Мені вже 10 років.', 'У тижні 7 днів.', 'Перегони тривають 60 секунд.', 'У році 12 місяців.', 'Я набрав 100 балів.'],
    sChamp: ['Друкуй рівно, не поспішай і дивись на екран.', 'Хороший гонщик спершу точний, а потім швидкий.', 'Пальці лежать на основному ряду і чекають старту.', 'Кожна правильна літера наближає тебе до фінішу.', 'Сьогодні я надрукую більше, ніж учора!', 'Хто вчиться щодня, той завжди перемагає.', 'Сім разів відмір, один раз відріж.', 'Пиляв Пилип поліно з липи, притупив пилку Пилип.', 'Босий хлопець сіно косить, роса росить ноги босі.', 'Друзі стояли один за одного горою.'],
  },
  en: {
    yHome: ['sal-ad', 'al-fal-fa', 'ha-ha', 'ka-sha', 'sa-ga', 'ga-la', 'dash', 'flask', 'glass', 'flash', 'half', 'hall', 'ask', 'lad', 'glad', 'flag', 'shall', 'gash'],
    yTop: ['ty-pe-wri-ter', 'tow-er', 'prop-er-ty', 'pup-pet', 'pret-ty', 'po-et-ry', 'pot-ter-y', 'qui-et', 'out-put', 're-port', 'ter-ri-to-ry', 'wi-per', 'pe-ri-od', 'tri-o'],
    yBottom: ['ba-na-na', 'cam-e-ra', 'mon-key', 'ze-bra', 'cac-tus', 'vi-ta-min', 'buz-zer', 'mag-ic', 'can-dy', 'ba-by', 'co-co-nut', 'num-ber', 'mem-ber', 'cab-in'],
    yAll: ['com-pu-ter', 'key-board', 'but-ter-fly', 'el-e-phant', 'choc-o-late', 'pa-per', 'win-dow', 'yel-low', 'hap-py', 'pic-ture', 'rain-bow', 'di-no-saur', 'um-brel-la', 'mon-i-tor', 'lap-top', 'pen-cil'],
    yLong: ['in-for-ma-tion', 'pro-gram-ming', 'in-ter-net', 'al-go-rithm', 'pres-en-ta-tion', 'cal-cu-la-tor', 'ed-u-ca-tion', 'tech-nol-o-gy', 'hip-po-pot-a-mus', 'un-be-liev-a-ble', 'cat-er-pil-lar', 'wa-ter-mel-on'],
    yCap: ['Lon-don', 'Pa-ris', 'Ky-iv', 'An-na', 'Pe-ter', 'Em-ma', 'Lu-cy', 'Mon-day', 'Fri-day', 'Jan-u-ar-y', 'U-kraine', 'Eng-lish', 'Sep-tem-ber', 'Sat-ur-day'],
    w3: ['cat', 'dog', 'sun', 'hat', 'cup', 'pen', 'map', 'bus', 'red', 'box', 'fox', 'car', 'sky', 'toy', 'bed', 'egg', 'ant', 'owl', 'run', 'fun'],
    w4: ['code', 'game', 'book', 'tree', 'fish', 'milk', 'bird', 'frog', 'rain', 'snow', 'ball', 'door', 'cake', 'moon', 'star', 'desk', 'lion', 'duck', 'kite', 'home'],
    w5: ['apple', 'house', 'mouse', 'robot', 'water', 'green', 'happy', 'river', 'pizza', 'music', 'tiger', 'horse', 'smile', 'cloud', 'paper', 'chair', 'plant', 'train', 'zebra', 'light'],
    wPc: ['mouse', 'file', 'folder', 'screen', 'cursor', 'key', 'monitor', 'printer', 'password', 'browser', 'website', 'game', 'code', 'robot', 'program', 'laptop', 'tablet', 'button', 'window', 'menu'],
    wAnimals: ['cat', 'dog', 'fox', 'bear', 'rabbit', 'hedgehog', 'owl', 'turtle', 'giraffe', 'elephant', 'tiger', 'parrot', 'dolphin', 'squirrel', 'wolf', 'stork', 'butterfly', 'bee', 'panda', 'lion'],
    wLong: ['keyboard', 'computer', 'internet', 'picture', 'rainbow', 'elephant', 'butterfly', 'classroom', 'teacher', 'notebook', 'football', 'birthday', 'chocolate', 'adventure', 'basketball', 'strawberry', 'dinosaur', 'beautiful', 'yesterday', 'tomorrow', 'telephone', 'crocodile', 'spaceship', 'waterfall', 'sunflower'],
    wNames: ['London', 'Paris', 'Kyiv', 'Lviv', 'Tom', 'Anna', 'Mark', 'Lucy', 'Peter', 'Emma', 'Sam', 'Kate', 'Monday', 'Friday', 'Sunday', 'January', 'Ukraine', 'English', 'Rome', 'Ben'],
    s1: ['Cats sleep.', 'The sun shines.', 'Kids play.', 'Dogs bark.', 'We read.', 'It snows.', 'Mom sings.', 'Dad works.', 'Birds fly.', 'I type.', 'Fish swim.', 'Wind blows.', 'Live and learn.', 'Time flies.', 'I am all ears.', 'No pain, no gain.'],
    sSchool: ['We go to school.', 'Our class plays a race.', 'The mouse is near the keyboard.', 'Kids write code.', 'We draw in class.', 'I open a new folder.', 'We save the file.', 'My friend sits next to me.', 'The teacher turns on the computer.', 'We play at break time.', 'Practice makes perfect.', 'Knowledge is power.', 'The test was a piece of cake.', 'Two heads are better than one.'],
    sNature: ['The owl sits on a tree.', 'The sun is hot today.', 'In summer we go to the sea.', 'In autumn leaves are yellow.', 'In winter white snow falls.', 'In spring gardens bloom.', 'Fish swim in the river.', 'Clouds float in the sky.', 'A hedgehog hides in the grass.', 'Birds fly home.', 'Still waters run deep.', 'It is raining cats and dogs.', 'The early bird catches the worm.', 'A big black bug bit a big black bear.'],
    sComma: ['Mom, Dad and I walk.', 'A cat, a dog and a parrot are friends.', 'Red, yellow, blue.', 'Mouse, keyboard, monitor.', 'Anna, help me, please.', 'Snow, ice and sledges.', 'Apples, pears and plums.', 'Tom, come and play.', 'Easy come, easy go.', 'Red lorry, yellow lorry.', 'Fresh fried fish, fish fresh fried.'],
    sAsk: ['Ready, set, go!', 'Who is the winner?', 'Wow, what a fast car!', 'Hello, friend! How are you?', 'Are you ready? Go!', 'Good job, keep going!', 'Where is my book?', 'What time is it?', 'What a nice day!', 'Hooray, holidays!', 'Which witch is which?', 'Hold your horses!', 'Cat got your tongue?'],
    sNums: ['There are 25 kids in my class.', 'The lesson starts at 9.', 'I have 3 pencils.', 'We passed 10 levels.', 'There are 7 books on the shelf.', 'I am 10 years old.', 'A week has 7 days.', 'The race lasts 60 seconds.', 'A year has 12 months.', 'I got 100 points.'],
    sChamp: ['Type slowly at first and then go faster.', 'A good racer is careful before being fast.', 'Fingers rest on the home row and wait for the start.', 'Every correct letter brings you closer to the finish.', 'Today I will type more than yesterday!', 'Practice every day and you will win.', 'Peter Piper picked a peck of pickled peppers.', 'Do not count your chickens before they hatch.', 'Slow and steady wins the race.'],
  },
};

// Групи трас. Кожна траса: id, name, what, bot, gen(lang).
// Число біля списку слів — довжина тексту в знаках: приблизно хвилина друку в середньому темпі.
const T = (id, name, what, bot, gen) => ({ id, name, what, bot, gen });
// Межа слів: ширший проміжок у полі друку (друкується звичайним пробілом).
const WG = '\u2002';
// «па-ра-со-ля» → «па ра со ля»; слова між собою відділені ширшим проміжком
const syl = (k, n) => l => fill(W[l][k].map(w => w.split('-').join(' ')), n, WG);
// «во-да» → «в о д а»
const let_ = (k, n) => l => fill(W[l][k].map(w => [...w.replace(/-/g, '')].join(' ')), n, WG);
const wd = (k, n) => l => fill(W[l][k], n);
const sn = wd;

export const GROUPS = [
  { id: 'letters', name: 'Літери', tracks: [
    T('home', 'Домашня вулиця', 'Слова з основного ряду по літерах', 28, let_('yHome', 60)),
    T('top', 'Верхній міст', 'Слова з верхнього ряду по літерах', 26, let_('yTop', 60)),
    T('bottom', 'Нижній тунель', 'Слова з нижнього ряду по літерах', 26, let_('yBottom', 60)),
  ] },
  { id: 'syll', name: 'Склади', tracks: [
    T('s-home', 'Пісочна доріжка', 'Слова основного ряду по складах', 32, syl('yHome', 80)),
    T('s-top', 'Хмарна дорога', 'Слова з верхнього ряду по складах', 32, syl('yTop', 80)),
    T('s-bottom', 'Підземна траса', 'Слова з нижнього ряду по складах', 32, syl('yBottom', 80)),
    T('s-all', 'Складове коло', 'Знайомі слова по складах', 36, syl('yAll', 90)),
    T('s-closed', 'Цегляний квартал', 'Довгі слова по складах', 38, syl('yLong', 100)),
    T('s-cap', 'Гірка Shift', 'Імена й міста по складах', 34, syl('yCap', 90)),
  ] },
  { id: 'words', name: 'Слова', tracks: [
    T('w3', 'Міська вулиця', 'Слова з 3 літер', 40, wd('w3', 100)),
    T('w4', 'Парковий проспект', 'Слова з 4 літер', 42, wd('w4', 105)),
    T('w5', 'Шкільний бульвар', 'Слова з 5–7 літер', 44, wd('w5', 110)),
    T('w-pc', 'Цифрове місто', 'Слова про комп’ютер', 46, wd('wPc', 115)),
    T('w-zoo', 'Зоопарк', 'Тварини', 46, wd('wAnimals', 115)),
    T('w-long', 'Гірський серпантин', 'Довгі слова', 50, wd('wLong', 125)),
    T('w-names', 'Мапа країни', 'Імена й міста з великої літери', 46, wd('wNames', 115)),
  ] },
  { id: 'sent', name: 'Речення', tracks: [
    T('r-short', 'Тиха вулиця', 'Короткі речення', 48, sn('s1', 120)),
    T('r-school', 'Шкільне подвір’я', 'Речення про школу', 52, sn('sSchool', 130)),
    T('r-nature', 'Лісова дорога', 'Речення про природу', 52, sn('sNature', 130)),
    T('r-comma', 'Кома-поворот', 'Речення з комами', 54, sn('sComma', 135)),
    T('r-ask', 'Знак оклику', 'Питання й оклики', 56, sn('sAsk', 135)),
    T('r-nums', 'Цифрова магістраль', 'Речення з цифрами', 56, sn('sNums', 140)),
    T('r-champ', 'Чемпіонат', 'Довгі речення', 60, sn('sChamp', 160)),
  ] },
];
export const TRACKS = GROUPS.flatMap(g => g.tracks);

// Сила суперників: множник швидкості ботів.
export const RIVALS = [
  { id: 'calm', name: 'Спокійні', k: 0.7 },
  { id: 'normal', name: 'Звичайні', k: 1 },
  { id: 'fast', name: 'Швидкі', k: 1.4 },
];
// Два боти: повільніший і швидший.
export const BOTS = [
  { name: 'Бублик', car: 'mini', color: '#74c0fc', k: 0.8 },
  { name: 'Ракета', car: 'sport', color: '#7048e8', k: 1.15 },
];
