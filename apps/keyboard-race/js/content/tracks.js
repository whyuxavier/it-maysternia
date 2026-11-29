// Траси перегонів: від окремих літер до речень. bot — базова швидкість суперників (знаків за хвилину).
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
const words = (list, n) => shuffle(list).slice(0, n).join(' ');
const sentences = (list, n) => shuffle(list).slice(0, n).join(' ');

const W = {
  uk: {
    home: 'фівапролдж', top: 'йцукенгшщзх', bottom: 'ячсмитьб',
    syll: ['ма', 'па', 'ра', 'ла', 'на', 'ка', 'та', 'ва', 'са', 'да', 'ло', 'ко', 'но', 'то', 'ро', 'по', 'ми', 'ни', 'ли', 'ти', 'ві', 'ді', 'сі', 'ру', 'ну', 'ку', 'ду', 'бу', 'ме', 'не', 'ле', 'ре', 'се', 'те'],
    short: ['кіт', 'дім', 'сад', 'ліс', 'мак', 'сир', 'лев', 'сон', 'кит', 'рік', 'мед', 'сік', 'ніс', 'дуб', 'лук', 'мир', 'пес', 'код', 'клік', 'мама', 'тато', 'сова', 'коза', 'вода', 'рука', 'нота', 'риба', 'миша', 'файл', 'гра'],
    long: ['клавіатура', 'програма', 'монітор', 'мишка', 'принтер', 'інтернет', 'браузер', 'малюнок', 'перегони', 'машинка', 'швидкість', 'учитель', 'ноутбук', 'планшет', 'навушники', 'алгоритм', 'таблиця', 'документ', 'папка', 'кольори', 'перерва', 'футбол'],
    sent: ['Кіт спить на килимі.', 'Ми їдемо до школи.', 'Сова сидить на дубі.', 'Тато купив новий ноутбук.', 'Я люблю малювати.', 'Наш клас грає в перегони.', 'Мишка лежить біля клавіатури.', 'Сонце світить над лісом.', 'Діти пишуть код.', 'Влітку ми їздимо на море.', 'Мій друг грає на гітарі.', 'Бабуся пече смачні пиріжки.'],
    champ: ['Привіт, друже! Як справи?', 'Увага, старт! Хто перший?', 'Ой, яка швидка машинка!', 'Раз, два, три, руш!', 'Ти готовий? Тоді вперед!', 'Друкуй рівно, не поспішай.', 'Хто швидший: ти чи робот?', 'Молодець, так тримати!'],
  },
  en: {
    home: 'asdfghjkl', top: 'qwertyuiop', bottom: 'zxcvbnm',
    syll: ['ma', 'pa', 'ra', 'la', 'na', 'ka', 'ta', 'va', 'sa', 'da', 'lo', 'ko', 'no', 'to', 'ro', 'po', 'mi', 'ni', 'li', 'ti', 'be', 'me', 'we', 'go', 'so', 'up'],
    short: ['cat', 'dog', 'sun', 'hat', 'cup', 'pen', 'map', 'bus', 'red', 'box', 'fox', 'car', 'sky', 'toy', 'bed', 'egg', 'ant', 'owl', 'run', 'fun', 'code', 'game', 'book', 'tree', 'fish'],
    long: ['keyboard', 'computer', 'monitor', 'printer', 'internet', 'browser', 'picture', 'rainbow', 'elephant', 'butterfly', 'classroom', 'teacher', 'racing', 'notebook', 'football', 'birthday'],
    sent: ['I like to play.', 'The cat is on the mat.', 'We go to school.', 'My car is fast.', 'The sun is hot today.', 'Tom has a red ball.', 'We type with ten fingers.', 'The dog can run.', 'I can ride a bike.', 'Kids write code.'],
    champ: ['Ready, set, go!', 'Who is the winner?', 'Wow, what a fast car!', 'Hello, friend! How are you?', 'One, two, three, go!', 'Are you ready? Go!', 'Type slowly, then fast.', 'Good job, keep going!'],
  },
};

export const TRACKS = [
  { id: 'home', name: 'Домашня вулиця', what: 'Основний ряд', bot: 30, gen: l => groups(W[l].home, 9) },
  { id: 'top', name: 'Верхній міст', what: 'Верхній ряд', bot: 28, gen: l => groups(W[l].top, 9) },
  { id: 'bottom', name: 'Нижній тунель', what: 'Нижній ряд', bot: 28, gen: l => groups(W[l].bottom, 9) },
  { id: 'syll', name: 'Складова траса', what: 'Склади', bot: 40, gen: l => words(W[l].syll, 12) },
  { id: 'short', name: 'Міське кільце', what: 'Короткі слова', bot: 45, gen: l => words(W[l].short, 9) },
  { id: 'long', name: 'Гірський серпантин', what: 'Довгі слова', bot: 50, gen: l => words(W[l].long, 5) },
  { id: 'sent', name: 'Автострада', what: 'Речення', bot: 55, gen: l => sentences(W[l].sent, 2) },
  { id: 'champ', name: 'Чемпіонат', what: 'Речення зі знаками', bot: 60, gen: l => sentences(W[l].champ, 2) },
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
