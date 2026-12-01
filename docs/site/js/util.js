/* LinguaHub — общие помощники */
import { t, locale } from './i18n.js';

export const $ = (s, r = document) => r.querySelector(s);
export const $$ = (s, r = document) => [...r.querySelectorAll(s)];
export const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
export const money = n => new Intl.NumberFormat('ru-RU', { maximumFractionDigits: 0 }).format(Math.round(n)) + ' ₸';
export const sleep = ms => new Promise(r => setTimeout(r, ms));
export const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
export const RM = matchMedia('(prefers-reduced-motion: reduce)');
export const icon = (id, cls = '') => `<svg class="ic ${cls}" aria-hidden="true"><use href="#i-${id}"/></svg>`;

/* ---------- даты (со сдвигом дней для демонстрации серии) ---------- */
export function dayKey(offset = 0, base = new Date()) {
  const d = new Date(base.getFullYear(), base.getMonth(), base.getDate() + offset);
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
}
export const keyToDate = k => { const [y, m, d] = k.split('-').map(Number); return new Date(y, m - 1, d); };
export const dayIndex = k => Math.round(keyToDate(k).getTime() / 864e5);
export function isoWeek(k) {
  const d = keyToDate(k);
  const t = new Date(Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()));
  const day = t.getUTCDay() || 7;
  t.setUTCDate(t.getUTCDate() + 4 - day);
  const y0 = new Date(Date.UTC(t.getUTCFullYear(), 0, 1));
  return `${t.getUTCFullYear()}-W${String(Math.ceil(((t - y0) / 864e5 + 1) / 7)).padStart(2, '0')}`;
}
export const monthKey = k => k.slice(0, 7);
/* Казахских названий месяцев нет во многих браузерах — собираем дату сами */
const KK_M = ['қаңтар', 'ақпан', 'наурыз', 'сәуір', 'мамыр', 'маусым', 'шілде', 'тамыз', 'қыркүйек', 'қазан', 'қараша', 'желтоқсан'];
const KK_W = ['Жс', 'Дс', 'Сс', 'Ср', 'Бс', 'Жм', 'Сб'];
function kkDate(d, o) {
  if (o.weekday && !o.day) return KK_W[d.getDay()];
  const p = [];
  if (o.year && !o.day) return `${d.getFullYear()} ж. ${KK_M[d.getMonth()]}`;
  if (o.day) p.push(d.getDate());
  if (o.month) p.push(KK_M[d.getMonth()]);
  if (o.year) p.push(d.getFullYear() + ' ж.');
  let s = p.join(' ');
  if (o.hour) s += `, ${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`;
  return s;
}
export const fmtDate = (ts, opts = { day: 'numeric', month: 'long', year: 'numeric' }) => {
  const d = new Date(ts);
  return locale() === 'kk-KZ' ? kkDate(d, opts) : (opts.hour ? d.toLocaleString(locale(), opts) : d.toLocaleDateString(locale(), opts));
};
export const monthName = mk => { const [y, m] = mk.split('-').map(Number); return fmtDate(new Date(y, m - 1, 1), { month: 'long', year: 'numeric' }); };

/* ---------- детерминированный случайный генератор ---------- */
export function hash(str) { let h = 2166136261; for (const ch of str) { h ^= ch.codePointAt(0); h = Math.imul(h, 16777619); } return h >>> 0; }
export function rng(seed) { let a = typeof seed === 'number' ? seed : hash(seed); return () => { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
export const pick = (arr, r = Math.random) => arr[Math.floor(r() * arr.length)];
export function shuffle(arr, r = Math.random) { const a = arr.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; }
export const uid = (p = '') => p + Math.random().toString(36).slice(2, 8) + Date.now().toString(36).slice(-4);
export const code4 = () => String(1000 + Math.floor(Math.random() * 9000));

export async function sha(text) {
  try {
    const buf = await crypto.subtle.digest('SHA-256', new TextEncoder().encode('lh::' + text));
    return [...new Uint8Array(buf)].map(b => b.toString(16).padStart(2, '0')).join('');
  } catch (e) { return 'h' + hash('lh::' + text).toString(16); }
}

/* ---------- возможности платформы (null, когда страница открыта не в Claude) ---------- */
const caps = {};
export function cap(name) {
  return caps[name] ||= (async () => {
    for (let i = 0; i < 20 && !(window.claude && typeof window.claude.use === 'function'); i++) await sleep(100);
    if (!(window.claude && typeof window.claude.use === 'function')) return null;
    try { return await window.claude.use(name); } catch (e) { return null; }
  })();
}
export const isLocal = () => location.protocol === 'file:' || ['localhost', '127.0.0.1'].includes(location.hostname);

/* ---------- уведомления ---------- */
export function toast(msg, kind = 'ok', ms = 3600) {
  let box = $('#toasts');
  if (!box) { box = document.createElement('div'); box.id = 'toasts'; box.setAttribute('role', 'status'); box.setAttribute('aria-live', 'polite'); document.body.append(box); }
  while (box.children.length > 2) box.firstChild.remove();
  const el = document.createElement('div');
  el.className = 'toast t-' + kind;
  el.innerHTML = icon(kind === 'err' ? 'alert' : kind === 'info' ? 'info' : kind === 'fire' ? 'flame' : 'check') + '<span></span>';
  el.querySelector('span').textContent = msg;
  box.append(el);
  requestAnimationFrame(() => el.classList.add('in'));
  setTimeout(() => { el.classList.remove('in'); setTimeout(() => el.remove(), 300); }, ms);
}

/* ---------- модальные окна ---------- */
let openStack = [];
export function modal({ title = '', body = '', wide = false, onMount, onClose, label }) {
  const back = document.createElement('div');
  back.className = 'mback';
  back.innerHTML = `<div class="modal${wide ? ' wide' : ''}" role="dialog" aria-modal="true" aria-label="${esc(label || title)}">
    <div class="mhead"><h2 class="mtitle"></h2><button class="ibtn mclose" type="button" aria-label="${t('Закрыть')}">${icon('x')}</button></div>
    <div class="mbody">${body}</div></div>`;
  back.querySelector('.mtitle').textContent = title;
  const prev = document.activeElement;
  document.body.append(back);
  document.documentElement.classList.add('locked');
  requestAnimationFrame(() => back.classList.add('in'));
  const close = () => {
    if (!back.isConnected) return;
    back.classList.remove('in');
    openStack = openStack.filter(x => x !== close);
    if (!openStack.length) document.documentElement.classList.remove('locked');
    setTimeout(() => back.remove(), 220);
    onClose && onClose();
    prev && prev.focus && prev.focus();
  };
  openStack.push(close);
  back.addEventListener('mousedown', e => { if (e.target === back) close(); });
  back.querySelector('.mclose').onclick = close;
  const m = back.querySelector('.modal');
  m.addEventListener('keydown', e => {
    if (e.key !== 'Tab') return;
    const f = $$('button,a[href],input,select,textarea,[tabindex]:not([tabindex="-1"])', m).filter(x => !x.disabled && x.offsetParent);
    if (!f.length) return;
    if (e.shiftKey && document.activeElement === f[0]) { e.preventDefault(); f[f.length - 1].focus(); }
    else if (!e.shiftKey && document.activeElement === f[f.length - 1]) { e.preventDefault(); f[0].focus(); }
  });
  onMount && onMount(m, close);
  setTimeout(() => { const first = $('input,select,textarea,.btn', m.querySelector('.mbody')) || m.querySelector('.mclose'); first && first.focus(); }, 60);
  return close;
}
export const closeTopModal = () => { const c = openStack[openStack.length - 1]; if (c) { c(); return true; } return false; };

/* Подтверждение вместо window.confirm (в окне Claude он заблокирован) */
export function ask(title, text, okLabel = t('Да'), danger = false) {
  return new Promise(res => {
    let done = false;
    const close = modal({
      title, body: `<p class="lead"></p><div class="row end"><button class="btn ghost" data-no type="button">${t('Отмена')}</button><button class="btn ${danger ? 'danger' : 'primary'}" data-yes type="button"></button></div>`,
      onMount(m, c) {
        m.querySelector('.lead').textContent = text;
        m.querySelector('[data-yes]').textContent = okLabel;
        m.querySelector('[data-yes]').onclick = () => { done = true; res(true); c(); };
        m.querySelector('[data-no]').onclick = () => c();
      },
      onClose() { if (!done) res(false); },
    });
    return close;
  });
}

/* Копирование в буфер (только из обработчика клика) */
export async function copy(text) {
  try { await navigator.clipboard.writeText(text); toast(t('Скопировано')); }
  catch (e) { toast(t('Не удалось скопировать — выделите текст вручную'), 'info'); }
}
