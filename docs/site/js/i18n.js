/* LinguaHub — язык интерфейса: қазақ тілі, русский, English.
   Ключ перевода — русская строка: t('Курсы') → 'Courses' / 'Курстар'.
   Подстановки: t('Пройдено {p}%', { p: 40 }). */
import { DICT } from './dict.js';

const KEY = 'lh.lang';
export const UI_LANGS = [['kk', 'Қазақ тілі', 'KZ'], ['ru', 'Русский', 'RU'], ['en', 'English', 'EN']];
export let LANG = (() => { try { const v = localStorage.getItem(KEY); if (UI_LANGS.some(([id]) => id === v)) return v; } catch (e) {} return 'ru'; })();

const table = new Map();
for (const line of DICT.trim().split('\n')) {
  if (!line.trim() || line.startsWith('#')) continue;
  const [ru, en, kk] = line.split('|');
  table.set(ru.trim(), { en: (en || '').trim(), kk: (kk || '').trim() });
}

export function t(s, vars) {
  let r = s;
  if (LANG !== 'ru') { const core = s.trim(), e = table.get(core); if (e && e[LANG]) r = s.replace(core, e[LANG]); }
  if (vars) r = r.replace(/\{(\w+)\}/g, (m, k) => (vars[k] ?? m));
  return r;
}
export const has = s => LANG === 'ru' || !!(table.get(s) || {})[LANG];
export const locale = () => ({ ru: 'ru-RU', en: 'en-US', kk: 'kk-KZ' })[LANG];

/* Формы множественного числа */
const PL = {
  day: { ru: ['день', 'дня', 'дней'], en: ['day', 'days'], kk: ['күн'] },
  word: { ru: ['слово', 'слова', 'слов'], en: ['word', 'words'], kk: ['сөз'] },
  point: { ru: ['очко', 'очка', 'очков'], en: ['point', 'points'], kk: ['ұпай'] },
};
export function pl(n, key) {
  const f = PL[key][LANG];
  if (LANG === 'kk') return f[0];
  if (LANG === 'en') return n === 1 ? f[0] : f[1];
  const m10 = n % 10, m100 = n % 100;
  return m10 === 1 && m100 !== 11 ? f[0] : m10 >= 2 && m10 <= 4 && (m100 < 12 || m100 > 14) ? f[1] : f[2];
}
export const nDays = n => `${n} ${pl(n, 'day')}`;

const listeners = new Set();
export const onLang = fn => { listeners.add(fn); return () => listeners.delete(fn); };
export function setLang(l) {
  if (l === LANG || !UI_LANGS.some(([id]) => id === l)) return;
  LANG = l;
  try { localStorage.setItem(KEY, l); } catch (e) {}
  document.documentElement.lang = l;
  listeners.forEach(fn => { try { fn(l); } catch (e) { console.error(e); } });
}
document.documentElement.lang = LANG;

/* Помощник сайта: у каждого языка интерфейса свой персонаж */
export const BOTS = {
  kk: { name: 'Алтынай', img: 'img/altynai.jpg', she: true },
  ru: { name: 'Макима', img: 'img/makima.jpg', she: true },
  en: { name: 'Gojo', img: 'img/gojo.jpg', she: false },
};
export const bot = () => BOTS[LANG];
