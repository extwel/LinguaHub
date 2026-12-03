-- LinguaHub — кто видит вкладку «База данных».
-- Сначала extwel и Aniyar1 регистрируются на сайте по почте и паролю.
-- Потом этот запрос выполняется в Supabase: SQL Editor → вставить → заменить почты → Run.
-- Почты администраторов в репозиторий не коммитятся: подставьте их только в SQL Editor.

insert into public.admins (user_id)
select u.id
from auth.users u
where u.email in ('ПОЧТА_EXTWEL@example.com', 'ПОЧТА_ANIYAR1@example.com')
on conflict do nothing;

-- Проверка: должно быть две строки.
select p.nick, p.email
from public.admins a
join public.profiles p on p.id = a.user_id;
