/* LinguaHub — данные сайта: языки, уровни, курсы, словари, промокоды, контакты */
import { t, LANG } from './i18n.js';

export const LANGS = [
  { id: 'en', ru: 'Английский', native: 'English', en: 'English', tts: 'en', speech: 'en-US', color: '#7d6bff', color2: '#d36bff', ink: '#ffffff',
    aboutRu: 'Самый востребованный язык для учёбы, работы и путешествий. Курсы от первых фраз до академического английского.' },
  { id: 'kk', ru: 'Қазақ тілі', native: 'Қазақ тілі', en: 'Kazakh', tts: 'kk', speech: 'kk-KZ', color: '#14b6f0', color2: '#2ee8c8', ink: '#04202c',
    aboutRu: 'Государственный язык Казахстана: особые буквы ә, ғ, қ, ң, ө, ұ, ү, һ, і, живая разговорная речь и культура.' },
  { id: 'ru', ru: 'Русский', native: 'Русский', en: 'Russian', tts: 'ru', speech: 'ru-RU', color: '#27cf86', color2: '#b8f04a', ink: '#03241a',
    aboutRu: 'Язык межнационального общения: падежи без страха, деловая переписка и уверенная речь.' },
  { id: 'zh', ru: 'Китайский', native: '中文', en: 'Chinese', tts: 'zh', speech: 'zh-CN', color: '#ffb21e', color2: '#ff6a3d', ink: '#2b1a00',
    aboutRu: 'Путунхуа: тоны, пиньинь и иероглифы шаг за шагом — от приветствий до переговоров.' },
  { id: 'ja', ru: 'Японский', native: '日本語', en: 'Japanese', tts: 'ja', speech: 'ja-JP', color: '#ff4f6a', color2: '#ff9ec2', ink: '#ffffff',
    aboutRu: 'Хирагана, катакана и кандзи, вежливая речь кэйго и японская культура в каждом уроке.' },
].map(l => Object.defineProperties(l, {
  name: { get() { return t(this.ru); } },
  about: { get() { return t(this.aboutRu); } },
}));

export const LEVELS = [
  { id: 'A1', ru: 'Начальный', en: 'Beginner' },
  { id: 'A2', ru: 'Элементарный', en: 'Elementary' },
  { id: 'B1', ru: 'Средний', en: 'Intermediate' },
  { id: 'B2', ru: 'Выше среднего', en: 'Upper-Intermediate' },
  { id: 'C1', ru: 'Продвинутый', en: 'Advanced' },
].map(l => Object.defineProperty(l, 'name', { get() { return t(this.ru); } }));

/* Цена в тенге и объём в часах по уровням A1…C1 (английский совпадает с Java-проектом) */
const PRICE = {
  en: [25000, 30000, 35000, 45000, 52000],
  kk: [18000, 21000, 25000, 29000, 33000],
  ru: [22000, 26000, 30000, 35000, 40000],
  zh: [42000, 46000, 51000, 57000, 64000],
  ja: [40000, 44000, 49000, 55000, 62000],
};
const HOURS = [40, 50, 55, 60, 70];

const LESSONS = {
  A1: ['Звуки и письмо', 'Знакомство и приветствия', 'Числа, дни и время', 'Семья и дом', 'Итоговый урок'],
  A2: ['Покупки и цены', 'Город и транспорт', 'Еда и кафе', 'Мой день', 'Итоговый урок'],
  B1: ['Путешествия', 'Работа и учёба', 'Здоровье', 'Рассказ о прошлом', 'Итоговый урок'],
  B2: ['Мнение и аргументы', 'Новости и медиа', 'Деловая переписка', 'Культура и традиции', 'Итоговый урок'],
  C1: ['Академический текст', 'Публичное выступление', 'Переговоры', 'Нюансы и идиомы', 'Итоговый урок'],
};
/* Английские названия уроков — для сертификата */
export const LESSONS_EN = {
  A1: ['Sounds and Writing', 'Greetings and Introductions', 'Numbers, Days and Time', 'Family and Home', 'Final Review'],
  A2: ['Shopping and Prices', 'City and Transport', 'Food and Cafés', 'My Day', 'Final Review'],
  B1: ['Travel', 'Work and Study', 'Health', 'Telling About the Past', 'Final Review'],
  B2: ['Opinions and Arguments', 'News and Media', 'Business Correspondence', 'Culture and Traditions', 'Final Review'],
  C1: ['Academic Writing', 'Public Speaking', 'Negotiations', 'Nuance and Idioms', 'Final Review'],
};
const LESSON_TEXT = [
  'Разбираем тему на коротких примерах, повторяем вслух и закрепляем новые слова.',
  'Слушаем диалог, учим ключевые фразы и проигрываем ситуацию по ролям.',
  'Тренируем грамматику темы и сразу применяем её в своих предложениях.',
  'Читаем короткий текст, отвечаем на вопросы и пишем мини-ответ.',
  'Повторяем курс целиком и проходим финальную проверку. После него выдаётся сертификат.',
];

export const langById = id => LANGS.find(l => l.id === id);
export const levelById = id => LEVELS.find(l => l.id === id);

export const COURSES = LANGS.flatMap(l => LEVELS.map((lv, i) => ({
  id: `${l.id}-${lv.id.toLowerCase()}`,
  lang: l.id,
  level: lv.id,
  get title() { return `${l.name} ${lv.id}`; },
  titleEn: `${l.en} ${lv.id}`,
  price: PRICE[l.id][i],
  hours: HOURS[i] + (l.id === 'ja' || l.id === 'zh' ? 10 : 0),
  lessons: LESSONS[lv.id].map((ru, k) => ({ n: k + 1, get title() { return t(ru); }, get text() { return t(LESSON_TEXT[k]); }, en: LESSONS_EN[lv.id][k] })),
})));
export const courseById = id => COURSES.find(c => c.id === id);
export const coursesOf = lang => COURSES.filter(c => c.lang === lang);
export const priceFrom = lang => Math.min(...coursesOf(lang).map(c => c.price));

/* ---------------- флаги (SVG) ---------------- */
function star(cx, cy, r, rot = -90) {
  const p = [];
  for (let i = 0; i < 10; i++) {
    const a = (rot + i * 36) * Math.PI / 180, rr = i % 2 ? r * .382 : r;
    p.push(`${(cx + Math.cos(a) * rr).toFixed(2)},${(cy + Math.sin(a) * rr).toFixed(2)}`);
  }
  return `M${p.join('L')}Z`;
}
const FLAG_SVG = {
  en: (() => {
    let s = '<svg viewBox="0 0 190 100">';
    for (let i = 0; i < 13; i++) s += `<rect y="${(i * 100 / 13).toFixed(3)}" width="190" height="${(100 / 13 + .2).toFixed(3)}" fill="${i % 2 ? '#fff' : '#b22234'}"/>`;
    s += '<rect width="76" height="53.85" fill="#3c3b6e"/><path fill="#fff" d="';
    for (let r = 0; r < 9; r++) for (let c = 0; c < (r % 2 ? 5 : 6); c++) s += star(6.33 + c * 12.67 + (r % 2 ? 6.33 : 0), 5.38 + r * 5.38, 3.1);
    return s + '"/></svg>';
  })(),
  /* Казахстан: официальный рисунок (Wikimedia Commons, общественное достояние) — файл img/flag-kz.svg */
  kk: '<img src="img/flag-kz.svg" alt="" decoding="async" draggable="false">',
  ru: '<svg viewBox="0 0 9 6"><rect width="9" height="2" fill="#fff"/><rect y="2" width="9" height="2" fill="#0039a6"/><rect y="4" width="9" height="2" fill="#d52b1e"/></svg>',
  zh: `<svg viewBox="0 0 30 20"><rect width="30" height="20" fill="#ee1c25"/><path fill="#ffde00" d="${star(5, 5, 3)}${[[10, 2], [12, 4], [12, 7], [10, 9]].map(([x, y]) => star(x, y, 1, Math.atan2(5 - y, 5 - x) * 180 / Math.PI)).join('')}"/></svg>`,
  ja: '<svg viewBox="0 0 30 20"><rect width="30" height="20" fill="#fff"/><circle cx="15" cy="10" r="6" fill="#bc002d"/></svg>',
};
const FLAG_AR = { en: '19 / 10', kk: '2 / 1', ru: '3 / 2', zh: '3 / 2', ja: '3 / 2' };
export const flag = (id, cls = '') => `<span class="flag ${cls}" style="--ar:${FLAG_AR[id]}" aria-hidden="true">${FLAG_SVG[id]}</span>`;

/* ---------------- фото городов на картах языков (источники — img/CREDITS.md) ---------------- */
export const CITY_PHOTO = {
  en: { city: 'Нью-Йорк, статуя Свободы', team: true, pos: '22% 50%' },
  kk: { city: 'Алматы', team: true, pos: '34% 50%' },
  ru: { city: 'Москва', team: true, pos: '52% 50%' },
  zh: { city: 'Шанхай', team: true, pos: '45% 50%' },
  ja: { city: 'Токио, Токийская башня', artist: "David Kernan", lic: 'CC BY 4.0', page: "https://commons.wikimedia.org/wiki/File:Tokyo_Tower,_Minato_City.jpg", pos: '60% 50%' },
};

/* ---------------- словари ---------------- */
/* Пятибуквенные слова для «Пятибуквицы»: слово и перевод (язык перевода — в W5_TR) */
const EN5 = `apple яблоко|beach пляж|bread хлеб|brain мозг|chair стул|clock часы|cloud облако|dance танец|dream мечта|drink напиток|earth земля|field поле|flame пламя|fruit фрукт|glass стекло|grape виноград|grass трава|green зелёный|heart сердце|horse лошадь|house дом|juice сок|knife нож|laugh смех|lemon лимон|light свет|money деньги|month месяц|mouse мышь|music музыка|night ночь|ocean океан|paint краска|paper бумага|party вечеринка|peace мир|phone телефон|piano пианино|place место|plant растение|quiet тихий|river река|robot робот|salad салат|sheep овца|shirt рубашка|shoes обувь|sleep сон|smile улыбка|snake змея|sound звук|space космос|sport спорт|stone камень|storm буря|story история|sugar сахар|sweet сладкий|table стол|teeth зубы|tiger тигр|toast тост|tooth зуб|train поезд|truck грузовик|voice голос|water вода|whale кит|wheel колесо|white белый|woman женщина|world мир, свет|write писать|young молодой|zebra зебра|bring приносить|build строить|carry нести|catch ловить|clean чистый|close закрывать|cover обложка|early рано|enjoy наслаждаться|fresh свежий|happy счастливый|heavy тяжёлый|learn учить|lucky везучий|never никогда|often часто|ready готовый|round круглый|small маленький|smart умный|speak говорить|spend тратить|study учиться|think думать|today сегодня|under под|visit посещать|watch смотреть|wrong неправильный|angry сердитый|brave смелый|quick быстрый|empty пустой|funny смешной|alone один|cheap дешёвый|sunny солнечный|windy ветреный|rainy дождливый|cream сливки|honey мёд|onion лук|pasta паста|pizza пицца|steak стейк|lunch обед|guest гость|hotel отель|coast побережье|north север|south юг`;
const RU5 = `книга book|слово word|школа school|город city|улица street|месяц month|время time|песня song|сосна pine|берег shore|ручка pen|класс class|парта desk|доска board|карта map|поезд train|билет ticket|отдых rest|лодка boat|кошка cat|птица bird|волна wave|гроза thunderstorm|вечер evening|сумка bag|шапка hat|дверь door|стена wall|кухня kitchen|ложка spoon|вилка fork|масло butter|сахар sugar|фрукт fruit|груша pear|вишня cherry|лимон lemon|сосед neighbour|семья family|радио radio|экран screen|голос voice|сцена stage|театр theatre|фильм film|музей museum|сквер square|весна spring|осень autumn|дождь rain|ветер wind|земля earth|озеро lake|трава grass|ягода berry|огонь fire|мечта dream|успех success|совет advice|ответ answer|повар cook|песок sand|ручей stream|тропа path|пирог pie|салат salad|хобби hobby|спорт sport|игрок player|мышка mouse`;
const KK5 = `кітап книга|қалам ручка|тамақ еда|балық рыба|жылқы лошадь|сабақ урок|бақыт счастье|орман лес|тауық курица|мысық кошка|алтын золото|күміс серебро|бұлақ родник|теңіз море|тағам блюдо|шырын сок|сурет картина|тілек пожелание|жүрек сердце|білім знание|ғалым учёный|ұстаз учитель|оқушы ученик|базар базар, рынок|бөлме комната|үстел стол|сағат часы|минут минута|түлкі лиса|құлын жеребёнок|қарға ворона|жүзім виноград|сәбіз морковь|айран айран|қымыз кумыс|күріш рис|бидай пшеница|жұмыс работа|тарих история|ғылым наука|спорт спорт|көңіл настроение|әдемі красивый|жақсы хороший|үлкен большой|ыстық горячий|терең глубокий|қызыл красный|жасыл зелёный|тәтті сладкий|дауыс голос|қонақ гость|нөмір номер|хабар новость|шебер мастер|бөрік шапка|көлік машина`;
const pairs = s => s.split('|').map(x => { const i = x.indexOf(' '); return [x.slice(0, i), x.slice(i + 1)]; });
const five = list => list.filter(([w]) => [...w].length === 5);
export const W5 = { en: five(pairs(EN5)), ru: five(pairs(RU5)), kk: five(pairs(KK5)) };
export const W5_TR = { en: 'ru', ru: 'en', kk: 'ru' };

/* Словарь по уровням: слово | чтение | русский | английский | казахский.
   Используется в «Молнии», в уроках курса и в слове дня. */
const V = {
  en: {
    A1: `house||дом||үй
apple||яблоко||алма
friend||друг||дос
family||семья||отбасы
school||школа||мектеп
book||книга||кітап
water||вода||су
morning||утро||таң
city||город||қала
dog||собака||ит
happy||счастливый||бақытты
eat||есть, кушать||жеу`,
    A2: `weather||погода||ауа райы
holiday||отпуск||демалыс
kitchen||кухня||ас үй
cheap||дешёвый||арзан
expensive||дорогой||қымбат
neighbour||сосед||көрші
ticket||билет||билет
journey||поездка||сапар
borrow||брать взаймы||қарызға алу
quickly||быстро||тез
dangerous||опасный||қауіпті
invite||приглашать||шақыру`,
    B1: `achieve||достигать||қол жеткізу
opinion||мнение||пікір
career||карьера||мансап
improve||улучшать||жақсарту
environment||окружающая среда||қоршаған орта
experience||опыт||тәжірибе
available||доступный||қолжетімді
suggest||предлагать||ұсыну
decision||решение||шешім
reliable||надёжный||сенімді
advertisement||реклама||жарнама
complain||жаловаться||шағымдану`,
    B2: `consequence||последствие||салдар
reluctant||неохотный||құлықсыз
negotiate||вести переговоры||келіссөз жүргізу
thorough||тщательный||мұқият
sustainable||устойчивый||тұрақты
widespread||широко распространённый||кең таралған
undermine||подрывать||әлсірету
assumption||предположение||болжам
inevitable||неизбежный||сөзсіз
outcome||итог, результат||нәтиже
vulnerable||уязвимый||осал
emphasize||подчёркивать||атап өту`,
    C1: `ubiquitous||вездесущий||барлық жерде кездесетін
meticulous||скрупулёзный||аса мұқият
ambiguous||двусмысленный||екіұшты
scrutinize||тщательно изучать||мұқият зерттеу
resilience||стойкость||төзімділік
unprecedented||беспрецедентный||бұрын-соңды болмаған
alleviate||облегчать||жеңілдету
inherent||присущий||тән
eloquent||красноречивый||шешен
pragmatic||прагматичный||прагматикалық
exacerbate||усугублять||ушықтыру
nuance||нюанс||нәзік айырмашылық`,
  },
  kk: {
    A1: `су||вода|water|
үй||дом|house|
ана||мама|mother|
кітап||книга|book|
алма||яблоко|apple|
мектеп||школа|school|
дос||друг|friend|
нан||хлеб|bread|
қала||город|city|
күн||день, солнце|day, sun|
бала||ребёнок|child|
жақсы||хороший|good|`,
    A2: `дүкен||магазин|shop|
ауа райы||погода|weather|
демалыс||отдых|holiday|
көрші||сосед|neighbour|
қымбат||дорогой|expensive|
арзан||дешёвый|cheap|
сапар||поездка|trip|
асхана||столовая|canteen|
жұмыс||работа|work|
уақыт||время|time|
сұрақ||вопрос|question|
жауап||ответ|answer|`,
    B1: `тәжірибе||опыт|experience|
пікір||мнение|opinion|
мамандық||профессия|profession|
денсаулық||здоровье|health|
шешім||решение|decision|
мүмкіндік||возможность|opportunity|
табиғат||природа|nature|
жетістік||достижение|achievement|
қоғам||общество|society|
ұсыныс||предложение|suggestion|
дәстүр||традиция|tradition|
саяхат||путешествие|travel|`,
    B2: `салдар||последствие|consequence|
келіссөз||переговоры|negotiation|
дәлел||довод, доказательство|evidence|
ықпал||влияние|influence|
жауапкершілік||ответственность|responsibility|
тұрақты||устойчивый|sustainable|
болжам||прогноз, предположение|forecast|
басымдық||приоритет|priority|
теңдік||равенство|equality|
бәсекелестік||конкуренция|competition|
талқылау||обсуждение|discussion|
құндылық||ценность|value|`,
    C1: `егемендік||суверенитет|sovereignty|
тұжырымдама||концепция|concept|
дүниетаным||мировоззрение|worldview|
шешендік||красноречие|eloquence|
сабақтастық||преемственность|continuity|
толғаныс||размышление|reflection|
ізгілік||добродетель|virtue|
парасат||мудрость, разум|wisdom|
бірегейлік||самобытность|uniqueness|
қайшылық||противоречие|contradiction|
әлеует||потенциал|potential|
мәмілегер||дипломат, посредник|mediator|`,
  },
  ru: {
    A1: `дом|||house|үй
вода|||water|су
мама|||mother|ана
книга|||book|кітап
друг|||friend|дос
хлеб|||bread|нан
город|||city|қала
школа|||school|мектеп
утро|||morning|таң
кошка|||cat|мысық
большой|||big|үлкен
работа|||work|жұмыс`,
    A2: `погода|||weather|ауа райы
магазин|||shop|дүкен
билет|||ticket|билет
сосед|||neighbour|көрші
дорогой|||expensive|қымбат
дешёвый|||cheap|арзан
поездка|||trip|сапар
праздник|||holiday|мереке
вопрос|||question|сұрақ
ответ|||answer|жауап
врач|||doctor|дәрігер
одежда|||clothes|киім`,
    B1: `опыт|||experience|тәжірибе
мнение|||opinion|пікір
решение|||decision|шешім
здоровье|||health|денсаулық
возможность|||opportunity|мүмкіндік
общество|||society|қоғам
природа|||nature|табиғат
успех|||success|табыс
привычка|||habit|әдет
объявление|||announcement|хабарландыру
путешествие|||journey|саяхат
совет|||advice|кеңес`,
    B2: `последствие|||consequence|салдар
переговоры|||negotiations|келіссөз
влияние|||influence|ықпал
ответственность|||responsibility|жауапкершілік
равенство|||equality|теңдік
предположение|||assumption|болжам
убедительный|||convincing|сенімді
неизбежный|||inevitable|сөзсіз
противоречие|||contradiction|қайшылық
достижение|||achievement|жетістік
уступка|||concession|жол беру
сомнение|||doubt|күмән`,
    C1: `мировоззрение|||worldview|дүниетаным
красноречие|||eloquence|шешендік
преемственность|||continuity|сабақтастық
двусмысленный|||ambiguous|екіұшты
беспрецедентный|||unprecedented|бұрын-соңды болмаған
самобытность|||originality|бірегейлік
снисходительный|||condescending|менсінбейтін
целесообразность|||expediency|орындылық
противостояние|||confrontation|қарсы тұру
осмысление|||comprehension|пайымдау
неотъемлемый|||inherent|ажырамас
изощрённый|||sophisticated|күрделі`,
  },
  zh: {
    A1: `水|shuǐ|вода|water|су
家|jiā|дом|home|үй
朋友|péngyou|друг|friend|дос
书|shū|книга|book|кітап
学校|xuéxiào|школа|school|мектеп
妈妈|māma|мама|mother|ана
吃|chī|есть, кушать|eat|жеу
喝|hē|пить|drink|ішу
大|dà|большой|big|үлкен
小|xiǎo|маленький|small|кішкентай
猫|māo|кошка|cat|мысық
今天|jīntiān|сегодня|today|бүгін`,
    A2: `天气|tiānqì|погода|weather|ауа райы
便宜|piányi|дешёвый|cheap|арзан
贵|guì|дорогой|expensive|қымбат
旅游|lǚyóu|путешествовать|travel|саяхаттау
医生|yīshēng|врач|doctor|дәрігер
衣服|yīfu|одежда|clothes|киім
问题|wèntí|вопрос|question|сұрақ
邻居|línjū|сосед|neighbour|көрші
火车站|huǒchēzhàn|вокзал|railway station|вокзал
生日|shēngrì|день рождения|birthday|туған күн
准备|zhǔnbèi|готовиться|prepare|дайындалу
方便|fāngbiàn|удобный|convenient|ыңғайлы`,
    B1: `经验|jīngyàn|опыт|experience|тәжірибе
意见|yìjiàn|мнение|opinion|пікір
环境|huánjìng|окружающая среда|environment|қоршаған орта
决定|juédìng|решение|decision|шешім
机会|jīhuì|возможность|opportunity|мүмкіндік
健康|jiànkāng|здоровье|health|денсаулық
习惯|xíguàn|привычка|habit|әдет
成功|chénggōng|успех|success|табыс
建议|jiànyì|совет, предложение|suggestion|ұсыныс
社会|shèhuì|общество|society|қоғам
职业|zhíyè|профессия|profession|мамандық
传统|chuántǒng|традиция|tradition|дәстүр`,
    B2: `后果|hòuguǒ|последствие|consequence|салдар
谈判|tánpàn|переговоры|negotiation|келіссөз
影响|yǐngxiǎng|влияние|influence|ықпал
责任|zérèn|ответственность|responsibility|жауапкершілік
竞争|jìngzhēng|конкуренция|competition|бәсекелестік
可持续|kěchíxù|устойчивый|sustainable|тұрақты
假设|jiǎshè|предположение|assumption|болжам
不可避免|bùkě bìmiǎn|неизбежный|inevitable|сөзсіз
矛盾|máodùn|противоречие|contradiction|қайшылық
平等|píngděng|равенство|equality|теңдік
优先|yōuxiān|приоритет|priority|басымдық
价值|jiàzhí|ценность|value|құндылық`,
    C1: `举足轻重|jǔzú qīngzhòng|решающий|pivotal|шешуші
潜移默化|qiányí mòhuà|незаметное влияние|subtle influence|білдірмей әсер ету
与时俱进|yǔshí jùjìn|идти в ногу со временем|keep up with the times|заманмен бірге жүру
一丝不苟|yìsī bùgǒu|скрупулёзный|meticulous|аса мұқият
前所未有|qiánsuǒ wèiyǒu|беспрецедентный|unprecedented|бұрын-соңды болмаған
模棱两可|móléng liǎngkě|двусмысленный|ambiguous|екіұшты
韧性|rènxìng|стойкость|resilience|төзімділік
固有|gùyǒu|присущий|inherent|тән
务实|wùshí|прагматичный|pragmatic|прагматикалық
加剧|jiājù|усугублять|exacerbate|ушықтыру
细微差别|xìwēi chābié|нюанс|nuance|нәзік айырмашылық
雄辩|xióngbiàn|красноречие|eloquence|шешендік`,
  },
  ja: {
    A1: `水|みず · mizu|вода|water|су
家|いえ · ie|дом|house|үй
友達|ともだち · tomodachi|друг|friend|дос
本|ほん · hon|книга|book|кітап
学校|がっこう · gakkō|школа|school|мектеп
母|はは · haha|мама|mother|ана
食べる|たべる · taberu|есть, кушать|eat|жеу
飲む|のむ · nomu|пить|drink|ішу
大きい|おおきい · ōkii|большой|big|үлкен
猫|ねこ · neko|кошка|cat|мысық
今日|きょう · kyō|сегодня|today|бүгін
朝|あさ · asa|утро|morning|таң`,
    A2: `天気|てんき · tenki|погода|weather|ауа райы
安い|やすい · yasui|дешёвый|cheap|арзан
高い|たかい · takai|дорогой|expensive|қымбат
旅行|りょこう · ryokō|путешествие|travel|саяхат
医者|いしゃ · isha|врач|doctor|дәрігер
服|ふく · fuku|одежда|clothes|киім
質問|しつもん · shitsumon|вопрос|question|сұрақ
近所|きんじょ · kinjo|соседство|neighbourhood|маңай
駅|えき · eki|станция|station|бекет
誕生日|たんじょうび · tanjōbi|день рождения|birthday|туған күн
準備|じゅんび · junbi|подготовка|preparation|дайындық
便利|べんり · benri|удобный|convenient|ыңғайлы`,
    B1: `経験|けいけん · keiken|опыт|experience|тәжірибе
意見|いけん · iken|мнение|opinion|пікір
環境|かんきょう · kankyō|окружающая среда|environment|қоршаған орта
決定|けってい · kettei|решение|decision|шешім
機会|きかい · kikai|возможность|opportunity|мүмкіндік
健康|けんこう · kenkō|здоровье|health|денсаулық
習慣|しゅうかん · shūkan|привычка|habit|әдет
成功|せいこう · seikō|успех|success|табыс
社会|しゃかい · shakai|общество|society|қоғам
職業|しょくぎょう · shokugyō|профессия|profession|мамандық
伝統|でんとう · dentō|традиция|tradition|дәстүр
約束|やくそく · yakusoku|обещание|promise|уәде`,
    B2: `結果|けっか · kekka|результат|outcome|нәтиже
交渉|こうしょう · kōshō|переговоры|negotiation|келіссөз
影響|えいきょう · eikyō|влияние|influence|ықпал
責任|せきにん · sekinin|ответственность|responsibility|жауапкершілік
競争|きょうそう · kyōsō|конкуренция|competition|бәсекелестік
持続可能|じぞくかのう · jizoku kanō|устойчивый|sustainable|тұрақты
仮定|かてい · katei|предположение|assumption|болжам
避けられない|さけられない · sakerarenai|неизбежный|inevitable|сөзсіз
矛盾|むじゅん · mujun|противоречие|contradiction|қайшылық
平等|びょうどう · byōdō|равенство|equality|теңдік
優先|ゆうせん · yūsen|приоритет|priority|басымдық
価値|かち · kachi|ценность|value|құндылық`,
    C1: `曖昧|あいまい · aimai|двусмысленный|ambiguous|екіұшты
前例のない|ぜんれいのない · zenrei no nai|беспрецедентный|unprecedented|бұрын-соңды болмаған
綿密|めんみつ · menmitsu|скрупулёзный|meticulous|аса мұқият
回復力|かいふくりょく · kaifukuryoku|стойкость|resilience|төзімділік
本質的|ほんしつてき · honshitsuteki|сущностный, присущий|inherent|тән
雄弁|ゆうべん · yūben|красноречие|eloquence|шешендік
緩和|かんわ · kanwa|смягчение|alleviation|жеңілдету
悪化|あっか · akka|ухудшение|deterioration|нашарлау
実用的|じつようてき · jitsuyōteki|прагматичный|pragmatic|прагматикалық
微妙|びみょう · bimyō|тонкий, неоднозначный|subtle|нәзік
遍在|へんざい · henzai|вездесущность|ubiquity|барлық жерде болу
精査|せいさ · seisa|тщательная проверка|scrutiny|мұқият тексеру`,
  },
};
/* VOCAB[язык][уровень] = [{ w, r, ru, en, kk }] */
export const VOCAB = Object.fromEntries(Object.entries(V).map(([lang, lv]) => [lang, Object.fromEntries(Object.entries(lv).map(([k, s]) => [k, s.trim().split('\n').map(row => { const [w, r, ru, en, kk] = row.split('|'); return { w, r: r || '', ru: ru || '', en: en || '', kk: kk || '' }; })]))]));
export const vocabAll = lang => LEVELS.flatMap(l => VOCAB[lang][l.id]);

/* Перевод слова на язык интерфейса; если слово на том же языке — на русский (или английский) */
export function meaning(e, wordLang) {
  const ui = LANG !== wordLang ? LANG : (wordLang === 'ru' ? 'en' : 'ru');
  return e[ui] || e.ru || e.en || e.kk;
}

/* Слово дня: каждый день новый язык и новое слово (уровни A1–B1) */
export function wordOfDay(dayIndex) {
  const order = ['en', 'ja', 'kk', 'zh', 'ru'];
  const lang = order[((dayIndex % 5) + 5) % 5];
  const list = ['A1', 'A2', 'B1'].flatMap(k => VOCAB[lang][k]);
  const k = Math.floor(dayIndex / 5);
  const e = list[((k * 7) % list.length + list.length) % list.length];
  return { lang, word: e.w, reading: e.r, meaning: meaning(e, lang) };
}

/* Слова для карточек урока: из словаря уровня курса, детерминированно по номеру урока */
export function lessonWords(course, n) {
  const list = VOCAB[course.lang][course.level];
  const start = ((n - 1) * 4) % list.length;
  return [0, 1, 2, 3].map(i => { const e = list[(start + i) % list.length]; return [e.w, e.r, meaning(e, course.lang)]; });
}

/* ---------------- скидки ---------------- */
export const PROMO = { WELCOME10: ['p', 10], STUDENT15: ['p', 15], SAVE5000: ['f', 5000] };
export const GIFT = { GIFT5000: 5000, GIFT10000: 10000, GIFT50000: 50000, USED1000: 1000 };
export const TOP_PRIZE = { 1: 30, 2: 20, 3: 10 };

/* ---------------- контакты ---------------- */
export const CONTACTS = {
  phone: '+7 700 272 38 55',
  phoneHref: 'tel:+77002723855',
  whatsapp: 'https://wa.me/77002723855',
  instagram: 'https://www.instagram.com/ayannt_/?hl=ru',
  email: 'linguahub@gmail.com',
  get address() { return t('Главный корпус КазНАИУ, проспект Абая, 8, Алматы'); },
  gis: 'https://2gis.kz/almaty/search/%D0%9A%D0%B0%D0%B7%D0%9D%D0%90%D0%98%D0%A3%2C%20%D0%BF%D1%80%D0%BE%D1%81%D0%BF%D0%B5%D0%BA%D1%82%20%D0%90%D0%B1%D0%B0%D1%8F%2C%208?m=76.9519%2C43.2419%2F17',
};

/* Сведения о сайте для ИИ-помощника (на русском: модель отвечает на языке посетителя) */
export function siteFacts() {
  const rows = LANGS.map(l => `${l.ru}: ` + coursesOf(l.id).map(c => `${c.level} — ${c.price} ₸, ${c.hours} ч`).join('; ')).join('\n');
  return `LinguaHub — онлайн-школа языков. Языки: английский, казахский (Қазақ тілі), русский, китайский, японский. Других языков нет.
Уровни: A1 начальный, A2 элементарный, B1 средний, B2 выше среднего, C1 продвинутый. В каждом курсе 5 уроков; после пятого урока система сама выдаёт сертификат на имя, указанное при покупке (его можно изменить в личном кабинете до выдачи сертификата).
Цены и объём:\n${rows}
Промокоды: WELCOME10 (−10%), STUDENT15 (−15%), SAVE5000 (−5000 ₸, если корзина не дешевле 5000 ₸). Подарочные сертификаты GIFT5000, GIFT10000, GIFT50000 списываются только на сумму заказа, остаток сохраняется.
Чтобы купить курс, нужно войти: по почте, по номеру телефона или через Google. Смотреть сайт можно без входа.
Оплата: с баланса личного кабинета или через Kaspi / Halyk. В учебной версии оплата демонстрационная, реальные деньги не списываются. Баланс тратится только на курсы.
Игры: «Пятибуквица» (угадать слово из 5 букв за 6 попыток; английский, русский, казахский) и «Молния» (40 секунд, выбрать перевод; все 5 языков и уровни A1–C1). Очки идут в таблицу лидеров недели и месяца (топ-10). Топ-1 месяца получает промокод −30%, топ-2 −20%, топ-3 −10% в личные сообщения кабинета.
Огонёк (серия дней): +1 за каждый день, когда пройден урок, сыграна игра, отправлен текст в Writing или сказана фраза в Speaking. Пропустил день — серия обнуляется.
Speaking — разговор с ИИ-собеседником на изучаемом языке. Writing — проверка текстов и эссе с объяснением ошибок.
Язык сайта переключается: қазақ тілі, русский, English. Ник можно менять раз в 7 дней. Тема сайта: светлая или тёмная (иконка солнца и луны).
Контакты: телефон и WhatsApp ${CONTACTS.phone}, почта ${CONTACTS.email}, Instagram @ayannt_, офис: главный корпус КазНАИУ, проспект Абая, 8, Алматы.`;
}
