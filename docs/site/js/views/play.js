/* Игры: Пятибуквица (как Wordle), Молния (перевод на скорость по уровням), таблица лидеров */
import { $, $$, esc, icon, toast, modal, shuffle, pick, monthName } from '../util.js';
import { LANGS, LEVELS, W5, W5_TR, VOCAB, langById, TOP_PRIZE, meaning, flag } from '../data.js';
import { t, pl, LANG } from '../i18n.js';
import * as st from '../store.js';
import { app, gate, celebrate, avatar } from '../app.js';

let tab = 'wordle', wLang = 'en', qLang = 'ja', qLevel = 'A1', period = 'week';
const KB = {
  en: ['qwertyuiop', 'asdfghjkl', 'zxcvbnm'],
  ru: ['йцукенгшщзхъ', 'фывапролджэ', 'ячсмитьбю'],
  kk: ['әіңғүұқөһ', 'йцукенгшщзхъ', 'фывапролджэ', 'ячсмитьбю'],
};
const WIN_PTS = [120, 100, 80, 60, 40, 20];
const QUIZ_SEC = 40;

export function renderGame(main) {
  try { const s = sessionStorage.getItem('lh.gameTab'); if (s) { tab = s; sessionStorage.removeItem('lh.gameTab'); } } catch (e) {}
  const draw = () => {
    const a = st.me();
    main.innerHTML = `<section class="page"><div class="wrap stack" style="gap:22px">
      <div class="cat-head"><div class="stack" style="gap:10px"><h1 class="h1">${t('Игры')}</h1><p class="lead">${t('Устали от грамматики — сыграйте пару минут. Слова запоминаются сами, очки идут в таблицу лидеров, а огонёк загорается.')}</p></div>
        ${a ? `<div class="facts" style="min-width:min(100%,360px)"><div><span class="tiny">${t('Неделя')}</span><b class="num">${st.myPoints('week')}</b></div><div><span class="tiny">${t('Месяц')}</span><b class="num">${st.myPoints('month')}</b></div><div><span class="tiny">${t('Огонёк')}</span><b>${st.streakView(a).count}</b></div></div>` : ''}</div>
      <div class="seg" role="tablist" aria-label="${t('Раздел игр')}">${[['wordle', 'Пятибуквица'], ['quiz', 'Молния'], ['leaders', 'Таблица лидеров']].map(([id, x]) => `<button type="button" role="tab" aria-selected="${tab === id}" data-tab="${id}">${t(x)}</button>`).join('')}</div>
      <div id="gameBody"></div></div></section>`;
    $$('[data-tab]', main).forEach(b => b.onclick = () => { tab = b.dataset.tab; stopQuiz(); draw(); });
    const body = $('#gameBody');
    if (tab === 'wordle') wordle(body);
    else if (tab === 'quiz') quiz(body);
    else leaders(body);
  };
  draw();
  app.cleanup.push(stopQuiz, () => removeEventListener('keydown', wKey), () => removeEventListener('keydown', qKey));
}

/* ---------------- Пятибуквица ---------------- */
let W = null, wKey = () => {};
/* словарь допустимых слов из 5 букв (js/words5/*.js) грузится один раз, когда понадобится:
   попытка засчитывается, только если такое слово есть в словаре */
const DICT5 = {};
function dict5(lang) {
  if (!DICT5[lang]) DICT5[lang] = import(`../words5/${lang}.js`)
    .then(m => new Set(m.default.split(' ')))
    .catch(e => { delete DICT5[lang]; throw e; });
  return DICT5[lang];
}
function newWord() {
  const list = W5[wLang], seen = new Set(st.seenWords(wLang));
  const fresh = list.filter(([w]) => !seen.has(w));
  const [word, tr] = pick(fresh.length ? fresh : list);
  W = { lang: wLang, word, tr, rows: [], cur: '', over: false, win: false, keys: {} };
}
function score(guess, word) {
  const g = [...guess], w = [...word], res = Array(5).fill('x'), left = {};
  g.forEach((ch, i) => { if (ch === w[i]) res[i] = 'g'; else left[w[i]] = (left[w[i]] || 0) + 1; });
  g.forEach((ch, i) => { if (res[i] !== 'g' && left[ch] > 0) { res[i] = 'y'; left[ch]--; } });
  return res;
}
function wordle(body) {
  if (!W || W.lang !== wLang) newWord();
  dict5(wLang).catch(() => {});   // заранее, чтобы первая попытка не ждала загрузки
  const L = langById(wLang);
  const paint = (shakeRow = -1, revealRow = -1) => {
    const rows = [];
    for (let r = 0; r < 6; r++) {
      const done = W.rows[r], txt = done ? done.g : r === W.rows.length ? W.cur : '';
      rows.push(`<div class="r ${r === shakeRow ? 'shake' : ''}" role="row" aria-label="${t('Попытка {n}', { n: r + 1 })}">${Array.from({ length: 5 }, (_, i) => {
        const ch = [...txt][i] || '', cls = done ? done.s[i] : ch ? 'fill' : '';
        const lbl = ch ? `${ch}${done ? { g: t(', на месте'), y: t(', есть в слове'), x: t(', нет в слове') }[done.s[i]] : ''}` : t('пусто');
        return `<div class="cell ${cls}" role="gridcell" aria-label="${esc(lbl)}" style="--k:${r === revealRow ? i : 0}">${esc(ch)}</div>`;
      }).join('')}</div>`);
    }
    const last = KB[wLang].length - 1;
    body.innerHTML = `<div class="two wgame">
      <section class="panel stack">
        <div class="row between"><div class="seg" role="tablist" aria-label="${t('Язык')}">${['en', 'ru', 'kk'].map(id => `<button type="button" role="tab" aria-selected="${wLang === id}" data-wl="${id}">${esc(langById(id).name)}</button>`).join('')}</div>
          <button class="btn sm" type="button" id="wNew" title="${esc(t('Новое слово, попытки обнуляются'))}">${icon('refresh')}${t('Заново')}</button></div>
        <div class="board" role="grid" aria-label="${t('Поле Пятибуквицы')}">${rows.join('')}</div>
        <div id="wMsg" aria-live="polite" style="text-align:center;min-height:28px"></div>
        <div class="kb" aria-label="${t('Клавиатура')}">${KB[wLang].map((row, i) => `<div class="kr">${i === last ? `<button type="button" class="wide" data-k="enter" aria-label="Enter">Enter</button>` : ''}${[...row].map(ch => `<button type="button" data-k="${ch}" class="${W.keys[ch] || ''}" aria-label="${ch}">${ch}</button>`).join('')}${i === last ? `<button type="button" class="wide" data-k="back" aria-label="${t('Стереть')}">⌫</button>` : ''}</div>`).join('')}</div>
      </section>
      <aside class="panel stack">
        <h2 class="h3">${t('Как играть')}</h2>
        <p class="mut small">${t('Угадайте слово из 5 букв на языке «{l}» за 6 попыток. После каждой попытки клетки подскажут:', { l: L.name })}</p>
        <div class="stack" style="gap:8px"><span class="row small"><span class="cell g" style="width:34px;font-size:16px">A</span> ${t('буква на своём месте')}</span><span class="row small"><span class="cell y" style="width:34px;font-size:16px">B</span> ${t('буква есть, но в другом месте')}</span><span class="row small"><span class="cell x" style="width:34px;font-size:16px">C</span> ${t('буквы нет в слове')}</span></div>
        <p class="mut small">${t('Очки за победу: с 1-й попытки {a}, со 2-й {b} … с 6-й {c}. В словаре {n} слов, недавние не повторяются. После игры вы узнаёте перевод.', { a: WIN_PTS[0], b: WIN_PTS[1], c: WIN_PTS[5], n: W5[wLang].length })}</p>
        ${st.me() ? '' : `<p class="small">${t('Чтобы очки попали в таблицу лидеров,')} <a href="#auth">${t('войдите')}</a>.</p>`}
      </aside></div>`;
    $$('[data-wl]', body).forEach(b => b.onclick = () => { wLang = b.dataset.wl; newWord(); dict5(wLang).catch(() => {}); paint(); });
    $('#wNew', body).onclick = () => { newWord(); paint(); };
    $$('[data-k]', body).forEach(b => b.onclick = () => press(b.dataset.k));
    if (W.over) finishMsg();
  };
  const msg = (x, cls = '') => { const m = $('#wMsg', body); if (m) m.innerHTML = x ? `<span class="${cls}">${x}</span>` : ''; };
  const trLabel = () => { const lg = W5_TR[W.lang]; return lg === LANG ? t('перевод') : `${t('перевод')} (${lg.toUpperCase()})`; };
  const finishMsg = () => msg(`${W.win ? `<b>${t('Угадали!')}</b> +${W.pts} ${pl(W.pts, 'point')}` : `<b>${t('Слово')}: ${esc(W.word)}</b>`} · ${trLabel()}: <b>${esc(W.tr)}</b>`);
  const press = k => {
    if (W.over || W.checking) return;
    if (k === 'back') { W.cur = [...W.cur].slice(0, -1).join(''); paint(); return; }
    if (k === 'enter') {
      if ([...W.cur].length < 5) { paint(W.rows.length); msg(t('Нужно 5 букв'), 'mut'); return; }
      if (!st.me()) { gate(() => {}, t('чтобы играть на очки')); return; }
      const game = W;
      game.checking = true;
      dict5(game.lang).then(words => {
        game.checking = false;
        // пока грузился словарь, начали другую игру или страницу перерисовали — попытку не засчитываем
        if (W !== game || !body.isConnected) return;
        if (!words.has(W.cur)) { paint(W.rows.length); msg(t('Такого слова нет в словаре'), 'err-text'); return; }
        commit();
      }, () => {
        game.checking = false;
        if (W === game && body.isConnected) msg(t('Словарь не загрузился — обновите страницу'), 'err-text');
      });
      return;
    }
    if ([...W.cur].length < 5 && KB[wLang].join('').includes(k)) { W.cur += k; paint(); }
  };
  const commit = () => {
    const s = score(W.cur, W.word);
    W.rows.push({ g: W.cur, s });
    [...W.cur].forEach((ch, i) => { const v = s[i], prev = W.keys[ch]; if (v === 'g' || (v === 'y' && prev !== 'g') || (!prev)) W.keys[ch] = v; });
    const row = W.rows.length - 1;
    if (W.cur === W.word) { W.over = W.win = true; W.pts = WIN_PTS[row]; }
    else if (W.rows.length === 6) W.over = true;
    W.cur = '';
    paint(-1, row);
    if (W.over) {
      st.markSeen(W.lang, W.word);
      if (W.win) st.addPoints(W.pts);
      celebrate(st.activity());
      setTimeout(finishMsg, 700);
    }
  };
  removeEventListener('keydown', wKey);
  wKey = e => {
    if (tab !== 'wordle' || e.ctrlKey || e.metaKey || e.altKey || document.querySelector('.mback') || /INPUT|TEXTAREA/.test(document.activeElement.tagName)) return;
    if (e.key === 'Enter') { e.preventDefault(); press('enter'); }
    else if (e.key === 'Backspace') press('back');
    else if ([...e.key].length === 1) { const k = e.key.toLowerCase(); if (KB[wLang].join('').includes(k)) press(k); }
  };
  addEventListener('keydown', wKey);
  paint();
}

/* ---------------- Молния: 40 секунд, слова выбранного уровня ---------------- */
let Q = null, qTimer = 0, qKey = () => {};
/* текущий экран игры: после смены языка или вкладки страница рисуется заново,
   и таймер с отложенными ответами должны обращаться уже к новому экрану */
let qView = null;
function stopQuiz() { clearInterval(qTimer); qTimer = 0; }
/* Вопрос хранит записи словаря, а не готовый текст: перевод вариантов берётся
   на языке интерфейса в момент показа, поэтому при смене языка варианты переводятся сразу.
   Если язык игры совпадает с языком интерфейса, meaning() даёт русский перевод (для русских слов — английский). */
function question(lang, level, prev) {
  const list = VOCAB[lang][level];
  let e = pick(list);
  if (prev && e.w === prev && list.length > 1) e = pick(list.filter(x => x.w !== prev));
  const m = meaning(e, lang), seen = new Set([m]);
  const others = shuffle(list.filter(x => x !== e)).filter(x => { const v = meaning(x, lang); if (seen.has(v)) return false; seen.add(v); return true; }).slice(0, 3);
  return { e, opts: shuffle([e, ...others]) };
}
function quiz(body) {
  const L = langById(qLang);
  const intro = () => {
    body.innerHTML = `<section class="panel quiz">
      <div class="seg" role="tablist" aria-label="${t('Язык')}">${LANGS.map(l => `<button type="button" role="tab" aria-selected="${qLang === l.id}" data-ql="${l.id}">${esc(l.name)}</button>`).join('')}</div>
      <div class="seg" role="tablist" aria-label="${t('Уровень')}">${LEVELS.map(l => `<button type="button" role="tab" aria-selected="${qLevel === l.id}" data-qv="${l.id}" title="${esc(l.name)}">${l.id}</button>`).join('')}</div>
      <span class="quiz-flag">${flag(L.id)}</span>
      <h2 class="h2">${t('Молния')} · ${esc(L.name)} ${qLevel}</h2>
      <p class="mut" style="max-width:54ch">${t('{s} секунд на всю игру: выбирайте перевод слова уровня {lv}. +10 за верный ответ и +5 за каждые три подряд. Можно нажимать клавиши 1–4.', { s: QUIZ_SEC, lv: qLevel })}</p>
      <button class="btn primary lg" type="button" id="qGo">${icon('bolt')}${t('Старт')}</button>
      ${st.me() ? '' : `<p class="small">${t('Нужен вход, чтобы очки попали в таблицу лидеров.')}</p>`}</section>`;
    $$('[data-ql]', body).forEach(b => b.onclick = () => { qLang = b.dataset.ql; quiz(body); });
    $$('[data-qv]', body).forEach(b => b.onclick = () => { qLevel = b.dataset.qv; quiz(body); });
    $('#qGo', body).onclick = () => gate(start, t('чтобы играть на очки'));
  };
  const run = () => {
    stopQuiz();
    qTimer = setInterval(() => {
      if (!Q) return stopQuiz();
      Q.left--;
      const tm = $('#qTime');
      if (tm) { tm.style.width = (Q.left / QUIZ_SEC * 100) + '%'; $('#qSec').textContent = Q.left; }
      if (Q.left <= 0) qView.end();
    }, 1000);
  };
  const start = () => {
    Q = { lang: qLang, level: qLevel, left: QUIZ_SEC, pts: 0, combo: 0, right: 0, total: 0, q: question(qLang, qLevel), lock: false };
    run();
    paint();
  };
  /* «Назад»: игра прерывается, очки за неё не начисляются, снова выбор языка и уровня */
  const back = () => { stopQuiz(); Q = null; intro(); };
  const label = x => meaning(x, Q.lang);
  const paint = () => {
    const c = Q.lang === 'ja' || Q.lang === 'zh';
    body.innerHTML = `<section class="panel quiz" aria-live="polite">
      <div class="row between" style="width:min(100%,560px)"><span class="chip">${icon('clock')} <span id="qSec">${Q.left}</span> ${t('с')}</span><span class="chip">${Q.level}</span><span class="chip">${icon('bolt')} ${Q.pts} ${pl(Q.pts, 'point')}${Q.combo >= 2 ? ` · ${t('серия')} ${Q.combo}` : ''}</span></div>
      <div class="timer" aria-hidden="true"><i id="qTime" style="width:${Q.left / QUIZ_SEC * 100}%"></i></div>
      <div class="qword ${c ? 'cjk' : ''}" lang="${langById(Q.lang).tts}">${esc(Q.q.e.w)}</div>
      ${Q.q.e.r ? `<div class="mut">${esc(Q.q.e.r)}</div>` : ''}
      <div class="opts">${Q.q.opts.map((o, i) => `<button type="button" data-o="${i}"><span class="tiny">${i + 1}</span> ${esc(label(o))}</button>`).join('')}</div>
      <div class="row quiz-ctl"><button class="btn sm" type="button" id="qBack">${icon('back')}${t('Назад')}</button><button class="btn sm" type="button" id="qRestart" title="${esc(t('Новая игра: время и очки обнуляются'))}">${icon('refresh')}${t('Заново')}</button></div></section>`;
    $$('[data-o]', body).forEach(b => b.onclick = () => answer(Number(b.dataset.o)));
    $('#qBack', body).onclick = back;
    $('#qRestart', body).onclick = start;
  };
  const answer = i => {
    if (!Q || Q.lock || Q.left <= 0) return;
    Q.lock = true; Q.total++;
    const right = Q.q.opts.findIndex(o => o === Q.q.e);
    // после смены языка у двух вариантов может совпасть перевод — такой ответ тоже верный
    const ok = i === right || label(Q.q.opts[i]) === label(Q.q.e);
    const btns = $$('[data-o]', body);
    btns[i].classList.add(ok ? 'ok' : 'bad');
    if (!ok) btns[right].classList.add('ok');
    if (ok) { Q.right++; Q.combo++; Q.pts += 10 + (Q.combo % 3 === 0 ? 5 : 0); } else Q.combo = 0;
    const game = Q;
    setTimeout(() => {
      if (Q !== game || Q.left <= 0) return;   // игру уже закончили, прервали или начали заново
      Q.q = question(Q.lang, Q.level, Q.q.e.w); Q.lock = false; qView.paint();
    }, ok ? 350 : 900);
  };
  const end = () => {
    stopQuiz();
    const r = Q; Q = null;
    if (!r) return;
    if (r.pts > 0) st.addPoints(r.pts);
    celebrate(st.activity());
    body.innerHTML = `<section class="panel quiz"><h2 class="h2">${t('Время вышло!')}</h2>
      <p class="lead">${t('Верно {a} из {b}. Вы заработали {p}.', { a: r.right, b: r.total, p: `<b style="color:var(--ink)">${r.pts}</b> ${pl(r.pts, 'point')}` })}</p>
      <div class="row" style="justify-content:center"><button class="btn primary" type="button" id="qAgain">${icon('refresh')}${t('Ещё раз')}</button><button class="btn" type="button" id="qBack">${icon('back')}${t('Назад')}</button><button class="btn" type="button" id="qLb">${icon('trophy')}${t('Таблица лидеров')}</button></div></section>`;
    $('#qAgain', body).onclick = () => gate(start);
    $('#qBack', body).onclick = back;
    $('#qLb', body).onclick = () => { tab = 'leaders'; renderGame(document.querySelector('#main')); };
  };
  qView = { paint, end };
  removeEventListener('keydown', qKey);
  qKey = e => { if (Q && tab === 'quiz' && !document.querySelector('.mback') && /^[1-4]$/.test(e.key)) answer(Number(e.key) - 1); };
  addEventListener('keydown', qKey);
  /* вернулись к начатой игре (сменили язык сайта или вкладку): продолжаем с того же места */
  if (Q && Q.left > 0) { run(); paint(); } else intro();
}

/* ---------------- таблица лидеров ---------------- */
function leaders(body) {
  const paint = () => {
    const { id, rows } = st.leaderboard(period);
    const top = rows.slice(0, 10), mine = rows.find(r => r.me);
    const label = period === 'week' ? t('неделя {n}', { n: id.split('-W')[1] }) : monthName(id);
    body.innerHTML = `<div class="two">
      <section class="panel stack">
        <div class="row between"><div class="seg" role="tablist" aria-label="${t('Период')}">${[['week', 'Неделя'], ['month', 'Месяц']].map(([p, x]) => `<button type="button" role="tab" aria-selected="${period === p}" data-p="${p}">${t(x)}</button>`).join('')}</div><span class="mut small">${t('Топ-10')} · ${esc(label)}</span></div>
        <div style="overflow-x:auto"><table class="lb"><thead><tr><th>#</th><th>${t('Игрок')}</th><th class="r">${t('Очки')}</th></tr></thead><tbody>
          ${top.map(r => `<tr class="${r.me ? 'me' : ''}"><td class="place">${r.place}</td><td><span class="row" style="gap:8px;flex-wrap:nowrap">${r.me ? avatar(st.me()) : ''}<span>${esc(r.nick)}</span>${r.me ? `<span class="tiny">${t('вы')}</span>` : ''}${period === 'month' && r.place <= 3 ? `<span class="prize">−${TOP_PRIZE[r.place]}%</span>` : ''}</span></td><td class="r num">${r.pts}</td></tr>`).join('')}
          ${mine && mine.place > 10 ? `<tr><td colspan="3" class="tiny">…</td></tr><tr class="me"><td class="place">${mine.place}</td><td>${esc(mine.nick)} <span class="tiny">${t('вы')}</span></td><td class="r num">${mine.pts}</td></tr>` : ''}
        </tbody></table></div>
        <p class="tiny">${t('Часть игроков в таблице — демонстрационные соперники учебной версии.')}${st.dbState.shared ? ' ' + t('Остальные — настоящие игроки этого сайта.') : ''}</p>
      </section>
      <aside class="panel stack">
        <h2 class="h3">${icon('trophy')} ${t('Призы месяца')}</h2>
        <div class="podium"><div class="p2" style="--pp:1"><b>2</b>−20%</div><div class="p1" style="--pp:1"><b>1</b>−30%</div><div class="p3" style="--pp:1"><b>3</b>−10%</div></div>
        <p class="mut small">${t('Итоги подводятся автоматически при первом входе в новом месяце. Топ-1 получает промокод −30%, топ-2 −20%, топ-3 −10% — лично во «Входящие» кабинета. Остальным места в топе сообщения не приходят.')}</p>
        ${st.me() ? `<p class="small">${t('Вы сейчас на {p} месте за месяц.', { p: `<b>${mine ? mine.place : '—'}</b>` })}</p><button class="btn" type="button" id="award">${t('Подвести итоги месяца сейчас (демо)')}</button>` : `<a class="btn primary" href="#auth">${t('Войти и участвовать')}</a>`}
      </aside></div>`;
    $$('[data-p]', body).forEach(b => b.onclick = () => { period = b.dataset.p; paint(); });
    const aw = $('#award', body);
    if (aw) aw.onclick = () => {
      const r = st.demoAwardNow();
      if (r && r.code) modal({ title: t('Вы {p}-е место!', { p: r.place }), body: `<p class="lead">${t('Личный промокод {c} на −{pct}% уже во «Входящих» кабинета. Действует 30 дней.', { c: `<b>${esc(r.code)}</b>`, pct: r.pct })}</p><div class="row end"><a class="btn primary" href="#cabinet">${t('В кабинет')}</a></div>` });
      else if (r && r.place) toast(t('Вы на {p} месте. Промокоды получают только топ-3 — сыграйте ещё!', { p: r.place }), 'info');
      else toast(t('Итоги этого месяца уже подведены'), 'info');
    };
  };
  paint();
  st.loadShared().then(() => { if (tab === 'leaders' && body.isConnected) paint(); });
}
