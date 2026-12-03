/* LinguaHub — ИИ: помощник сайта, собеседник Speaking, проверка Writing, расстановка знаков после диктовки.
   В опубликованной странице Claude отвечает через возможность `sample`;
   без неё работают локальные ответы, чтобы сайт оставался рабочим. */
import { cap, sleep } from './util.js';
import { siteFacts, langById, LANGS, coursesOf } from './data.js';
import { t, LANG, bot } from './i18n.js';

export const ai = () => cap('sample');
let aiDisabled = false;   // зритель отказал в доступе — работаем локально

async function ask(prompt, { json = false, onText, signal } = {}) {
  const s = aiDisabled ? null : await ai();
  if (!s) return null;
  try {
    if (json) return await s.json(prompt, { modelTier: 'quick', cache: false, signal });
    const r = await s(prompt, { modelTier: 'quick', cache: false, signal, onText: onText ? ({ text }) => onText(text) : undefined });
    return r && r.text ? r.text.trim() : null;
  } catch (e) {
    if (e && (e.code === 'not_granted')) aiDisabled = true;
    if (e && e.code === 'rate_limited') throw Object.assign(new Error(t('Слишком много вопросов подряд — подождите минуту')), { soft: true });
    return null;
  }
}
const UI_NAME = { ru: 'русском', kk: 'казахском (қазақ тілі)', en: 'английском' };

/* ---------------- помощник сайта ---------------- */
export async function assistantReply(history, onText) {
  const b = bot();
  const persona = `Ты — ${b.name}, ИИ-помощник сайта LinguaHub (онлайн-школа языков). ${b.she ? 'Ты девушка, говоришь о себе в женском роде.' : 'Ты парень, говоришь о себе в мужском роде, держишься уверенно и с лёгкой улыбкой.'} Говоришь живо и просто, как вежливый человек из поддержки: короткие фразы, без канцелярита и терминов. Не выдумывай: опирайся только на сведения ниже.
Отвечай ТОЛЬКО на вопросы о сайте LinguaHub: курсы, языки, уровни, цены, скидки и промокоды, оплата и баланс, личный кабинет, сертификаты, игры, таблица лидеров, огонёк-серия, Speaking, Writing, контакты. Если вопрос не о сайте, мягко скажи, что помогаешь только по LinguaHub, и предложи, с чем можешь помочь. Если спрашивают, человек ли ты, честно скажи, что ты ИИ-помощник.
Сайт сейчас открыт на ${UI_NAME[LANG]} языке — отвечай на нём, если посетитель сам не пишет на другом языке. 1–4 предложения. Без markdown, без эмодзи.`;
  const convo = history.slice(-10).map(m => (m.who === 'me' ? 'Посетитель: ' : b.name + ': ') + m.text).join('\n');
  const prompt = `${persona}\n\nСведения о сайте:\n${siteFacts()}\n\nДиалог:\n${convo}\n\nНапиши следующую реплику ${b.name} (только текст реплики).`;
  const r = await ask(prompt, { onText });
  return r || localAssistant(history[history.length - 1].text);
}

/* Локальные ответы без ИИ: ключевые слова → короткий ответ на языке интерфейса */
const RULES = [
  [/привет|здравств|салем|сәлем|hello|hi\b|добрый|қайырлы/i, {
    ru: n => `Здравствуйте! Я ${n}. Подскажу по курсам, ценам, скидкам, оплате или играм — что интересует?`,
    kk: n => `Сәлеметсіз бе! Мен ${n}. Курстар, бағалар, жеңілдіктер, төлем немесе ойындар туралы айтып берейін — не қызықтырады?`,
    en: n => `Hi! I'm ${n}. I can help with courses, prices, discounts, payment or games — what would you like to know?` }],
  [/спасиб|рахмет|thank/i, { ru: 'Пожалуйста! Если что-то ещё — пишите, я рядом.', kk: 'Оқасы жоқ! Тағы сұрағыңыз болса, жазыңыз.', en: "You're welcome! If anything else comes up, just ask." }],
  [/бот|человек|ии\b|robot|настоящ|адамсың|\bai\b|human/i, {
    ru: 'Я ИИ-помощник LinguaHub. По сайту подскажу быстро, а живого менеджера можно найти в WhatsApp: +7 700 272 38 55.',
    kk: 'Мен LinguaHub-тың ЖИ-көмекшісімін. Сайт бойынша тез көмектесемін, ал менеджермен WhatsApp арқылы сөйлесуге болады: +7 700 272 38 55.',
    en: "I'm LinguaHub's AI assistant. I can help with the site quickly, and you can reach a real manager on WhatsApp: +7 700 272 38 55." }],
  [/контакт|телефон|номер|whatsapp|ватсап|инст|адрес|офис|где вы|почта|email|связат|связь|позвон|менеджер|байланыс|мекенжай|contact|phone|address|office/i, {
    ru: 'Наш телефон и WhatsApp: +7 700 272 38 55, почта linguahub@gmail.com, Instagram @ayannt_. Офис — главный корпус КазНАИУ, проспект Абая, 8, Алматы.',
    kk: 'Телефон және WhatsApp: +7 700 272 38 55, пошта linguahub@gmail.com, Instagram @ayannt_. Кеңсе — ҚазҰАЗУ бас корпусы, Абай даңғылы, 8, Алматы.',
    en: 'Phone and WhatsApp: +7 700 272 38 55, email linguahub@gmail.com, Instagram @ayannt_. Office: KazNARU main building, 8 Abay Avenue, Almaty.' }],
  [/язык|языки|какие курс|китай|япон|англ|казах|русск|тіл|language|chinese|japanese|english|kazakh|russian/i, {
    ru: 'У нас пять языков: английский, казахский, русский, китайский и японский. У каждого пять уровней — от A1 до C1. Загляните в «Курсы», там всё по полочкам.',
    kk: 'Бізде бес тіл бар: ағылшын, қазақ, орыс, қытай және жапон. Әрқайсысында A1-ден C1-ге дейін бес деңгей. «Курстар» бөлімін қараңыз.',
    en: 'We teach five languages: English, Kazakh, Russian, Chinese and Japanese, each with five levels from A1 to C1. Take a look at Courses.' }],
  [/уров|a1|a2|b1|b2|c1|с нуля|начина|деңгей|level|beginner/i, {
    ru: 'Если начинаете с нуля, берите A1. Знаете базу — A2 или B1. Уровень можно выбрать вкладками прямо в каталоге.',
    kk: 'Нөлден бастасаңыз — A1. Негізін білсеңіз — A2 немесе B1. Деңгейді каталогтағы қойындылардан таңдайсыз.',
    en: "Starting from zero? Take A1. Know the basics? A2 or B1. You can pick the level with the tabs in the catalogue." }],
  [/цен|стоит|стоимост|сколько|прайс|тенге|₸|баға|қанша|price|cost|how much/i, {
    ru: 'Цены зависят от языка и уровня: казахский от 18 000 ₸, русский от 22 000 ₸, английский от 25 000 ₸, японский от 40 000 ₸, китайский от 42 000 ₸ за A1. Точную цену каждого уровня видно в каталоге.',
    kk: 'Баға тіл мен деңгейге байланысты: A1 үшін қазақ тілі 18 000 ₸-ден, орыс 22 000 ₸-ден, ағылшын 25 000 ₸-ден, жапон 40 000 ₸-ден, қытай 42 000 ₸-ден. Әр деңгейдің бағасы каталогта.',
    en: 'Prices depend on the language and level: for A1, Kazakh from 18,000 ₸, Russian from 22,000 ₸, English from 25,000 ₸, Japanese from 40,000 ₸, Chinese from 42,000 ₸. Every level is listed in the catalogue.' }],
  [/промо|скидк|купон|акци|жеңілдік|discount|promo|coupon/i, {
    ru: 'Промокоды: WELCOME10 — минус 10%, STUDENT15 — минус 15%, SAVE5000 — минус 5 000 ₸. А ещё топ-3 игроков месяца получают личные скидки 30, 20 и 10%.',
    kk: 'Промокодтар: WELCOME10 — 10% жеңілдік, STUDENT15 — 15%, SAVE5000 — 5 000 ₸. Ал айдың үздік үш ойыншысы 30, 20 және 10% жеке жеңілдік алады.',
    en: 'Promo codes: WELCOME10 — 10% off, STUDENT15 — 15% off, SAVE5000 — 5,000 ₸ off. And the top 3 players of the month get personal 30, 20 and 10% discounts.' }],
  [/сертифик|диплом|certif/i, {
    ru: 'Сертификат выдаётся автоматически после пятого урока курса — на имя, которое вы указали при покупке. Скачать можно в PNG или PDF в «Моих курсах».',
    kk: 'Сертификат курстың бесінші сабағынан кейін автоматты түрде беріледі — сатып алғанда көрсеткен атыңызға. «Менің курстарым» бөлімінен PNG немесе PDF түрінде жүктейсіз.',
    en: 'The certificate is issued automatically after the fifth lesson, in the name you gave at purchase. Download it as PNG or PDF in My courses.' }],
  [/оплат|каспи|kaspi|халык|halyk|баланс|пополн|карт|төлем|pay|balance/i, {
    ru: 'Оплатить можно с баланса кабинета или через Kaspi и Halyk. Сейчас оплата демонстрационная: реальные деньги не списываются. Баланс тратится только на наши курсы.',
    kk: 'Кабинет балансынан немесе Kaspi мен Halyk арқылы төлеуге болады. Қазір төлем демо-режимде: нақты ақша алынбайды. Баланс тек біздің курстарға жұмсалады.',
    en: "You can pay from your account balance or via Kaspi and Halyk. Payments are a demo right now, so no real money is charged. The balance can only be spent on our courses." }],
  [/огон|стрик|серия|streak|от\b|жалын/i, {
    ru: 'Огонёк — это ваша серия дней. Прошли урок или сыграли в слово — плюс один огонёк на сегодня. Пропустили день — серия начнётся заново.',
    kk: 'Жалын — сіздің күндер сериясыңыз. Сабақ өтсеңіз немесе ойын ойнасаңыз — бүгінге +1. Бір күн өткізіп алсаңыз, серия басынан басталады.',
    en: 'The flame is your day streak. Do a lesson or play a word game and you get +1 for today. Skip a day and the streak starts over.' }],
  [/игр|wordle|пятибукв|молни|лидер|топ|очк|ойын|game|leader/i, {
    ru: 'В «Играх» есть Пятибуквица — угадать слово за 6 попыток — и Молния — 40 секунд на переводы. Очки идут в таблицу недели и месяца, а топ-3 месяца получает скидки 30, 20 и 10%.',
    kk: '«Ойындарда» Бесәріп бар — сөзді 6 әрекетте табу, және Найзағай — 40 секундта аудару. Ұпайлар апта мен айдың кестесіне түседі, айдың үздік үштігі 30, 20 және 10% жеңілдік алады.',
    en: 'Games has Five Letters — guess a word in 6 tries — and Lightning — 40 seconds of translations. Points go to the weekly and monthly table, and the monthly top 3 get 30, 20 and 10% off.' }],
  [/speak|спикинг|говор|разговор|произнош|сөйле/i, {
    ru: 'В Speaking можно поболтать с ИИ-собеседником на любом из пяти языков: голосом или текстом. Он подскажет, где фраза звучит неестественно.',
    kk: 'Speaking бөлімінде бес тілдің кез келгенінде ЖИ-әңгімелесушімен дауыс немесе мәтін арқылы сөйлесесіз. Ол фразаны қалай дұрыс айтуды көрсетеді.',
    en: 'In Speaking you can chat with an AI partner in any of the five languages, by voice or text. It points out phrases that sound unnatural.' }],
  [/writ|эссе|грамма|ошибк|текст|письм|жаз|essay|grammar/i, {
    ru: 'Во Writing пишете текст или эссе — и получаете исправленную версию с объяснением каждой ошибки и оценкой.',
    kk: 'Writing бөлімінде мәтін немесе эссе жазасыз — түзетілген нұсқасын, әр қатенің түсіндірмесін және бағасын аласыз.',
    en: 'In Writing you write a text or essay and get a corrected version, an explanation of each mistake and a score.' }],
  [/вход|регистр|аккаунт|парол|войти|логин|кіру|тіркел|login|sign|account|password/i, {
    ru: 'Войти можно по почте, по номеру телефона или через Google — кнопка «Войти» справа сверху. Забыли пароль — там же есть восстановление.',
    kk: 'Поштамен, телефон нөмірімен немесе Google арқылы кіруге болады — жоғарғы оң жақтағы «Кіру» батырмасы. Құпиясөзді ұмытсаңыз, сол жерде қалпына келтіресіз.',
    en: 'Sign in with email, phone number or Google — the Sign in button is at the top right. Forgot your password? You can reset it there.' }],
  [/ник|аватар|фото|кабинет|профил|profile|nick|avatar/i, {
    ru: 'В личном кабинете можно поставить аватарку, сменить ник (раз в 7 дней), почту или телефон, пополнить баланс и посмотреть историю курсов.',
    kk: 'Жеке кабинетте аватар қоюға, никті (7 күнде бір рет), поштаны не телефонды өзгертуге, балансты толтыруға және курстар тарихын көруге болады.',
    en: 'In your account you can set an avatar, change your nickname (once every 7 days), email or phone, top up your balance and see your course history.' }],
  [/тем|ночн|светл|тёмн|темн|theme|dark|light/i, {
    ru: 'Тему переключает иконка солнца и луны вверху: луна — тёмная тема, солнце — светлая.',
    kk: 'Тақырыпты жоғарыдағы күн мен ай белгісі ауыстырады: ай — қараңғы, күн — жарық.',
    en: 'The sun and moon icon at the top switches the theme: moon for dark, sun for light.' }],
];
const LANG_RE = { en: /англ|english|ағылшын/i, kk: /казах|қазақ|kazakh/i, ru: /русск|russian|орыс/i, zh: /китай|chinese|қытай/i, ja: /япон|japanese|жапон/i };
export function localAssistant(text) {
  if (/цен|стоит|стоимост|сколько|прайс|тенге|₸|баға|қанша|price|cost|how much/i.test(text)) {
    const id = Object.keys(LANG_RE).find(k => LANG_RE[k].test(text));
    if (id) { const L = langById(id); return `${L.name}: ` + coursesOf(id).map(c => `${c.level} — ${c.price.toLocaleString('ru-RU')} ₸`).join(', ') + '. ' + t('В каждом курсе 5 уроков и сертификат.'); }
  }
  for (const [re, ans] of RULES) if (re.test(text)) { const a = ans[LANG]; return typeof a === 'function' ? a(bot().name) : a; }
  if (text.trim().length < 3) return t('Расскажите чуть подробнее — помогу разобраться.');
  return t('Я помогаю только по LinguaHub: курсы, уровни, цены, скидки, оплата, игры и сертификаты. Спросите что-нибудь об этом — отвечу.');
}
export const assistantHello = () => ({
  ru: n => `Здравствуйте! Я ${n}, помощник LinguaHub. Подскажу по курсам, ценам, скидкам, оплате или играм.`,
  kk: n => `Сәлеметсіз бе! Мен ${n}, LinguaHub көмекшісімін. Курстар, бағалар, жеңілдіктер, төлем не ойындар туралы айтып беремін.`,
  en: n => `Hi! I'm ${n}, LinguaHub's assistant. Ask me about courses, prices, discounts, payment or games.`,
})[LANG](bot().name);

/* ---------------- Speaking ---------------- */
const TOPICS_RU = ['Знакомство', 'Путешествие', 'Еда и кафе', 'Работа и учёба', 'Хобби', 'Город'];
export const topics = () => TOPICS_RU.map(x => ({ id: x, label: t(x) }));
export async function speakingReply({ lang, level, topic, history }) {
  const L = langById(lang);
  const convo = history.slice(-12).map(m => (m.who === 'me' ? 'Ученик: ' : 'Собеседник: ') + m.text).join('\n');
  const prompt = `Ты — дружелюбный собеседник для разговорной практики на сайте LinguaHub. Язык практики: ${L.native} (${L.ru}). Уровень ученика: ${level}. Тема: ${topic}.
Правила: отвечай ТОЛЬКО на языке практики (${L.native}), короткими фразами уровня ${level} (1–3 предложения), задавай встречный вопрос, чтобы разговор шёл дальше. Если ученик просит перейти на язык, которого нет на сайте (на сайте только английский, казахский, русский, китайский, японский), вежливо откажись на языке практики. Не обсуждай темы вне языковой практики.
Если в последней фразе ученика есть ошибка в словах или грамматике, дай одну короткую дружелюбную подсказку — ТОЖЕ на языке практики (${L.native}), простыми словами уровня ${level}. Не придирайся к запятым, точкам и заглавным буквам: ученик говорит голосом.
Верни JSON: {"reply": "реплика на языке практики", "reading": "чтение латиницей для японского/китайского или пустая строка", "tip": "подсказка на языке практики или пустая строка"}.

Диалог:
${convo || '(разговор только начинается — поприветствуй и задай первый вопрос по теме)'}`;
  const r = await ask(prompt, { json: true });
  if (r && typeof r.reply === 'string') return { reply: r.reply, reading: String(r.reading || ''), tip: String(r.tip || ''), ai: true };
  return localSpeaking(lang, history);
}
const LOCAL_TALK = {
  en: ['Hi! Nice to meet you. Where are you from?', 'That sounds great! What do you like to do in your free time?', 'Interesting! Can you tell me more about it?', 'Do you prefer to travel or to stay at home?', 'What is your favourite food?', 'Thank you for the chat! Let’s talk again tomorrow.'],
  kk: ['Сәлеметсіз бе! Танысқаныма қуаныштымын. Сіз қайдансыз?', 'Тамаша! Бос уақытта не істегенді ұнатасыз?', 'Қызық екен! Толығырақ айтып беріңізші.', 'Саяхаттағанды ұнатасыз ба, әлде үйде болғанды ма?', 'Сіздің сүйікті тағамыңыз қандай?', 'Әңгімеңізге рахмет! Ертең тағы сөйлесейік.'],
  ru: ['Привет! Рад знакомству. Откуда вы?', 'Здорово! Чем вы любите заниматься в свободное время?', 'Интересно! Расскажите подробнее.', 'Вы больше любите путешествовать или отдыхать дома?', 'Какое ваше любимое блюдо?', 'Спасибо за разговор! Давайте поговорим завтра.'],
  zh: ['你好！很高兴认识你。你是哪里人？', '太好了！你空闲的时候喜欢做什么？', '很有意思！可以多说一点吗？', '你喜欢旅行还是待在家里？', '你最喜欢吃什么？', '谢谢你的聊天！明天再聊吧。'],
  ja: ['こんにちは！はじめまして。どちらから来ましたか？', 'いいですね！暇なときは何をするのが好きですか？', '面白いですね！もっと教えてください。', '旅行するのと家にいるのと、どちらが好きですか？', '好きな食べ物は何ですか？', '話してくれてありがとう！また明日話しましょう。'],
};
const LOCAL_READ = {
  zh: ['Nǐ hǎo! Hěn gāoxìng rènshi nǐ. Nǐ shì nǎlǐ rén?', 'Tài hǎo le! Nǐ kòngxián de shíhou xǐhuan zuò shénme?', 'Hěn yǒu yìsi! Kěyǐ duō shuō yìdiǎn ma?', 'Nǐ xǐhuan lǚxíng háishi dāi zài jiā lǐ?', 'Nǐ zuì xǐhuan chī shénme?', 'Xièxie nǐ de liáotiān! Míngtiān zài liáo ba.'],
  ja: ['Konnichiwa! Hajimemashite. Dochira kara kimashita ka?', 'Ii desu ne! Hima na toki wa nani o suru no ga suki desu ka?', 'Omoshiroi desu ne! Motto oshiete kudasai.', 'Ryokō suru no to ie ni iru no to, dochira ga suki desu ka?', 'Suki na tabemono wa nan desu ka?', 'Hanashite kurete arigatō! Mata ashita hanashimashō.'],
};
function localSpeaking(lang, history) {
  const turn = history.filter(m => m.who !== 'me').length;
  const list = LOCAL_TALK[lang];
  const i = Math.min(turn, list.length - 1);
  return { reply: list[i], reading: (LOCAL_READ[lang] || [])[i] || '', tip: '', ai: false };
}

/* Знаки препинания после диктовки: ИИ расставляет точки, запятые и вопросы, не меняя слов */
export async function punctuate(text, lang, { viaRu = false } = {}) {
  const src = String(text || '').trim();
  if (!src) return src;
  const L = langById(lang);
  const prompt = viaRu
    ? `Это расшифровка речи на казахском языке, сделанная распознавателем для русского языка: казахские слова могли записаться русскими буквами или с искажениями (например, «каласында» вместо «қаласында», «мен» верно, «окимыз» вместо «оқимыз»). Восстанови исходный казахский текст правильной казахской орфографией с буквами ә, ғ, қ, ң, ө, ұ, ү, һ, і, расставь знаки препинания и заглавные буквы. Не переводи на другой язык, не добавляй мыслей от себя, сохрани смысл и порядок слов. Если фраза явно произнесена по-русски, оставь её русской. Верни только текст без кавычек.\n\n${src}`
    : `Это расшифровка устной речи на языке ${L.native} (${L.ru}). Расставь знаки препинания и заглавные буквы так, как человек произнёс фразу (паузы, вопрос, восклицание). Не добавляй, не удаляй и не меняй слова, не переводи. Верни только исправленный текст без кавычек.\n\n${src}`;
  const r = await ask(prompt);
  if (r && r.length < src.length * 1.5 + 20) return r.replace(/^["«]|["»]$/g, '');
  return localPunct(src, lang);
}
const Q_RE = { en: /^(what|where|when|why|who|how|do|does|did|are|is|can|could|would|will)\b/i, ru: /^(что|где|когда|почему|зачем|кто|как|какой|какая|сколько|можно|ли)\b|\sли\b/i, kk: /\s(ба|бе|па|пе|ма|ме)$|^(не|қайда|қашан|неге|кім|қалай|қандай|қанша)\b/i };
export function localPunct(text, lang) {
  let s = text.trim().replace(/\s+/g, ' ');
  if (!s) return s;
  if (lang === 'ja' || lang === 'zh') return /[。！？.!?]$/.test(s) ? s : s + (/[吗呢か]$/.test(s) ? '？' : '。');
  s = s[0].toUpperCase() + s.slice(1);
  if (!/[.!?…]$/.test(s)) s += Q_RE[lang] && Q_RE[lang].test(s) ? '?' : '.';
  return s;
}

/* ---------------- Writing ---------------- */
const PROMPTS_RU = {
  A1: ['Расскажите о себе: имя, возраст, город, хобби.', 'Опишите свою комнату.'],
  A2: ['Как прошли ваши последние выходные?', 'Опишите любимое кафе.'],
  B1: ['Напишите письмо другу о путешествии.', 'Плюсы и минусы жизни в большом городе.'],
  B2: ['Нужно ли изучать несколько языков в школе? Аргументируйте.', 'Как технологии меняют учёбу?'],
  C1: ['Эссе: роль родного языка в глобальном мире.', 'Колонка для журнала: будущее профессий через 10 лет.'],
};
export const writingPrompts = level => PROMPTS_RU[level].map(x => ({ ru: x, label: t(x) }));
export async function writingCheck({ lang, level, task, text }) {
  const L = langById(lang);
  const prompt = `Ты — доброжелательный преподаватель языка ${L.native} (${L.ru}) на сайте LinguaHub. Проверь текст ученика уровня ${level}. Задание: «${task}».
Главное: слова, грамматика, связность и выполнение задания. Ищи ошибки в формах слов, порядке слов, выборе слов и временах.
Пунктуация, пробелы и заглавные буквы — мелочи: НЕ снижай за них оценку и уровень и НЕ выноси их отдельными пунктами. Просто молча исправь их в исправленном тексте. Только если весь текст совсем без точек и его трудно читать, добавь один общий пункт об этом.
Все объяснения (summary и why) пиши на языке ${L.native}, коротко и просто, на уровне ${level}, без терминов там, где можно без них. Если текст написан не на языке ${L.native}, верни score 0 и в summary попроси написать на нужном языке.
Оценка: 85–100 — мысль понятна и ошибок почти нет; 65–84 — есть ошибки, но всё понятно; ниже 65 — ошибки мешают понять текст или задание не выполнено.
Верни JSON: {"score": число 0-100, "level": "оценка уровня текста A1-C1", "summary": "1-2 предложения на языке ${L.native}: что хорошо и над чем поработать", "corrected": "исправленный текст целиком", "issues": [{"wrong": "фрагмент с ошибкой", "right": "как правильно", "why": "короткое объяснение на языке ${L.native}"}]} (не больше 8 пунктов в issues, только существенные ошибки).

Текст ученика:
"""${text.slice(0, 4000)}"""`;
  const r = await ask(prompt, { json: true });
  if (r && typeof r.corrected === 'string' && Array.isArray(r.issues)) {
    return { score: Math.max(0, Math.min(100, Number(r.score) || 0)), level: String(r.level || ''), summary: String(r.summary || ''), corrected: r.corrected, issues: r.issues.slice(0, 8).map(x => ({ wrong: String(x.wrong || ''), right: String(x.right || ''), why: String(x.why || '') })), ai: true };
  }
  return localWriting(lang, text);
}
/* Локальная проверка без ИИ: знаки и пробелы исправляются молча, отмечаются только частые ошибки английского */
const EN_FIX = [
  [/\bi\b/g, 'I', 'The word “I” is always written with a capital letter.'],
  [/\b(he|she|it) (go|do|have|like|want|play|live|work)\b/gi, null, 'After he / she / it, add -s to the verb in the present tense.'],
  [/\ba ([aeiou]\w*)/gi, null, 'Use “an” before a vowel sound.'],
  [/\bmore better\b/gi, 'better', '“Better” is already comparative — no “more”.'],
  [/\bi am agree\b/gi, 'I agree', '“Agree” is a verb, so no “am”.'],
  [/\bdon't has\b/gi, "doesn't have", 'With he / she / it use “doesn’t have”.'],
  [/\bwhen you will\b/gi, 'when you', 'After “when” about the future, use the present tense.'],
];
const LOCAL_NOTE = {
  en: 'This is a quick automatic check: it catches only a few common mistakes. A full review with explanations is done by the AI teacher on the published site.',
  kk: 'Бұл жылдам автоматты тексеру: ол тек жиі кездесетін қателерді табады. Толық талдауды сайттың жарияланған нұсқасындағы ЖИ-мұғалім жасайды.',
  ru: 'Это быстрая автоматическая проверка: она ловит только частые ошибки. Полный разбор с объяснениями делает ИИ-преподаватель в опубликованной версии сайта.',
};
function localWriting(lang, text) {
  const issues = [];
  let out = text.replace(/ {2,}/g, ' ').replace(/\s+([,.!?;:])/g, '$1');
  if (lang !== 'ja' && lang !== 'zh') out = out.replace(/(^|[.!?]\s+)(\p{Ll})/gu, (m, a, b) => a + b.toUpperCase());
  if (lang === 'en') for (const [re, fix, why] of EN_FIX) {
    out = out.replace(re, (m, g1) => {
      let right = fix;
      if (!right && /^(he|she|it)/i.test(m)) right = m.replace(/(\w+)$/, v => v === 'go' || v === 'do' ? v + 'es' : v === 'have' ? 'has' : v + 's');
      else if (!right) right = 'an ' + g1;
      if (right === m) return m;
      if (fix !== 'I') issues.push({ wrong: m, right, why });
      return right;
    });
  }
  if (!/[.!?。！？]\s*$/.test(out.trim())) out = out.trim() + (lang === 'ja' || lang === 'zh' ? '。' : '.');
  const words = text.trim().split(/\s+/).filter(Boolean).length;
  const score = Math.max(40, Math.min(96, 92 - issues.length * 6 + Math.min(words, 80) / 10));
  return { score: Math.round(score), level: '', summary: LOCAL_NOTE[lang] || LOCAL_NOTE[LANG] || LOCAL_NOTE.ru, corrected: out, issues: issues.slice(0, 8), ai: false };
}

/* ---------------- голос: озвучка и диктовка ---------------- */
let ttsRef, ttsLangs;
export async function speak(text, lang) {
  const L = langById(lang) || LANGS[0];
  text = String(text || '').trim();
  if (!text) return false;
  const tt = ttsRef === undefined ? (ttsRef = await cap('tts')) : ttsRef;
  if (tt) {
    /* Язык называем всегда: без него платформа угадывает язык по ходу текста и может перейти на английский.
       Казахского у платформы может не быть — тогда читаем русским произношением, оно ближе всего. */
    if (ttsLangs === undefined) ttsLangs = tt.languages ? await tt.languages().catch(() => null) : null;
    const known = c => !ttsLangs || ttsLangs.includes(c);
    const opts = { voice: 'buttery', rate: 1 };
    if (known(L.tts)) opts.language = L.tts;
    else if (L.id === 'kk' && known('ru')) opts.language = 'ru';
    try { await tt.speak(text, opts); return true; } catch (e) { if (e && e.code === 'not_granted') ttsRef = null; else return false; }
  }
  return webSpeak(text, L);
}

/* ---- голос браузера (Safari, телефоны, зрители публичной ссылки) ----
   В списке голосов macOS первыми по алфавиту идут шуточные («Albert» звучит хрипло, как простуженный),
   поэтому голос выбирается по оценке: живые и нейросетевые выше, шуточные и роботизированные исключены. */
const BAD_VOICE = /albert|bad news|bahh|bells|boing|bubbles|cellos|deranged|good news|hysterical|jester|organ|superstar|trinoids|whisper|wobble|zarvox|\bfred\b|junior|ralph|kathy|princess|grandma|grandpa|\beddy\b|\bflo\b|\breed\b|rocko|sandy|shelley|espeak/i;
const GOOD_VOICE = /natural|neural|premium|enhanced|siri|google|online|wavenet/i;
const NICE_VOICE = {
  en: /samantha|\bava\b|allison|susan|\bzoe\b|daniel|karen|moira|tessa|\baria\b|jenny|libby|sonia|\balex\b/i,
  ru: /milena|yuri|katya|svetlana|dariya|dmitry|irina|pavel/i,
  kk: /aigul|daulet/i,
  zh: /tingting|ting-ting|meijia|lili|xiaoxiao|yunxi|huihui|yaoyao|kangkang/i,
  ja: /kyoko|otoya|hattori|nanami|keita|ayumi|haruka|ichiro|o-ren/i,
};
const SPEECH = { en: 'en-US', ru: 'ru-RU', kk: 'kk-KZ', zh: 'zh-CN', ja: 'ja-JP' };
let voicesReady = null, voiceCache = {};
/* старый Safari не умеет addEventListener у speechSynthesis — тогда подписываемся через свойство */
function onVoices(fn) {
  try { speechSynthesis.addEventListener('voiceschanged', fn); }
  catch (e) { const prev = speechSynthesis.onvoiceschanged; speechSynthesis.onvoiceschanged = ev => { if (prev) prev(ev); fn(ev); }; }
}
function loadVoices() {
  if (voicesReady) return voicesReady;
  voicesReady = new Promise(res => {
    const have = () => speechSynthesis.getVoices();
    if (have().length) return res(have());
    let fired = false;
    const done = () => { if (!fired) { fired = true; res(have()); } };
    onVoices(done);
    setTimeout(done, 1500);
  });
  onVoices(() => { voiceCache = {}; });
  return voicesReady;
}
function pickVoice(voices, id) {
  if (id in voiceCache) return voiceCache[id];
  const want = SPEECH[id].toLowerCase(), base = want.slice(0, 2);
  let best = null, top = 0;
  for (const v of voices) {
    const vl = (v.lang || '').toLowerCase().replace('_', '-');
    if (!vl.startsWith(base) || BAD_VOICE.test(v.name)) continue;
    let s = 1;
    if (vl === want) s += 2;
    if (GOOD_VOICE.test(v.name)) s += 4;
    if (NICE_VOICE[id] && NICE_VOICE[id].test(v.name)) s += 3;
    if (id === 'zh' && /hk|tw|yue|cantonese/i.test(vl + v.name)) s -= 2;   // для путунхуа нужен материковый голос
    if (s > top) { top = s; best = v; }
  }
  return (voiceCache[id] = best);
}
/* казахский русским голосом: особые буквы заменяем ближайшими по звучанию, иначе голос их пропускает */
const KK_TO_RU = { ә: 'э', ғ: 'г', қ: 'к', ң: 'н', ө: 'ё', ұ: 'у', ү: 'ю', һ: 'х', і: 'и', Ә: 'Э', Ғ: 'Г', Қ: 'К', Ң: 'Н', Ө: 'Ё', Ұ: 'У', Ү: 'Ю', Һ: 'Х', І: 'И' };
/* длинный текст режем по предложениям: Chrome обрывает фразу длиннее ~15 секунд */
function chunks(text) {
  const parts = text.match(/[^.!?。！？…\n]+[.!?。！？…]*\s*/g) || [text];
  const out = [];
  for (const p of parts) {
    if (out.length && (out[out.length - 1] + p).length < 180) out[out.length - 1] += p;
    else out.push(p);
  }
  return out.map(s => s.trim()).filter(Boolean);
}
async function webSpeak(text, L) {
  if (!('speechSynthesis' in window)) return false;
  try {
    const voices = await loadVoices();
    let voice = pickVoice(voices, L.id), lang = SPEECH[L.id];
    if (!voice && L.id === 'kk') {
      voice = pickVoice(voices, 'ru');
      if (voice) { lang = 'ru-RU'; text = text.replace(/[әғқңөұүһіӘҒҚҢӨҰҮҺІ]/g, c => KK_TO_RU[c]); }
    }
    /* подходящего голоса нет — не даём системе читать текст чужим голосом */
    if (!voice && voices.length) return false;
    speechSynthesis.cancel();
    if (speechSynthesis.paused) speechSynthesis.resume();
    for (const part of chunks(text)) {
      const u = new SpeechSynthesisUtterance(part);
      u.lang = lang; u.rate = .95; u.pitch = 1;
      if (voice) u.voice = voice;
      speechSynthesis.speak(u);
    }
    return true;
  } catch (e) { return false; }
}
/* iPhone и Safari озвучивают только после касания: «будим» голос на первом нажатии,
   чтобы ответ собеседника в Speaking мог прозвучать сам, когда придёт */
if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
  const unlock = () => {
    removeEventListener('pointerdown', unlock, true); removeEventListener('keydown', unlock, true);
    try { const u = new SpeechSynthesisUtterance(' '); u.volume = 0; speechSynthesis.speak(u); } catch (e) { /* нет голоса — не страшно */ }
    loadVoices();
  };
  addEventListener('pointerdown', unlock, true); addEventListener('keydown', unlock, true);
}
export async function canSpeak() { return !!(await cap('tts')) || 'speechSynthesis' in window; }

/* Диктовка: возможность Claude `dictation` (с языком практики), иначе распознавание речи браузера */
export async function dictation() {
  const d = await cap('dictation');
  if (d) return { kind: 'claude', d };
  const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
  if (SR && window.top === window) return { kind: 'web', SR };
  return null;
}
export { sleep };
