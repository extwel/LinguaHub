/* Вход, личный кабинет, корзина, оформление и оплата (демо), обучение, сертификат */
import { $, $$, esc, icon, money, toast, modal, ask, copy, fmtDate, sleep, monthName } from '../util.js';
import { LANGS, langById, courseById, lessonWords, flag } from '../data.js';
import { t, nDays } from '../i18n.js';
import * as st from '../store.js';
import { slab } from './home.js';
import { app, go, afterLogin, avatar, celebrate } from '../app.js';
import { speak } from '../ai.js';
import { drawCert, saveCert, downloadsAvailable } from '../cert.js';
import { adminPanel } from './admin.js';

const cjk = id => id === 'ja' || id === 'zh';
const mini = c => { const l = langById(c.lang); return `<span class="mini-slab flagged" style="--sc:${l.color};--sink:${l.ink}" aria-hidden="true">${flag(l.id)}</span>`; };
const demoNote = text => `<div class="demo-note">${icon('info')}<span>${text}</span></div>`;
const fail = (el, e) => { el.textContent = e.message || String(e); };

/* ===================== вход ===================== */
let authMode = 'login', authTab = 'email';
export function renderAuth(main) {
  if (st.me()) { afterLogin(); return; }
  const p = app.pending;
  const draw = () => {
    const reg = authMode === 'register';
    main.innerHTML = `<section class="auth">
      <div class="auth-art" aria-hidden="true">${LANGS.map((l, i) => `<div class="float" style="--i:${i};left:${[12, 52, 28, 64, 8][i]}%;top:${[14, 18, 46, 56, 70][i]}%">${slab(l)}</div>`).join('')}</div>
      <div class="auth-side">
        <a class="back" href="#home">${icon('back')}${t('На главную')}</a>
        <div class="stack" style="gap:8px"><h1 class="h2">${reg ? t('Регистрация') : t('Вход в LinguaHub')}</h1>
          ${p && p.label ? `<p class="mut">${t('Войдите или создайте аккаунт, {why}.', { why: esc(p.label) })}</p>` : `<p class="mut">${reg ? t('Аккаунт нужен для покупки курсов, игр на очки и занятий с ИИ.') : t('С возвращением! Выберите удобный способ входа.')}</p>`}</div>
        <div class="seg" role="tablist" aria-label="${t('Способ входа')}"><button type="button" role="tab" aria-selected="${authTab === 'email'}" data-t="email">${icon('mail')} ${t('Почта')}</button><button type="button" role="tab" aria-selected="${authTab === 'phone'}" data-t="phone">${icon('phone')} ${t('Телефон')}</button></div>
        <form class="stack" id="authForm" novalidate>${authTab === 'email' ? `
          <label class="field"><span>${t('Почта')}</span><input class="input" id="aEmail" type="email" autocomplete="email" placeholder="name@mail.kz" required></label>
          <label class="field"><span>${t('Пароль')}</span><input class="input" id="aPass" type="password" autocomplete="${reg ? 'new-password' : 'current-password'}" placeholder="${reg ? t('Минимум 6 символов') : t('Ваш пароль')}" required></label>
          ${reg ? `<label class="field"><span>${t('Ник')}</span><input class="input" id="aNick" autocomplete="username" placeholder="${t('Например, aru_kz')}" required><span class="hint">${t('Виден в таблице лидеров. Сменить можно раз в 7 дней.')}</span></label>` : ''}
          <p class="err-text" id="aErr" role="alert"></p>
          <button class="btn primary lg block" type="submit">${reg ? t('Создать аккаунт') : t('Войти')}</button>
          ${reg ? '' : `<button class="linkbtn" type="button" id="forgot">${t('Забыли пароль?')}</button>`}` : `
          <label class="field"><span>${t('Номер телефона')}</span><input class="input" id="aPhone" type="tel" autocomplete="tel" placeholder="+7 700 000 00 00" required></label>
          <div id="codeArea" hidden class="stack">
            <label class="field"><span>${t('Код из SMS')}</span><input class="input" id="aCode" inputmode="numeric" maxlength="4" autocomplete="one-time-code" placeholder="${t('4 цифры')}"></label>
            <label class="field" id="nickRow" hidden><span>${t('Ник')}</span><input class="input" id="aNick2" placeholder="${t('Например, dauren07')}"><span class="hint">${t('Номер новый — придумайте ник для таблицы лидеров.')}</span></label>
          </div>
          <p class="err-text" id="aErr" role="alert"></p>
          <button class="btn primary lg block" type="submit" id="phoneBtn">${t('Получить код')}</button>`}
        </form>
        <div class="or">${t('или')}</div>
        <button class="btn lg block gbtn" type="button" id="gBtn"><span class="g" aria-hidden="true">G</span>${t('Продолжить с Google')}</button>
        <p class="small" style="text-align:center">${reg ? t('Уже есть аккаунт?') : t('Нет аккаунта?')} <button class="linkbtn" type="button" id="swap">${reg ? t('Войти') : t('Зарегистрироваться')}</button></p>
        ${demoNote(st.cloud.kind === 'local' ? t('Учебная версия: SMS и письма не отправляются — код подтверждения показывается на экране. Пароль хранится только в этом браузере в виде хеша.') : t('Аккаунт сохраняется в базе пользователей LinguaHub. Пароль хранится как хеш bcrypt — его не видят даже администраторы. SMS учебные: код показывается на экране.'))}
      </div></section>`;
    $$('[data-t]', main).forEach(b => b.onclick = () => { authTab = b.dataset.t; draw(); });
    $('#swap').onclick = () => { authMode = reg ? 'login' : 'register'; draw(); };
    $('#gBtn').onclick = googleFlow;
    const err = $('#aErr');
    if (authTab === 'email') {
      $('#forgot') && ($('#forgot').onclick = forgotFlow);
      $('#authForm').onsubmit = async e => {
        e.preventDefault(); err.textContent = '';
        await busy(e.submitter || $('#authForm button[type=submit]'), async () => {
          try {
            if (reg) await st.registerEmail($('#aEmail').value, $('#aPass').value, $('#aNick').value);
            else await st.loginEmail($('#aEmail').value, $('#aPass').value);
            toast(t('Добро пожаловать, {n}!', { n: st.me().nick })); afterLogin();
          } catch (x) { fail(err, x); }
        });
      };
    } else {
      let phone = null;
      $('#authForm').onsubmit = async e => {
        e.preventDefault(); err.textContent = '';
        try {
          if (!phone) {
            phone = st.normPhone($('#aPhone').value);
            if (!phone) { phone = null; throw new Error(t('Номер в формате +7 7XX XXX XX XX')); }
            const code = st.requestCode(phone);
            $('#codeArea').hidden = false; $('#nickRow').hidden = st.phoneExists(phone);
            $('#aPhone').readOnly = true;
            $('#phoneBtn').textContent = t('Войти');
            toast(t('Демо-SMS на {p}: код {c}', { p: st.prettyPhone(phone), c: code }), 'info', 9000);
            $('#aCode').focus();
            return;
          }
          await busy($('#phoneBtn'), () => st.loginPhone(phone, $('#aCode').value, $('#aNick2').value));
          toast(t('Добро пожаловать, {n}!', { n: st.me().nick })); afterLogin();
        } catch (x) { fail(err, x); }
      };
    }
  };
  draw();
}
function googleFlow() {
  modal({
    title: t('Вход через Google'), body: `${demoNote(t('Демо-вход: настоящая авторизация Google требует сервера. Здесь достаточно адреса Gmail, пароль не нужен и не запрашивается.'))}
      <form class="stack" id="gForm" novalidate>
        <label class="field"><span>${t('Адрес Gmail')}</span><input class="input" id="gMail" type="email" placeholder="name@gmail.com" autocomplete="email"></label>
        <label class="field" id="gNickRow" hidden><span>${t('Ник')}</span><input class="input" id="gNick" placeholder="${t('Например, mira_b')}"></label>
        <p class="err-text" id="gErr" role="alert"></p>
        <button class="btn primary lg block" type="submit">${t('Продолжить')}</button></form>`,
    onMount(m, close) {
      const mail = $('#gMail', m);
      mail.oninput = () => { $('#gNickRow', m).hidden = !/@gmail\.com$/i.test(mail.value.trim()) || st.googleExists(mail.value); };
      $('#gForm', m).onsubmit = async e => {
        e.preventDefault();
        try { await busy($('#gForm button[type=submit]', m), () => st.loginGoogle(mail.value, $('#gNick', m).value)); close(); toast(t('Добро пожаловать, {n}!', { n: st.me().nick })); afterLogin(); }
        catch (x) { fail($('#gErr', m), x); }
      };
    },
  });
}
/* кнопка «думает», пока идёт запрос к базе: второй клик не отправит форму ещё раз */
async function busy(btn, fn) {
  if (btn && btn.disabled) return;
  if (btn) { btn.disabled = true; btn.setAttribute('aria-busy', 'true'); }
  try { return await fn(); }
  finally { if (btn) { btn.disabled = false; btn.removeAttribute('aria-busy'); } }
}
/* с базой Supabase: настоящее письмо со ссылкой; ссылка вернёт на сайт, и там задаётся новый пароль */
function cloudForgotFlow() {
  modal({
    title: t('Восстановление пароля'), body: `<form class="stack" id="fForm" novalidate>
      <p class="mut small">${t('Пришлём на почту ссылку. Откройте её на этом устройстве — сайт попросит придумать новый пароль.')}</p>
      <label class="field"><span>${t('Почта аккаунта')}</span><input class="input" id="fMail" type="email" autocomplete="email"></label>
      <p class="err-text" id="fErr" role="alert"></p>
      <button class="btn primary lg block" type="submit" id="fBtn">${t('Отправить ссылку')}</button></form>`,
    onMount(m, close) {
      $('#fForm', m).onsubmit = async e => {
        e.preventDefault(); const err = $('#fErr', m); err.textContent = '';
        try { await busy($('#fBtn', m), () => st.cloudReset($('#fMail', m).value)); close(); toast(t('Письмо отправлено — проверьте почту и папку «Спам»'), 'info', 7000); }
        catch (x) { fail(err, x); }
      };
    },
  });
}
export function newPasswordFlow() {
  modal({
    title: t('Новый пароль'), body: `<form class="stack" id="npForm" novalidate>
      <label class="field"><span>${t('Новый пароль')}</span><input class="input" id="npPass" type="password" autocomplete="new-password" placeholder="${t('Минимум 6 символов')}"></label>
      <p class="err-text" id="npErr" role="alert"></p>
      <button class="btn primary lg block" type="submit" id="npBtn">${t('Сохранить и войти')}</button></form>`,
    onMount(m, close) {
      $('#npPass', m).focus();
      $('#npForm', m).onsubmit = async e => {
        e.preventDefault(); const err = $('#npErr', m); err.textContent = '';
        try { await busy($('#npBtn', m), () => st.finishReset($('#npPass', m).value)); close(); toast(t('Пароль изменён. Добро пожаловать, {n}!', { n: st.me().nick })); go('#cabinet'); }
        catch (x) { fail(err, x); }
      };
    },
  });
}
function forgotFlow() {
  if (st.cloud.kind !== 'local') { cloudForgotFlow(); return; }
  modal({
    title: t('Восстановление пароля'), body: `<form class="stack" id="fForm" novalidate>
      <label class="field"><span>${t('Почта аккаунта')}</span><input class="input" id="fMail" type="email" autocomplete="email"></label>
      <div id="fStep2" hidden class="stack"><div id="fCode"></div>
        <label class="field"><span>${t('Код из письма')}</span><input class="input" id="fCodeIn" inputmode="numeric" maxlength="4"></label>
        <label class="field"><span>${t('Новый пароль')}</span><input class="input" id="fPass" type="password" autocomplete="new-password" placeholder="${t('Минимум 6 символов')}"></label></div>
      <p class="err-text" id="fErr" role="alert"></p>
      <button class="btn primary lg block" type="submit" id="fBtn">${t('Отправить код')}</button></form>`,
    onMount(m, close) {
      let sent = false;
      $('#fForm', m).onsubmit = async e => {
        e.preventDefault(); const err = $('#fErr', m); err.textContent = '';
        try {
          if (!sent) {
            const c = st.forgotRequest($('#fMail', m).value);
            sent = true; $('#fStep2', m).hidden = false; $('#fMail', m).readOnly = true; $('#fBtn', m).textContent = t('Сменить пароль');
            $('#fCode', m).innerHTML = demoNote(t('Демо-письмо: код подтверждения {c}. В рабочей версии он пришёл бы на почту.', { c: `<b>${c}</b>` }));
            $('#fCodeIn', m).focus();
            return;
          }
          await st.resetPassword($('#fMail', m).value, $('#fCodeIn', m).value, $('#fPass', m).value);
          close(); toast(t('Пароль изменён, вы вошли')); afterLogin();
        } catch (x) { fail(err, x); }
      };
    },
  });
}

/* ===================== оплата (демо) ===================== */
const BANKS = { Kaspi: { c: '#3b3f52', l: 'K' }, Halyk: { c: '#3b3f52', l: 'H' } };
export function payFlow({ amount, purpose, bank }) {
  return new Promise(resolve => {
    let ok = false;
    modal({
      title: t('Оплата'), label: t('Оплата заказа'), body: '<div id="payBody" class="stack"></div>',
      onClose() { resolve(ok ? bank : null); },
      onMount(m, close) {
        const box = $('#payBody', m);
        const step1 = () => {
          box.innerHTML = `<p class="mut">${esc(purpose)}: <b class="num" style="color:var(--ink)">${money(amount)}</b></p>
            <div class="paysel">${Object.entries(BANKS).map(([n, b]) => `<button type="button" class="payopt" data-bank="${n}"><span class="pi" style="background:${b.c}">${b.l}</span><span><b>${n}</b><br><span class="tiny">${t('Оплата картой или в приложении банка')}</span></span>${icon('arrow')}</button>`).join('')}</div>
            ${demoNote(t('Демо-оплата: данные карты не запрашиваются, реальные деньги не списываются.'))}`;
          $$('[data-bank]', box).forEach(b => b.onclick = () => { bank = b.dataset.bank; step2(); });
        };
        const step2 = () => {
          const code = String(1000 + Math.floor(Math.random() * 9000));
          box.innerHTML = `<div class="row between"><b class="h3">${esc(bank)}</b><span class="chip">${t('демо')}</span></div>
            <div class="kv"><span class="mut">${t('Получатель')}</span><b>LinguaHub</b><span class="mut">${t('Назначение')}</span><b style="text-align:right">${esc(purpose)}</b><span class="mut">${t('Сумма')}</span><b class="num">${money(amount)}</b></div>
            <p class="small mut">${t('Подтвердите платёж кодом. В рабочей версии банк прислал бы его в SMS или пуш-уведомлении, здесь он показан на экране:')}</p>
            <div class="codebox" aria-label="${t('Код подтверждения')} ${code}">${code}</div>
            <label class="field"><span>${t('Код подтверждения')}</span><input class="input" id="pCode" inputmode="numeric" maxlength="4" autocomplete="one-time-code"></label>
            <p class="err-text" id="pErr" role="alert"></p>
            <div class="row end"><button class="btn ghost" type="button" id="pBack">${t('Назад')}</button><button class="btn primary" type="button" id="pGo">${t('Оплатить {s}', { s: money(amount) })}</button></div>`;
          $('#pCode', box).focus();
          $('#pBack', box).onclick = step1;
          const submit = async () => {
            if ($('#pCode', box).value.trim() !== code) { $('#pErr', box).textContent = t('Неверный код подтверждения'); return; }
            box.innerHTML = `<div class="spinner" aria-hidden="true"></div><p style="text-align:center" class="mut">${t('Банк обрабатывает платёж…')}</p>`;
            await sleep(1300);
            ok = true;
            box.innerHTML = `<div class="empty" style="padding:12px"><span class="mini-slab" style="--sc:var(--ok);--sink:#03241a;width:64px;height:64px">${icon('check')}</span><b class="h3">${t('Оплата прошла')}</b><p class="mut small">${esc(bank)} · ${money(amount)} · ${t('демо-режим')}</p></div><button class="btn primary block" type="button" id="pDone">${t('Готово')}</button>`;
            $('#pDone', box).onclick = close; $('#pDone', box).focus();
          };
          $('#pGo', box).onclick = submit;
          $('#pCode', box).onkeydown = e => { if (e.key === 'Enter') submit(); };
        };
        bank ? step2() : step1();
      },
    });
  });
}
export function topUpFlow(preset) {
  modal({
    title: t('Пополнить баланс'), body: `<p class="mut small">${t('Деньги на балансе тратятся только на курсы LinguaHub.')}</p>
      <div class="row">${[5000, 10000, 25000, 50000].map(v => `<button class="btn sm" type="button" data-amt="${v}">${money(v)}</button>`).join('')}</div>
      <label class="field"><span>${t('Сумма, ₸')}</span><input class="input" id="tAmt" inputmode="numeric" value="${preset || 10000}"></label>
      <p class="err-text" id="tErr" role="alert"></p>
      <button class="btn primary lg block" type="button" id="tGo">${t('Выбрать банк')}</button>`,
    onMount(m, close) {
      $$('[data-amt]', m).forEach(b => b.onclick = () => { $('#tAmt', m).value = b.dataset.amt; });
      $('#tGo', m).onclick = async () => {
        const n = Math.round(Number(String($('#tAmt', m).value).replace(/\s/g, '')));
        if (!(n >= 500 && n <= 1000000)) { $('#tErr', m).textContent = t('Сумма пополнения — от 500 до 1 000 000 ₸'); return; }
        close();
        const bank = await payFlow({ amount: n, purpose: t('Пополнение баланса') });
        if (bank) { st.topUp(n, bank); toast(t('Баланс пополнен на {s}', { s: money(n) })); }
      };
    },
  });
}

/* ===================== кабинет ===================== */
let cabTab = 'profile';
export function renderCabinet(main) {
  const draw = () => {
    const a = st.me(); if (!a) { go('#auth'); return; }
    const un = st.unread(a);
    const tabs = [['profile', 'user', 'Профиль'], ['balance', 'wallet', 'Баланс'], ['inbox', 'inbox', 'Входящие'], ['courses', 'history', 'Мои курсы'], ['settings', 'gear', 'Настройки']];
    if (st.cloud.admin) tabs.push(['admin', 'db', 'База данных']);
    else if (cabTab === 'admin') cabTab = 'profile';
    main.innerHTML = `<section class="page"><div class="wrap">
      <div class="page-head"><h1 class="h1">${t('Личный кабинет')}</h1></div>
      <div class="cab">
        <nav class="cab-nav" role="tablist" aria-label="${t('Разделы кабинета')}">${tabs.map(([id, ic, lbl]) => `<button type="button" role="tab" aria-selected="${cabTab === id}" data-tab="${id}">${icon(ic)}${t(lbl)}${id === 'inbox' && un ? `<span class="cnt">${un}</span>` : ''}</button>`).join('')}</nav>
        <div id="cabBody">${cabBody(a)}</div>
      </div></div></section>`;
    $$('[data-tab]', main).forEach(b => b.onclick = () => { cabTab = b.dataset.tab; draw(); });
    bindCab(main, a, draw);
  };
  draw();
  const typing = () => { const el = document.activeElement; return el && main.contains(el) && /INPUT|TEXTAREA|SELECT/.test(el.tagName); };
  const off = st.on(() => { if (document.body.dataset.route === 'cabinet' && !document.querySelector('.mback') && !typing()) setTimeout(() => { if (!document.querySelector('.mback') && !typing()) draw(); }, 0); });
  app.cleanup.push(off);
}
function cabBody(a) {
  const sv = st.streakView(a);
  if (cabTab === 'admin') return '<div id="adminBox" class="stack"></div>';
  if (cabTab === 'profile') {
    const wait = st.nickWait(a);
    return `<div class="stack">
      <section class="panel profile-top">${avatar(a, 'xl')}
        <div class="stack" style="gap:6px"><b class="h3">${esc(a.nick)}</b><span class="mut small">${t('Вход')}: ${a.method === 'phone' ? t('по номеру телефона') : a.method === 'google' ? t('через Google') : t('по почте')} · ${t('с {d}', { d: fmtDate(a.created) })}</span>
        <div class="row"><label class="btn sm" for="avaIn">${icon('camera')}${t('Сменить фото')}</label><input id="avaIn" type="file" accept="image/*" class="sr">${a.avatar ? `<button class="btn sm ghost" type="button" id="avaDel">${t('Убрать')}</button>` : ''}</div></div></section>
      <section class="panel stack"><h2 class="h3">${t('Ник')}</h2>
        <div class="row"><label class="sr" for="nickIn">${t('Ник')}</label><input class="input" id="nickIn" value="${esc(a.nick)}" style="max-width:320px" ${wait ? 'disabled' : ''}><button class="btn" type="button" id="nickSave" ${wait ? 'disabled' : ''}>${t('Сохранить')}</button></div>
        <p class="hint">${wait ? t('Ник можно сменить через {n}: менять его можно раз в 7 дней.', { n: nDays(wait) }) : t('Менять ник можно раз в 7 дней. Его видят другие игроки в таблице лидеров.')}</p><p class="err-text" id="nickErr" role="alert"></p></section>
      <section class="panel stack"><h2 class="h3">${t('Почта и телефон')}</h2>
        <div class="kv"><span>${icon('mail')} ${a.email ? esc(a.email) : `<span class="mut">${t('почта не привязана')}</span>`}</span><button class="btn sm" type="button" data-change="email">${a.email ? t('Сменить') : t('Привязать')}</button>
        <span>${icon('phone')} ${a.phone ? esc(st.prettyPhone(a.phone)) : `<span class="mut">${t('телефон не привязан')}</span>`}</span><button class="btn sm" type="button" data-change="phone">${a.phone ? t('Сменить') : t('Привязать')}</button></div></section>
      <section class="panel"><div class="facts"><div><span class="tiny">${t('Огонёк')}</span><b>${sv.count}</b></div><div><span class="tiny">${t('Очки за месяц')}</span><b class="num">${st.myPoints('month')}</b></div><div><span class="tiny">${t('Курсов')}</span><b>${a.purchases.length}</b></div></div></section></div>`;
  }
  if (cabTab === 'balance') {
    const promos = a.promos.filter(p => !p.used);
    return `<div class="stack">
      <section class="panel stack"><span class="mut">${t('Баланс LinguaHub')}</span><b class="balance num">${money(a.balance)}</b>
        <p class="mut small">${t('Пополните баланс и оплачивайте курсы в один клик. Деньги с баланса тратятся только на курсы внутри сайта.')}</p>
        <div class="row"><button class="btn primary" type="button" id="topUp">${icon('plus')}${t('Пополнить')}</button><a class="btn" href="#courses">${t('Купить курс')}</a></div></section>
      <section class="panel stack"><h2 class="h3">${t('Мои промокоды')}</h2>
        ${promos.length ? promos.map(p => `<div class="applied"><span><b>${esc(p.code)}</b> · −${p.pct}% · ${t('{p}-е место за {m}', { p: p.place, m: esc(monthName(p.month)) })}</span><button class="btn sm" type="button" data-copy="${esc(p.code)}">${t('Копировать')}</button></div>`).join('') : `<p class="mut small">${t('Личные промокоды получают игроки топ-3 месяца: −30%, −20% и −10%. Они приходят во «Входящие».')}</p>`}
      </section></div>`;
  }
  if (cabTab === 'inbox') {
    return `<section class="stack">
      <div class="row between"><p class="mut small">${t('Сюда приходят напоминания об огоньке, чеки, сертификаты и промокоды за топ месяца.')}</p>${a.inbox.some(m => !m.read) ? `<button class="btn sm" type="button" id="readAll">${t('Отметить всё прочитанным')}</button>` : ''}</div>
      ${a.inbox.length ? a.inbox.map(m => `<article class="mail k-${m.kind} ${m.read ? '' : 'unread'}">
        <span class="mi">${icon({ prize: 'trophy', streak: 'flame', cert: 'check', pay: 'wallet' }[m.kind] || 'mail')}</span>
        <div class="stack" style="gap:4px"><b>${esc(m.title)}</b><p class="small">${esc(m.text)}</p>
          ${m.code ? `<div class="row"><span class="code">${esc(m.code)}</span><button class="btn sm" type="button" data-copy="${esc(m.code)}">${t('Копировать')}</button></div>` : ''}
          ${m.cid ? `<a class="btn sm" href="#cert-${esc(m.cid)}" style="justify-self:start">${t('Открыть сертификат')}</a>` : ''}
          <span class="tiny">${fmtDate(m.ts, { day: 'numeric', month: 'long', hour: '2-digit', minute: '2-digit' })}${m.channel ? ` · ${t('канал: {c} — в учебной версии сообщение доставлено только сюда', { c: esc(m.channel) })}` : ''}</span></div>
        <button class="ibtn" type="button" data-del="${m.id}" aria-label="${t('Удалить сообщение')}">${icon('trash')}</button></article>`).join('') : `<div class="empty panel"><b class="h3">${t('Входящих пока нет')}</b></div>`}</section>`;
  }
  if (cabTab === 'courses') {
    return `<section class="hist">${a.purchases.length ? a.purchases.map(p => {
      const c = courseById(p.cid), l = langById(c.lang), pct = st.progressPct(p);
      const stName = t({ PENDING: 'не начат', ACTIVE: 'идёт обучение', COMPLETED: 'завершён' }[p.state]);
      return `<article class="hrow">${mini(c)}
        <div class="stack" style="gap:6px"><div class="row between"><b>${esc(c.title)}</b><span class="state s-${p.state}">${stName}</span></div>
          <div class="bar" style="--bc:${l.color}" role="progressbar" aria-valuenow="${pct}" aria-valuemin="0" aria-valuemax="100" aria-label="${t('Пройдено {p}%', { p: pct })}"><i style="width:${pct}%"></i></div>
          <span class="tiny">${t('Пройдено {p}% · куплен {d} · оплачено {s} · сертификат на имя: {n}', { p: pct, d: fmtDate(p.date), s: money(p.paid), n: esc(p.certName) })}</span>
          <div class="row"><a class="btn sm ${p.state === 'COMPLETED' ? '' : 'primary'}" href="#learn-${p.cid}">${p.state === 'COMPLETED' ? t('Повторить') : t('Учиться')}</a>${p.cert ? `<a class="btn sm primary" href="#cert-${p.cid}">${icon('download')}${t('Сертификат')}</a>` : `<button class="btn sm" type="button" data-name="${p.cid}">${icon('edit')}${t('Имя для сертификата')}</button>`}</div></div>
        <button class="ibtn" type="button" data-delp="${p.pid}" aria-label="${esc(t('Удалить «{c}» из истории', { c: c.title }))}">${icon('trash')}</button></article>`;
    }).join('') : `<div class="empty panel"><b class="h3">${t('Курсов пока нет')}</b><p class="mut">${t('Выберите язык и уровень в каталоге.')}</p><a class="btn primary" href="#courses">${t('К курсам')}</a></div>`}</section>`;
  }
  return `<div class="stack">
    <section class="panel stack"><h2 class="h3">${t('Уведомления')}</h2>
      <label class="row"><input type="checkbox" id="notify" ${a.notify ? 'checked' : ''} style="width:20px;height:20px"> ${t('Напоминать об огоньке')} (${a.method === 'phone' ? t('SMS на {p}', { p: esc(st.prettyPhone(a.phone)) }) : t('письмо на {e}', { e: esc(a.email || t('почту')) })})</label>
      <p class="hint">${t('Отправка SMS и писем требует сервера. В учебной версии напоминания приходят во «Входящие» кабинета.')}</p></section>
    <section class="panel stack"><h2 class="h3">${t('Демонстрация для защиты')}</h2>
      <p class="mut small">${t('Перемотка дней показывает, как огонёк сереет, приходит напоминание и серия обнуляется. Сейчас: {d}.', { d: st.today() })}</p>
      <div class="row"><button class="btn" type="button" id="dNext">${icon('clock')}${t('Перемотать на день вперёд')}</button><button class="btn ghost" type="button" id="dReset">${t('Вернуть сегодняшнюю дату')}</button></div></section>
    <section class="panel row between"><span>${t('Выйти из аккаунта {n}', { n: esc(a.nick) })}</span><button class="btn" type="button" id="logout">${icon('logout')}${t('Выйти')}</button></section></div>`;
}
function bindCab(main, a, draw) {
  const on = (id, fn) => { const el = $(id, main); if (el) el.onclick = fn; };
  if (cabTab === 'admin') { adminPanel($('#adminBox', main)); return; }
  const ava = $('#avaIn', main);
  if (ava) ava.onchange = () => {
    const f = ava.files[0]; if (!f) return;
    if (!/^image\//.test(f.type)) { toast(t('Выберите изображение'), 'err'); return; }
    const img = new Image(), u = URL.createObjectURL(f);
    img.onload = () => {
      const cv = document.createElement('canvas'), S = 160; cv.width = cv.height = S;
      const s = Math.min(img.width, img.height);
      cv.getContext('2d').drawImage(img, (img.width - s) / 2, (img.height - s) / 2, s, s, 0, 0, S, S);
      st.setAvatar(cv.toDataURL('image/jpeg', .85)); URL.revokeObjectURL(u); toast(t('Фото обновлено')); draw();
    };
    img.onerror = () => toast(t('Не удалось открыть изображение'), 'err');
    img.src = u;
  };
  on('#avaDel', () => { st.setAvatar(''); draw(); });
  on('#nickSave', () => busy($('#nickSave', main), async () => { try { await st.setNick($('#nickIn', main).value); toast(t('Ник сохранён')); draw(); } catch (e) { $('#nickErr', main).textContent = e.message; } }));
  $$('[data-change]', main).forEach(b => b.onclick = () => contactFlow(b.dataset.change, draw));
  on('#topUp', () => topUpFlow());
  $$('[data-copy]', main).forEach(b => b.onclick = () => copy(b.dataset.copy));
  on('#readAll', () => { st.markRead(); draw(); });
  $$('[data-del]', main).forEach(b => b.onclick = () => { st.deleteMail(b.dataset.del); draw(); });
  if (cabTab === 'inbox' && a.inbox.some(m => !m.read)) setTimeout(() => st.markRead(), 2500);
  $$('[data-name]', main).forEach(b => b.onclick = () => certNameFlow(b.dataset.name, draw));
  $$('[data-delp]', main).forEach(b => b.onclick = async () => {
    const p = a.purchases.find(x => x.pid === b.dataset.delp), c = courseById(p.cid);
    if (await ask(t('Удалить курс из истории?'), t('«{c}» исчезнет из истории и из «Моих курсов», прогресс и сертификат будут удалены. Деньги не возвращаются.', { c: c.title }), t('Удалить'), true)) { st.deletePurchase(p.pid); toast(t('Удалено из истории')); draw(); }
  });
  const nt = $('#notify', main); if (nt) nt.onchange = () => { a.notify = nt.checked; st.save(); };
  on('#dNext', () => { st.demoNextDay(); toast(t('Теперь {d}. Загляните во «Входящие» и на огонёк в шапке.', { d: st.today() }), 'info'); draw(); });
  on('#dReset', () => { st.demoResetDays(); toast(t('Дата возвращена')); draw(); });
  on('#logout', () => { st.logout(); toast(t('Вы вышли из аккаунта')); go('#home'); });
}
function contactFlow(kind, done) {
  const email = kind === 'email';
  modal({
    title: email ? t('Почта') : t('Телефон'), body: `<form class="stack" id="cForm" novalidate>
      <label class="field"><span>${email ? t('Новая почта') : t('Новый номер')}</span><input class="input" id="cVal" type="${email ? 'email' : 'tel'}" placeholder="${email ? 'name@mail.kz' : '+7 700 000 00 00'}"></label>
      <div id="cStep2" hidden class="stack"><div id="cNote"></div><label class="field"><span>${t('Код подтверждения')}</span><input class="input" id="cCode" inputmode="numeric" maxlength="4"></label></div>
      <p class="err-text" id="cErr" role="alert"></p><button class="btn primary block" type="submit" id="cBtn">${t('Получить код')}</button></form>`,
    onMount(m, close) {
      let target = null;
      $('#cForm', m).onsubmit = e => {
        e.preventDefault(); const err = $('#cErr', m); err.textContent = '';
        try {
          if (!target) {
            const v = $('#cVal', m).value;
            if (email) { if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v.trim())) throw new Error(t('Проверьте адрес почты')); target = 'email:' + v.trim().toLowerCase(); }
            else { const p = st.normPhone(v); if (!p) throw new Error(t('Номер в формате +7 7XX XXX XX XX')); target = 'phone:' + p; }
            const c = st.requestCode(target);
            $('#cStep2', m).hidden = false; $('#cVal', m).readOnly = true; $('#cBtn', m).textContent = t('Подтвердить');
            $('#cNote', m).innerHTML = demoNote(email ? t('Демо: код {c}. В рабочей версии он пришёл бы на новую почту.', { c: `<b>${c}</b>` }) : t('Демо: код {c}. В рабочей версии он пришёл бы в SMS на новый номер.', { c: `<b>${c}</b>` }));
            $('#cCode', m).focus(); return;
          }
          st.changeContact(kind, $('#cVal', m).value, $('#cCode', m).value);
          close(); toast(email ? t('Почта изменена') : t('Номер изменён')); done();
        } catch (x) { fail(err, x); }
      };
    },
  });
}
function certNameFlow(cid, done) {
  const p = st.purchase(cid), c = courseById(cid);
  modal({
    title: t('Имя для сертификата'), body: `<p class="mut small">${t('Сертификат курса «{c}» система выдаст автоматически после пятого урока на это имя.', { c: esc(c.title) })}</p>
      <label class="field"><span>${t('Имя и фамилия')}</span><input class="input" id="nmIn" value="${esc(p.certName)}" autocomplete="name"></label><p class="err-text" id="nmErr" role="alert"></p>
      <div class="row end"><button class="btn primary" type="button" id="nmSave">${t('Сохранить')}</button></div>`,
    onMount(m, close) { $('#nmSave', m).onclick = () => { try { st.setCertName(cid, $('#nmIn', m).value); close(); toast(t('Имя сохранено')); done && done(); } catch (e) { $('#nmErr', m).textContent = e.message; } }; },
  });
}

/* ===================== корзина ===================== */
export function renderCart(main) {
  const draw = () => {
    const a = st.me(); const o = st.order(a);
    const mine = a.promos.filter(p => !p.used && p.exp > Date.now());
    main.innerHTML = `<section class="page"><div class="wrap">
      <div class="page-head"><h1 class="h1">${t('Корзина')}</h1></div>
      ${o.items.length ? `<div class="two">
        <div class="stack">
          <div class="items">${o.items.map(c => `<div class="item" data-row="${c.id}">${mini(c)}<div><b>${esc(c.title)}</b><br><span class="tiny">${t('{h} ч', { h: c.hours })} · ${t('5 уроков')} · ${t('сертификат')}</span></div><b class="num">${money(c.price)}</b><button class="ibtn" type="button" data-rm="${c.id}" aria-label="${esc(t('Убрать {c}', { c: c.title }))}">${icon('trash')}</button></div>`).join('')}</div>
          <section class="panel stack"><h2 class="h3">${icon('tag')} ${t('Промокод')}</h2>
            ${o.promo ? `<div class="applied"><span><b>${esc(o.promo)}</b> ${t('применён')}${o.promoPct ? ` · −${o.promoPct}%` : ''}</span><button class="btn sm ghost" type="button" id="noPromo">${t('Убрать')}</button></div>`
              : `<form class="row" id="promoF"><label class="sr" for="promoIn">${t('Промокод')}</label><input class="input" id="promoIn" placeholder="WELCOME10" style="flex:1;min-width:160px" autocomplete="off"><button class="btn" type="submit">${t('Применить')}</button></form>
                 ${mine.length ? `<div class="row">${mine.map(p => `<button class="chip" type="button" data-mine="${esc(p.code)}" style="cursor:pointer">${icon('trophy')} ${esc(p.code)} · −${p.pct}%</button>`).join('')}</div>` : ''}`}
            <p class="err-text" id="promoErr" role="alert"></p></section>
          <section class="panel stack"><h2 class="h3">${icon('gift')} ${t('Подарочный сертификат')}</h2>
            ${o.gift ? `<div class="applied"><span><b>${esc(o.gift)}</b> · ${t('зачтено {a}, остаток после покупки {b}', { a: money(o.ca), b: money((a.giftLeft[o.gift] || 0) - o.ca) })}</span><button class="btn sm ghost" type="button" id="noGift">${t('Убрать')}</button></div>`
              : `<form class="row" id="giftF"><label class="sr" for="giftIn">${t('Код сертификата')}</label><input class="input" id="giftIn" placeholder="GIFT5000" style="flex:1;min-width:160px" autocomplete="off"><button class="btn" type="submit">${t('Применить')}</button></form>`}
            <p class="err-text" id="giftErr" role="alert"></p></section>
        </div>
        <aside class="panel sum" aria-label="${t('Итог заказа')}">
          <div class="line"><span>${t('Курсы')} (${o.items.length})</span><span class="num">${money(o.total)}</span></div>
          ${o.disc ? `<div class="line"><span>${t('Скидка')} ${esc(o.promo)}</span><span class="num">−${money(o.disc)}</span></div>` : ''}
          ${o.ca ? `<div class="line"><span>${t('Сертификат')} ${esc(o.gift)}</span><span class="num">−${money(o.ca)}</span></div>` : ''}
          <hr style="border:0;border-top:1px solid var(--line);width:100%">
          <div class="line" style="align-items:baseline"><span>${t('К оплате')}</span><span class="total num">${money(o.fin)}</span></div>
          <a class="btn primary lg block" href="#checkout">${t('Оформить')} ${icon('arrow')}</a>
          <a class="btn ghost block" href="#courses">${t('Добавить ещё курс')}</a></aside>
      </div>` : `<div class="empty panel"><span class="mini-slab" style="--sc:var(--bg3);--sink:var(--mut);width:72px;height:72px">${icon('cart')}</span><b class="h3">${t('Корзина пуста')}</b><p class="mut">${t('Выберите язык и уровень — курс появится здесь.')}</p><a class="btn primary" href="#courses">${t('К курсам')}</a></div>`}
    </div></section>`;
    $$('[data-rm]', main).forEach(b => b.onclick = () => {
      const row = b.closest('.item'); row.classList.add('gone');
      setTimeout(() => { const r = st.removeFromCart(b.dataset.rm); if (r.promoReset) toast(t('Промокод {c} отменён: он не подходит к новой сумме корзины', { c: r.promoReset }), 'info'); draw(); }, 220);
    });
    const pf = $('#promoF', main); if (pf) pf.onsubmit = e => { e.preventDefault(); try { st.applyPromo($('#promoIn', main).value); toast(t('Промокод применён')); draw(); } catch (x) { $('#promoErr', main).textContent = x.message; } };
    $$('[data-mine]', main).forEach(b => b.onclick = () => { try { st.applyPromo(b.dataset.mine); toast(t('Личный промокод применён')); draw(); } catch (x) { $('#promoErr', main).textContent = x.message; } });
    const gf = $('#giftF', main); if (gf) gf.onsubmit = e => { e.preventDefault(); try { st.applyGift($('#giftIn', main).value); toast(t('Сертификат применён')); draw(); } catch (x) { $('#giftErr', main).textContent = x.message; } };
    const np = $('#noPromo', main); if (np) np.onclick = () => { st.removePromo(); draw(); };
    const ng = $('#noGift', main); if (ng) ng.onclick = () => { st.removeGift(); draw(); };
  };
  draw();
}

/* ===================== оформление ===================== */
let payMethod = 'balance';
export function renderCheckout(main) {
  const a = st.me(); const o = st.order(a);
  if (!o.items.length) { main.innerHTML = `<section class="page"><div class="wrap empty"><b class="h2">${t('Нечего оформлять')}</b><p class="mut">${t('Корзина пуста.')}</p><a class="btn primary" href="#courses">${t('К курсам')}</a></div></section>`; return; }
  const lastName = (a.purchases[0] && a.purchases[0].certName) || '';
  const names = {}; o.items.forEach(c => names[c.id] = lastName);
  const draw = () => {
    const short = Math.max(0, o.fin - a.balance);
    if (payMethod === 'balance' && o.fin > 0 && short > 0 && a.balance === 0) payMethod = 'Kaspi';
    main.innerHTML = `<section class="page"><div class="wrap">
      <a class="back" href="#cart">${icon('back')}${t('Корзина')}</a>
      <div class="page-head" style="margin-top:12px"><h1 class="h1">${t('Оформление')}</h1></div>
      <div class="two">
        <div class="stack">
          <section class="panel stack"><h2 class="h3">${t('Имя для сертификата')}</h2>
            <p class="mut small">${t('После пятого урока система сама выдаст сертификат каждого курса на это имя. Изменить его можно в кабинете до выдачи.')}</p>
            ${o.items.map(c => `<label class="field"><span>${esc(c.title)}</span><input class="input" data-nm="${c.id}" value="${esc(names[c.id])}" placeholder="${t('Имя и фамилия')}" autocomplete="name"></label>`).join('')}</section>
          <section class="panel stack"><h2 class="h3">${t('Способ оплаты')}</h2>
            <div class="paysel">
              <button type="button" class="payopt" data-pm="balance" aria-pressed="${payMethod === 'balance'}"><span class="pi" style="background:var(--ink);color:var(--inv)">${icon('wallet')}</span><span><b>${t('Баланс LinguaHub')}</b><br><span class="tiny">${t('На балансе {s}', { s: money(a.balance) })}${short > 0 ? ` · ${t('не хватает {s}', { s: money(short) })}` : ''}</span></span>${payMethod === 'balance' ? icon('check') : ''}</button>
              ${['Kaspi', 'Halyk'].map(b => `<button type="button" class="payopt" data-pm="${b}" aria-pressed="${payMethod === b}"><span class="pi" style="background:#3b3f52">${b[0]}</span><span><b>${b}</b><br><span class="tiny">${t('Картой или в приложении банка · демо')}</span></span>${payMethod === b ? icon('check') : ''}</button>`).join('')}
            </div>
            ${payMethod === 'balance' && short > 0 ? `<div class="applied"><span>${t('Не хватает {s}', { s: money(short) })}</span><button class="btn sm" type="button" id="fill">${t('Пополнить')}</button></div>` : ''}
            <p class="tiny">${t('Оплата демонстрационная: реальные деньги не списываются.')}</p></section>
        </div>
        <aside class="panel sum">
          ${o.items.map(c => `<div class="line"><span>${esc(c.title)}</span><span class="num">${money(c.price)}</span></div>`).join('')}
          ${o.disc ? `<div class="line"><span>${t('Скидка')} ${esc(o.promo)}</span><span class="num">−${money(o.disc)}</span></div>` : ''}
          ${o.ca ? `<div class="line"><span>${t('Сертификат')} ${esc(o.gift)}</span><span class="num">−${money(o.ca)}</span></div>` : ''}
          <hr style="border:0;border-top:1px solid var(--line);width:100%">
          <div class="line" style="align-items:baseline"><span>${t('К оплате')}</span><span class="total num">${money(o.fin)}</span></div>
          <p class="err-text" id="coErr" role="alert"></p>
          <button class="btn primary lg block" type="button" id="payBtn">${o.fin > 0 ? t('Оплатить {s}', { s: money(o.fin) }) : t('Подтвердить покупку')}</button></aside>
      </div></div></section>`;
    $$('[data-nm]', main).forEach(i => i.oninput = () => { names[i.dataset.nm] = i.value; });
    $$('[data-pm]', main).forEach(b => b.onclick = () => { payMethod = b.dataset.pm; draw(); });
    const fill = $('#fill', main); if (fill) fill.onclick = () => { topUpFlow(Math.max(500, Math.ceil(short / 500) * 500)); const off = st.on(() => { off(); draw(); }); };
    $('#payBtn', main).onclick = async () => {
      const err = $('#coErr', main); err.textContent = '';
      for (const c of o.items) { const n = String(names[c.id] || '').trim(); if (n.split(/\s+/).length < 2 || n.length < 4) { err.textContent = t('Укажите имя и фамилию для курса «{c}»', { c: c.title }); $(`[data-nm="${c.id}"]`, main).focus(); return; } }
      try {
        let bank = null;
        if (o.fin > 0 && payMethod !== 'balance') { bank = await payFlow({ amount: o.fin, purpose: t('Оплата курсов'), bank: payMethod }); if (!bank) return; }
        if (o.fin > 0 && payMethod === 'balance' && a.balance < o.fin) { err.textContent = t('Недостаточно средств на балансе — пополните или выберите банк'); return; }
        const done = st.checkout(o.fin > 0 && payMethod !== 'balance' ? 'bank' : 'balance', bank, names);
        successScreen(main, done);
      } catch (x) { err.textContent = x.message; }
    };
  };
  draw();
}
function successScreen(main, o) {
  main.innerHTML = `<section class="page"><div class="wrap empty" style="min-height:60svh;align-content:center">
    <span class="mini-slab" style="--sc:var(--ok);--sink:#03241a;width:84px;height:84px">${icon('check')}</span>
    <h1 class="h1">${t('Курсы ваши!')}</h1><p class="lead">${t('Оплачено {s}. Начните первый урок — огонёк загорится сегодня же.', { s: money(o.fin) })}</p>
    <div class="row" style="justify-content:center">${o.items.map(c => `<a class="btn primary" href="#learn-${c.id}">${icon('play')}${esc(c.title)}</a>`).join('')}<a class="btn" href="#cabinet">${t('В кабинет')}</a></div></div></section>`;
}

/* ===================== обучение ===================== */
export function renderLearn(main, cid) {
  const c = courseById(cid);
  if (!c || !st.purchase(cid)) {
    main.innerHTML = `<section class="page"><div class="wrap empty"><b class="h2">${t('Курс не куплен')}</b><p class="mut">${t('Доступ к урокам открывается после покупки.')}</p><a class="btn primary" href="${c ? '#course-' + c.lang : '#courses'}">${t('К курсу')}</a></div></section>`;
    return;
  }
  st.openCourse(cid);
  const l = langById(c.lang);
  let openN = null;
  const draw = () => {
    const p = st.purchase(cid), pct = st.progressPct(p);
    if (openN === null) openN = (c.lessons.find(x => !p.done.includes(x.n)) || c.lessons[0]).n;
    main.innerHTML = `<section class="page"><div class="wrap stack" style="gap:22px">
      <a class="back" href="#cabinet">${icon('back')}${t('Мои курсы')}</a>
      <div class="learn-top">${mini(c)}<div class="stack" style="gap:6px;flex:1 1 220px;min-width:0"><h1 class="h2">${esc(c.title)}</h1>
        <div class="bar" style="--bc:${l.color};max-width:420px" role="progressbar" aria-valuenow="${pct}" aria-valuemin="0" aria-valuemax="100" aria-label="${t('Пройдено {p}%', { p: pct })}"><i style="width:${pct}%"></i></div>
        <span class="tiny">${t('Пройдено {p}% · {d} из 5 уроков · сертификат на имя {n}', { p: pct, d: p.done.length, n: esc(p.certName) })}${p.cert ? '' : ` <button class="linkbtn" type="button" id="rename">${t('изменить')}</button>`}</span></div>
        ${p.cert ? `<a class="btn primary" href="#cert-${cid}">${icon('download')}${t('Сертификат')}</a>` : ''}</div>
      <ol class="lessons">${c.lessons.map(x => {
        const done = p.done.includes(x.n);
        return `<li class="${done ? 'done' : ''}" style="${openN === x.n ? 'grid-template-columns:40px minmax(0,1fr);align-items:start' : ''}">
          <div class="stack" style="gap:6px"><button class="linkbtn" type="button" data-open="${x.n}" style="text-decoration:none;text-align:left;font-size:17px" aria-expanded="${openN === x.n}">${esc(x.title)}</button>
          ${openN === x.n ? `<div class="lesson-card"><p class="mut">${esc(x.text)}</p>
            <div class="words">${lessonWords(c, x.n).map(([w, r, m], k) => `<div class="wcard"><b class="${cjk(l.id) ? 'cjk' : ''}" lang="${l.tts}">${esc(w)}</b>${r ? `<span class="tiny">${esc(r)}</span>` : ''}<span class="small">${esc(m)}</span><button class="say" type="button" data-say="${k}" aria-label="${t('Послушать')}" title="${t('Послушать')}">${icon('volume')}</button></div>`).join('')}</div>
            ${done ? `<span class="state s-COMPLETED" style="justify-self:start">${t('Урок пройден')}</span>` : `<button class="btn primary" type="button" data-done="${x.n}" style="justify-self:start">${icon('check')}${t('Завершить урок')}</button>`}</div>` : ''}</div>
          ${openN === x.n ? '' : `<span class="tiny">${done ? t('пройден') : t('урок {n}', { n: x.n })}</span>`}</li>`;
      }).join('')}</ol></div></section>`;
    $$('[data-open]', main).forEach(b => b.onclick = () => { openN = Number(b.dataset.open); draw(); });
    $$('[data-say]', main).forEach(b => b.onclick = () => { const w = lessonWords(c, openN)[Number(b.dataset.say)]; speak(w[0], c.lang).then(ok => { if (!ok) toast(t('Озвучка недоступна в этом браузере'), 'info'); }); });
    const rn = $('#rename', main); if (rn) rn.onclick = () => certNameFlow(cid, draw);
    $$('[data-done]', main).forEach(b => b.onclick = () => {
      try {
        const r = st.completeLesson(cid, Number(b.dataset.done));
        celebrate(st.activity());
        const next = c.lessons.find(x => !st.purchase(cid).done.includes(x.n));
        openN = next ? next.n : openN;
        draw();
        if (r.cert) modal({ title: t('Сертификат готов!'), body: `<p class="lead">${t('Курс «{c}» пройден. Сертификат выдан на имя {n}.', { c: esc(r.cert.title), n: esc(r.cert.name) })}</p><div class="row end"><a class="btn primary" href="#cert-${cid}">${icon('download')}${t('Открыть сертификат')}</a></div>` });
      } catch (e) { toast(e.message, 'err'); }
    });
  };
  draw();
}

/* ===================== сертификат ===================== */
export function renderCert(main, cid) {
  const p = st.purchase(cid), c = courseById(cid);
  if (!p || !p.cert) {
    main.innerHTML = `<section class="page"><div class="wrap empty"><b class="h2">${t('Сертификат ещё не выдан')}</b><p class="mut">${t('Он появится автоматически после пятого урока курса.')}</p>${p ? `<a class="btn primary" href="#learn-${cid}">${t('Продолжить обучение')}</a>` : `<a class="btn primary" href="#courses">${t('К курсам')}</a>`}</div></section>`;
    return;
  }
  const d = st.certData(p);
  main.innerHTML = `<section class="page"><div class="wrap stack" style="gap:22px">
    <a class="back" href="#cabinet">${icon('back')}${t('Мои курсы')}</a>
    <div class="row between"><div class="stack" style="gap:6px"><h1 class="h2">${t('Сертификат')}</h1><p class="mut">${esc(d.title)} · ${esc(d.name)} · № ${esc(d.no)}</p></div>
      <div class="row" id="dlRow"><button class="btn primary" type="button" data-dl="png">${icon('download')}PNG</button><button class="btn" type="button" data-dl="pdf">${icon('download')}${t('PDF для печати')}</button></div></div>
    <div class="certwrap"><canvas id="certCv" width="2000" height="1414" role="img" aria-label="${esc(t('Сертификат {c} на имя {n}', { c: d.title, n: d.name }))}"></canvas></div>
    <p class="tiny" id="dlNote">${t('Сертификат выдан автоматически: курс и имя взяты из записи о покупке «{c}».', { c: esc(c.title) })}</p></div></section>`;
  const cv = $('#certCv');
  const draw = () => drawCert(cv, d);
  draw();
  if (document.fonts) document.fonts.ready.then(draw);
  const base = `LinguaHub-${c.titleEn.replace(/\s+/g, '-')}-${d.name.replace(/\s+/g, '-')}`;
  $$('[data-dl]', main).forEach(b => b.onclick = () => saveCert(cv, b.dataset.dl, base));
  downloadsAvailable().then(okDl => { if (!okDl) { $('#dlRow').hidden = true; $('#dlNote').textContent += ' ' + t('Скачивание в этом окне недоступно — откройте страницу в браузере.'); } });
}
