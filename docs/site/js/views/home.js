/* Главная: призма, стена «DO IT», кольцо языков и лента возможностей — всё двигается мышью или пальцем */
import { $, $$, esc, icon, RM, clamp, dayIndex, keyToDate, toast, rng, fmtDate } from '../util.js';
import { LANGS, wordOfDay, langById, coursesOf, flag, CITY_PHOTO } from '../data.js';
import { t, nDays } from '../i18n.js';
import * as st from '../store.js';
import { mountStage } from '../stage.js';
import { speak } from '../ai.js';
import { app, scene, gate, celebrate } from '../app.js';

/* Плита языка: родное название сверху, флаг по центру */
/* Плита языка — премиум-карта: тёмный металл, фото столицы в стеклянном окне, тиснение, флаг-«чип» */
const CODE = { en: 'EN', kk: 'KZ', ru: 'RU', zh: 'ZH', ja: 'JA' };
export const slab = (l, extra = '') => `<div class="slab ${extra}" style="--sc:${l.color};--sc2:${l.color2}">
  <span class="city" aria-hidden="true"><img src="img/city-${l.id}.jpg" alt="" loading="lazy" decoding="async" draggable="false" style="object-position:${CITY_PHOTO[l.id].pos}"></span>
  <span class="stop"><span class="sname ${l.id === 'zh' || l.id === 'ja' ? 'cjk' : ''}">${esc(l.native)}</span><svg class="slogo" aria-hidden="true"><use href="#logo"/></svg></span>
  <span class="sbot"><span class="chipflag">${flag(l.id)}</span><span class="scode"><small>LANGUAGE PASS</small><b>${CODE[l.id]}</b></span></span></div>`;

/* Блик и фото слегка смещаются за курсором на любой карте вне кольца (в кольце — от угла поворота) */
document.addEventListener('pointermove', e => {
  const c = e.target.closest && e.target.closest('.slab');
  if (!c || c.closest('.ring')) return;
  const r = c.getBoundingClientRect();
  c.style.setProperty('--hx', ((e.clientX - r.left) / r.width).toFixed(3));
  c.style.setProperty('--hy', ((e.clientY - r.top) / r.height).toFixed(3));
}, { passive: true });

export function wotdCard() {
  const day = st.today();
  const w = wordOfDay(dayIndex(day));
  const L = langById(w.lang);
  const cjk = w.lang === 'ja' || w.lang === 'zh';
  const done = st.wordRemembered();
  return `<aside class="wotd glass" aria-label="${t('Слово дня')}">
    <div class="top"><span class="row" style="gap:6px"><i class="dot" style="background:${L.color}"></i>${t('Слово дня')} · ${esc(L.name)}</span><span>${fmtDate(keyToDate(day), { day: 'numeric', month: 'long' })}</span></div>
    <div class="word ${cjk ? 'cjk' : ''}" lang="${L.tts}">${esc(w.word)}</div>
    ${w.reading ? `<div class="reading">${esc(w.reading)}</div>` : ''}
    <div class="meaning">${esc(w.meaning)}</div>
    <div class="row" style="margin-top:4px">
      <button class="btn sm" type="button" data-say>${icon('volume')}${t('Послушать')}</button>
      <button class="btn sm ${done ? '' : 'primary'}" type="button" data-remember ${done ? 'disabled' : ''}>${icon('check')}${done ? t('Запомнено') : t('Запомнил')}</button>
    </div></aside>`;
}
export function bindWotd(root) {
  const w = wordOfDay(dayIndex(st.today()));
  const say = $('[data-say]', root), rem = $('[data-remember]', root);
  if (say) say.onclick = async () => { const ok = await speak(w.word, w.lang); if (!ok) toast(t('Озвучка недоступна в этом браузере'), 'info'); };
  if (rem) rem.onclick = () => gate(() => {
    const n = st.rememberWord();
    celebrate(n);
    toast(t('Слово сохранено на сегодня. Завтра будет новое!'));
    rem.disabled = true; rem.classList.remove('primary'); rem.innerHTML = icon('check') + t('Запомнено');
  }, t('чтобы отмечать слова дня'));
}

/* «DO IT» на языках мира: текст, подпись языка */
const DOIT = [
  ['DO IT', 'English'], ['ІСТЕ!', 'Қазақ тілі'], ['СДЕЛАЙ ЭТО', 'Русский'], ['去做吧', '中文'], ['やってみよう', '日本語'],
  ['¡HAZLO!', 'Español'], ['FAIS-LE', 'Français'], ['MACH ES', 'Deutsch'], ['FALLO', 'Italiano'], ['FAÇA ISSO', 'Português'],
  ['해봐!', '한국어'], ['افعلها', 'العربية'], ['कर दो', 'हिन्दी'], ['YAP ŞUNU', 'Türkçe'], ['QIL!', 'Oʻzbekcha'],
  ['ЖАСА!', 'Кыргызча'], ['ZRÓB TO', 'Polski'], ['DOE HET', 'Nederlands'], ['GÖR DET', 'Svenska'], ['ΚΑΝ’ ΤΟ', 'Ελληνικά'],
  ['עשה את זה', 'עברית'], ['ЗРОБИ ЦЕ', 'Українська'], ['LAKUKAN', 'Indonesia'], ['LÀM ĐI', 'Tiếng Việt'], ['ทำเลย', 'ไทย'],
  ['TEE SE', 'Suomi'], ['UDĚLEJ TO', 'Čeština'], ['CSINÁLD', 'Magyar'], ['انجامش بده', 'فارسی'], ['გააკეთე', 'ქართული'],
  ['ԱՐԱ՛', 'Հայերեն'], ['FANYA', 'Kiswahili'], ['GJØR DET', 'Norsk'], ['ET ONU', 'Azərbaycan'],
  ['GØR DET', 'Dansk'], ['FĂ-O', 'Română'], ['НАПРАВИ ГО', 'Български'], ['УРАДИ ТО', 'Српски'], ['UČINI TO', 'Hrvatski'],
  ['UROB TO', 'Slovenčina'], ['NAREDI TO', 'Slovenščina'], ['PADARYK TAI', 'Lietuvių'], ['DARI TO', 'Latviešu'], ['TEE SEDA', 'Eesti'],
  ['GERÐU ÞAÐ', 'Íslenska'], ['DÉAN É', 'Gaeilge'], ['GWNA FE', 'Cymraeg'], ['FES-HO', 'Català'], ['EGIN EZAZU', 'Euskara'],
  ['GAWIN MO', 'Filipino'], ['BUATLAH', 'Bahasa Melayu'], ['করে ফেলো', 'বাংলা'], ['کر ڈالو', 'اردو'], ['செய்', 'தமிழ்'],
  ['ХИЙ!', 'Монгол'], ['БИКУН!', 'Тоҷикӣ'], ['MUNY ET', 'Türkmen'], ['ЗРАБІ ГЭТА', 'Беларуская'], ['DOEN DIT', 'Afrikaans'],
  ['FARU ĜIN', 'Esperanto'], ['FAC ID', 'Latina'], ['MAHIA', 'Māori'], ['BËJE', 'Shqip'], ['ਕਰ ਦਿਓ', 'ਪੰਜਾਬੀ'],
];
const STK = ['#7d6bff', '#14b6f0', '#27cf86', '#ffb21e', '#ff4f6a', '#ff8a1f', '#f4f5fb', '#c39bff', '#0b0c14'];
const STK_INK = { '#ffb21e': '#2b1a00', '#27cf86': '#03241a', '#14b6f0': '#04202c', '#f4f5fb': '#0b0c14', '#c39bff': '#1b0b3a' };
const moved = {};   // куда пользователь перетащил стикеры (живёт до перезагрузки)
let topZ = 100;

const FEATURES = () => [
  { tag: t('Уроки'), c: 'var(--en)', title: t('Пять уроков на курс'), text: t('Короткие уроки с примерами, словами и озвучкой. Прогресс сохраняется, курс проходится в своём темпе.'), href: '#courses', cta: t('Выбрать курс'),
    pic: () => `<div class="stack" style="width:80%;transform:rotateX(16deg) rotateZ(-3deg)">${['Звуки и письмо', 'Знакомство и приветствия', 'Числа, дни и время'].map((x, i) => `<div class="panel" style="padding:12px 16px;display:flex;gap:10px;align-items:center"><span class="mini-slab" style="--sc:var(--en);width:34px;height:34px;font-size:15px;border-radius:10px">${i < 2 ? '✓' : i + 1}</span><b>${t(x)}</b></div>`).join('')}</div>` },
  { tag: 'Speaking', c: 'var(--kk)', title: t('Разговор с ИИ-собеседником'), text: t('Говорите голосом или пишите на любом из пяти языков. Собеседник отвечает по теме и мягко поправляет фразы.'), href: '#speaking', cta: t('Начать разговор'),
    pic: () => `<div class="wave" aria-hidden="true">${Array.from({ length: 14 }, (_, k) => `<i style="--k:${k}"></i>`).join('')}</div><span class="bubble" style="top:14%;left:8%">Сәлем! Қалың қалай?</span><span class="bubble" style="bottom:14%;right:8%">Жақсы, рахмет!</span>` },
  { tag: 'Writing', c: 'var(--ru)', title: t('Проверка текстов и эссе'), text: t('Пишите эссе или письмо — получите исправленную версию, оценку и объяснение каждой ошибки простыми словами.'), href: '#writing', cta: t('Проверить текст'),
    pic: () => `<div class="paper">Yesterday I <s>go</s> <ins>went</ins> to the museum. It was <s>more better</s> <ins>better</ins> than I expected, and I <s>am agree</s> <ins>agree</ins> it is the best in the city.</div>` },
  { tag: t('Игры'), c: 'var(--zh)', title: t('Пятибуквица и Молния'), text: t('Угадывайте слова за шесть попыток или переводите на скорость. Очки идут в таблицу лидеров недели и месяца.'), href: '#game', cta: t('Сыграть'),
    pic: () => `<div class="tiles" aria-hidden="true">${'SMILE'.split('').map((ch, i) => `<b class="${i === 0 || i === 3 ? 'g' : i === 1 ? 'y' : ''}">${ch}</b>`).join('')}${'LEARN'.split('').map(ch => `<b class="g">${ch}</b>`).join('')}</div>` },
  { tag: t('Сертификат'), c: 'var(--ja)', title: t('Сертификат выдаётся сам'), text: t('Имя для сертификата указывается при покупке. После пятого урока система выдаёт сертификат именно этого курса — в PNG и PDF.'), href: '#courses', cta: t('К курсам'),
    pic: () => `<div class="certmini"><div class="cm-band">CERTIFICATE</div><i class="cm-ring"></i><div class="cm-body"><span>THIS IS TO CERTIFY THAT</span><b>Aigerim Nurlanovna</b><span>Japanese A1 · Beginner</span></div></div>` },
];

export function renderHome(main) {
  const a = st.me();
  const sv = st.streakView(a);
  const narrow = innerWidth < 700;
  const r = rng('doit-wall');
  /* места по краям стены: центр с надписью DO IT свободен, стикеры не лежат друг на друге */
  const spots = [];
  const place = () => {
    let best = null, bestD = -1;
    for (let k = 0; k < 60; k++) {
      const x = narrow ? 20 + r() * 60 : 10 + r() * 80, y = 7 + r() * 86;
      if (narrow ? (y > 38 && y < 62) : (x > 25 && x < 75 && y > 37 && y < 63)) continue;
      const d = Math.min(99, ...spots.map(p => Math.hypot((p[0] - x) * 1.6, p[1] - y)));
      if (d > bestD) { bestD = d; best = [x, y]; }
    }
    spots.push(best);
    return best;
  };
  const stickers = (narrow ? DOIT.slice(0, 30) : DOIT).map((d, i) => {
    const col = STK[i % STK.length];
    const [x, y] = place();
    return { i, text: d[0], lang: d[1], col, ink: STK_INK[col] || '#fff', x, y, rot: (r() - .5) * 26, size: (i < 5 ? 1.02 : .62 + r() * .3) * (narrow ? .74 : 1), kind: i % 3 };
  });

  main.innerHTML = `
  <section class="hero" id="hero">
    <canvas id="stageCv" aria-hidden="true"></canvas>
    <div class="fallback-title" aria-hidden="true">LinguaHub</div>
    <div class="hero-ui">
      <div class="hero-copy">
        <h1>${t('Пять языков от A1 до C1 в одном аккаунте')}</h1>
        <p>${t('Английский, казахский, русский, китайский и японский. Уроки, разговор с ИИ, проверка текстов и игры со словами.')}</p>
        <div class="langline">${LANGS.map(l => `<a class="chip" href="#course-${l.id}" style="text-decoration:none">${flag(l.id, 'xs')}${esc(l.name)}</a>`).join('')}</div>
        <div class="row"><a class="btn primary lg" href="#courses">${t('Выбрать курс')} ${icon('arrow')}</a><a class="btn lg" href="#game">${t('Сыграть в слово')}</a></div>
      </div>
      ${wotdCard()}
    </div>
    <div class="scrollcue" aria-hidden="true"><i></i>${t('Листайте')}</div>
  </section>

  <section class="doit" id="doit" aria-label="Do it">
    <div class="doit-bg" aria-hidden="true"><i></i><i></i><i></i><i></i><i></i></div>
    <div class="doit-center">
      <span class="doit-word" aria-hidden="true">DO IT</span>
      <p class="doit-sub">${t('На любом языке мира. Начните сегодня — LinguaHub поможет с пятью из них.')}</p>
    </div>
    <div class="stickers" id="stickers">${stickers.map(s => `<div class="stk k${s.kind}" data-i="${s.i}" style="left:${s.x}%;top:${s.y}%;--r:${s.rot}deg;--s:${s.size};--sb:${s.col};--sf:${s.ink};--dx:${(moved[s.i] || [0, 0])[0]}px;--dy:${(moved[s.i] || [0, 0])[1]}px"><b>${esc(s.text)}</b><small>${esc(s.lang)}</small></div>`).join('')}</div>
  </section>

  <section class="ring-sec" id="ringSec" aria-label="${t('Языки')}">
    <div class="ring-info" id="ringInfo" aria-live="polite"></div>
    <div class="ring-side">
      <div class="ring-stage" id="ringStage" tabindex="0" aria-label="${esc(t('Карусель языков: перетащите мышью или нажимайте стрелки'))}">
        <div class="ring" id="ring">${LANGS.map((l, i) => `<a href="#course-${l.id}" style="--i:${i};--sc:${l.color};--sc2:${l.color2}" class="ring-link" draggable="false" aria-label="${esc(l.name)}"><span class="c3d">${Array.from({ length: 9 }, (_, k) => `<i class="dl" style="--z:${7 - k * 2}px"></i>`).join('')}<span class="bk" aria-hidden="true"><svg aria-hidden="true"><use href="#logo"/></svg>LinguaHub</span>${slab(l)}</span></a>`).join('')}</div>
      </div>
      <div class="drag-ctl"><button class="ibtn" type="button" id="ringPrev" aria-label="${t('Предыдущий язык')}">${icon('back')}</button><button class="ibtn" type="button" id="ringNext" aria-label="${t('Следующий язык')}">${icon('arrow')}</button></div>
    </div>
  </section>

  <section class="feat-sec" aria-label="${t('Возможности')}">
    <div class="hs-head wrap"><h2 class="h2" style="max-width:16ch">${t('Учитесь так, как удобно сегодня')}</h2>
      <div class="row"><button class="ibtn bord" type="button" id="hsPrev" aria-label="${t('Назад')}">${icon('back')}</button><button class="ibtn bord" type="button" id="hsNext" aria-label="${t('Вперёд')}">${icon('arrow')}</button></div></div>
    <div class="hs-view" id="hsView"><div class="hs-track">${FEATURES().map(f => `<article class="feat" style="--fc:${f.c}">
        <div class="fcopy"><div class="stack"><span class="tag">${f.tag}</span><h3>${f.title}</h3><p class="mut">${f.text}</p></div><a class="btn" href="${f.href}" draggable="false">${f.cta} ${icon('arrow')}</a></div>
        <div class="fpic">${f.pic()}</div></article>`).join('')}</div></div>
    <div class="wrap"><div class="hs-bar" aria-hidden="true"><i id="hsBar"></i></div></div>
  </section>

  <section class="band" style="padding:clamp(48px,7vw,110px) 0">
    <div class="wrap duo">
      <article class="panel stack">
        <div class="bigfire"><svg class="flame ${sv.lit ? '' : 'off'}" viewBox="0 0 24 24" aria-hidden="true"><use href="#i-flame"/></svg>
          <div class="stack" style="gap:8px"><span class="mut">${t('Ваш огонёк')}</span><b class="display" style="font-size:clamp(40px,5vw,64px);line-height:1">${nDays(sv.count)}</b>
          <p class="mut">${a ? (sv.lit ? t('Сегодня огонёк горит. Завтра будет +1.') : t('Огонёк серый: сделайте одно занятие сегодня, чтобы он загорелся.')) : t('Каждый день занятий — плюс один огонёк. Пропуск обнуляет серию, поэтому мы напоминаем.')}</p></div></div>
        <div class="row"><a class="btn primary" href="#game">${icon('bolt')}${t('Зажечь за минуту')}</a>${a ? '' : `<a class="btn" href="#auth">${t('Войти')}</a>`}</div>
      </article>
      <article class="panel stack" id="prizeCard">
        <span class="mut">${icon('trophy')} ${t('Таблица лидеров месяца')}</span>
        <h2 class="h2" style="font-size:clamp(26px,3vw,38px)">${t('Топ-3 игроков получают скидку на курсы')}</h2>
        <p class="mut">${t('Очки за игры копятся за неделю и за месяц. Промокод приходит лично во «Входящие» кабинета.')}</p>
        <div class="podium" aria-hidden="true"><div class="p2"><b>2</b>−20%</div><div class="p1"><b>1</b>−30%</div><div class="p3"><b>3</b>−10%</div></div>
        <a class="btn" href="#game" data-tab="leaders">${t('Смотреть таблицу')} ${icon('arrow')}</a>
      </article>
    </div>
  </section>

  <section class="cta-band wrap">
    <h2 class="h1">${t('Начните с A1 — первый урок уже ждёт')}</h2>
    <p class="lead">${t('Смотреть курсы можно без входа. Аккаунт понадобится, чтобы купить курс, играть на очки и заниматься с ИИ.')}</p>
    <div class="row" style="justify-content:center"><a class="btn primary lg" href="#courses">${t('Смотреть курсы')} ${icon('arrow')}</a>${a ? '' : `<a class="btn lg" href="#auth">${t('Создать аккаунт')}</a>`}</div>
  </section>`;

  bindWotd(main);

  /* призма реагирует на прокрутку героя */
  const hero = $('#hero');
  const stage = mountStage($('#stageCv'), { dark: document.documentElement.dataset.mode !== 'light', reduced: RM.matches, area: hero });
  if (!stage) hero.classList.add('no-gl');
  app.stage = stage;
  app.cleanup.push(() => { stage && stage.destroy(); app.stage = null; });
  scene(hero, (p, rc) => { stage && stage.setScroll(clamp(-rc.top / rc.height)); });

  bindStickers($('#stickers'));
  bindRing();
  bindTrack($('#hsView'));

  /* пьедестал поднимается при появлении */
  const pod = $$('#prizeCard .podium div');
  scene($('#prizeCard'), (p, rc) => { const pp = clamp((innerHeight - rc.top) / (innerHeight * .7)); pod.forEach((d, i) => d.style.setProperty('--pp', clamp(pp * 1.3 - [0.15, 0, 0.3][i]))); });
  $('[data-tab="leaders"]', main).onclick = () => { sessionStorage.setItem('lh.gameTab', 'leaders'); };
}

/* ---------- стикеры: зажать и перетащить ---------- */
function bindStickers(wall) {
  $$('.stk', wall).forEach(el => {
    el.onpointerdown = e => {
      if (e.button !== 0) return;
      e.preventDefault();
      el.setPointerCapture(e.pointerId);
      const i = el.dataset.i, [dx0, dy0] = moved[i] || [0, 0], sx = e.clientX, sy = e.clientY;
      el.style.zIndex = ++topZ;
      el.classList.add('grab');
      el.onpointermove = ev => {
        const dx = dx0 + ev.clientX - sx, dy = dy0 + ev.clientY - sy;
        moved[i] = [dx, dy];
        el.style.setProperty('--dx', dx + 'px'); el.style.setProperty('--dy', dy + 'px');
      };
      el.onpointerup = el.onpointercancel = () => {
        el.onpointermove = el.onpointerup = el.onpointercancel = null;
        el.classList.remove('grab');
        el.classList.remove('slap'); void el.offsetWidth; el.classList.add('slap');
      };
    };
  });
}

/* ---------- кольцо языков: тянуть мышью, стрелки, клавиатура ---------- */
function bindRing() {
  const stage = $('#ringStage'), ring = $('#ring'), info = $('#ringInfo'), sec = $('#ringSec');
  const links = $$('.ring-link', ring);
  let rot = 0, cur = -1, vel = 0, raf = 0, dragged = false;
  const N = LANGS.length, STEP = 360 / N;
  const idx = () => ((Math.round(-rot / STEP) % N) + N) % N;
  const showLang = i => {
    if (i === cur) return;
    cur = i;
    const l = LANGS[i];
    sec.style.setProperty('--c', l.color);
    info.innerHTML = `<span class="kick">${flag(l.id, 'xs')}${t('{a} из {b}', { a: i + 1, b: N })} · ${esc(l.native)}</span>
      <h2>${esc(l.name)}</h2><p class="lead">${esc(l.about)}</p>
      <div class="levels">${coursesOf(l.id).map(c => `<span class="chip">${c.level} · ${(c.price / 1000).toFixed(0)} 000 ₸</span>`).join('')}</div>
      <div class="row"><a class="btn primary" href="#course-${l.id}">${t('Смотреть курс')} ${icon('arrow')}</a><a class="btn" href="#courses">${t('Все языки')}</a></div>
      <div class="ring-progress" aria-hidden="true">${LANGS.map((_, k) => `<i class="${k === i ? 'on' : ''}"></i>`).join('')}</div>`;
  };
  const apply = () => {
    ring.style.setProperty('--rot', `${rot}deg`);
    const pos = -rot / STEP;
    links.forEach((ln, i) => {
      const sd = (((i - pos) % N) + N * 1.5) % N - N / 2, d = Math.abs(sd);
      ln.firstElementChild.classList.toggle('back', d > .9); ln.tabIndex = d < .5 ? 0 : -1;
      ln.querySelector('.slab').style.setProperty('--hx', Math.min(1, Math.max(0, .5 + sd * .45)).toFixed(3));   // блик и фото смещаются при повороте
    });
    showLang(idx());
  };
  /* плавный доезд до карточки: кубическое замедление, без рывков */
  const glide = target => {
    cancelAnimationFrame(raf);
    const from = rot, dist = target - from;
    if (RM.matches || Math.abs(dist) < .01) { rot = target; apply(); return; }
    const dur = Math.min(950, Math.max(420, Math.abs(dist) * 7)), t0 = performance.now();
    const tick = now => { const k = Math.min(1, (now - t0) / dur), e = 1 - Math.pow(1 - k, 3); rot = from + dist * e; apply(); if (k < 1) raf = requestAnimationFrame(tick); };
    raf = requestAnimationFrame(tick);
  };
  stage.onpointerdown = e => {
    if (e.button !== 0) return;
    cancelAnimationFrame(raf);
    const sx = e.clientX, r0 = rot; let lx = sx, lt = performance.now();
    dragged = false; vel = 0;
    stage.setPointerCapture(e.pointerId);
    stage.classList.add('grab');
    stage.onpointermove = ev => {
      const dx = ev.clientX - sx;
      if (Math.abs(dx) > 6) dragged = true;
      rot = r0 + dx * .3;
      const now = performance.now(), dt = Math.max(1, now - lt);
      vel = vel * .75 + ((ev.clientX - lx) * .3 / dt) * .25;   // сглаженная скорость, градусы в мс
      lx = ev.clientX; lt = now;
      apply();
    };
    stage.onpointerup = stage.onpointercancel = ev => {
      stage.onpointermove = stage.onpointerup = stage.onpointercancel = null;
      stage.classList.remove('grab');
      if (!dragged && ev.type === 'pointerup') {   // простой щелчок по карточке — открыть курс
        const el = document.elementFromPoint(ev.clientX, ev.clientY);
        const a = el && el.closest('.ring-link');
        if (a) { location.hash = a.getAttribute('href'); return; }
      }
      if (performance.now() - lt > 90) vel = 0;      // мышь остановили перед отпусканием — без броска
      const fling = Math.max(-STEP * 1.6, Math.min(STEP * 1.6, vel * 240));
      glide(Math.round((rot + fling) / STEP) * STEP);
    };
  };
  links.forEach(ln => ln.addEventListener('click', e => e.preventDefault()));
  const turn = d => glide(Math.round(rot / STEP) * STEP - d * STEP);
  $('#ringPrev').onclick = () => turn(-1);
  $('#ringNext').onclick = () => turn(1);
  stage.onkeydown = e => {
    if (e.key === 'ArrowRight') { e.preventDefault(); turn(1); }
    else if (e.key === 'ArrowLeft') { e.preventDefault(); turn(-1); }
    else if (e.key === 'Enter') location.hash = `#course-${LANGS[idx()].id}`;
  };
  app.cleanup.push(() => cancelAnimationFrame(raf));
  apply();
}

/* ---------- лента возможностей: тянуть мышью, отпустить — плавно доезжает до ближайшей карточки ---------- */
function bindTrack(view) {
  const bar = $('#hsBar');
  let raf = 0;
  const upd = () => { const max = view.scrollWidth - view.clientWidth; bar.style.width = (max > 0 ? 18 + 82 * view.scrollLeft / max : 100) + '%'; };
  view.addEventListener('scroll', upd, { passive: true });
  const stops = () => {
    const pad = parseFloat(getComputedStyle(view).paddingLeft) || 0, base = view.getBoundingClientRect().left - view.scrollLeft + pad;
    const max = view.scrollWidth - view.clientWidth;
    return $$('.feat', view).map(f => Math.min(max, Math.max(0, f.getBoundingClientRect().left - base)));
  };
  const nearest = x => stops().reduce((b, p) => Math.abs(p - x) < Math.abs(b - x) ? p : b, 0);
  const glide = to => {
    cancelAnimationFrame(raf);
    const from = view.scrollLeft, dist = to - from;
    if (RM.matches || Math.abs(dist) < 1) { view.scrollLeft = to; view.classList.remove('free'); return; }
    view.classList.add('free');
    const dur = Math.min(900, Math.max(380, Math.abs(dist) * .9)), t0 = performance.now();
    const tick = now => { const k = Math.min(1, (now - t0) / dur), e = 1 - Math.pow(1 - k, 3); view.scrollLeft = from + dist * e; if (k < 1) raf = requestAnimationFrame(tick); else view.classList.remove('free'); };
    raf = requestAnimationFrame(tick);
  };
  view.onpointerdown = e => {
    if (e.pointerType !== 'mouse' || e.button !== 0) return;   // пальцем лента листается сама
    cancelAnimationFrame(raf);
    const sx = e.clientX, s0 = view.scrollLeft; let lx = sx, lt = performance.now(), vel = 0, dragged = false;
    view.classList.add('grab', 'free');
    const move = ev => {
      const dx = ev.clientX - sx;
      if (Math.abs(dx) > 5) dragged = true;
      view.scrollLeft = s0 - dx;
      const now = performance.now(), dt = Math.max(1, now - lt);
      vel = vel * .75 + ((ev.clientX - lx) / dt) * .25;   // сглаженная скорость, пиксели в мс
      lx = ev.clientX; lt = now;
    };
    const up = () => {
      removeEventListener('pointermove', move); removeEventListener('pointerup', up);
      view.classList.remove('grab');
      if (dragged) { const stop = ev => { ev.preventDefault(); ev.stopPropagation(); }; view.addEventListener('click', stop, { capture: true, once: true }); setTimeout(() => view.removeEventListener('click', stop, { capture: true }), 50); }
      if (performance.now() - lt > 90) vel = 0;
      glide(nearest(view.scrollLeft - vel * 260));
    };
    addEventListener('pointermove', move); addEventListener('pointerup', up);
  };
  const by = d => {
    const ss = stops(), cur = ss.reduce((bi, p, i) => Math.abs(p - view.scrollLeft) < Math.abs(ss[bi] - view.scrollLeft) ? i : bi, 0);
    glide(ss[Math.max(0, Math.min(ss.length - 1, cur + d))]);
  };
  $('#hsPrev').onclick = () => by(-1);
  $('#hsNext').onclick = () => by(1);
  app.cleanup.push(() => cancelAnimationFrame(raf));
  upd();
}
