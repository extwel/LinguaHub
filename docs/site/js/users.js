/* LinguaHub — UserRepository: где хранится реестр пользователей.
   Тот же приём, что CourseRepository в Java-части: сайт вызывает одни и те же операции,
   а хранилище выбирается при запуске.
     localRepo    — только этот браузер (как InMemoryCourseRepository): облака нет, всё делает store.js;
     supabaseRepo — общая база PostgreSQL в Supabase (как FileCourseRepository — данные живут вне страницы).
   С Supabase сайт говорит обычными HTTP-запросами (Auth и REST API), без сторонних библиотек.
   Пароль уходит только в Supabase Auth, где хранится как bcrypt-хеш. */
import { SUPABASE } from './config.js';

const SESS_KEY = 'linguahub.cloud';   // сессии Supabase по локальным аккаунтам: { localId: {...} }

/* ошибка с понятным кодом: store.js переводит его в текст для пользователя */
export class CloudError extends Error {
  constructor(code, message) { super(message || code); this.code = code; }
}

const localRepo = {
  kind: 'local',
  async nickFree() { return true; },
  bind() {}, use() {}, forget() {},
  currentId: () => null,
};

function readSessions() { try { return JSON.parse(localStorage.getItem(SESS_KEY)) || {}; } catch (e) { return {}; } }
function writeSessions(all) { try { localStorage.setItem(SESS_KEY, JSON.stringify(all)); } catch (e) { /* хранилище недоступно */ } }

function toError(status, d) {
  const code = String((d && (d.error_code || d.code || d.error)) || '');
  const msg = String((d && (d.msg || d.message || d.error_description)) || '');
  if (code === 'user_already_exists' || /already (been )?registered/i.test(msg)) return new CloudError('exists', msg);
  if (code === 'invalid_credentials' || code === 'invalid_grant' && /credentials/i.test(msg) || /invalid login credentials/i.test(msg)) return new CloudError('credentials', msg);
  if (code === 'email_not_confirmed' || /email not confirmed/i.test(msg)) return new CloudError('unconfirmed', msg);
  if (code === 'anonymous_provider_disabled' || /anonymous sign-ins are disabled/i.test(msg)) return new CloudError('disabled', msg);
  if (code === 'weak_password') return new CloudError('weak', msg);
  if (status === 429 || /rate_limit/.test(code)) return new CloudError('rate', msg);
  if (code === '23505' || /duplicate key|database error saving new user/i.test(msg)) return new CloudError('nick', msg);
  if (code === '42501' || status === 403) return new CloudError('forbidden', msg);
  if (status === 401) return new CloudError('session', msg);
  return new CloudError('other', msg || 'HTTP ' + status);
}

function supabaseRepo(base, key) {
  base = base.replace(/\/+$/, '');
  let sessions = readSessions(), active = null, fresh = null, refreshing = null;

  async function call(path, { method = 'POST', body, token, prefer } = {}) {
    const headers = { apikey: key, Authorization: 'Bearer ' + (token || key), 'Content-Type': 'application/json' };
    if (prefer) headers.Prefer = prefer;
    let r;
    try { r = await fetch(base + path, { method, headers, body: body === undefined ? undefined : JSON.stringify(body) }); }
    catch (e) { throw new CloudError('offline', e && e.message); }
    const text = await r.text();
    let d = null; try { d = text ? JSON.parse(text) : null; } catch (e) { d = { message: text }; }
    if (!r.ok) throw toError(r.status, d);
    return d;
  }
  /* ответ /signup или /token → сессия; сохраняем, когда известен локальный аккаунт (bind) */
  function keep(d) {
    if (!d || !d.access_token) return null;
    fresh = { access_token: d.access_token, refresh_token: d.refresh_token, uid: d.user && d.user.id,
      expires_at: d.expires_at || Math.floor(Date.now() / 1000) + (d.expires_in || 3600) };
    if (active) { sessions[active] = fresh; writeSessions(sessions); }
    return fresh;
  }
  const current = () => (active && sessions[active]) || fresh;
  async function token() {
    const s = current();
    if (!s) return null;
    if (s.expires_at - 60 > Date.now() / 1000) return s.access_token;
    if (!refreshing) {
      refreshing = call('/auth/v1/token?grant_type=refresh_token', { body: { refresh_token: s.refresh_token } })
        .then(keep)
        .catch(e => { if (e.code !== 'offline' && active) { delete sessions[active]; writeSessions(sessions); } fresh = null; return null; })
        .finally(() => { refreshing = null; });
    }
    const n = await refreshing;
    return n && n.access_token;
  }
  async function authed() {
    const tk = await token();
    if (!tk) throw new CloudError('session');
    return tk;
  }
  const rpc = async (fn, args = {}, tk) => call('/rest/v1/rpc/' + fn, { body: args, token: tk });

  return {
    kind: 'supabase',
    /* какой локальный аккаунт сейчас вошёл: у каждого своя сессия Supabase */
    use(localId) { active = localId; fresh = null; },
    bind(localId) { active = localId; if (fresh) { sessions[localId] = fresh; writeSessions(sessions); } },
    forget(localId) { delete sessions[localId]; writeSessions(sessions); },
    currentId: () => { const s = current(); return s && s.uid; },

    async nickFree(nick) { return (await rpc('nick_available', { n: nick })) !== false; },

    /* регистрация по почте; при включённом подтверждении почты сессии ещё нет */
    async signUp({ email, password, nick }) {
      const d = await call('/auth/v1/signup', { body: { email, password, data: { nick, method: 'email' } } });
      keep(d);
      const u = d.user || d;
      return { id: u.id, confirm: !d.access_token };
    },
    /* вход по телефону и «через Google» на сайте учебный: такой пользователь получает
       анонимный аккаунт Supabase, а ник и контакт попадают в профиль */
    async signUpDemo({ method, nick, phone, email }) {
      const d = await call('/auth/v1/signup', { body: { data: { nick, method, phone: phone || '', email: email || '' } } });
      keep(d);
      return { id: d.user.id };
    },
    async signIn(email, password) {
      const d = await call('/auth/v1/token?grant_type=password', { body: { email, password } });
      keep(d);
      const rows = await call(`/rest/v1/profiles?id=eq.${encodeURIComponent(d.user.id)}&select=nick,created_at`, { method: 'GET', token: d.access_token });
      const p = (rows && rows[0]) || {};
      return { id: d.user.id, email: d.user.email, nick: p.nick || '', created: Date.parse(p.created_at || d.user.created_at) || Date.now() };
    },
    async updateProfile(fields) {
      const tk = await authed();
      await call(`/rest/v1/profiles?id=eq.${encodeURIComponent(current().uid)}`, { method: 'PATCH', token: tk, body: fields, prefer: 'return=minimal' });
    },
    /* письмо со ссылкой для нового пароля; ссылка возвращает на сайт с #access_token…&type=recovery */
    async requestReset(email, redirectTo) {
      await call('/auth/v1/recover?redirect_to=' + encodeURIComponent(redirectTo), { body: { email } });
    },
    adoptLink(params) {
      active = null;
      keep({ access_token: params.get('access_token'), refresh_token: params.get('refresh_token'),
        expires_in: Number(params.get('expires_in')) || 3600, user: null });
    },
    async setPassword(password) {
      const d = await call('/auth/v1/user', { method: 'PUT', token: await authed(), body: { password } });
      return { id: d.id, email: d.email };
    },

    /* администраторы: проверку делает база (функции admin_* отказывают всем, кроме public.admins) */
    async isAdmin() {
      const tk = await token();
      if (!tk) return false;
      try { return (await rpc('is_admin', {}, tk)) === true; } catch (e) { return false; }
    },
    async listUsers() { return (await rpc('admin_users', {}, await authed())) || []; },
    async deleteUser(id) { await rpc('admin_delete_user', { target: id }, await authed()); },
  };
}

export const repo = SUPABASE.url && SUPABASE.anonKey ? supabaseRepo(SUPABASE.url, SUPABASE.anonKey) : localRepo;
