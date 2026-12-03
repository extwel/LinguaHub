/* LinguaHub — подключение к базе пользователей Supabase.
   url — Project URL; anonKey — публичный ключ: publishable (sb_publishable_…) или старый anon public (eyJ…).
   Оба есть в Supabase: кнопка Connect или Project Settings → API Keys.
   Публичный ключ можно хранить в коде: доступ к данным ограничивают правила в supabase/schema.sql.
   Секретный ключ (sb_secret_… или service_role) сюда вставлять нельзя: он обходит все правила базы.
   Если поля пустые, сайт хранит аккаунты только в браузере (учебный режим). */
export const SUPABASE = {
  url: 'https://ahfvcelqmoszdypkagyz.supabase.co',
  anonKey: 'sb_publishable_0zw-Oqc3sCY0rWcusdNlOg_ix_OLjYA',
};
