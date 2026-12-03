-- LinguaHub — реестр пользователей сайта в Supabase (PostgreSQL).
-- Выполнить целиком в Supabase: SQL Editor → New query → вставить файл → Run.
-- Скрипт можно запускать повторно: он пересоздаёт функции и правила, данные не трогает.
--
-- Где что хранится:
--   auth.users        — встроенная таблица Supabase: почта, хеш пароля (bcrypt), даты входа.
--                       Пароль открытым текстом не хранится нигде, его не видят даже администраторы.
--   public.profiles   — профиль сайта: ID, ник, почта или телефон, способ входа, дата регистрации.
--   public.admins     — кто видит вкладку «База данных» (extwel и Aniyar1, см. admins.sql).
--
-- Доступ проверяет сама база (Row Level Security), а не код сайта: обычный пользователь
-- через API видит только свою строку, список всех пользователей отдаёт только admin_users(),
-- и только администратору.

-- ---------------------------------------------------------------- таблицы
create table if not exists public.profiles (
  id         uuid primary key references auth.users (id) on delete cascade,
  nick       text not null check (char_length(nick) between 3 and 20 and nick !~ '[[:space:]<>"''&/\\]'),
  email      text check (email is null or char_length(email) <= 254),
  phone      text check (phone is null or char_length(phone) <= 20),
  method     text not null default 'email' check (method in ('email', 'phone', 'google')),
  created_at timestamptz not null default now()
);
create unique index if not exists profiles_nick_unique on public.profiles (lower(nick));

create table if not exists public.admins (
  user_id uuid primary key references auth.users (id) on delete cascade
);

alter table public.profiles enable row level security;
alter table public.admins   enable row level security;   -- правил нет: через API таблицу не прочитать и не изменить

-- ---------------------------------------------------------------- кто администратор
create or replace function public.is_admin()
returns boolean language sql stable security definer set search_path = '' as $$
  select exists (select 1 from public.admins where user_id = auth.uid());
$$;

-- ---------------------------------------------------------------- правила для profiles
drop policy if exists profiles_select on public.profiles;
create policy profiles_select on public.profiles
  for select to authenticated using (id = auth.uid() or public.is_admin());

drop policy if exists profiles_update_own on public.profiles;
create policy profiles_update_own on public.profiles
  for update to authenticated using (id = auth.uid()) with check (id = auth.uid());

-- менять самому можно только ник и телефон; почту и способ входа задаёт регистрация
revoke all on public.profiles from anon, authenticated;
revoke all on public.admins   from anon, authenticated;
grant select on public.profiles to authenticated;
grant update (nick, phone) on public.profiles to authenticated;

-- ---------------------------------------------------------------- профиль создаётся при регистрации
-- Сайт передаёт ник, способ входа и телефон в метаданных регистрации; строку пишет база.
create or replace function public.handle_new_user()
returns trigger language plpgsql security definer set search_path = '' as $$
declare
  m text := coalesce(new.raw_user_meta_data ->> 'method', 'email');
begin
  insert into public.profiles (id, nick, email, phone, method)
  values (
    new.id,
    coalesce(nullif(trim(new.raw_user_meta_data ->> 'nick'), ''), 'user_' || left(new.id::text, 8)),
    coalesce(new.email, nullif(left(new.raw_user_meta_data ->> 'email', 254), '')),
    nullif(left(new.raw_user_meta_data ->> 'phone', 20), ''),
    case when m in ('email', 'phone', 'google') then m else 'email' end
  );
  return new;
end $$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

-- ---------------------------------------------------------------- свободен ли ник (форма регистрации)
create or replace function public.nick_available(n text)
returns boolean language sql stable security definer set search_path = '' as $$
  select not exists (select 1 from public.profiles where lower(nick) = lower(trim(n)));
$$;

-- ---------------------------------------------------------------- вкладка «База данных»
-- Вместо хеша пароля отдаётся только его начало ($2a$10$…): видно, что это bcrypt,
-- но сам хеш из базы не уходит.
create or replace function public.admin_users()
returns table (
  id uuid, nick text, email text, phone text, method text,
  created_at timestamptz, last_sign_in_at timestamptz,
  confirmed boolean, password_hash text, is_admin boolean
) language plpgsql stable security definer set search_path = '' as $$
begin
  if not public.is_admin() then
    raise exception 'Нет доступа' using errcode = '42501';
  end if;
  return query
    select p.id, p.nick, p.email, p.phone, p.method, p.created_at, u.last_sign_in_at,
           (u.email_confirmed_at is not null),
           case when coalesce(u.encrypted_password, '') = '' then null
                else left(u.encrypted_password, 7) || '…' end,
           exists (select 1 from public.admins a where a.user_id = p.id)
    from public.profiles p
    join auth.users u on u.id = p.id
    order by p.created_at desc;
end $$;

create or replace function public.admin_delete_user(target uuid)
returns void language plpgsql security definer set search_path = '' as $$
begin
  if not public.is_admin() then
    raise exception 'Нет доступа' using errcode = '42501';
  end if;
  if exists (select 1 from public.admins where user_id = target) then
    raise exception 'Администратора удалить нельзя' using errcode = '42501';
  end if;
  delete from auth.users where id = target;   -- профиль удалится вместе с ним (on delete cascade)
end $$;

-- ---------------------------------------------------------------- кому можно вызывать функции
revoke execute on function public.is_admin()               from public, anon;
revoke execute on function public.nick_available(text)     from public;
revoke execute on function public.admin_users()            from public, anon;
revoke execute on function public.admin_delete_user(uuid)  from public, anon;
revoke execute on function public.handle_new_user()        from public, anon, authenticated;
grant  execute on function public.is_admin()               to authenticated;
grant  execute on function public.nick_available(text)     to anon, authenticated;
grant  execute on function public.admin_users()            to authenticated;
grant  execute on function public.admin_delete_user(uuid)  to authenticated;
