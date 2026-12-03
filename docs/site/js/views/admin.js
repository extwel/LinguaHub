/* LinguaHub — вкладка «База данных» в личном кабинете. Видят её только администраторы.
   С Supabase список отдаёт функция базы admin_users(), и права проверяет сама база:
   спрятать вкладку в коде — только удобство, без прав база просто откажет.
   Без Supabase (поля в js/config.js пустые) показываются аккаунты этого браузера — учебный режим. */
import { $, $$, esc, icon, toast, ask, copy, fmtDate } from '../util.js';
import { t } from '../i18n.js';
import * as st from '../store.js';
import { repo } from '../users.js';
import { saveBlob } from '../cert.js';

let rows = null, loadedAt = 0, q = '';
const METHOD = { email: 'Почта', phone: 'Телефон', google: 'Google' };
const when = ts => ts ? fmtDate(ts, { day: 'numeric', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit' }) : '—';

function localRows() {
  return Object.values(st.state().accounts).map(a => ({
    id: a.cloudId || a.id, nick: a.nick, email: a.email || null, phone: a.phone || null, method: a.method,
    created_at: new Date(a.created).toISOString(), last_sign_in_at: null, confirmed: null,
    password_hash: a.passHash ? 'sha256:' + a.passHash.slice(0, 8) + '…' : null,
    is_admin: ['extwel', 'aniyar1'].includes(a.nick.toLowerCase()),
  })).sort((x, y) => y.created_at.localeCompare(x.created_at));
}

/* CSV в том же духе, что FileCourseRepository: заголовок, поля в кавычках при необходимости */
function toCsv(list) {
  const cell = v => {
    let s = v == null ? '' : String(v);
    if (/^[=+\-@\t\r]/.test(s) && !/^\+\d+$/.test(s)) s = "'" + s;   // таблица не примет ячейку за формулу; номер +7… не трогаем
    return /[",\n\r;]/.test(s) ? '"' + s.replace(/"/g, '""') + '"' : s;
  };
  const head = ['id', 'nick', 'email', 'phone', 'method', 'created_at', 'last_sign_in_at', 'email_confirmed', 'is_admin'];
  return '﻿' + [head.join(','), ...list.map(r => [r.id, r.nick, r.email, r.phone, r.method, r.created_at, r.last_sign_in_at, r.confirmed, r.is_admin].map(cell).join(','))].join('\r\n') + '\r\n';
}

export async function adminPanel(box) {
  const local = repo.kind === 'local';
  const load = async force => {
    if (!force && !local && rows && Date.now() - loadedAt < 60e3) return;   // запрос к базе — не чаще раза в минуту; локально читать дёшево
    rows = local ? localRows() : await repo.listUsers();
    loadedAt = Date.now();
  };
  if (!rows) box.innerHTML = `<section class="panel"><p class="mut">${t('Загружаем базу пользователей…')}</p></section>`;
  try { await load(false); }
  catch (x) {
    box.innerHTML = `<section class="panel stack"><h2 class="h3">${t('База данных')}</h2><p class="err-text">${esc(x.code === 'forbidden' || x.code === 'session' ? t('Нет доступа: войдите под аккаунтом администратора.') : t('База пользователей не ответила — попробуйте позже'))}</p></section>`;
    return;
  }

  const shown = () => {
    const v = q.trim().toLowerCase();
    return v ? rows.filter(r => [r.id, r.nick, r.email, r.phone].some(x => x && String(x).toLowerCase().includes(v))) : rows;
  };
  const body = () => shown().map((r, i) => `<tr>
      <td><button class="linkbtn mono" type="button" data-copy="${i}" title="${esc(r.id)}">${esc(String(r.id).slice(0, 8))}</button></td>
      <td><b>${esc(r.nick)}</b>${r.is_admin ? ` <span class="chip adm-chip">${t('админ')}</span>` : ''}</td>
      <td>${r.email ? esc(r.email) : ''}${r.email && r.phone ? '<br>' : ''}${r.phone ? esc(st.prettyPhone(r.phone)) : ''}${!r.email && !r.phone ? '<span class="mut">—</span>' : ''}</td>
      <td>${t(METHOD[r.method] || r.method)}${r.method === 'email' && r.confirmed === false ? `<br><span class="tiny mut">${t('почта не подтверждена')}</span>` : ''}</td>
      <td class="nowrap">${when(r.created_at)}</td>
      <td class="nowrap">${when(r.last_sign_in_at)}</td>
      <td class="mono">${r.password_hash ? esc(r.password_hash) : `<span class="mut">${t('без пароля')}</span>`}</td>
      <td>${!local && !r.is_admin ? `<button class="ibtn" type="button" data-del="${i}" aria-label="${esc(t('Удалить {n}', { n: r.nick }))}">${icon('trash')}</button>` : ''}</td></tr>`).join('')
    || `<tr><td colspan="8" class="mut">${q ? t('Никого не нашли') : t('Пока никто не зарегистрировался')}</td></tr>`;

  const count = m => rows.filter(r => r.method === m).length;
  const today = rows.filter(r => new Date(r.created_at).toDateString() === new Date().toDateString()).length;
  box.innerHTML = `<section class="panel stack">
      <div class="row between" style="align-items:flex-start"><div class="stack" style="gap:4px"><h2 class="h3">${icon('db')} ${t('База данных')}</h2>
        <p class="mut small">${local ? t('Supabase не подключён: показаны аккаунты только этого браузера. Подключение — в js/config.js.') : t('Supabase · PostgreSQL · таблица public.profiles. Доступ проверяет сама база.')}</p></div>
        <div class="row"><button class="btn sm" type="button" id="admRefresh">${icon('refresh')}${t('Обновить')}</button><button class="btn sm" type="button" id="admCsv">${icon('download')}CSV</button></div></div>
      <div class="facts adm-facts"><div><span class="tiny">${t('Всего')}</span><b class="num">${rows.length}</b></div><div><span class="tiny">${t('Почта')}</span><b class="num">${count('email')}</b></div><div><span class="tiny">${t('Телефон')}</span><b class="num">${count('phone')}</b></div><div><span class="tiny">Google</span><b class="num">${count('google')}</b></div><div><span class="tiny">${t('Сегодня')}</span><b class="num">${today}</b></div></div>
      <label class="sr" for="admQ">${t('Поиск')}</label><input class="input" id="admQ" type="search" placeholder="${t('Поиск по нику, почте, телефону или ID')}" value="${esc(q)}">
      <div class="adm-wrap"><table class="lb adm"><thead><tr><th>ID</th><th>${t('Ник')}</th><th>${t('Почта / телефон')}</th><th>${t('Вход')}</th><th>${t('Регистрация')}</th><th>${t('Последний вход')}</th><th>${t('Пароль')}</th><th><span class="sr">${t('Действия')}</span></th></tr></thead><tbody id="admBody">${body()}</tbody></table></div>
      <p class="hint">${local ? t('В учебном режиме пароль хранится как SHA-256 в этом браузере.') : t('Пароль хранится только как хеш bcrypt. В таблице видно лишь его начало — алгоритм и сложность; сам хеш и тем более пароль не выводятся никому.')}</p></section>`;

  const bindRows = () => {
    const list = shown();
    $$('[data-copy]', box).forEach(b => b.onclick = () => copy(String(list[Number(b.dataset.copy)].id)));
    $$('[data-del]', box).forEach(b => b.onclick = async () => {
      const r = list[Number(b.dataset.del)];
      if (!await ask(t('Удалить пользователя?'), t('Аккаунт «{n}» будет удалён из базы вместе с профилем. Отменить это нельзя.', { n: r.nick }), t('Удалить'), true)) return;
      try { await repo.deleteUser(r.id); rows = rows.filter(x => x.id !== r.id); toast(t('Пользователь удалён')); adminPanel(box); }
      catch (x) { toast(x.code === 'forbidden' ? t('Нет доступа') : t('Не удалось удалить — попробуйте позже'), 'err'); }
    });
  };
  bindRows();
  $('#admQ', box).oninput = e => { q = e.target.value; $('#admBody', box).innerHTML = body(); bindRows(); };
  $('#admRefresh', box).onclick = async () => {
    try { await load(true); adminPanel(box); toast(t('База обновлена')); }
    catch (x) { toast(t('База пользователей не ответила — попробуйте позже'), 'err'); }
  };
  $('#admCsv', box).onclick = () => saveBlob(new Blob([toCsv(shown())], { type: 'text/csv;charset=utf-8' }), `linguahub-users-${new Date().toISOString().slice(0, 10)}.csv`, t('Таблица сохранена'));
}
