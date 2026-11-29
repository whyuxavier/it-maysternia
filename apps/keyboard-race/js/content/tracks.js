// Траси перегонів і режим рекорду. bot — базова швидкість суперників (знаків за хвилину).
const pick = a => a[Math.floor(Math.random() * a.length)];
const shuffle = a => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };

function groups(keys, n) {
  const out = [];
  for (let i = 0; i < n; i++) {
    const len = 2 + Math.floor(Math.random() * 3);
    let g = '';
    for (let j = 0; j < len; j++) g += pick(keys);
    out.push(g);
  }
  return out.join(' ');
}
// n випадкових елементів (без повторів, поки вистачає)
function take(list, n) {
  let out = [];
  while (out.length < n) out = out.concat(shuffle(list));
  return out.slice(0, n);
}
const words = (list, n) => take(list, n).join(' ');

const W = {
  uk: {
    home: 'фівапролдж', top: 'йцукенгшщзх', bottom: 'ячсмитьб',
    sHome: ['па', 'ла', 'да', 'ва', 'ра', 'фа', 'ло', 'по', 'во', 'до', 'ро', 'жо', 'лі', 'ді', 'ві', 'рі', 'пі', 'жа', 'фі', 'ап', 'ол', 'ав'],
    sTop: ['ке', 'не', 'ге', 'ше', 'зе', 'це', 'ку', 'ну', 'гу', 'цу', 'ко', 'но', 'го', 'зо', 'ху', 'щу', 'ук', 'ен', 'ун', 'хе'],
    sBottom: ['ми', 'ти', 'си', 'чи', 'би', 'мо', 'то', 'бо', 'ча', 'ма', 'та', 'ба', 'са', 'ят', 'ім', 'ми', 'чу', 'бу', 'му', 'ту'],
    sAll: ['ма', 'па', 'ра', 'ла', 'на', 'ка', 'та', 'ва', 'са', 'да', 'ло', 'ко', 'но', 'то', 'ро', 'по', 'ми', 'ни', 'ли', 'ти', 'ві', 'ді', 'сі', 'ру', 'ну', 'ку', 'ду', 'бу', 'ме', 'не', 'ле', 'ре', 'се', 'те', 'зи', 'жу', 'ше', 'цу', 'хо', 'ґа'],
    sClosed: ['лап', 'мор', 'дон', 'сак', 'тин', 'ріп', 'кот', 'бум', 'зал', 'вин', 'пес', 'гол', 'мак', 'сир', 'дук', 'нос', 'рит', 'шап', 'цок', 'біл'],
    sCap: ['Ма', 'Па', 'Ло', 'Та', 'Ко', 'Ру', 'Ни', 'Ве', 'Сі', 'До', 'Бу', 'Зо', 'Ге', 'Ли', 'Фа', 'Жу', 'Ок', 'Ан', 'Ір', 'Ус'],
    w3: ['кіт', 'дім', 'сад', 'ліс', 'мак', 'сир', 'лев', 'сон', 'кит', 'рік', 'мед', 'сік', 'ніс', 'дуб', 'лук', 'мир', 'пес', 'код', 'дощ', 'сніг', 'жук', 'віз', 'суп', 'чай'],
    w4: ['мама', 'тато', 'сова', 'коза', 'вода', 'рука', 'нота', 'риба', 'миша', 'файл', 'клас', 'парта', 'лист', 'книга', 'хліб', 'сніг', 'море', 'небо', 'зима', 'липа', 'каша', 'кран', 'стіл', 'дошка'],
    w5: ['школа', 'олівець', 'ручка', 'зошит', 'весна', 'літо', 'осінь', 'гроза', 'ранок', 'вечір', 'пісня', 'казка', 'місто', 'річка', 'сонце', 'лелека', 'ракета', 'робот', 'квітка', 'малюк'],
    wPc: ['миша', 'файл', 'папка', 'екран', 'курсор', 'клавіша', 'монітор', 'принтер', 'пароль', 'браузер', 'сайт', 'гра', 'код', 'робот', 'програма', 'ноутбук', 'планшет', 'кнопка', 'вікно', 'меню'],
    wAnimals: ['кіт', 'пес', 'лисиця', 'ведмідь', 'заєць', 'їжак', 'сова', 'черепаха', 'жираф', 'слон', 'тигр', 'кролик', 'папуга', 'дельфін', 'білка', 'вовк', 'лелека', 'метелик', 'бджола', 'панда'],
    wLong: ['клавіатура', 'програма', 'інтернет', 'малюнок', 'перегони', 'машинка', 'швидкість', 'учитель', 'навушники', 'алгоритм', 'таблиця', 'документ', 'перерва', 'футбол', 'подарунок', 'велосипед', 'шоколад', 'математика', 'бібліотека', 'кольорові'],
    wNames: ['Київ', 'Львів', 'Одеса', 'Дніпро', 'Харків', 'Бориспіль', 'Полтава', 'Олена', 'Тарас', 'Марія', 'Андрій', 'Софія', 'Максим', 'Ірина', 'Богдан', 'Україна', 'Карпати', 'Дунай', 'Світлана', 'Остап'],
    s1: ['Кіт спить.', 'Сонце світить.', 'Діти грають.', 'Пес гавкає.', 'Ми читаємо.', 'Іде сніг.', 'Мама співає.', 'Тато працює.', 'Птах летить.', 'Я друкую.', 'Риба пливе.', 'Вітер дме.'],
    sSchool: ['Ми їдемо до школи.', 'Наш клас грає в перегони.', 'Мишка лежить біля клавіатури.', 'Діти пишуть код.', 'На уроці ми малюємо.', 'Учитель вмикає ноутбук.', 'Я відкриваю нову папку.', 'Ми зберігаємо файл.', 'На перерві всі грають.', 'Мій друг сидить поруч.'],
    sNature: ['Сова сидить на дубі.', 'Сонце світить над лісом.', 'Влітку ми їздимо на море.', 'Восени листя жовтіє.', 'Взимку падає білий сніг.', 'Навесні цвітуть сади.', 'У річці плавають риби.', 'На небі пливуть хмари.', 'Їжак ховається в траві.', 'Лелеки летять додому.'],
    sComma: ['Мама, тато і я гуляємо.', 'Кіт, пес і папуга дружать.', 'Ранок, сонце, свіже повітря.', 'Червоний, жовтий, синій.', 'Миша, клавіатура, монітор.', 'Олено, допоможи мені.', 'Друже, ходімо грати.', 'Сніг, мороз і санчата.'],
    sAsk: ['Привіт, друже! Як справи?', 'Увага, старт! Хто перший?', 'Ой, яка швидка машинка!', 'Ти готовий? Тоді вперед!', 'Хто швидший: ти чи робот?', 'Молодець, так тримати!', 'Де мій зошит?', 'Котра година?', 'Яка гарна погода!', 'Ура, канікули!'],
    sNums: ['У класі 25 учнів.', 'Урок почнеться о 9 годині.', 'У мене 3 олівці.', 'Ми пройшли 10 рівнів.', 'На полиці 7 книжок.', 'Мені вже 10 років.', 'У тижні 7 днів.', 'Перегони тривають 60 секунд.', 'У році 12 місяців.', 'Я набрав 100 балів.'],
    sChamp: ['Друкуй рівно, не поспішай і дивись на екран.', 'Хороший гонщик спершу точний, а потім швидкий.', 'Пальці лежать на основному ряду і чекають старту.', 'Кожна правильна літера наближає тебе до фінішу.', 'Сьогодні я надрукую більше, ніж учора!', 'Хто вчиться щодня, той завжди перемагає.'],
  },
  en: {
    home: 'asdfghjkl', top: 'qwertyuiop', bottom: 'zxcvbnm',
    sHome: ['fa', 'la', 'da', 'sa', 'ga', 'ha', 'ja', 'ka', 'as', 'ad', 'al', 'ag', 'ah', 'sh', 'fl', 'gl', 'sk', 'ask', 'dad', 'lad'],
    sTop: ['we', 're', 'te', 'ye', 'pe', 'qu', 'wo', 'ro', 'to', 'po', 'ri', 'ti', 'pi', 'ur', 'ou', 'ty', 'ew', 'up', 'ip', 'op'],
    sBottom: ['ma', 'ba', 'na', 'va', 'ca', 'za', 'xa', 'mn', 'bc', 'cv', 'nab', 'cab', 'van', 'man', 'ban', 'can', 'zam', 'max'],
    sAll: ['ma', 'pa', 'ra', 'la', 'na', 'ka', 'ta', 'va', 'sa', 'da', 'lo', 'ko', 'no', 'to', 'ro', 'po', 'mi', 'ni', 'li', 'ti', 'be', 'me', 'we', 'go', 'so', 'up', 'he', 'ju', 'zi', 'xo'],
    sClosed: ['cat', 'dog', 'sun', 'hat', 'pen', 'map', 'bus', 'red', 'box', 'fox', 'bed', 'top', 'cup', 'pig', 'jam', 'net', 'kid', 'mud', 'win', 'yes'],
    sCap: ['Ma', 'Pa', 'Lo', 'Ta', 'Ko', 'Ru', 'Ni', 'Ve', 'Si', 'Do', 'Bu', 'Zo', 'Ge', 'Li', 'Fa', 'Ju', 'Ok', 'An', 'Ir', 'Us'],
    w3: ['cat', 'dog', 'sun', 'hat', 'cup', 'pen', 'map', 'bus', 'red', 'box', 'fox', 'car', 'sky', 'toy', 'bed', 'egg', 'ant', 'owl', 'run', 'fun'],
    w4: ['code', 'game', 'book', 'tree', 'fish', 'milk', 'bird', 'frog', 'rain', 'snow', 'ball', 'door', 'cake', 'moon', 'star', 'desk', 'lion', 'duck', 'kite', 'home'],
    w5: ['apple', 'house', 'mouse', 'robot', 'water', 'green', 'happy', 'river', 'pizza', 'music', 'tiger', 'horse', 'smile', 'cloud', 'paper', 'chair', 'plant', 'train', 'zebra', 'light'],
    wPc: ['mouse', 'file', 'folder', 'screen', 'cursor', 'key', 'monitor', 'printer', 'password', 'browser', 'website', 'game', 'code', 'robot', 'program', 'laptop', 'tablet', 'button', 'window', 'menu'],
    wAnimals: ['cat', 'dog', 'fox', 'bear', 'rabbit', 'hedgehog', 'owl', 'turtle', 'giraffe', 'elephant', 'tiger', 'parrot', 'dolphin', 'squirrel', 'wolf', 'stork', 'butterfly', 'bee', 'panda', 'lion'],
    wLong: ['keyboard', 'computer', 'internet', 'picture', 'rainbow', 'elephant', 'butterfly', 'classroom', 'teacher', 'notebook', 'football', 'birthday', 'chocolate', 'adventure', 'basketball', 'strawberry', 'dinosaur', 'beautiful', 'yesterday', 'tomorrow'],
    wNames: ['London', 'Paris', 'Kyiv', 'Lviv', 'Tom', 'Anna', 'Mark', 'Lucy', 'Peter', 'Emma', 'Sam', 'Kate', 'Monday', 'Friday', 'Sunday', 'January', 'Ukraine', 'English', 'Rome', 'Ben'],
    s1: ['Cats sleep.', 'The sun shines.', 'Kids play.', 'Dogs bark.', 'We read.', 'It snows.', 'Mom sings.', 'Dad works.', 'Birds fly.', 'I type.', 'Fish swim.', 'Wind blows.'],
    sSchool: ['We go to school.', 'Our class plays a race.', 'The mouse is near the keyboard.', 'Kids write code.', 'We draw in class.', 'I open a new folder.', 'We save the file.', 'My friend sits next to me.', 'The teacher turns on the computer.', 'We play at break time.'],
    sNature: ['The owl sits on a tree.', 'The sun is hot today.', 'In summer we go to the sea.', 'In autumn leaves are yellow.', 'In winter white snow falls.', 'In spring gardens bloom.', 'Fish swim in the river.', 'Clouds float in the sky.', 'A hedgehog hides in the grass.', 'Birds fly home.'],
    sComma: ['Mom, Dad and I walk.', 'A cat, a dog and a parrot are friends.', 'Red, yellow, blue.', 'Mouse, keyboard, monitor.', 'Anna, help me, please.', 'Snow, ice and sledges.', 'Apples, pears and plums.', 'Tom, come and play.'],
    sAsk: ['Ready, set, go!', 'Who is the winner?', 'Wow, what a fast car!', 'Hello, friend! How are you?', 'Are you ready? Go!', 'Good job, keep going!', 'Where is my book?', 'What time is it?', 'What a nice day!', 'Hooray, holidays!'],
    sNums: ['There are 25 kids in my class.', 'The lesson starts at 9.', 'I have 3 pencils.', 'We passed 10 levels.', 'There are 7 books on the shelf.', 'I am 10 years old.', 'A week has 7 days.', 'The race lasts 60 seconds.', 'A year has 12 months.', 'I got 100 points.'],
    sChamp: ['Type slowly at first and then go faster.', 'A good racer is careful before being fast.', 'Fingers rest on the home row and wait for the start.', 'Every correct letter brings you closer to the finish.', 'Today I will type more than yesterday!', 'Practice every day and you will win.'],
  },
};

// Групи трас. Кожна траса: id, name, what, bot, gen(lang)
const T = (id, name, what, bot, gen) => ({ id, name, what, bot, gen });
const syl = (k, n = 12) => l => words(W[l][k], n);
const wd = (k, n) => l => words(W[l][k], n);
const sn = (k, n) => l => take(W[l][k], n).join(' ');

export const GROUPS = [
  { id: 'letters', name: 'Літери', tracks: [
    T('home', 'Домашня вулиця', 'Основний ряд', 28, l => groups(W[l].home, 9)),
    T('top', 'Верхній міст', 'Верхній ряд', 26, l => groups(W[l].top, 9)),
    T('bottom', 'Нижній тунель', 'Нижній ряд', 26, l => groups(W[l].bottom, 9)),
  ] },
  { id: 'syll', name: 'Склади', tracks: [
    T('s-home', 'Пісочна доріжка', 'Склади основного ряду', 32, syl('sHome')),
    T('s-top', 'Хмарна дорога', 'Склади верхнього ряду', 32, syl('sTop')),
    T('s-bottom', 'Підземна траса', 'Склади нижнього ряду', 32, syl('sBottom')),
    T('s-all', 'Складове коло', 'Усі склади', 36, syl('sAll', 14)),
    T('s-closed', 'Цегляний квартал', 'Склади з трьох літер', 38, syl('sClosed', 10)),
    T('s-cap', 'Гірка Shift', 'Склади з великої літери', 34, syl('sCap', 12)),
  ] },
  { id: 'words', name: 'Слова', tracks: [
    T('w3', 'Міська вулиця', 'Слова з 3 літер', 40, wd('w3', 10)),
    T('w4', 'Парковий проспект', 'Слова з 4 літер', 42, wd('w4', 8)),
    T('w5', 'Шкільний бульвар', 'Слова з 5–7 літер', 44, wd('w5', 7)),
    T('w-pc', 'Цифрове місто', 'Слова про комп’ютер', 46, wd('wPc', 7)),
    T('w-zoo', 'Зоопарк', 'Тварини', 46, wd('wAnimals', 7)),
    T('w-long', 'Гірський серпантин', 'Довгі слова', 50, wd('wLong', 5)),
    T('w-names', 'Мапа країни', 'Імена й міста з великої літери', 46, wd('wNames', 7)),
  ] },
  { id: 'sent', name: 'Речення', tracks: [
    T('r-short', 'Тиха вулиця', 'Короткі речення', 48, sn('s1', 4)),
    T('r-school', 'Шкільне подвір’я', 'Речення про школу', 52, sn('sSchool', 2)),
    T('r-nature', 'Лісова дорога', 'Речення про природу', 52, sn('sNature', 2)),
    T('r-comma', 'Кома-поворот', 'Речення з комами', 54, sn('sComma', 2)),
    T('r-ask', 'Знак оклику', 'Питання й оклики', 56, sn('sAsk', 3)),
    T('r-nums', 'Цифрова магістраль', 'Речення з цифрами', 56, sn('sNums', 2)),
    T('r-champ', 'Чемпіонат', 'Довгі речення', 60, sn('sChamp', 2)),
  ] },
];
export const TRACKS = GROUPS.flatMap(g => g.tracks);

// Режим рекорду: 60 секунд, текст не закінчується.
export const RECORD_SEC = 60;
export const RECORD_KINDS = [
  { id: 'syll', name: 'Склади', gen: l => words(W[l].sAll.concat(W[l].sClosed), 40) },
  { id: 'words', name: 'Слова', gen: l => words(W[l].w3.concat(W[l].w4, W[l].w5, W[l].wAnimals, W[l].wPc), 30) },
  { id: 'sent', name: 'Речення', gen: l => take(W[l].s1.concat(W[l].sSchool, W[l].sNature, W[l].sAsk), 8).join(' ') },
];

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
