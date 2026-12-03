/* LinguaHub — каркас: маршруты, шапка, подвал, помощник, сцены прокрутки, вход перед действиями */
import { $, $$, esc, icon, toast, modal, RM, closeTopModal, dayKey, keyToDate, fmtDate } from './util.js';
import { t, nDays, LANG, UI_LANGS, setLang, onLang, bot } from './i18n.js';
import * as st from './store.js';
import { CONTACTS, CITY_PHOTO } from './data.js';
import { assistantReply, assistantHello } from './ai.js';
import { renderHome } from './views/home.js';
import { renderCourses, renderCourse } from './views/courses.js';
import { renderAuth, renderCabinet, renderCart, renderCheckout, renderLearn, renderCert, newPasswordFlow } from './views/account.js';
import { repo } from './users.js';
import { renderGame } from './views/play.js';
import { renderSpeaking, renderWriting } from './views/studio.js';

const main = $('#main');
if ('scrollRestoration' in history) history.scrollRestoration = 'manual';
export const app = { stage: null, pending: null, cleanup: [] };

/* ---------------- маршруты ---------------- */
const ROUTES = {
  home: renderHome, courses: renderCourses, course: renderCourse, auth: renderAuth, cabinet: renderCabinet,
  cart: renderCart, checkout: renderCheckout, learn: renderLearn, cert: renderCert,
  game: renderGame, speaking: renderSpeaking, writing: renderWriting,
};
const NEEDS_LOGIN = new Set(['cabinet', 'cart', 'checkout', 'learn', 'cert', 'speaking', 'writing']);
export function parseHash() {
  const h = (location.hash || '#home').slice(1);
  for (const r of ['course', 'learn', 'cert']) if (h.startsWith(r + '-')) return { name: r, arg: h.slice(r.length + 1) };
  return { name: ROUTES[h] ? h : 'home', arg: null };
}
export const go = hash => { if (location.hash === hash) render(); else location.hash = hash; };

let renderedOnce = false;
export function render(keepScroll = false) {
  const r = parseHash();
  if (NEEDS_LOGIN.has(r.name) && !st.me()) {
    app.pending = { hash: location.hash, label: r.name === 'speaking' || r.name === 'writing' ? t('чтобы заниматься с ИИ') : t('чтобы открыть этот раздел') };
    history.replaceState(null, '', '#auth');
    return render();
  }
  const y = scrollY;
  const swap = () => {
    app.cleanup.forEach(fn => { try { fn(); } catch (e) {} });
    app.cleanup = [];
    scenes.length = 0;
    main.innerHTML = '';
    document.body.dataset.route = r.name;
    try { ROUTES[r.name](main, r.arg); }
    catch (e) { console.error(e); main.innerHTML = `<section class="page"><div class="wrap empty"><h1 class="h2">${t('Что-то пошло не так')}</h1><p class="mut">${t('Обновите страницу или вернитесь на главную.')}</p><a class="btn primary" href="#home">${t('На главную')}</a></div></section>`; }
    markNav(r.name);
    $('#foot').hidden = r.name === 'auth';
    const titles = { courses: 'Курсы', course: 'Курс', auth: 'Вход', cabinet: 'Кабинет', cart: 'Корзина', checkout: 'Оформление', learn: 'Обучение', cert: 'Сертификат', game: 'Игры', speaking: 'Speaking', writing: 'Writing' };
    document.title = titles[r.name] ? `${t(titles[r.name])} — LinguaHub` : 'LinguaHub';
    window.scrollTo(0, keepScroll ? y : 0);
    if (r.name !== 'home' && main.firstElementChild && !keepScroll) main.firstElementChild.classList.add('view-enter');
    onScroll();
  };
  if (renderedOnce && !keepScroll && document.startViewTransition && !RM.matches) { const vt = document.startViewTransition(swap); vt.ready.catch(() => {}); vt.finished.catch(() => {}); }
  else swap();
  renderedOnce = true;
}
addEventListener('hashchange', () => { closeTopModal(); render(); });

/* Ссылка на текущую страницу (логотип, «Главная», «Курсы»…) — плавно наверх */
document.addEventListener('click', e => {
  const a = e.target.closest && e.target.closest('a[href^="#"]');
  if (!a || e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey) return;
  const h = a.getAttribute('href');
  if (h === '#main') return;
  const cur = location.hash || '#home';
  if (h === cur || (h === '#home' && cur === '#')) {
    e.preventDefault();
    closeTopModal();
    scrollToTop();
  }
});
/* Своя плавная прокрутка: не зависит от поддержки behavior:'smooth' в браузере */
let scrollRaf = 0;
export function scrollToY(to) {
  cancelAnimationFrame(scrollRaf);
  const from = scrollY, dist = to - from;
  if (!dist) return;
  if (RM.matches) { window.scrollTo(0, to); return; }
  const dur = Math.min(900, 320 + Math.abs(dist) / 8), t0 = performance.now();
  const stop = () => { cancelAnimationFrame(scrollRaf); removeEventListener('wheel', stop); removeEventListener('touchstart', stop); };
  addEventListener('wheel', stop, { passive: true, once: true });
  addEventListener('touchstart', stop, { passive: true, once: true });
  const step = now => {
    const k = Math.min(1, (now - t0) / dur), ease = 1 - Math.pow(1 - k, 3);
    window.scrollTo(0, Math.round(from + dist * ease));
    if (k < 1) scrollRaf = requestAnimationFrame(step); else stop();
  };
  scrollRaf = requestAnimationFrame(step);
}
export const scrollToTop = () => scrollToY(0);

/* Действие, которому нужен вход: гость попадает в окно авторизации, потом действие выполняется */
export function gate(action, label = t('чтобы продолжить')) {
  if (st.me()) { action(); return true; }
  app.pending = { hash: location.hash || '#home', action, label };
  go('#auth');
  return false;
}
export function afterLogin() {
  const p = app.pending; app.pending = null;
  const before = location.hash;
  if (p && p.action) { try { p.action(); } catch (e) { toast(e.message, 'err'); } }
  if (location.hash !== before) return;   // действие само перешло на нужную страницу
  const target = p && p.hash && p.hash !== '#auth' ? p.hash : '#home';
  if (location.hash === target) render(); else location.hash = target;
}

/* ---------------- сцены прокрутки (призма и пьедестал) ---------------- */
const scenes = [];
export function scene(el, fn) { scenes.push({ el, fn }); }
let ticking = false;
function onScroll() {
  if (ticking) return;
  ticking = true;
  requestAnimationFrame(() => {
    ticking = false;
    const vh = innerHeight;
    for (const s of scenes) {
      const r = s.el.getBoundingClientRect();
      if (r.bottom < -vh || r.top > vh * 2) continue;
      const span = Math.max(1, r.height - vh);
      const p = Math.min(1, Math.max(0, -r.top / span));
      s.fn(p, r);
    }
    $('#hdr').classList.toggle('solid', scrollY > 30 || parseHash().name !== 'home');
  });
}
addEventListener('scroll', onScroll, { passive: true });
addEventListener('resize', onScroll);

/* ---------------- шапка и нижние вкладки ---------------- */
const NAV = [['home', 'Главная', 'home'], ['courses', 'Курсы', 'book'], ['game', 'Игры', 'game'], ['speaking', 'Speaking', 'mic'], ['writing', 'Writing', 'pen']];
function drawNav() {
  $('#nav').innerHTML = NAV.map(([id, label]) => `<a href="#${id}" data-nav="${id}">${t(label)}</a>`).join('');
  $('#nav').setAttribute('aria-label', t('Разделы'));
  $('#tabbar').innerHTML = NAV.map(([id, label, ic]) => `<a href="#${id}" data-nav="${id}">${icon(ic)}${t(label)}</a>`).join('');
  $('#tabbar').setAttribute('aria-label', t('Разделы'));
  $('#logoLink').setAttribute('aria-label', t('LinguaHub — на главную'));
  $('#skip').textContent = t('К содержимому');
  markNav(parseHash().name);
}
function markNav(name) {
  $$('[data-nav]').forEach(a => { const on = a.dataset.nav === name || (name === 'course' && a.dataset.nav === 'courses'); if (on) a.setAttribute('aria-current', 'page'); else a.removeAttribute('aria-current'); });
}
function drawTools() {
  const a = st.me();
  const sv = st.streakView(a);
  const o = a ? st.order(a) : null;
  const unread = st.unread(a);
  const dark = document.documentElement.dataset.mode !== 'light';
  const code = UI_LANGS.find(([id]) => id === LANG)[2];
  $('#tools').innerHTML = `
    <div style="position:relative">
      <button class="streak ${sv.lit ? 'lit' : ''}" id="streakBtn" type="button" aria-expanded="false" aria-label="${esc(t('Огонёк: серия {n}', { n: nDays(sv.count) }))}${sv.lit ? esc(t(', сегодня зажжён')) : esc(t(', сегодня ещё не зажжён'))}">
        <svg class="fl" aria-hidden="true"><use href="#i-flame"/></svg><span class="num">${sv.count}</span></button>
    </div>
    <div style="position:relative">
      <button class="lang-btn" id="langBtn" type="button" aria-expanded="false" aria-label="${esc(t('Язык сайта'))}: ${esc(UI_LANGS.find(([id]) => id === LANG)[1])}">${icon('globe')}<span>${code}</span></button>
    </div>
    <button class="ibtn" id="themeBtn" type="button" aria-label="${dark ? t('Включить светлую тему') : t('Включить тёмную тему')}" title="${dark ? t('Светлая тема') : t('Тёмная тема')}">${icon(dark ? 'sun' : 'moon')}</button>
    <a class="ibtn" href="#cart" id="cartBtn" aria-label="${t('Корзина')}${o && o.items.length ? ': ' + o.items.length : ''}">${icon('cart')}${o && o.items.length ? `<span class="badge">${o.items.length}</span>` : ''}</a>
    ${a ? `<a class="me-btn" href="#cabinet" aria-label="${esc(t('Личный кабинет'))} ${esc(a.nick)}${unread ? ', ' + esc(t('непрочитанных')) + ': ' + unread : ''}" style="position:relative">${avatar(a)}<span class="hide-sm">${esc(a.nick)}</span>${unread ? `<span class="badge">${unread}</span>` : ''}</a>`
        : `<a class="btn primary sm" href="#auth">${t('Войти')}</a>`}`;
  $('#themeBtn').onclick = toggleTheme;
  $('#cartBtn').onclick = e => { if (!st.me()) { e.preventDefault(); gate(() => go('#cart'), t('чтобы открыть корзину')); } };
  $('#streakBtn').onclick = e => streakPop(e.currentTarget);
  $('#langBtn').onclick = e => langPop(e.currentTarget);
}
export function avatar(a, cls = '') {
  return `<span class="ava ${cls}" aria-hidden="true">${a.avatar ? `<img src="${esc(a.avatar)}" alt="">` : esc((a.nick || '?').slice(0, 1).toUpperCase())}</span>`;
}
function toggleTheme() {
  const next = document.documentElement.dataset.mode === 'light' ? 'dark' : 'light';
  document.documentElement.dataset.mode = next;
  $('meta[name="theme-color"]').content = next === 'light' ? '#f3f3f6' : '#07080d';
  const ic = $('link[rel="icon"]'); if (ic && window.LH_ICON) ic.href = window.LH_ICON(next);
  st.setMode(next);
  app.stage && app.stage.setDark(next !== 'light');
}
function closePops() { $$('.pop').forEach(p => p.remove()); $$('#streakBtn,#langBtn').forEach(b => b.setAttribute('aria-expanded', 'false')); }
function openPop(btn, id, label, html, onMount) {
  const was = $('#' + id); closePops(); if (was) return;
  const pop = document.createElement('div');
  pop.className = 'pop'; pop.id = id; pop.setAttribute('role', 'dialog'); pop.setAttribute('aria-label', label);
  pop.innerHTML = html;
  btn.parentNode.append(pop);
  btn.setAttribute('aria-expanded', 'true');
  onMount && onMount(pop);
  setTimeout(() => document.addEventListener('click', function off(e) { if (!pop.isConnected) { document.removeEventListener('click', off); return; } if (!pop.contains(e.target) && !btn.contains(e.target)) { closePops(); document.removeEventListener('click', off); } }), 0);
}
export function langSwitch(cls = '') {
  return `<div class="seg ${cls}" role="radiogroup" aria-label="${esc(t('Язык сайта'))}">${UI_LANGS.map(([id, name]) => `<button type="button" role="radio" aria-checked="${LANG === id}" aria-pressed="${LANG === id}" data-uilang="${id}">${name}</button>`).join('')}</div>`;
}
export function bindLangSwitch(root) { $$('[data-uilang]', root).forEach(b => b.onclick = () => setLang(b.dataset.uilang)); }
function langPop(btn) {
  openPop(btn, 'langPop', t('Язык сайта'), `<b class="h3">${t('Язык сайта')}</b>${langSwitch('col')}`, pop => bindLangSwitch(pop));
}
function streakPop(btn) {
  const a = st.me(), sv = st.streakView(a);
  const days = [];
  for (let i = -6; i <= 0; i++) {
    const k = dayKey((st.state().dayOffset || 0) + i);
    const on = a && a.streak.last && sv.count > 0 && k <= a.streak.last && keyToDate(a.streak.last) - keyToDate(k) < sv.count * 864e5;
    days.push(`<span><i class="${on ? 'on' : ''}">${on ? icon('check') : ''}</i>${fmtDate(keyToDate(k), { weekday: 'short' })}</span>`);
  }
  openPop(btn, 'streakPop', t('Огонёк'), a ? `<b class="h3">${t('{n} подряд', { n: nDays(sv.count) })}</b>
    <p class="small mut">${sv.lit ? t('Сегодня огонёк уже горит. Возвращайтесь завтра, чтобы получить +1.') : sv.alive ? t('Сегодня вы ещё не занимались: пройдите урок или сыграйте в слово, и огонёк загорится.') : t('Серия начнётся с первого занятия: урок, игра, Speaking или Writing.')}</p>
    <div class="week">${days.join('')}</div><p class="tiny">${t('Рекорд: {n}. Пропуск дня обнуляет серию — мы напомним во «Входящих».', { n: sv.best || 0 })}</p>
    <a class="btn sm" href="#game">${icon('bolt')}${t('Зажечь игрой')}</a>`
    : `<b class="h3">${t('Огонёк — ваша серия дней')}</b><p class="small mut">${t('Занимайтесь каждый день — огонёк растёт: 1, 2, 3… Пропустили день — серия начнётся заново.')}</p><a class="btn primary sm" href="#auth">${t('Войти и начать')}</a>`);
}
/* огонёк загорелся — праздничное сообщение */
export function celebrate(n) { if (n) toast(t('Огонёк горит: {n} подряд!', { n: nDays(n) }), 'fire'); }

/* ---------------- подвал ---------------- */
function drawFoot() {
  $('#foot').innerHTML = `<div class="wrap">
    <div class="foot-grid">
      <div class="stack">
        <a class="logo" href="#home"><svg aria-hidden="true"><use href="#logo"/></svg><span>LinguaHub</span></a>
        <p class="mut small" style="max-width:40ch">${t('Онлайн-школа английского, казахского, русского, китайского и японского языков от A1 до C1.')}</p>
      </div>
      <div><h2>${t('Контакты')}</h2><ul>
        <li class="contact">${icon('phone')}<span><a href="${CONTACTS.phoneHref}">${CONTACTS.phone}</a><br><span class="tiny">${t('Телефон')}</span></span></li>
        <li class="contact">${icon('whatsapp')}<span><a href="${CONTACTS.whatsapp}" target="_blank" rel="noopener">${CONTACTS.phone}</a><br><span class="tiny">WhatsApp</span></span></li>
        <li class="contact">${icon('mail')}<span><a href="mailto:${CONTACTS.email}">${CONTACTS.email}</a><br><span class="tiny">${t('Почта')}</span></span></li>
        <li class="contact">${icon('insta')}<span><a href="${CONTACTS.instagram}" target="_blank" rel="noopener">@ayannt_</a><br><span class="tiny">Instagram</span></span></li>
      </ul></div>
      <div><h2>${t('Офис')}</h2><ul>
        <li class="contact">${icon('pin')}<span>${esc(CONTACTS.address)}<br><a href="${CONTACTS.gis}" target="_blank" rel="noopener">${t('Открыть в 2ГИС')}</a></span></li>
        <li><a href="#courses">${t('Курсы')}</a> · <a href="#game">${t('Игры')}</a> · <a href="#speaking">Speaking</a> · <a href="#writing">Writing</a></li>
      </ul></div>
    </div>
    <div class="foot-bottom"><span>© ${new Date().getFullYear()} LinguaHub</span><button class="linkbtn tiny" type="button" id="photoCredits">${t('Фото и авторы')}</button><span>${t('Учебный проект: оплата, SMS и письма работают в демонстрационном режиме')}</span></div>
  </div>`;
  $('#photoCredits').onclick = () => modal({ title: t('Фото городов'), body: `<ul class="credits">${Object.values(CITY_PHOTO).map(c => `<li><b>${esc(t(c.city))}</b><span class="tiny">${c.team ? t('Фото подобрала команда проекта') : `${esc(c.artist)} · ${esc(c.lic)} · <a href="${esc(c.page)}" target="_blank" rel="noopener">${t('Источник')}</a>`}</span></li>`).join('')}<li><b>${t('Флаг Казахстана')}</b><span class="tiny">Wikimedia Commons · ${t('общественное достояние')}</span></li></ul>` });
}

/* ---------------- помощник (Алтынай / Макима / Gojo — по языку сайта) ---------------- */
let chat = [];
const botImg = (cls = '') => `<img class="${cls}" src="${bot().img}" alt="" width="64" height="64">`;
function drawAssistantButton() {
  const b = bot();
  $('#asstBtn').innerHTML = `${botImg()}<span class="on" aria-hidden="true"></span>${$('#asstHello') || !renderedOnce ? `<span class="hello" id="asstHello">${t('Есть вопрос? Я помогу')}</span>` : ''}`;
  $('#asstBtn').setAttribute('aria-label', t('Открыть чат с помощником {name}', { name: b.name }));
  $('#asst').setAttribute('aria-label', t('Чат с помощником'));
}
function drawAssistant() {
  const box = $('#asst'), b = bot();
  if (!chat.length) chat = [{ who: 'bot', text: assistantHello() }];
  box.innerHTML = `<div class="asst-head">${botImg('face')}
      <div class="who"><b>${esc(b.name)}</b><small><i></i>${t('ИИ-помощник · онлайн')}</small></div>
      <button class="ibtn" type="button" id="asstClose" aria-label="${t('Свернуть чат')}" style="margin-left:auto">${icon('x')}</button></div>
    <div class="msgs" id="asstMsgs" aria-live="polite"></div>
    <div class="quick">${['Сколько стоит курс?', 'Как получить скидку?', 'Что такое огонёк?', 'Как получить сертификат?'].map(q => `<button type="button">${t(q)}</button>`).join('')}</div>
    <form class="composer" id="asstForm"><label class="sr" for="asstIn">${t('Сообщение помощнику')}</label>
      <textarea class="input" id="asstIn" rows="1" placeholder="${esc(t('Спросите о курсах, оплате, играх…'))}" maxlength="600"></textarea>
      <button class="ibtn" type="submit" aria-label="${t('Отправить')}" style="background:var(--ink);color:var(--inv)">${icon('send')}</button></form>`;
  const msgs = $('#asstMsgs'), input = $('#asstIn');
  const paint = () => {
    msgs.innerHTML = chat.map(m => `<div class="msg ${m.who === 'me' ? 'me' : 'bot'}">${m.typing ? '<span class="typing"><i style="--k:0"></i><i style="--k:1"></i><i style="--k:2"></i></span>' : ''}</div>`).join('');
    $$('.msg', msgs).forEach((el, i) => { if (!chat[i].typing) el.textContent = chat[i].text; });
    msgs.scrollTop = msgs.scrollHeight;
  };
  let busy = false;
  const send = async text => {
    text = text.trim(); if (!text || busy) return;
    busy = true;
    chat.push({ who: 'me', text });
    const m = { who: 'bot', text: '', typing: true };
    chat.push(m); paint();
    try {
      const reply = await assistantReply(chat.filter(x => !x.typing), tx => { m.typing = false; m.text = tx; paint(); });
      m.typing = false; m.text = reply;
    } catch (e) { m.typing = false; m.text = e.message || t('Не получилось ответить. Попробуйте ещё раз.'); }
    busy = false; paint();
  };
  $('#asstForm').onsubmit = e => { e.preventDefault(); const v = input.value; input.value = ''; autosize(input); send(v); };
  input.onkeydown = e => { if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); $('#asstForm').requestSubmit(); } };
  input.oninput = () => autosize(input);
  $$('.quick button', box).forEach(btn => btn.onclick = () => send(btn.textContent));
  $('#asstClose').onclick = () => toggleAsst(false);
  paint();
}
/* Поле ввода растёт вместе с текстом */
export function autosize(el, max = 200) { el.style.height = 'auto'; el.style.height = Math.min(max, el.scrollHeight + 2) + 'px'; el.style.overflowY = el.scrollHeight + 2 > max ? 'auto' : 'hidden'; }
function toggleAsst(open) {
  const box = $('#asst'), btn = $('#asstBtn');
  const show = open ?? box.hidden;
  box.hidden = !show;
  btn.setAttribute('aria-expanded', String(show));
  $('#asstHello') && $('#asstHello').remove();
  if (show) setTimeout(() => $('#asstIn').focus(), 120); else btn.focus();
}
$('#asstBtn').onclick = () => toggleAsst();
addEventListener('keydown', e => {
  if (e.key !== 'Escape') return;
  if (closeTopModal()) return;
  if (!$('#asst').hidden) toggleAsst(false);
  closePops();
});

/* ---------------- смена языка сайта: всё перерисовывается ---------------- */
onLang(() => {
  closePops();
  chat = [];
  drawNav(); drawTools(); drawFoot(); drawAssistantButton(); drawAssistant();
  render(true);
});

/* ---------------- ссылка из письма Supabase ----------------
   Supabase возвращает на сайт с #access_token=…&type=recovery (задать новый пароль)
   или type=signup (почта подтверждена). Это не маршрут сайта: разбираем и убираем из адреса. */
(function authLink() {
  const h = location.hash.slice(1);
  if (!/(^|&)(access_token|error_description)=/.test(h)) return;
  const p = new URLSearchParams(h);
  history.replaceState(null, '', location.pathname + location.search + '#home');
  if (p.get('error_description')) { setTimeout(() => toast(t('Ссылка недействительна или устарела — запросите новую'), 'err', 7000), 400); return; }
  if (p.get('type') === 'recovery' && repo.kind !== 'local') { repo.adoptLink(p); setTimeout(newPasswordFlow, 400); }
  else setTimeout(() => toast(t('Почта подтверждена — войдите с паролем'), 'info', 7000), 400);
})();

/* ---------------- запуск ---------------- */
st.on(() => { drawTools(); });
st.refreshDay();
drawNav(); drawTools(); drawFoot(); drawAssistantButton(); drawAssistant();
render();
setTimeout(() => { const h = $('#asstHello'); if (h) h.remove(); }, 9000);
