/* LinguaHub — состояние и бизнес-правила.
   Хранение: localStorage этого браузера; если страница открыта в Claude и разрешена база (db),
   состояние зеркалируется в личный документ пользователя data/users/<id>/app,
   а очки игр — в общую коллекцию scores (таблица лидеров между пользователями). */
import { PROMO, GIFT, TOP_PRIZE, courseById, langById, levelById } from './data.js';
import { t, nDays } from './i18n.js';
import { cap, dayKey, isoWeek, monthKey, monthName, uid, code4, sha, hash, rng, fmtDate } from './util.js';
import { repo } from './users.js';

const KEY = 'linguahub.v2';
const listeners = new Set();
let S = load();
let pendingCodes = {};          // демо-коды подтверждения: { цель: { code, exp } }

function blank() { return { v: 2, ts: 0, accounts: {}, session: null, mode: null, dayOffset: 0 }; }
function load() {
  try { const raw = localStorage.getItem(KEY); if (raw) { const s = JSON.parse(raw); if (s && s.v === 2) return s; } } catch (e) { /* нет хранилища */ }
  return blank();
}

export const on = fn => { listeners.add(fn); return () => listeners.delete(fn); };
const emit = () => listeners.forEach(fn => { try { fn(); } catch (e) { console.error(e); } });

let saveTimer = null;
export function save() {
  S.ts = Date.now();
  try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) { /* хранилище недоступно */ }
  clearTimeout(saveTimer);
  saveTimer = setTimeout(syncToDb, 900);
  emit();
}

/* ---------------- зеркало в базе Claude ---------------- */
let DB = null, UID = null, dbWritable = true, writing = false, again = false;
export const dbState = { ready: false, shared: false };
(async () => {
  const [db, user] = await Promise.all([cap('db'), cap('user')]);
  if (!db || !user) return;
  try { UID = await user.id(); } catch (e) { UID = null; }
  if (!UID) return;
  DB = db; dbState.ready = true;
  try {
    const snap = await db.doc(`data/users/${UID}/app`).get();
    if (snap.exists) {
      const d = snap.data();
      const remote = d && typeof d.json === 'string' ? JSON.parse(d.json) : null;
      if (remote && remote.v === 2 && (remote.ts || 0) > (S.ts || 0)) { S = remote; try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) {} emit(); }
    }
  } catch (e) { /* читаем локальное состояние */ }
  dbState.shared = true;
  emit();
})();
async function syncToDb() {
  if (!DB || !UID || !dbWritable) return;
  if (writing) { again = true; return; }
  writing = true;
  try { await DB.doc(`data/users/${UID}/app`).set({ ts: S.ts, json: JSON.stringify(S) }); }
  catch (e) { if (e && (e.code === 'invalid_argument' || e.code === 'not_granted' || e.code === 'revoked')) dbWritable = false; }
  writing = false;
  if (again) { again = false; syncToDb(); }
}

/* ---------------- базовое ---------------- */
export const state = () => S;
export const me = () => (S.session && S.accounts[S.session]) || null;
export const today = () => dayKey(S.dayOffset || 0);
export const yesterday = () => dayKey((S.dayOffset || 0) - 1);
export function setMode(m) { S.mode = m; save(); }

function findBy(field, value) {
  const v = String(value).trim().toLowerCase();
  return Object.values(S.accounts).find(a => (a[field] || '').toLowerCase() === v) || null;
}
export const normPhone = p => { const d = String(p).replace(/\D/g, ''); return d.length === 11 && (d[0] === '7' || d[0] === '8') ? '+7' + d.slice(1) : d.length === 10 ? '+7' + d : null; };
export const prettyPhone = p => p ? p.replace(/^\+7(\d{3})(\d{3})(\d{2})(\d{2})$/, '+7 $1 $2 $3 $4') : '';
const validEmail = e => /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(String(e).trim());

function newAccount(fields) {
  const id = uid('u');
  const a = {
    id, created: Date.now(), method: 'email', email: '', phone: '', passHash: '', nick: '', nickChangedAt: null, avatar: '',
    balance: 0, cart: [], promo: null, gift: null, giftLeft: { ...GIFT, USED1000: 0 },
    purchases: [], promos: [], inbox: [], notify: true,
    streak: { count: 0, last: null, best: 0, remindedOn: null },
    pts: { week: { id: '', v: 0 }, month: { id: '', v: 0 }, total: 0, history: {} },
    awarded: [], wordleSeen: { en: [], ru: [], kk: [] },
    ...fields,
  };
  S.accounts[id] = a;
  return a;
}
function startSession(a) {
  S.session = a.id;
  repo.use(a.id);
  refreshDay();
  save();
  pushScore();
  refreshAdmin();
  return a;
}
export function logout() { S.session = null; repo.use(null); cloud.admin = false; save(); }

/* ---------------- общая база пользователей (UserRepository, js/users.js) ---------------- */
export const cloud = { kind: repo.kind, admin: false };
const LOCAL_ADMINS = ['extwel', 'aniyar1'];
/* вкладку «База данных» видят только администраторы; в Supabase это решает сама база */
async function refreshAdmin() {
  const a = me();
  const was = cloud.admin;
  if (!a) cloud.admin = false;
  else if (repo.kind === 'local') cloud.admin = LOCAL_ADMINS.includes(a.nick.toLowerCase());
  else cloud.admin = await repo.isAdmin();
  if (cloud.admin !== was) emit();
}
if (S.session) { repo.use(S.session); setTimeout(refreshAdmin, 0); }
function cloudMsg(x) {
  if (!x || !x.code) return x;
  const m = {
    exists: 'Такая почта уже зарегистрирована — войдите',
    credentials: 'Неверная почта или пароль',
    unconfirmed: 'Подтвердите почту: откройте письмо от LinguaHub и нажмите ссылку',
    weak: 'Пароль слишком простой — добавьте буквы и цифры',
    rate: 'Слишком много попыток — подождите минуту',
    nick: 'Этот ник уже занят',
    forbidden: 'Нет доступа',
    session: 'Сессия истекла — войдите заново',
    offline: 'Нет связи с базой — проверьте интернет',
  }[x.code] || 'База пользователей не ответила — попробуйте позже';
  return Object.assign(new Error(t(m)), { code: x.code });
}
const soft = x => x && (x.code === 'offline' || x.code === 'disabled');
async function cloudNickFree(n) {
  if (repo.kind === 'local') return;
  let free = true;
  try { free = await repo.nickFree(n); } catch (x) { if (!soft(x)) throw cloudMsg(x); }
  if (!free) throw new Error(t('Этот ник уже занят'));
}
/* вход по телефону и через Google — учебный; в базу такой пользователь попадает анонимным аккаунтом */
async function cloudDemo(fields) {
  if (repo.kind === 'local') return null;
  try { return (await repo.signUpDemo(fields)).id; }
  catch (x) { if (soft(x)) { console.warn('LinguaHub: аккаунт сохранён только в браузере —', x.message); return null; } throw cloudMsg(x); }
}
function freeLocalNick(n) {
  let v = n, i = 2;
  while (Object.values(S.accounts).some(a => a.nick.toLowerCase() === v.toLowerCase())) v = n.slice(0, 17) + i++;
  return v;
}

function checkNick(nick) {
  const n = String(nick || '').trim();
  if (!/^[\p{L}\p{N}._-]{3,20}$/u.test(n)) throw new Error(t('Ник: 3–20 символов, буквы, цифры, точка, дефис или подчёркивание'));
  const taken = Object.values(S.accounts).find(a => a.nick.toLowerCase() === n.toLowerCase() && a.id !== S.session);
  if (taken) throw new Error(t('Этот ник уже занят'));
  return n;
}

/* ---------------- вход и регистрация (демо) ---------------- */
export async function registerEmail(email, pass, nick) {
  if (!validEmail(email)) throw new Error(t('Проверьте адрес почты'));
  if (String(pass).length < 6) throw new Error(t('Пароль — минимум 6 символов'));
  if (findBy('email', email)) throw new Error(t('Такая почта уже зарегистрирована — войдите'));
  const n = checkNick(nick), e = email.trim().toLowerCase();
  let cloudId = null, confirm = false;
  if (repo.kind !== 'local') {
    await cloudNickFree(n);
    try { ({ id: cloudId, confirm } = await repo.signUp({ email: e, password: pass, nick: n })); }
    catch (x) { if (!soft(x)) throw cloudMsg(x); }
  }
  const a = newAccount({ method: 'email', email: e, passHash: await sha(pass), nick: n, cloudId });
  repo.bind(a.id);
  welcome(a);
  if (confirm) mail(a, 'info', t('Подтвердите почту'), t('Мы отправили письмо на {e}. Откройте его и нажмите ссылку — после этого вход по почте заработает на любом устройстве.', { e }));
  return startSession(a);
}
export async function loginEmail(email, pass) {
  const e = String(email).trim().toLowerCase();
  if (repo.kind !== 'local') {
    try {
      const r = await repo.signIn(e, pass);
      /* вход с нового устройства: аккаунта в этом браузере ещё нет — создаём его по профилю из базы */
      let a = findBy('email', e);
      if (!a) { a = newAccount({ method: 'email', email: e, nick: freeLocalNick(r.nick || e.split('@')[0].slice(0, 20)), created: r.created }); welcome(a); }
      a.cloudId = r.id; a.passHash = await sha(pass);
      repo.bind(a.id);
      return startSession(a);
    } catch (x) {
      /* аккаунт создан до подключения базы: пароль верный — входим и переносим его в базу */
      const a = findBy('email', e);
      if (x.code === 'credentials' && a && !a.cloudId && a.passHash && a.passHash === await sha(pass)) {
        try { a.cloudId = (await repo.signUp({ email: e, password: pass, nick: a.nick })).id; repo.bind(a.id); } catch (y) { /* перенос не удался — аккаунт остаётся в браузере */ }
        return startSession(a);
      }
      if (!soft(x)) throw cloudMsg(x);
    }
  }
  const a = findBy('email', e);
  if (!a || !a.passHash) throw new Error(t('Аккаунт с такой почтой не найден'));
  if (a.passHash !== await sha(pass)) throw new Error(t('Неверный пароль'));
  return startSession(a);
}
export function requestCode(target) {
  const c = code4();
  pendingCodes[target] = { code: c, exp: Date.now() + 5 * 60e3 };
  return c;
}
function checkCode(target, c) {
  const p = pendingCodes[target];
  if (!p || p.exp < Date.now()) throw new Error(t('Код устарел — запросите новый'));
  if (String(c).trim() !== p.code) throw new Error(t('Неверный код'));
  delete pendingCodes[target];
}
export function phoneExists(phone) { return !!findBy('phone', phone); }
export async function loginPhone(phone, c, nick) {
  checkCode(phone, c);
  let a = findBy('phone', phone);
  if (!a) {
    const n = checkNick(nick);
    await cloudNickFree(n);
    const cloudId = await cloudDemo({ method: 'phone', nick: n, phone });
    a = newAccount({ method: 'phone', phone, nick: n, cloudId });
    repo.bind(a.id);
    welcome(a);
  }
  return startSession(a);
}
export function googleExists(email) { return !!findBy('email', email); }
export async function loginGoogle(email, nick) {
  if (!/^[^\s@]+@(gmail\.com|googlemail\.com)$/i.test(String(email).trim())) throw new Error(t('Для входа через Google нужен адрес @gmail.com'));
  let a = findBy('email', email);
  if (!a) {
    const n = checkNick(nick), e = email.trim().toLowerCase();
    await cloudNickFree(n);
    const cloudId = await cloudDemo({ method: 'google', nick: n, email: e });
    a = newAccount({ method: 'google', email: e, nick: n, cloudId });
    repo.bind(a.id);
    welcome(a);
  }
  return startSession(a);
}
/* с базой: настоящее письмо со ссылкой от Supabase; ссылка открывает сайт, и там задаётся новый пароль */
export async function cloudReset(email) {
  if (!validEmail(email)) throw new Error(t('Проверьте адрес почты'));
  try { await repo.requestReset(String(email).trim().toLowerCase(), location.origin + location.pathname); }
  catch (x) { throw cloudMsg(x); }
}
export async function finishReset(pass) {
  if (String(pass).length < 6) throw new Error(t('Пароль — минимум 6 символов'));
  let u;
  try { u = await repo.setPassword(pass); } catch (x) { throw cloudMsg(x); }
  return loginEmail(u.email, pass);
}
export function forgotRequest(email) {
  const a = findBy('email', email);
  if (!a || !a.passHash) throw new Error(t('Аккаунт с паролем для этой почты не найден'));
  return requestCode('reset:' + a.email);
}
export async function resetPassword(email, c, pass) {
  const a = findBy('email', email);
  if (!a) throw new Error(t('Аккаунт не найден'));
  checkCode('reset:' + a.email, c);
  if (String(pass).length < 6) throw new Error(t('Пароль — минимум 6 символов'));
  a.passHash = await sha(pass);
  return startSession(a);
}
function welcome(a) {
  mail(a, 'info', t('Добро пожаловать в LinguaHub'), t('Выберите язык и уровень в каталоге. Промокод WELCOME10 даёт −10% на первую покупку.'));
}

/* ---------------- профиль ---------------- */
export const NICK_DAYS = 7;
export function nickWait(a = me()) {
  if (!a || !a.nickChangedAt) return 0;
  const left = a.nickChangedAt + NICK_DAYS * 864e5 - Date.now() - (S.dayOffset || 0) * 864e5;
  return left > 0 ? Math.ceil(left / 864e5) : 0;
}
export async function setNick(nick) {
  const a = me(); if (!a) throw new Error(t('Войдите в аккаунт'));
  const n = checkNick(nick);
  if (n === a.nick) return a;
  const w = nickWait(a);
  if (w) throw new Error(t('Ник можно сменить через {n}', { n: nDays(w) }));
  if (a.cloudId && repo.currentId()) {
    if (n.toLowerCase() !== a.nick.toLowerCase()) await cloudNickFree(n);
    try { await repo.updateProfile({ nick: n }); } catch (x) { if (!soft(x)) throw cloudMsg(x); }
  }
  a.nick = n; a.nickChangedAt = Date.now() + (S.dayOffset || 0) * 864e5;
  save(); pushScore(); refreshAdmin();
  return a;
}
export function setAvatar(dataUrl) { const a = me(); if (!a) return; a.avatar = dataUrl; save(); }
export function changeContact(kind, value, c) {
  const a = me(); if (!a) throw new Error(t('Войдите в аккаунт'));
  if (kind === 'email') {
    if (a.method === 'email' && a.cloudId) throw new Error(t('Почта для входа хранится в базе пользователей — в учебной версии её не меняют'));
    if (!validEmail(value)) throw new Error(t('Проверьте адрес почты'));
    const other = findBy('email', value); if (other && other.id !== a.id) throw new Error(t('Эта почта уже привязана к другому аккаунту'));
    checkCode('email:' + value.trim().toLowerCase(), c);
    a.email = value.trim().toLowerCase();
  } else {
    const p = normPhone(value); if (!p) throw new Error(t('Номер в формате +7 7XX XXX XX XX'));
    const other = findBy('phone', p); if (other && other.id !== a.id) throw new Error(t('Этот номер уже привязан к другому аккаунту'));
    checkCode('phone:' + p, c);
    a.phone = p;
    if (a.cloudId && repo.currentId()) repo.updateProfile({ phone: p }).catch(() => { /* телефон обновится только в браузере */ });
  }
  save();
}
export const plural = (n, one, few, many) => { const m10 = n % 10, m100 = n % 100; return m10 === 1 && m100 !== 11 ? one : m10 >= 2 && m10 <= 4 && (m100 < 12 || m100 > 14) ? few : many; };

/* ---------------- входящие ---------------- */
function channel(a) {
  if (a.method === 'phone' && a.phone) return t('SMS на {p}', { p: prettyPhone(a.phone) });
  if (a.email) return t('письмо на {e}', { e: a.email });
  return t('уведомление в кабинете');
}
export function mail(a, kind, title, text, extra = {}) {
  a.inbox.unshift({ id: uid('m'), ts: Date.now() + (S.dayOffset || 0) * 864e5, kind, title, text, read: false, ...extra });
  a.inbox = a.inbox.slice(0, 60);
}
export const unread = (a = me()) => a ? a.inbox.filter(m => !m.read).length : 0;
export function markRead(id) { const a = me(); if (!a) return; a.inbox.forEach(m => { if (!id || m.id === id) m.read = true; }); save(); }
export function deleteMail(id) { const a = me(); if (!a) return; a.inbox = a.inbox.filter(m => m.id !== id); save(); }

/* ---------------- огонёк (серия дней) ---------------- */
export function streakView(a = me()) {
  if (!a) return { count: 0, lit: false, alive: false };
  const s = a.streak, td = today(), y = yesterday();
  if (s.last === td) return { count: s.count, lit: true, alive: true, best: s.best };
  if (s.last === y) return { count: s.count, lit: false, alive: true, best: s.best };
  return { count: 0, lit: false, alive: false, best: s.best };
}
/* Вызывается при входе и при смене дня: обнуление и напоминания */
export function refreshDay() {
  const a = me(); if (!a) return;
  const s = a.streak, td = today(), y = yesterday();
  if (s.count > 0 && s.last && s.last !== td && s.last !== y) {
    const lost = s.count;
    s.count = 0;
    mail(a, 'streak', t('Серия прервалась'), t('Огонёк погас после серии в {n}. Начните заново: пройдите урок или сыграйте в слово.', { n: nDays(lost) }), { channel: channel(a) });
  } else if (s.count > 0 && s.last === y && s.remindedOn !== td && a.notify) {
    s.remindedOn = td;
    mail(a, 'streak', t('Не потеряйте серию'), t('Сегодня вы ещё не занимались. Сыграйте одну «Молнию» или пройдите урок, чтобы огонёк стал {n}.', { n: s.count + 1 }), { channel: channel(a) });
  }
  monthlyAwards();
}
/* Любое учебное действие зажигает огонёк на сегодня */
export function activity() {
  const a = me(); if (!a) return false;
  const s = a.streak, td = today();
  if (s.last === td) return false;
  s.count = s.last === yesterday() ? s.count + 1 : 1;
  s.last = td;
  s.best = Math.max(s.best, s.count);
  save();
  return s.count;
}
/* «Запомнил» у слова дня — тоже занятие на сегодня */
export function rememberWord() { const a = me(); if (!a) return false; a.wotd = today(); const n = activity(); if (n === false) save(); return n; }
export const wordRemembered = () => { const a = me(); return !!(a && a.wotd === today()); };
export function demoNextDay() { S.dayOffset = (S.dayOffset || 0) + 1; refreshDay(); save(); }
export function demoResetDays() { S.dayOffset = 0; refreshDay(); save(); }

/* ---------------- очки и лидеры ---------------- */
function rollPts(a) {
  const td = today(), w = isoWeek(td), m = monthKey(td);
  if (a.pts.week.id !== w) a.pts.week = { id: w, v: 0 };
  if (a.pts.month.id !== m) { if (a.pts.month.id) a.pts.history[a.pts.month.id] = a.pts.month.v; a.pts.month = { id: m, v: 0 }; }
}
export function addPoints(n) {
  const a = me(); if (!a || n <= 0) return;
  rollPts(a);
  a.pts.week.v += n; a.pts.month.v += n; a.pts.total += n;
  save(); pushScore();
}
export function myPoints(period) { const a = me(); if (!a) return 0; rollPts(a); return period === 'week' ? a.pts.week.v : a.pts.month.v; }

/* Демо-соперники: стабильные очки на неделю/месяц, чтобы таблица не была пустой */
const RIVALS = ['aru_kz', 'tokyo.dreamer', 'pinyin_pro', 'sasha_ru', 'qazaq.tili', 'lingua.owl', 'mira_b', 'dauren07', 'yuki.s', 'li_ming', 'ainur.k', 'max.words', 'zhanel', 'polyglot_kz'];
function rivals(period, id) {
  const r = rng(period + id);
  const span = period === 'week' ? [90, 1250] : [480, 4600];
  return RIVALS.map(n => ({ nick: n, pts: Math.round((span[0] + Math.pow(r(), 1.6) * (span[1] - span[0])) / 10) * 10, demo: true }));
}
let shared = [];   // очки других пользователей из базы
export async function loadShared() {
  if (!DB) return shared;
  try {
    const snap = await DB.collection('scores').limit(300).get();
    shared = snap.docs.map(d => ({ id: d.id, ...(d.data() || {}) })).filter(x => x.id !== UID);
  } catch (e) { /* таблица только локальная */ }
  return shared;
}
let pushing = false;
async function pushScore() {
  const a = me(); if (!a || !DB || !UID || pushing) return;
  rollPts(a);
  pushing = true;
  try { await DB.doc(`scores/${UID}`).set({ nick: a.nick, wk: a.pts.week.id, wp: a.pts.week.v, mo: a.pts.month.id, mp: a.pts.month.v, ts: Date.now() }); }
  catch (e) { /* только чтение для этого зрителя */ }
  pushing = false;
}
export function leaderboard(period, idOverride) {
  const a = me();
  const td = today();
  const id = idOverride || (period === 'week' ? isoWeek(td) : monthKey(td));
  const rows = rivals(period, id);
  shared.forEach(x => {
    const p = period === 'week' ? (x.wk === id ? x.wp : 0) : (x.mo === id ? x.mp : 0);
    if (p > 0 && typeof x.nick === 'string') rows.push({ nick: x.nick.slice(0, 24), pts: Number(p) || 0, other: true });
  });
  if (a) {
    rollPts(a);
    const p = period === 'week' ? (a.pts.week.id === id ? a.pts.week.v : 0) : (a.pts.month.id === id ? a.pts.month.v : (a.pts.history[id] || 0));
    rows.push({ nick: a.nick, pts: p, me: true, avatar: a.avatar });
  }
  rows.sort((x, y) => y.pts - x.pts || (x.me ? -1 : 1));
  rows.forEach((r, i) => r.place = i + 1);
  return { id, rows };
}
function awardFor(monthId) {
  const a = me(); if (!a || a.awarded.includes(monthId)) return null;
  const { rows } = leaderboard('month', monthId);
  const mine = rows.find(r => r.me);
  if (!mine || mine.pts <= 0 || mine.place > 3) return { place: mine ? mine.place : null };
  const pct = TOP_PRIZE[mine.place];
  const code = `TOP${mine.place}-${(hash(a.id + monthId) % 46656).toString(36).toUpperCase().padStart(3, 'X')}${String.fromCharCode(65 + (hash(monthId) % 26))}`;
  a.promos.push({ code, pct, place: mine.place, month: monthId, used: false, exp: Date.now() + 30 * 864e5 + (S.dayOffset || 0) * 864e5 });
  a.awarded.push(monthId);
  mail(a, 'prize', t('Вы {p}-е место за {m}!', { p: mine.place, m: monthName(monthId) }), t('Ваш личный промокод {code} даёт скидку {pct}% на любой курс. Действует 30 дней, один раз.', { code, pct }), { code, channel: channel(a) });
  save();
  return { place: mine.place, code, pct };
}
/* Итоги прошлого месяца подводятся автоматически при первом входе в новом месяце */
function monthlyAwards() {
  const a = me(); if (!a) return;
  rollPts(a);
  const prev = Object.keys(a.pts.history).sort().pop();
  if (prev && prev !== a.pts.month.id) awardFor(prev);
}
/* Демонстрация: подвести итоги текущего месяца прямо сейчас */
export function demoAwardNow() { const a = me(); if (!a) return null; rollPts(a); return awardFor(a.pts.month.id); }

/* ---------------- корзина и цена (правила как в Java: FIX-09, FIX-10, FIX-13) ---------------- */
export function isPurchased(cid, a = me()) { return !!(a && a.purchases.some(p => p.cid === cid)); }
export function addToCart(cid) {
  const a = me(); if (!a) throw new Error(t('Войдите в аккаунт'));
  if (!courseById(cid)) throw new Error(t('Курс не найден'));
  if (isPurchased(cid)) throw new Error(t('Вы уже купили этот курс'));
  if (a.cart.includes(cid)) return false;
  a.cart.push(cid); save();
  return true;
}
export function removeFromCart(cid) {
  const a = me(); if (!a || !a.cart.includes(cid)) return { removed: false };
  const had = a.promo;
  a.cart = a.cart.filter(x => x !== cid);
  if (!a.cart.length) { a.promo = null; a.gift = null; }
  else if (a.promo) { const d = promoDef(a.promo); if (d && d.kind === 'f' && d.value > cartTotal(a)) a.promo = null; }
  save();
  return { removed: true, promoReset: had && !a.promo ? had : null };
}
const cartTotal = a => a.cart.reduce((s, id) => s + courseById(id).price, 0);
function promoDef(code, a = me()) {
  if (PROMO[code]) return { kind: PROMO[code][0], value: PROMO[code][1] };
  const p = a && a.promos.find(x => x.code === code && !x.used && x.exp > Date.now() + (S.dayOffset || 0) * 864e5);
  return p ? { kind: 'p', value: p.pct, personal: true } : null;
}
export function applyPromo(raw) {
  const a = me(); if (!a) throw new Error(t('Войдите в аккаунт'));
  const code = String(raw || '').trim().toUpperCase();
  if (!code) throw new Error(t('Введите промокод'));
  const d = promoDef(code);
  if (!d) throw new Error(t('Недействительный промокод'));
  if (!a.cart.length) throw new Error(t('Корзина пуста'));
  if (d.kind === 'f' && d.value > cartTotal(a)) throw new Error(t('Скидка не может превышать стоимость корзины'));
  a.promo = code; save();
  return code;
}
export function removePromo() { const a = me(); if (!a || !a.promo) return false; a.promo = null; save(); return true; }
export function applyGift(raw) {
  const a = me(); if (!a) throw new Error(t('Войдите в аккаунт'));
  const code = String(raw || '').trim().toUpperCase();
  if (!code) throw new Error(t('Введите код сертификата'));
  if (!(code in GIFT)) throw new Error(t('Недействительный сертификат'));
  if ((a.giftLeft[code] ?? 0) <= 0) throw new Error(t('Сертификат уже использован'));
  if (!a.cart.length) throw new Error(t('Корзина пуста'));
  if (a.gift) throw new Error(t('Сертификат уже применён к заказу'));
  const o = order(a);
  if (o.total - o.disc <= 0) throw new Error(t('Заказ уже не требует оплаты'));
  a.gift = code; save();
  return code;
}
export function removeGift() { const a = me(); if (!a || !a.gift) return false; a.gift = null; save(); return true; }
export function order(a = me()) {
  if (!a) return { items: [], total: 0, disc: 0, ca: 0, fin: 0 };
  const items = a.cart.map(courseById);
  const total = items.reduce((s, c) => s + c.price, 0);
  let disc = 0;
  const d = a.promo && promoDef(a.promo, a);
  if (d) disc = d.kind === 'p' ? Math.round(total * d.value) / 100 : Math.min(d.value, total);
  const dt = Math.max(0, total - disc);
  const ca = a.gift ? Math.min(a.giftLeft[a.gift] || 0, dt) : 0;
  return { items, total, disc, ca, fin: Math.max(0, dt - ca), promo: a.promo, promoPct: d && d.kind === 'p' ? d.value : null, gift: a.gift };
}

/* ---------------- баланс и оплата (демо) ---------------- */
export function topUp(amount, bank) {
  const a = me(); if (!a) throw new Error(t('Войдите в аккаунт'));
  const n = Math.round(Number(amount));
  if (!(n >= 500 && n <= 1000000)) throw new Error(t('Сумма пополнения — от 500 до 1 000 000 ₸'));
  a.balance += n;
  mail(a, 'pay', t('Баланс пополнен'), t('+{n} ₸ через {bank} (демо-оплата). Баланс: {b} ₸. Деньги на балансе тратятся только на курсы LinguaHub.', { n: n.toLocaleString('ru-RU'), bank, b: a.balance.toLocaleString('ru-RU') }));
  save();
  return a.balance;
}
export function checkout(method, bank, names) {
  const a = me(); if (!a) throw new Error(t('Войдите в аккаунт'));
  if (!a.cart.length) throw new Error(t('Корзина пуста'));
  for (const cid of a.cart) {
    if (isPurchased(cid)) throw new Error(t('Курс уже куплен: ') + courseById(cid).title);
    const nm = String(names[cid] || '').trim();
    if (nm.split(/\s+/).length < 2 || nm.length < 4) throw new Error(t('Укажите имя и фамилию для сертификата курса «{c}»', { c: courseById(cid).title }));
  }
  const o = order(a);
  if (method === 'balance') {
    if (a.balance < o.fin) throw new Error(t('Недостаточно средств на балансе'));
    a.balance -= o.fin;
  }
  const paidShares = o.items.map(c => o.total ? c.price / o.total : 0);
  o.items.forEach((c, i) => {
    a.purchases.unshift({
      pid: uid('p'), cid: c.id, date: Date.now() + (S.dayOffset || 0) * 864e5, paid: Math.round(o.fin * paidShares[i]),
      certName: String(names[c.id]).trim().replace(/\s+/g, ' '), state: 'PENDING', done: [], cert: null,
    });
  });
  if (a.gift && o.ca > 0) a.giftLeft[a.gift] = Math.max(0, (a.giftLeft[a.gift] || 0) - o.ca);
  const pp = a.promos.find(x => x.code === a.promo); if (pp) pp.used = true;
  const titles = o.items.map(c => c.title).join(', ');
  mail(a, 'pay', t('Покупка оформлена'), t('{titles}. Оплачено {sum} ₸ {how}. Курсы доступны в «Моих курсах».', { titles, sum: o.fin.toLocaleString('ru-RU'), how: method === 'balance' ? t('с баланса') : t('через {bank} (демо-оплата)', { bank }) }));
  a.cart = []; a.promo = null; a.gift = null;
  save();
  return o;
}

/* ---------------- обучение и сертификаты ---------------- */
export const purchase = cid => { const a = me(); return a ? a.purchases.find(p => p.cid === cid) || null : null; };
export function openCourse(cid) {
  const p = purchase(cid); if (!p) throw new Error(t('Доступ запрещён: сначала приобретите курс'));
  if (p.state === 'PENDING') { p.state = 'ACTIVE'; save(); }
  return p;
}
export function completeLesson(cid, n) {
  const a = me(); const p = purchase(cid);
  if (!p) throw new Error(t('Доступ запрещён: сначала приобретите курс'));
  if (p.state !== 'ACTIVE') throw new Error(t('Обучение недоступно в текущем состоянии: ') + p.state);
  if (p.done.includes(n)) return { done: false };
  p.done.push(n);
  let cert = null;
  if (p.done.length === 5) {
    p.state = 'COMPLETED';
    const c = courseById(p.cid);    // сертификат строится только из записи о покупке — курс не может «перепутаться»
    p.cert = { no: `LH-${today().slice(0, 4)}-${p.cid.toUpperCase()}-${(hash(p.pid) % 9000 + 1000)}`, date: Date.now() + (S.dayOffset || 0) * 864e5, name: p.certName, cid: p.cid, title: c.title };
    cert = p.cert;
    mail(a, 'cert', t('Сертификат готов'), t('Поздравляем! Сертификат «{c}» выдан на имя {name}. Скачать его можно в «Моих курсах».', { c: c.title, name: p.certName }), { cid: p.cid });
  }
  save();
  return { done: true, cert };
}
export function setCertName(cid, name) {
  const p = purchase(cid); if (!p) throw new Error(t('Курс не найден'));
  if (p.cert) throw new Error(t('Сертификат уже выдан — имя изменить нельзя'));
  const nm = String(name || '').trim().replace(/\s+/g, ' ');
  if (nm.split(' ').length < 2 || nm.length < 4) throw new Error(t('Укажите имя и фамилию'));
  p.certName = nm; save();
}
export function deletePurchase(pid) { const a = me(); if (!a) return; a.purchases = a.purchases.filter(p => p.pid !== pid); save(); }
export const progressPct = p => Math.round(p.done.length / 5 * 100);
export function certData(p) {
  const c = courseById(p.cert.cid), l = langById(c.lang), lv = levelById(c.level);
  const d = new Date(p.cert.date);
  return { name: p.cert.name, title: c.title, titleEn: c.titleEn, lang: l.en, langId: l.id, color: l.color, level: lv.id, levelEn: lv.en, hours: c.hours, lessons: c.lessons.map(x => x.en),
    date: d.toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric' }), no: p.cert.no, pct: progressPct(p) };
}

/* ---------------- Пятибуквица: не повторять недавние слова ---------------- */
export function seenWords(lang) { const a = me(); return a ? (a.wordleSeen[lang] || []) : []; }
export function markSeen(lang, w) { const a = me(); if (!a) return; const s = a.wordleSeen[lang] || (a.wordleSeen[lang] = []); s.push(w); if (s.length > 80) s.shift(); save(); }
