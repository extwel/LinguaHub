/* LinguaHub — словарь интерфейса: русский | English | қазақ тілі.
   Одна строка — одна фраза; {x} — подстановки, их имена не переводятся. */
export const DICT = `
# --- общее, каркас, шапка, подвал ---
Слишком много вопросов подряд — подождите минуту|Too many questions in a row — please wait a minute|Сұрақтар тым көп — бір минут күте тұрыңыз
В каждом курсе 5 уроков и сертификат.|Every course has 5 lessons and a certificate.|Әр курста 5 сабақ және сертификат бар.
Расскажите чуть подробнее — помогу разобраться.|Tell me a bit more and I'll help you sort it out.|Сәл толығырақ айтыңыз — көмектесемін.
Я помогаю только по LinguaHub: курсы, уровни, цены, скидки, оплата, игры и сертификаты. Спросите что-нибудь об этом — отвечу.|I only help with LinguaHub: courses, levels, prices, discounts, payment, games and certificates. Ask me about any of these.|Мен тек LinguaHub бойынша көмектесемін: курстар, деңгейлер, бағалар, жеңілдіктер, төлем, ойындар және сертификаттар. Осылар туралы сұраңыз.
чтобы заниматься с ИИ|to practise with the AI|ЖИ-мен жаттығу үшін
чтобы открыть этот раздел|to open this section|бұл бөлімді ашу үшін
Что-то пошло не так|Something went wrong|Бірдеңе дұрыс болмады
Обновите страницу или вернитесь на главную.|Reload the page or go back home.|Бетті жаңартыңыз немесе басты бетке оралыңыз.
На главную|Home|Басты бетке
чтобы продолжить|to continue|жалғастыру үшін
Разделы|Sections|Бөлімдер
LinguaHub — на главную|LinguaHub — home|LinguaHub — басты бет
К содержимому|Skip to content|Мазмұнға өту
Огонёк: серия {n}|Streak: {n}|Жалын: {n} қатарынан
, сегодня зажжён|, lit today|, бүгін жанды
, сегодня ещё не зажжён|, not lit yet today|, бүгін әлі жанбады
Язык сайта|Site language|Сайт тілі
Включить светлую тему|Switch to light theme|Жарық тақырыпты қосу
Включить тёмную тему|Switch to dark theme|Қараңғы тақырыпты қосу
Светлая тема|Light theme|Жарық тақырып
Тёмная тема|Dark theme|Қараңғы тақырып
Корзина|Cart|Себет
Личный кабинет|My account|Жеке кабинет
непрочитанных|unread|оқылмаған
Войти|Sign in|Кіру
чтобы открыть корзину|to open your cart|себетті ашу үшін
Огонёк|Streak|Жалын
{n} подряд|{n} in a row|{n} қатарынан
Сегодня огонёк уже горит. Возвращайтесь завтра, чтобы получить +1.|Your streak is lit for today. Come back tomorrow for +1.|Бүгін жалын жанып тұр. +1 алу үшін ертең қайта келіңіз.
Сегодня вы ещё не занимались: пройдите урок или сыграйте в слово, и огонёк загорится.|You haven't practised today yet: do a lesson or play a word game to light your streak.|Бүгін әлі жаттықпадыңыз: сабақ өтіңіз немесе сөз ойынын ойнаңыз — жалын жанады.
Серия начнётся с первого занятия: урок, игра, Speaking или Writing.|Your streak starts with your first activity: a lesson, a game, Speaking or Writing.|Серия алғашқы жаттығудан басталады: сабақ, ойын, Speaking немесе Writing.
Рекорд: {n}. Пропуск дня обнуляет серию — мы напомним во «Входящих».|Best: {n}. Missing a day resets the streak — we'll remind you in your Inbox.|Рекорд: {n}. Бір күн өткізсеңіз, серия нөлденеді — «Кіріс хаттарда» еске саламыз.
Зажечь игрой|Light it with a game|Ойынмен жағу
Огонёк — ваша серия дней|The streak is your run of days|Жалын — сіздің күндер сериясыңыз
Занимайтесь каждый день — огонёк растёт: 1, 2, 3… Пропустили день — серия начнётся заново.|Practise every day and the streak grows: 1, 2, 3… Miss a day and it starts over.|Күн сайын жаттығыңыз — жалын өседі: 1, 2, 3… Бір күн өткізсеңіз, серия басынан басталады.
Войти и начать|Sign in and start|Кіріп, бастау
Огонёк горит: {n} подряд!|Streak lit: {n} in a row!|Жалын жанды: {n} қатарынан!
Онлайн-школа английского, казахского, русского, китайского и японского языков от A1 до C1.|Online school of English, Kazakh, Russian, Chinese and Japanese, from A1 to C1.|Ағылшын, қазақ, орыс, қытай және жапон тілдерінің A1-ден C1-ге дейінгі онлайн-мектебі.
Контакты|Contacts|Байланыс
Телефон|Phone|Телефон
Почта|Email|Пошта
Офис|Office|Кеңсе
Открыть в 2ГИС|Open in 2GIS|2GIS-те ашу
Курсы|Courses|Курстар
Игры|Games|Ойындар
Учебный проект: оплата, SMS и письма работают в демонстрационном режиме|Student project: payments, SMS and emails work in demo mode|Оқу жобасы: төлем, SMS және хаттар демо-режимде жұмыс істейді
Есть вопрос? Я помогу|Got a question? I can help|Сұрағыңыз бар ма? Көмектесемін
Открыть чат с помощником {name}|Open chat with assistant {name}|{name} көмекшісімен чатты ашу
Чат с помощником|Assistant chat|Көмекшімен чат
ИИ-помощник · онлайн|AI assistant · online|ЖИ-көмекші · желіде
Свернуть чат|Minimise chat|Чатты жасыру
Сообщение помощнику|Message to the assistant|Көмекшіге хабарлама
Спросите о курсах, оплате, играх…|Ask about courses, payment, games…|Курстар, төлем, ойындар туралы сұраңыз…
Отправить|Send|Жіберу
Не получилось ответить. Попробуйте ещё раз.|Couldn't answer. Please try again.|Жауап бере алмадым. Қайталап көріңіз.
Файл сохранён: {f}|File saved: {f}|Файл сақталды: {f}
В этом окне скачивание недоступно — откройте страницу в браузере|Downloads aren't available in this window — open the page in a browser|Бұл терезеде жүктеу мүмкін емес — бетті браузерде ашыңыз
Сертификат сохранён|Certificate saved|Сертификат сақталды
Скачивание отменено|Download cancelled|Жүктеу тоқтатылды
Окно подтверждения уже открыто — подождите|The confirmation window is already open — please wait|Растау терезесі ашық тұр — күте тұрыңыз
Не удалось сохранить файл|Couldn't save the file|Файлды сақтау мүмкін болмады
Главный корпус КазНАИУ, проспект Абая, 8, Алматы|KazNARU main building, 8 Abay Avenue, Almaty|ҚазҰАЗУ бас корпусы, Абай даңғылы, 8, Алматы
Пройдено {p}%|{p}% complete|{p}% өтілді
# --- аккаунты и правила ---
Ник: 3–20 символов, буквы, цифры, точка, дефис или подчёркивание|Nickname: 3–20 characters — letters, digits, dot, hyphen or underscore|Ник: 3–20 таңба — әріп, сан, нүкте, дефис немесе астын сызу
Этот ник уже занят|This nickname is already taken|Бұл ник бос емес
Проверьте адрес почты|Check the email address|Пошта мекенжайын тексеріңіз
Пароль — минимум 6 символов|Password must be at least 6 characters|Құпиясөз кемінде 6 таңба болуы керек
Такая почта уже зарегистрирована — войдите|This email is already registered — sign in|Бұл пошта тіркелген — кіріңіз
Аккаунт с такой почтой не найден|No account with this email|Мұндай поштасы бар аккаунт табылмады
Неверный пароль|Wrong password|Құпиясөз қате
Код устарел — запросите новый|The code has expired — request a new one|Код ескірді — жаңасын сұраңыз
Неверный код|Wrong code|Код қате
Для входа через Google нужен адрес @gmail.com|Google sign-in needs an @gmail.com address|Google арқылы кіру үшін @gmail.com мекенжайы керек
Аккаунт с паролем для этой почты не найден|No password account found for this email|Бұл поштаға құпиясөзі бар аккаунт табылмады
Аккаунт не найден|Account not found|Аккаунт табылмады
Добро пожаловать в LinguaHub|Welcome to LinguaHub|LinguaHub-қа қош келдіңіз
Выберите язык и уровень в каталоге. Промокод WELCOME10 даёт −10% на первую покупку.|Choose a language and level in the catalogue. Promo code WELCOME10 gives 10% off your first purchase.|Каталогтан тіл мен деңгейді таңдаңыз. WELCOME10 промокоды алғашқы сатып алуға 10% жеңілдік береді.
Войдите в аккаунт|Please sign in|Аккаунтқа кіріңіз
Ник можно сменить через {n}|You can change your nickname in {n}|Никті {n} кейін өзгертуге болады
Эта почта уже привязана к другому аккаунту|This email is linked to another account|Бұл пошта басқа аккаунтқа байланған
Номер в формате +7 7XX XXX XX XX|Number format: +7 7XX XXX XX XX|Нөмір пішімі: +7 7XX XXX XX XX
Этот номер уже привязан к другому аккаунту|This number is linked to another account|Бұл нөмір басқа аккаунтқа байланған
SMS на {p}|SMS to {p}|{p} нөміріне SMS
письмо на {e}|email to {e}|{e} поштасына хат
уведомление в кабинете|notification in your account|кабинеттегі хабарлама
Серия прервалась|Your streak ended|Серия үзілді
Огонёк погас после серии в {n}. Начните заново: пройдите урок или сыграйте в слово.|Your streak went out after {n}. Start again: do a lesson or play a word game.|Жалын {n} сериядан кейін сөнді. Қайта бастаңыз: сабақ өтіңіз немесе сөз ойынын ойнаңыз.
Не потеряйте серию|Don't lose your streak|Серияны жоғалтпаңыз
Сегодня вы ещё не занимались. Сыграйте одну «Молнию» или пройдите урок, чтобы огонёк стал {n}.|You haven't practised today. Play one round of Lightning or do a lesson to make your streak {n}.|Бүгін әлі жаттықпадыңыз. Жалын {n} болуы үшін бір «Найзағай» ойнаңыз немесе сабақ өтіңіз.
Вы {p}-е место за {m}!|You took place {p} for {m}!|{m} бойынша {p}-орын сіздікі!
Ваш личный промокод {code} даёт скидку {pct}% на любой курс. Действует 30 дней, один раз.|Your personal promo code {code} gives {pct}% off any course. Valid for 30 days, one use.|{code} жеке промокоды кез келген курсқа {pct}% жеңілдік береді. 30 күн жарамды, бір рет.
Курс не найден|Course not found|Курс табылмады
Вы уже купили этот курс|You've already bought this course|Бұл курсты сатып алғансыз
Введите промокод|Enter a promo code|Промокодты енгізіңіз
Недействительный промокод|Invalid promo code|Промокод жарамсыз
Корзина пуста|Your cart is empty|Себет бос
Скидка не может превышать стоимость корзины|The discount can't exceed the cart total|Жеңілдік себет құнынан аспауы керек
Введите код сертификата|Enter the gift card code|Сертификат кодын енгізіңіз
Недействительный сертификат|Invalid gift card|Сертификат жарамсыз
Сертификат уже использован|This gift card has been used|Сертификат пайдаланылған
Сертификат уже применён к заказу|A gift card is already applied|Сертификат тапсырысқа қолданылған
Заказ уже не требует оплаты|Nothing left to pay for this order|Тапсырыс үшін төлеудің қажеті жоқ
Сумма пополнения — от 500 до 1 000 000 ₸|Top-up amount: 500 to 1,000,000 ₸|Толтыру сомасы — 500-ден 1 000 000 ₸-ге дейін
Баланс пополнен|Balance topped up|Баланс толтырылды
+{n} ₸ через {bank} (демо-оплата). Баланс: {b} ₸. Деньги на балансе тратятся только на курсы LinguaHub.|+{n} ₸ via {bank} (demo payment). Balance: {b} ₸. Balance money can only be spent on LinguaHub courses.|{bank} арқылы +{n} ₸ (демо-төлем). Баланс: {b} ₸. Балансқа түскен ақша тек LinguaHub курстарына жұмсалады.
Курс уже куплен:|Course already bought:|Курс сатып алынған:
Укажите имя и фамилию для сертификата курса «{c}»|Enter a first and last name for the “{c}” certificate|«{c}» курсының сертификаты үшін аты-жөніңізді жазыңыз
Недостаточно средств на балансе|Not enough money on your balance|Баланста қаражат жеткіліксіз
Покупка оформлена|Purchase complete|Сатып алу рәсімделді
{titles}. Оплачено {sum} ₸ {how}. Курсы доступны в «Моих курсах».|{titles}. Paid {sum} ₸ {how}. Your courses are in My courses.|{titles}. {sum} ₸ төленді, {how}. Курстар «Менің курстарымда».
с баланса|from your balance|баланстан
через {bank} (демо-оплата)|via {bank} (demo payment)|{bank} арқылы (демо-төлем)
Доступ запрещён: сначала приобретите курс|Access denied: buy the course first|Қолжетімсіз: алдымен курсты сатып алыңыз
Обучение недоступно в текущем состоянии:|Learning isn't available in the current state:|Қазіргі күйде оқу қолжетімсіз:
Сертификат готов|Certificate ready|Сертификат дайын
Поздравляем! Сертификат «{c}» выдан на имя {name}. Скачать его можно в «Моих курсах».|Congratulations! The “{c}” certificate has been issued to {name}. Download it in My courses.|Құттықтаймыз! «{c}» сертификаты {name} атына берілді. Оны «Менің курстарымнан» жүктей аласыз.
Сертификат уже выдан — имя изменить нельзя|The certificate has been issued — the name can't be changed|Сертификат берілген — атын өзгерту мүмкін емес
Укажите имя и фамилию|Enter a first and last name|Аты-жөніңізді жазыңыз
Закрыть|Close|Жабу
Да|Yes|Иә
Отмена|Cancel|Бас тарту
Скопировано|Copied|Көшірілді
Не удалось скопировать — выделите текст вручную|Couldn't copy — select the text manually|Көшіру мүмкін болмады — мәтінді қолмен белгілеңіз
# --- вход ---
Регистрация|Sign up|Тіркелу
Вход в LinguaHub|Sign in to LinguaHub|LinguaHub-қа кіру
Войдите или создайте аккаунт, {why}.|Sign in or create an account {why}.|{why} кіріңіз немесе аккаунт ашыңыз.
Аккаунт нужен для покупки курсов, игр на очки и занятий с ИИ.|You need an account to buy courses, play for points and practise with the AI.|Курс сатып алу, ұпайға ойнау және ЖИ-мен жаттығу үшін аккаунт керек.
С возвращением! Выберите удобный способ входа.|Welcome back! Choose how you'd like to sign in.|Қайта оралуыңызбен! Ыңғайлы кіру тәсілін таңдаңыз.
Способ входа|Sign-in method|Кіру тәсілі
Пароль|Password|Құпиясөз
Минимум 6 символов|At least 6 characters|Кемінде 6 таңба
Ваш пароль|Your password|Құпиясөзіңіз
Ник|Nickname|Ник
Например, aru_kz|For example, aru_kz|Мысалы, aru_kz
Виден в таблице лидеров. Сменить можно раз в 7 дней.|Shown in the leaderboard. You can change it once every 7 days.|Көшбасшылар кестесінде көрінеді. 7 күнде бір рет өзгертуге болады.
Создать аккаунт|Create account|Аккаунт ашу
Забыли пароль?|Forgot your password?|Құпиясөзді ұмыттыңыз ба?
Номер телефона|Phone number|Телефон нөмірі
Код из SMS|SMS code|SMS коды
4 цифры|4 digits|4 сан
Например, dauren07|For example, dauren07|Мысалы, dauren07
Номер новый — придумайте ник для таблицы лидеров.|New number — pick a nickname for the leaderboard.|Нөмір жаңа — көшбасшылар кестесі үшін ник ойлап табыңыз.
Получить код|Get code|Код алу
или|or|немесе
Продолжить с Google|Continue with Google|Google арқылы жалғастыру
Уже есть аккаунт?|Already have an account?|Аккаунтыңыз бар ма?
Нет аккаунта?|No account yet?|Аккаунтыңыз жоқ па?
Зарегистрироваться|Sign up|Тіркелу
Учебная версия: SMS и письма не отправляются — код подтверждения показывается на экране. Пароль хранится только в этом браузере в виде хеша.|Student version: no SMS or emails are sent — the confirmation code is shown on screen. Your password is stored only in this browser, as a hash.|Оқу нұсқасы: SMS пен хаттар жіберілмейді — растау коды экранда көрсетіледі. Құпиясөз тек осы браузерде хеш түрінде сақталады.
Добро пожаловать, {n}!|Welcome, {n}!|Қош келдіңіз, {n}!
Демо-SMS на {p}: код {c}|Demo SMS to {p}: code {c}|{p} нөміріне демо-SMS: код {c}
Вход через Google|Sign in with Google|Google арқылы кіру
Демо-вход: настоящая авторизация Google требует сервера. Здесь достаточно адреса Gmail, пароль не нужен и не запрашивается.|Demo sign-in: real Google authorisation needs a server. Here a Gmail address is enough — no password is needed or asked for.|Демо-кіру: нақты Google авторизациясы серверді қажет етеді. Мұнда Gmail мекенжайы жеткілікті, құпиясөз сұралмайды.
Адрес Gmail|Gmail address|Gmail мекенжайы
Например, mira_b|For example, mira_b|Мысалы, mira_b
Продолжить|Continue|Жалғастыру
Восстановление пароля|Reset password|Құпиясөзді қалпына келтіру
Почта аккаунта|Account email|Аккаунт поштасы
Код из письма|Code from the email|Хаттағы код
Новый пароль|New password|Жаңа құпиясөз
Отправить код|Send code|Код жіберу
Сменить пароль|Change password|Құпиясөзді өзгерту
Демо-письмо: код подтверждения {c}. В рабочей версии он пришёл бы на почту.|Demo email: confirmation code {c}. In the live version it would arrive by email.|Демо-хат: растау коды {c}. Жұмыс нұсқасында ол поштаға келер еді.
Пароль изменён, вы вошли|Password changed, you're signed in|Құпиясөз өзгертілді, сіз кірдіңіз
# --- оплата ---
Оплата|Payment|Төлем
Оплата заказа|Order payment|Тапсырысты төлеу
Оплата картой или в приложении банка|Pay by card or in the bank app|Картамен немесе банк қосымшасында төлеу
Демо-оплата: данные карты не запрашиваются, реальные деньги не списываются.|Demo payment: no card details are requested and no real money is charged.|Демо-төлем: карта деректері сұралмайды, нақты ақша алынбайды.
демо|demo|демо
Получатель|Recipient|Алушы
Назначение|Purpose|Мақсаты
Сумма|Amount|Сома
Подтвердите платёж кодом. В рабочей версии банк прислал бы его в SMS или пуш-уведомлении, здесь он показан на экране:|Confirm the payment with a code. In the live version the bank would send it by SMS or push notification; here it's shown on screen:|Төлемді кодпен растаңыз. Жұмыс нұсқасында банк оны SMS немесе хабарлама арқылы жіберер еді, мұнда ол экранда:
Код подтверждения|Confirmation code|Растау коды
Назад|Back|Артқа
Оплатить {s}|Pay {s}|{s} төлеу
Неверный код подтверждения|Wrong confirmation code|Растау коды қате
Банк обрабатывает платёж…|The bank is processing the payment…|Банк төлемді өңдеп жатыр…
Оплата прошла|Payment successful|Төлем өтті
демо-режим|demo mode|демо-режим
Готово|Done|Дайын
Пополнить баланс|Top up balance|Балансты толтыру
Деньги на балансе тратятся только на курсы LinguaHub.|Balance money can only be spent on LinguaHub courses.|Балансқа түскен ақша тек LinguaHub курстарына жұмсалады.
Сумма, ₸|Amount, ₸|Сома, ₸
Выбрать банк|Choose bank|Банкті таңдау
Пополнение баланса|Balance top-up|Балансты толтыру
Баланс пополнен на {s}|Balance topped up by {s}|Баланс {s} толтырылды
# --- кабинет ---
Разделы кабинета|Account sections|Кабинет бөлімдері
Вход|Sign-in|Кіру
по номеру телефона|with phone number|телефон нөмірі арқылы
через Google|with Google|Google арқылы
по почте|with email|пошта арқылы
с {d}|since {d}|{d} бастап
Сменить фото|Change photo|Фотоны өзгерту
Убрать|Remove|Алып тастау
Сохранить|Save|Сақтау
Ник можно сменить через {n}: менять его можно раз в 7 дней.|You can change your nickname in {n}: it can be changed once every 7 days.|Никті {n} кейін өзгертуге болады: оны 7 күнде бір рет ауыстыруға болады.
Менять ник можно раз в 7 дней. Его видят другие игроки в таблице лидеров.|You can change your nickname once every 7 days. Other players see it in the leaderboard.|Никті 7 күнде бір рет өзгертуге болады. Оны көшбасшылар кестесінде басқа ойыншылар көреді.
Почта и телефон|Email and phone|Пошта және телефон
почта не привязана|no email linked|пошта байланбаған
Сменить|Change|Өзгерту
Привязать|Link|Байлау
телефон не привязан|no phone linked|телефон байланбаған
Очки за месяц|Points this month|Айдағы ұпай
Курсов|Courses|Курстар
Баланс LinguaHub|LinguaHub balance|LinguaHub балансы
Пополните баланс и оплачивайте курсы в один клик. Деньги с баланса тратятся только на курсы внутри сайта.|Top up your balance and pay for courses in one click. Balance money can only be spent on courses on this site.|Балансты толтырып, курстарды бір басумен төлеңіз. Баланстағы ақша тек осы сайттағы курстарға жұмсалады.
Пополнить|Top up|Толтыру
Купить курс|Buy a course|Курс сатып алу
Мои промокоды|My promo codes|Менің промокодтарым
{p}-е место за {m}|place {p} for {m}|{m} бойынша {p}-орын
Копировать|Copy|Көшіру
Личные промокоды получают игроки топ-3 месяца: −30%, −20% и −10%. Они приходят во «Входящие».|Personal promo codes go to the monthly top 3: 30%, 20% and 10% off. They arrive in your Inbox.|Жеке промокодтарды айдың үздік үштігі алады: −30%, −20% және −10%. Олар «Кіріс хаттарға» келеді.
Сюда приходят напоминания об огоньке, чеки, сертификаты и промокоды за топ месяца.|Streak reminders, receipts, certificates and monthly prize codes arrive here.|Мұнда жалын туралы еске салғыштар, түбіртектер, сертификаттар және ай үздіктеріне промокодтар келеді.
Отметить всё прочитанным|Mark all as read|Барлығын оқылды деп белгілеу
Открыть сертификат|Open certificate|Сертификатты ашу
канал: {c} — в учебной версии сообщение доставлено только сюда|channel: {c} — in the student version the message is delivered only here|арна: {c} — оқу нұсқасында хабар тек осында жеткізіледі
Удалить сообщение|Delete message|Хабарды жою
Входящих пока нет|Your inbox is empty|Кіріс хаттар әзірге жоқ
Пройдено {p}% · куплен {d} · оплачено {s} · сертификат на имя: {n}|{p}% complete · bought {d} · paid {s} · certificate name: {n}|{p}% өтілді · {d} сатып алынды · {s} төленді · сертификаттағы аты: {n}
Повторить|Review|Қайталау
Учиться|Study|Оқу
Сертификат|Certificate|Сертификат
Имя для сертификата|Name for the certificate|Сертификаттағы аты-жөні
Удалить «{c}» из истории|Remove “{c}” from history|«{c}» тарихтан жою
Курсов пока нет|No courses yet|Курстар әзірге жоқ
Выберите язык и уровень в каталоге.|Choose a language and level in the catalogue.|Каталогтан тіл мен деңгейді таңдаңыз.
К курсам|To courses|Курстарға
Уведомления|Notifications|Хабарландырулар
Напоминать об огоньке|Remind me about my streak|Жалын туралы еске салу
почту|email|пошта
Отправка SMS и писем требует сервера. В учебной версии напоминания приходят во «Входящие» кабинета.|Sending SMS and emails needs a server. In the student version reminders arrive in your Inbox.|SMS пен хат жіберу үшін сервер керек. Оқу нұсқасында еске салғыштар кабинеттің «Кіріс хаттарына» келеді.
Демонстрация для защиты|Demo for the presentation|Қорғауға арналған демо
Перемотка дней показывает, как огонёк сереет, приходит напоминание и серия обнуляется. Сейчас: {d}.|Skipping days shows how the streak greys out, a reminder arrives and the streak resets. Current date: {d}.|Күндерді алға жылжыту жалынның сұрғылт болуын, еске салғыштың келуін және серияның нөлденуін көрсетеді. Қазір: {d}.
Перемотать на день вперёд|Skip one day ahead|Бір күн алға жылжыту
Вернуть сегодняшнюю дату|Back to today's date|Бүгінгі күнді қайтару
Выйти из аккаунта {n}|Sign out of {n}|{n} аккаунтынан шығу
Выйти|Sign out|Шығу
Выберите изображение|Choose an image|Сурет таңдаңыз
Фото обновлено|Photo updated|Фото жаңартылды
Не удалось открыть изображение|Couldn't open the image|Суретті ашу мүмкін болмады
Ник сохранён|Nickname saved|Ник сақталды
Удалить курс из истории?|Remove the course from history?|Курсты тарихтан жою керек пе?
«{c}» исчезнет из истории и из «Моих курсов», прогресс и сертификат будут удалены. Деньги не возвращаются.|“{c}” will disappear from history and My courses; progress and the certificate will be deleted. No refund is given.|«{c}» тарихтан және «Менің курстарымнан» жойылады, прогресс пен сертификат өшіріледі. Ақша қайтарылмайды.
Удалить|Delete|Жою
Удалено из истории|Removed from history|Тарихтан жойылды
Теперь {d}. Загляните во «Входящие» и на огонёк в шапке.|It's now {d}. Check your Inbox and the streak in the header.|Қазір {d}. «Кіріс хаттарды» және жоғарыдағы жалынды қараңыз.
Дата возвращена|Date restored|Күн қайтарылды
Вы вышли из аккаунта|You've signed out|Сіз аккаунттан шықтыңыз
Новая почта|New email|Жаңа пошта
Новый номер|New number|Жаңа нөмір
Подтвердить|Confirm|Растау
Демо: код {c}. В рабочей версии он пришёл бы на новую почту.|Demo: code {c}. In the live version it would arrive at the new email.|Демо: код {c}. Жұмыс нұсқасында ол жаңа поштаға келер еді.
Демо: код {c}. В рабочей версии он пришёл бы в SMS на новый номер.|Demo: code {c}. In the live version it would arrive by SMS to the new number.|Демо: код {c}. Жұмыс нұсқасында ол жаңа нөмірге SMS болып келер еді.
Почта изменена|Email changed|Пошта өзгертілді
Номер изменён|Number changed|Нөмір өзгертілді
Сертификат курса «{c}» система выдаст автоматически после пятого урока на это имя.|The system will automatically issue the “{c}” certificate in this name after the fifth lesson.|Жүйе «{c}» курсының сертификатын бесінші сабақтан кейін осы атқа автоматты түрде береді.
Имя и фамилия|First and last name|Аты-жөні
Имя сохранено|Name saved|Аты сақталды
# --- корзина и оформление ---
{h} ч|{h} h|{h} сағ
5 уроков|5 lessons|5 сабақ
сертификат|certificate|сертификат
Убрать {c}|Remove {c}|{c} алып тастау
Промокод|Promo code|Промокод
применён|applied|қолданылды
Применить|Apply|Қолдану
Подарочный сертификат|Gift card|Сыйлық сертификаты
зачтено {a}, остаток после покупки {b}|{a} applied, {b} left after purchase|{a} есептелді, сатып алудан кейінгі қалдық {b}
Код сертификата|Gift card code|Сертификат коды
Итог заказа|Order summary|Тапсырыс қорытындысы
Скидка|Discount|Жеңілдік
К оплате|To pay|Төлеуге
Оформить|Check out|Рәсімдеу
Добавить ещё курс|Add another course|Тағы курс қосу
Выберите язык и уровень — курс появится здесь.|Choose a language and level and the course will appear here.|Тіл мен деңгейді таңдаңыз — курс осында пайда болады.
Промокод {c} отменён: он не подходит к новой сумме корзины|Promo code {c} removed: it doesn't fit the new cart total|{c} промокоды алынды: ол себеттің жаңа сомасына сай емес
Промокод применён|Promo code applied|Промокод қолданылды
Личный промокод применён|Personal promo code applied|Жеке промокод қолданылды
Сертификат применён|Gift card applied|Сертификат қолданылды
Нечего оформлять|Nothing to check out|Рәсімдейтін ештеңе жоқ
Корзина пуста.|Your cart is empty.|Себет бос.
Оформление|Checkout|Рәсімдеу
После пятого урока система сама выдаст сертификат каждого курса на это имя. Изменить его можно в кабинете до выдачи.|After the fifth lesson the system issues each course certificate in this name. You can change it in your account before it's issued.|Бесінші сабақтан кейін жүйе әр курстың сертификатын осы атқа өзі береді. Оны берілгенге дейін кабинетте өзгертуге болады.
Способ оплаты|Payment method|Төлем тәсілі
На балансе {s}|Balance: {s}|Баланста {s}
не хватает {s}|{s} short|{s} жетпейді
Картой или в приложении банка · демо|Card or bank app · demo|Карта немесе банк қосымшасы · демо
Не хватает {s}|{s} short|{s} жетпейді
Оплата демонстрационная: реальные деньги не списываются.|Payment is a demo: no real money is charged.|Төлем демонстрациялық: нақты ақша алынбайды.
Подтвердить покупку|Confirm purchase|Сатып алуды растау
Укажите имя и фамилию для курса «{c}»|Enter a first and last name for “{c}”|«{c}» курсы үшін аты-жөніңізді жазыңыз
Оплата курсов|Course payment|Курстарды төлеу
Недостаточно средств на балансе — пополните или выберите банк|Not enough on your balance — top up or choose a bank|Баланста қаражат жеткіліксіз — толтырыңыз немесе банк таңдаңыз
Курсы ваши!|The courses are yours!|Курстар сіздікі!
Оплачено {s}. Начните первый урок — огонёк загорится сегодня же.|Paid {s}. Start your first lesson and your streak lights up today.|{s} төленді. Алғашқы сабақты бастаңыз — жалын бүгін-ақ жанады.
В кабинет|To my account|Кабинетке
# --- обучение и сертификат ---
Курс не куплен|Course not bought|Курс сатып алынбаған
Доступ к урокам открывается после покупки.|Lessons open after purchase.|Сабақтар сатып алғаннан кейін ашылады.
К курсу|To the course|Курсқа
Мои курсы|My courses|Менің курстарым
Пройдено {p}% · {d} из 5 уроков · сертификат на имя {n}|{p}% complete · {d} of 5 lessons · certificate name {n}|{p}% өтілді · 5 сабақтың {d} · сертификаттағы аты {n}
изменить|change|өзгерту
Послушать|Listen|Тыңдау
Урок пройден|Lesson complete|Сабақ өтілді
Завершить урок|Complete lesson|Сабақты аяқтау
пройден|done|өтілді
урок {n}|lesson {n}|{n}-сабақ
Озвучка недоступна в этом браузере|Speech isn't available in this browser|Бұл браузерде дыбыстау қолжетімсіз
Сертификат готов!|Your certificate is ready!|Сертификат дайын!
Курс «{c}» пройден. Сертификат выдан на имя {n}.|“{c}” is complete. The certificate has been issued to {n}.|«{c}» курсы өтілді. Сертификат {n} атына берілді.
Сертификат ещё не выдан|The certificate hasn't been issued yet|Сертификат әлі берілмеген
Он появится автоматически после пятого урока курса.|It appears automatically after the fifth lesson of the course.|Ол курстың бесінші сабағынан кейін автоматты түрде пайда болады.
Продолжить обучение|Continue learning|Оқуды жалғастыру
PDF для печати|PDF for printing|Басып шығаруға PDF
Сертификат {c} на имя {n}|Certificate {c} for {n}|{n} атына {c} сертификаты
Сертификат выдан автоматически: курс и имя взяты из записи о покупке «{c}».|Issued automatically: the course and name come from the “{c}” purchase record.|Сертификат автоматты түрде берілді: курс пен аты «{c}» сатып алу жазбасынан алынды.
Скачивание в этом окне недоступно — откройте страницу в браузере.|Downloads aren't available in this window — open the page in a browser.|Бұл терезеде жүктеу мүмкін емес — бетті браузерде ашыңыз.
# --- каталог ---
Уровень|Level|Деңгей
В корзине|In cart|Себетте
Купить|Buy|Сатып алу
В корзину|Add to cart|Себетке
чтобы купить курс|to buy a course|курс сатып алу үшін
«{c}» в корзине|“{c}” added to cart|«{c}» себетте
Этот курс уже в корзине|This course is already in your cart|Бұл курс себетте бар
чтобы добавить курс в корзину|to add a course to your cart|курсты себетке қосу үшін
Выберите уровень вкладкой — карточки покажут цену и объём курса этого уровня для каждого языка.|Pick a level tab and the cards show that level's price and length for each language.|Деңгейді қойындыдан таңдаңыз — карточкалар әр тілдегі осы деңгей курсының бағасы мен көлемін көрсетеді.
{name} уровень ({id}) · в каждом курсе 5 уроков и сертификат|{name} level ({id}) · every course has 5 lessons and a certificate|{name} деңгей ({id}) · әр курста 5 сабақ және сертификат
Подробнее: {l}|More about {l}|{l}: толығырақ
Подробнее|Details|Толығырақ
Все цены|All prices|Барлық бағалар
Язык|Language|Тіл
Промокоды WELCOME10, STUDENT15 и SAVE5000 вводятся в корзине.|Enter promo codes WELCOME10, STUDENT15 and SAVE5000 in the cart.|WELCOME10, STUDENT15 және SAVE5000 промокодтары себетте енгізіледі.
Такого языка нет|There's no such language|Мұндай тіл жоқ
Все курсы|All courses|Барлық курстар
Цена {lv}|{lv} price|{lv} бағасы
Объём|Length|Көлемі
Уроков|Lessons|Сабақ
{lv} уровень. Сертификат выдаётся автоматически после пятого урока — на имя, указанное при покупке.|{lv} level. The certificate is issued automatically after the fifth lesson, in the name given at purchase.|{lv} деңгей. Сертификат бесінші сабақтан кейін сатып алғанда көрсетілген атқа автоматты түрде беріледі.
Программа {lv}|{lv} programme|{lv} бағдарламасы
Слова из первого урока|Words from lesson one|Бірінші сабақтың сөздері
Все уровни|All levels|Барлық деңгейлер
куплен|bought|сатып алынды
Другие языки|Other languages|Басқа тілдер
# --- главная ---
Слово дня|Word of the day|Күн сөзі
Запомнено|Remembered|Есте сақталды
Запомнил|Got it|Есте сақтадым
Слово сохранено на сегодня. Завтра будет новое!|Word saved for today. A new one comes tomorrow!|Сөз бүгінге сақталды. Ертең жаңасы болады!
чтобы отмечать слова дня|to mark words of the day|күн сөздерін белгілеу үшін
Уроки|Lessons|Сабақтар
Пять уроков на курс|Five lessons per course|Әр курста бес сабақ
Короткие уроки с примерами, словами и озвучкой. Прогресс сохраняется, курс проходится в своём темпе.|Short lessons with examples, words and audio. Progress is saved, so you learn at your own pace.|Мысалдары, сөздері және дыбысы бар қысқа сабақтар. Прогресс сақталады, курсты өз қарқыныңызбен өтесіз.
Выбрать курс|Choose a course|Курс таңдау
Разговор с ИИ-собеседником|Talk with an AI partner|ЖИ-әңгімелесушімен сөйлесу
Говорите голосом или пишите на любом из пяти языков. Собеседник отвечает по теме и мягко поправляет фразы.|Speak or type in any of the five languages. Your partner stays on topic and gently corrects your phrases.|Бес тілдің кез келгенінде дауыспен сөйлеңіз немесе жазыңыз. Әңгімелесуші тақырып бойынша жауап беріп, фразаларды жұмсақ түзетеді.
Начать разговор|Start talking|Әңгіме бастау
Проверка текстов и эссе|Text and essay check|Мәтін мен эссе тексеру
Пишите эссе или письмо — получите исправленную версию, оценку и объяснение каждой ошибки простыми словами.|Write an essay or a letter and get a corrected version, a score and a plain-language explanation of every mistake.|Эссе немесе хат жазыңыз — түзетілген нұсқасын, бағасын және әр қатенің қарапайым түсіндірмесін аласыз.
Проверить текст|Check a text|Мәтінді тексеру
Пятибуквица и Молния|Five Letters and Lightning|Бесәріп және Найзағай
Угадывайте слова за шесть попыток или переводите на скорость. Очки идут в таблицу лидеров недели и месяца.|Guess words in six tries or translate against the clock. Points go to the weekly and monthly leaderboards.|Сөздерді алты әрекетте табыңыз немесе жылдамдыққа аударыңыз. Ұпайлар апта мен айдың көшбасшылар кестесіне түседі.
Сыграть|Play|Ойнау
Сертификат выдаётся сам|The certificate arrives on its own|Сертификат өзі беріледі
Имя для сертификата указывается при покупке. После пятого урока система выдаёт сертификат именно этого курса — в PNG и PDF.|You enter the certificate name at purchase. After the fifth lesson the system issues the certificate for exactly that course, as PNG and PDF.|Сертификаттағы аты сатып алғанда жазылады. Бесінші сабақтан кейін жүйе дәл сол курстың сертификатын PNG және PDF түрінде береді.
Пять языков от A1 до C1 в одном аккаунте|Five languages from A1 to C1 in one account|Бір аккаунтта A1-ден C1-ге дейін бес тіл
Английский, казахский, русский, китайский и японский. Уроки, разговор с ИИ, проверка текстов и игры со словами.|English, Kazakh, Russian, Chinese and Japanese. Lessons, AI conversation, text checks and word games.|Ағылшын, қазақ, орыс, қытай және жапон тілдері. Сабақтар, ЖИ-мен әңгіме, мәтін тексеру және сөз ойындары.
Сыграть в слово|Play a word game|Сөз ойынын ойнау
Листайте|Scroll|Төмен айналдырыңыз
На любом языке мира. Начните сегодня — LinguaHub поможет с пятью из них.|In any language in the world. Start today — LinguaHub helps with five of them.|Әлемнің кез келген тілінде. Бүгін бастаңыз — LinguaHub соның бесеуіне көмектеседі.
Зажмите стикер и перетащите|Grab a sticker and drag it|Стикерді басып тұрып, сүйреңіз
Языки|Languages|Тілдер
Карусель языков: перетащите мышью или нажимайте стрелки|Language carousel: drag with the mouse or use the arrow keys|Тілдер каруселі: тінтуірмен сүйреңіз немесе нұсқа пернелерін басыңыз
Предыдущий язык|Previous language|Алдыңғы тіл
Тяните карточки мышью|Drag the cards with your mouse|Карточкаларды тінтуірмен сүйреңіз
Следующий язык|Next language|Келесі тіл
Возможности|Features|Мүмкіндіктер
Учитесь так, как удобно сегодня|Learn the way that suits you today|Бүгін өзіңізге ыңғайлы түрде оқыңыз
Тяните ленту мышью|Drag the strip with your mouse|Лентаны тінтуірмен сүйреңіз
Вперёд|Next|Алға
Ваш огонёк|Your streak|Сіздің жалыныңыз
Сегодня огонёк горит. Завтра будет +1.|Your streak is lit today. Tomorrow brings +1.|Бүгін жалын жанып тұр. Ертең +1 болады.
Огонёк серый: сделайте одно занятие сегодня, чтобы он загорелся.|Your streak is grey: do one activity today to light it.|Жалын сұр: ол жануы үшін бүгін бір жаттығу жасаңыз.
Каждый день занятий — плюс один огонёк. Пропуск обнуляет серию, поэтому мы напоминаем.|Every day you practise adds one to your streak. Missing a day resets it, so we remind you.|Әр жаттығу күні — жалынға +1. Бір күн өткізсеңіз, серия нөлденеді, сондықтан еске саламыз.
Зажечь за минуту|Light it in a minute|Бір минутта жағу
Таблица лидеров месяца|Monthly leaderboard|Айдың көшбасшылар кестесі
Топ-3 игроков получают скидку на курсы|The top 3 players get course discounts|Үздік 3 ойыншы курстарға жеңілдік алады
Очки за игры копятся за неделю и за месяц. Промокод приходит лично во «Входящие» кабинета.|Game points add up over the week and the month. The promo code arrives personally in your Inbox.|Ойын ұпайлары апта мен ай бойы жиналады. Промокод жеке «Кіріс хаттарға» келеді.
Смотреть таблицу|See the table|Кестені көру
Начните с A1 — первый урок уже ждёт|Start with A1 — your first lesson is waiting|A1-ден бастаңыз — алғашқы сабақ күтіп тұр
Смотреть курсы можно без входа. Аккаунт понадобится, чтобы купить курс, играть на очки и заниматься с ИИ.|You can browse courses without signing in. You'll need an account to buy a course, play for points and practise with the AI.|Курстарды кірмей-ақ қарауға болады. Курс сатып алу, ұпайға ойнау және ЖИ-мен жаттығу үшін аккаунт керек.
Смотреть курсы|Browse courses|Курстарды қарау
Создать аккаунт|Create account|Аккаунт ашу
{a} из {b}|{a} of {b}|{b}-дің {a}-і
Смотреть курс|View course|Курсты көру
Все языки|All languages|Барлық тілдер
# --- игры ---
Устали от грамматики — сыграйте пару минут. Слова запоминаются сами, очки идут в таблицу лидеров, а огонёк загорается.|Tired of grammar? Play for a couple of minutes. Words stick by themselves, points go to the leaderboard and your streak lights up.|Грамматикадан шаршадыңыз ба — бірер минут ойнаңыз. Сөздер өзі жатталады, ұпайлар көшбасшылар кестесіне түседі, жалын жанады.
Неделя|Week|Апта
Месяц|Month|Ай
Раздел игр|Game section|Ойын бөлімі
Попытка {n}|Attempt {n}|{n}-әрекет
, на месте|, correct spot|, орнында
, есть в слове|, in the word|, сөзде бар
, нет в слове|, not in the word|, сөзде жоқ
пусто|empty|бос
Новое слово|New word|Жаңа сөз
Поле Пятибуквицы|Five Letters board|Бесәріп алаңы
Клавиатура|Keyboard|Пернетақта
Стереть|Delete|Өшіру
Как играть|How to play|Қалай ойнау керек
Угадайте слово из 5 букв на языке «{l}» за 6 попыток. После каждой попытки клетки подскажут:|Guess a 5-letter word in {l} in 6 tries. After each try the tiles give hints:|5 әріпті сөзді 6 әрекетте табыңыз ({l}). Әр әрекеттен кейін ұяшықтар көмектеседі:
буква на своём месте|letter in the right spot|әріп өз орнында
буква есть, но в другом месте|letter is in the word, but elsewhere|әріп бар, бірақ басқа орында
буквы нет в слове|letter isn't in the word|әріп сөзде жоқ
Очки за победу: с 1-й попытки {a}, со 2-й {b} … с 6-й {c}. В словаре {n} слов, недавние не повторяются. После игры вы узнаёте перевод.|Points for a win: {a} on the 1st try, {b} on the 2nd … {c} on the 6th. The dictionary has {n} words and recent ones don't repeat. You see the translation after the game.|Жеңіс ұпайы: 1-әрекетте {a}, 2-де {b} … 6-да {c}. Сөздікте {n} сөз бар, жақындағылары қайталанбайды. Ойыннан кейін аудармасын көресіз.
Чтобы очки попали в таблицу лидеров,|To get your points into the leaderboard,|Ұпайлар көшбасшылар кестесіне түсуі үшін
войдите|sign in|кіріңіз
перевод|translation|аудармасы
Угадали!|You got it!|Таптыңыз!
Слово|Word|Сөз
Нужно 5 букв|You need 5 letters|5 әріп керек
чтобы играть на очки|to play for points|ұпайға ойнау үшін
Молния|Lightning|Найзағай
{s} секунд на всю игру: выбирайте перевод слова уровня {lv}. +10 за верный ответ и +5 за каждые три подряд. Можно нажимать клавиши 1–4.|{s} seconds for the whole game: pick the translation of each {lv} word. +10 for a correct answer and +5 for every three in a row. You can press keys 1–4.|Бүкіл ойынға {s} секунд: {lv} деңгейіндегі сөздің аудармасын таңдаңыз. Дұрыс жауапқа +10, әр үш қатарынан +5. 1–4 пернелерін басуға болады.
Старт|Start|Бастау
Нужен вход, чтобы очки попали в таблицу лидеров.|Sign in to get your points into the leaderboard.|Ұпайлар кестеге түсуі үшін кіру керек.
с|s|сек
серия|streak|серия
Время вышло!|Time's up!|Уақыт бітті!
Верно {a} из {b}. Вы заработали {p}.|{a} of {b} correct. You earned {p}.|{b} сұрақтың {a}-і дұрыс. Сіз {p} жинадыңыз.
Ещё раз|Play again|Тағы бір рет
Таблица лидеров|Leaderboard|Көшбасшылар кестесі
неделя {n}|week {n}|{n}-апта
Период|Period|Кезең
Топ-10|Top 10|Үздік 10
Игрок|Player|Ойыншы
Очки|Points|Ұпай
вы|you|сіз
Часть игроков в таблице — демонстрационные соперники учебной версии.|Some players in the table are demo rivals of the student version.|Кестедегі кейбір ойыншылар — оқу нұсқасының демо-қарсыластары.
Остальные — настоящие игроки этого сайта.|The rest are real players of this site.|Қалғандары — осы сайттың нақты ойыншылары.
Призы месяца|Monthly prizes|Ай жүлделері
Итоги подводятся автоматически при первом входе в новом месяце. Топ-1 получает промокод −30%, топ-2 −20%, топ-3 −10% — лично во «Входящие» кабинета. Остальным места в топе сообщения не приходят.|Results are tallied automatically when you first sign in in a new month. 1st place gets a 30% promo code, 2nd 20%, 3rd 10% — delivered personally to your Inbox. Other places get no message.|Қорытынды жаңа айда алғаш кіргенде автоматты түрде шығарылады. 1-орын −30%, 2-орын −20%, 3-орын −10% промокод алады — жеке «Кіріс хаттарға». Басқа орындарға хабар келмейді.
Вы сейчас на {p} месте за месяц.|You're currently in place {p} this month.|Сіз қазір айда {p}-орындасыз.
Подвести итоги месяца сейчас (демо)|Tally the month now (demo)|Ай қорытындысын қазір шығару (демо)
Войти и участвовать|Sign in and take part|Кіріп, қатысу
Вы {p}-е место!|You took place {p}!|Сіз {p}-орындасыз!
Личный промокод {c} на −{pct}% уже во «Входящих» кабинета. Действует 30 дней.|Your personal {pct}% promo code {c} is already in your Inbox. Valid for 30 days.|−{pct}% жеке {c} промокоды «Кіріс хаттарда». 30 күн жарамды.
Вы на {p} месте. Промокоды получают только топ-3 — сыграйте ещё!|You're in place {p}. Only the top 3 get promo codes — play some more!|Сіз {p}-орындасыз. Промокодты тек үздік 3 алады — тағы ойнаңыз!
Итоги этого месяца уже подведены|This month's results are already in|Осы айдың қорытындысы шығарылған
# --- Speaking и Writing ---
Отвечает ИИ (Claude). Первый запрос попросит разрешения.|Answers come from AI (Claude). The first request will ask for permission.|ЖИ (Claude) жауап береді. Алғашқы сұрау рұқсат сұрайды.
ИИ доступен в опубликованной версии сайта. Сейчас работает упрощённый режим без ИИ.|AI is available on the published site. Right now a simplified mode without AI is running.|ЖИ сайттың жарияланған нұсқасында қолжетімді. Қазір ЖИ-сіз жеңілдетілген режим жұмыс істеп тұр.
Разговаривайте с ИИ-собеседником на изучаемом языке. Он отвечает по теме, задаёт вопросы и мягко поправляет фразы.|Chat with an AI partner in the language you're learning. It stays on topic, asks questions and gently corrects your phrases.|Үйреніп жатқан тіліңізде ЖИ-әңгімелесушімен сөйлесіңіз. Ол тақырып бойынша жауап беріп, сұрақ қойып, фразаларды жұмсақ түзетеді.
Тема|Topic|Тақырып
Озвучивать ответы|Read replies aloud|Жауаптарды дыбыстау
Начать заново|Start over|Қайта бастау
Разговор на языке {l}|Conversation in {l}|Әңгіме · {l}
Ваша фраза|Your phrase|Сіздің фразаңыз
Говорить голосом на языке {l}|Speak in {l}|Дауыспен сөйлеу · {l}
Напишите или скажите фразу на языке «{l}»|Type or say a phrase in {l}|Фразаны жазыңыз немесе айтыңыз · {l}
Не получилось ответить — попробуйте ещё раз.|Couldn't reply — please try again.|Жауап бере алмады — қайталап көріңіз.
Остановить запись|Stop recording|Жазуды тоқтату
Голосовой ввод на языке «{l}» здесь недоступен — напишите фразу текстом|Voice input in {l} isn't available here — please type your phrase|Дауыспен енгізу ({l}) мұнда қолжетімсіз — фразаны мәтінмен жазыңыз
Микрофон не разрешён — пишите текстом|Microphone not allowed — please type|Микрофонға рұқсат жоқ — мәтінмен жазыңыз
Микрофон занят — попробуйте через пару секунд|The microphone is busy — try again in a few seconds|Микрофон бос емес — бірнеше секундтан кейін көріңіз
Не удалось распознать речь|Couldn't recognise speech|Сөзді тану мүмкін болмады
Напишите текст или эссе на изучаемом языке — получите оценку, исправленную версию и объяснение каждой ошибки простыми словами.|Write a text or essay in the language you're learning and get a score, a corrected version and a plain-language explanation of every mistake.|Үйреніп жатқан тіліңізде мәтін немесе эссе жазыңыз — баға, түзетілген нұсқа және әр қатенің қарапайым түсіндірмесін аласыз.
Задание|Task|Тапсырма
Своя тема|My own topic|Өз тақырыбым
Ваш текст|Your text|Сіздің мәтініңіз
Пишите на языке «{l}»…|Write in {l}…|Жазыңыз · {l}…
Не короче 15 слов — так проверка будет полезнее.|At least 15 words — the check will be more useful.|Кемінде 15 сөз — сонда тексеру пайдалырақ болады.
Проверить|Check|Тексеру
Напишите хотя бы пару предложений|Write at least a couple of sentences|Кемінде екі-үш сөйлем жазыңыз
Проверяем…|Checking…|Тексеріп жатырмыз…
Не получилось проверить|Couldn't check the text|Тексеру мүмкін болмады
из 100|out of 100|100-ден
уровень|level|деңгей
Ошибки и подсказки|Mistakes and tips|Қателер мен кеңестер
Ошибок не найдено — отличная работа!|No mistakes found — great job!|Қате табылмады — керемет жұмыс!
Исправленный текст|Corrected text|Түзетілген мәтін
Проверено ИИ|Checked by AI|ЖИ тексерді
Упрощённая проверка без ИИ|Simplified check without AI|ЖИ-сіз жеңілдетілген тексеру
Нажмите на микрофон ещё раз|Tap the microphone again|Микрофонды тағы бір рет басыңыз
Казахская речь распознаётся через русскую модель — ИИ сам вернёт казахские буквы ә, ғ, қ, ң, ө, ұ, ү, і|Kazakh speech goes through the Russian recogniser — the AI restores the Kazakh letters ә, ғ, қ, ң, ө, ұ, ү, і|Қазақ сөзі орыс тілінің танушысы арқылы танылады — ЖИ қазақ әріптерін (ә, ғ, қ, ң, ө, ұ, ү, і) өзі қалпына келтіреді
Фото: Wikimedia Commons|Photos: Wikimedia Commons|Фото: Wikimedia Commons
Фото городов|City photos|Қалалар фотосы
Снимки взяты из Wikimedia Commons и используются по их лицензиям.|The photos come from Wikimedia Commons and are used under their licences.|Суреттер Wikimedia Commons-тан алынған және олардың лицензиялары бойынша қолданылады.
Источник|Source|Дереккөз
Флаг Казахстана|Flag of Kazakhstan|Қазақстан туы
общественное достояние|public domain|қоғамдық игілік
Нью-Йорк, статуя Свободы|New York, Statue of Liberty|Нью-Йорк, Бостандық мүсіні
Алматы|Almaty|Алматы
Токио, Токийская башня|Tokyo, Tokyo Tower|Токио, Токио мұнарасы
Пекин|Beijing|Бейжің
Москва, Кремль|Moscow, Kremlin|Мәскеу, Кремль
Москва|Moscow|Мәскеу
Шанхай|Shanghai|Шанхай
Фото подобрала команда проекта|Photo chosen by the project team|Фотоны жоба командасы таңдады
Фото и авторы|Photos and credits|Фото және авторлар
# --- данные: языки, уровни, уроки ---
Английский|English|Ағылшын тілі
Қазақ тілі|Kazakh|Қазақ тілі
Русский|Russian|Орыс тілі
Китайский|Chinese|Қытай тілі
Японский|Japanese|Жапон тілі
Начальный|Beginner|Бастапқы
Элементарный|Elementary|Қарапайым
Средний|Intermediate|Орта
Выше среднего|Upper-Intermediate|Ортадан жоғары
Продвинутый|Advanced|Жоғары
Самый востребованный язык для учёбы, работы и путешествий. Курсы от первых фраз до академического английского.|The most in-demand language for study, work and travel. Courses from first phrases to academic English.|Оқу, жұмыс және саяхат үшін ең сұранысқа ие тіл. Алғашқы фразалардан академиялық ағылшынға дейінгі курстар.
Государственный язык Казахстана: особые буквы ә, ғ, қ, ң, ө, ұ, ү, һ, і, живая разговорная речь и культура.|The state language of Kazakhstan: the special letters ә, ғ, қ, ң, ө, ұ, ү, һ, і, everyday speech and culture.|Қазақстанның мемлекеттік тілі: ә, ғ, қ, ң, ө, ұ, ү, һ, і әріптері, жанды ауызекі сөйлеу және мәдениет.
Язык межнационального общения: падежи без страха, деловая переписка и уверенная речь.|A language of interethnic communication: cases without fear, business correspondence and confident speech.|Ұлтаралық қатынас тілі: септіктерден қорықпай, іскери хат алмасу және сенімді сөйлеу.
Путунхуа: тоны, пиньинь и иероглифы шаг за шагом — от приветствий до переговоров.|Putonghua: tones, pinyin and characters step by step — from greetings to negotiations.|Путунхуа: тондар, пиньинь және иероглифтер кезең-кезеңімен — сәлемдесуден келіссөзге дейін.
Хирагана, катакана и кандзи, вежливая речь кэйго и японская культура в каждом уроке.|Hiragana, katakana and kanji, polite keigo speech and Japanese culture in every lesson.|Хирагана, катакана және кандзи, кэйго сыпайы сөйлеуі және әр сабақта жапон мәдениеті.
Звуки и письмо|Sounds and writing|Дыбыстар мен жазу
Знакомство и приветствия|Greetings and introductions|Танысу және сәлемдесу
Числа, дни и время|Numbers, days and time|Сандар, күндер және уақыт
Семья и дом|Family and home|Отбасы және үй
Итоговый урок|Final review|Қорытынды сабақ
Покупки и цены|Shopping and prices|Сауда және бағалар
Город и транспорт|City and transport|Қала және көлік
Еда и кафе|Food and cafés|Тамақ және кафе
Мой день|My day|Менің күнім
Путешествия|Travel|Саяхат
Работа и учёба|Work and study|Жұмыс және оқу
Здоровье|Health|Денсаулық
Рассказ о прошлом|Talking about the past|Өткен туралы әңгіме
Мнение и аргументы|Opinions and arguments|Пікір және дәлелдер
Новости и медиа|News and media|Жаңалықтар мен медиа
Деловая переписка|Business correspondence|Іскери хат алмасу
Культура и традиции|Culture and traditions|Мәдениет және дәстүрлер
Академический текст|Academic writing|Академиялық мәтін
Публичное выступление|Public speaking|Көпшілік алдында сөйлеу
Переговоры|Negotiations|Келіссөздер
Нюансы и идиомы|Nuance and idioms|Нюанстар мен идиомалар
Разбираем тему на коротких примерах, повторяем вслух и закрепляем новые слова.|We go through the topic with short examples, repeat aloud and reinforce new words.|Тақырыпты қысқа мысалдармен талдап, дауыстап қайталап, жаңа сөздерді бекітеміз.
Слушаем диалог, учим ключевые фразы и проигрываем ситуацию по ролям.|We listen to a dialogue, learn key phrases and act out the situation.|Диалог тыңдап, негізгі фразаларды үйреніп, жағдайды рөлдермен ойнаймыз.
Тренируем грамматику темы и сразу применяем её в своих предложениях.|We practise the topic's grammar and use it right away in our own sentences.|Тақырып грамматикасын жаттықтырып, оны бірден өз сөйлемдерімізде қолданамыз.
Читаем короткий текст, отвечаем на вопросы и пишем мини-ответ.|We read a short text, answer questions and write a short reply.|Қысқа мәтін оқып, сұрақтарға жауап беріп, шағын жауап жазамыз.
Повторяем курс целиком и проходим финальную проверку. После него выдаётся сертификат.|We review the whole course and take the final check. After it you get the certificate.|Курсты толық қайталап, қорытынды тексеруден өтеміз. Одан кейін сертификат беріледі.
Знакомство|Getting to know each other|Танысу
Путешествие|Travel|Саяхат
Хобби|Hobbies|Хобби
Город|The city|Қала
Расскажите о себе: имя, возраст, город, хобби.|Tell us about yourself: name, age, city, hobbies.|Өзіңіз туралы айтыңыз: атыңыз, жасыңыз, қалаңыз, хоббиіңіз.
Опишите свою комнату.|Describe your room.|Бөлмеңізді сипаттаңыз.
Как прошли ваши последние выходные?|How was your last weekend?|Соңғы демалысыңыз қалай өтті?
Опишите любимое кафе.|Describe your favourite café.|Сүйікті кафеңізді сипаттаңыз.
Напишите письмо другу о путешествии.|Write a letter to a friend about a trip.|Досыңызға саяхат туралы хат жазыңыз.
Плюсы и минусы жизни в большом городе.|Pros and cons of living in a big city.|Үлкен қалада өмір сүрудің артықшылықтары мен кемшіліктері.
Нужно ли изучать несколько языков в школе? Аргументируйте.|Should schools teach several languages? Give your arguments.|Мектепте бірнеше тіл үйрену керек пе? Дәлелдеңіз.
Как технологии меняют учёбу?|How is technology changing education?|Технология оқуды қалай өзгертіп жатыр?
Эссе: роль родного языка в глобальном мире.|Essay: the role of the mother tongue in a global world.|Эссе: жаһандық әлемдегі ана тілінің рөлі.
Колонка для журнала: будущее профессий через 10 лет.|Magazine column: the future of jobs in 10 years.|Журналға мақала: 10 жылдан кейінгі мамандықтардың болашағы.
# --- меню, заголовки, кабинет ---
Главная|Home|Басты бет
Курс|Course|Курс
Кабинет|Account|Кабинет
Обучение|Learning|Оқу
Сколько стоит курс?|How much is a course?|Курс қанша тұрады?
Как получить скидку?|How do I get a discount?|Жеңілдікті қалай алуға болады?
Что такое огонёк?|What is the streak?|Жалын деген не?
Как получить сертификат?|How do I get a certificate?|Сертификатты қалай аламын?
Профиль|Profile|Профиль
Баланс|Balance|Баланс
Входящие|Inbox|Кіріс хаттар
Настройки|Settings|Баптаулар
не начат|not started|басталмаған
идёт обучение|in progress|оқу жүріп жатыр
завершён|completed|аяқталды
Пятибуквица|Five Letters|Бесәріп
# --- база пользователей Supabase и вкладка «База данных» ---
Неверная почта или пароль|Wrong email or password|Пошта немесе құпиясөз қате
Подтвердите почту: откройте письмо от LinguaHub и нажмите ссылку|Confirm your email: open the LinguaHub email and click the link|Поштаны растаңыз: LinguaHub хатын ашып, сілтемені басыңыз
Пароль слишком простой — добавьте буквы и цифры|The password is too simple — add letters and digits|Құпиясөз тым қарапайым — әріптер мен сандар қосыңыз
Слишком много попыток — подождите минуту|Too many attempts — please wait a minute|Әрекет тым көп — бір минут күтіңіз
Нет доступа|No access|Қолжетімділік жоқ
Сессия истекла — войдите заново|Your session has expired — please sign in again|Сессия аяқталды — қайта кіріңіз
Нет связи с базой — проверьте интернет|Can't reach the database — check your internet|Дерекқормен байланыс жоқ — интернетті тексеріңіз
База пользователей не ответила — попробуйте позже|The user database didn't respond — try again later|Пайдаланушылар дерекқоры жауап бермеді — кейінірек көріңіз
Подтвердите почту|Confirm your email|Поштаны растаңыз
Мы отправили письмо на {e}. Откройте его и нажмите ссылку — после этого вход по почте заработает на любом устройстве.|We sent an email to {e}. Open it and click the link — then email sign-in will work on any device.|{e} адресіне хат жібердік. Оны ашып, сілтемені басыңыз — содан кейін поштамен кіру кез келген құрылғыда жұмыс істейді.
Почта для входа хранится в базе пользователей — в учебной версии её не меняют|Your sign-in email is stored in the user database — it can't be changed in the demo version|Кіру поштасы пайдаланушылар дерекқорында сақталады — оқу нұсқасында оны өзгертпейді
Аккаунт сохраняется в базе пользователей LinguaHub. Пароль хранится как хеш bcrypt — его не видят даже администраторы. SMS учебные: код показывается на экране.|Your account is saved in the LinguaHub user database. The password is stored as a bcrypt hash — not even administrators can see it. SMS are simulated: the code is shown on screen.|Аккаунт LinguaHub пайдаланушылар дерекқорында сақталады. Құпиясөз bcrypt хеші түрінде сақталады — оны тіпті әкімшілер де көрмейді. SMS оқу үшін: код экранда көрсетіледі.
Пришлём на почту ссылку. Откройте её на этом устройстве — сайт попросит придумать новый пароль.|We'll email you a link. Open it on this device — the site will ask you for a new password.|Поштаға сілтеме жібереміз. Оны осы құрылғыда ашыңыз — сайт жаңа құпиясөз ойлап табуды сұрайды.
Отправить ссылку|Send link|Сілтеме жіберу
Письмо отправлено — проверьте почту и папку «Спам»|Email sent — check your inbox and the Spam folder|Хат жіберілді — поштаны және «Спам» қалтасын тексеріңіз
Сохранить и войти|Save and sign in|Сақтап, кіру
Пароль изменён. Добро пожаловать, {n}!|Password changed. Welcome, {n}!|Құпиясөз өзгертілді. Қош келдіңіз, {n}!
Ссылка недействительна или устарела — запросите новую|The link is invalid or has expired — request a new one|Сілтеме жарамсыз немесе ескірген — жаңасын сұраңыз
Почта подтверждена — войдите с паролем|Email confirmed — sign in with your password|Пошта расталды — құпиясөзбен кіріңіз
База данных|Database|Дерекқор
Загружаем базу пользователей…|Loading the user database…|Пайдаланушылар дерекқоры жүктелуде…
Нет доступа: войдите под аккаунтом администратора.|No access: sign in with an administrator account.|Қолжетімділік жоқ: әкімші аккаунтымен кіріңіз.
админ|admin|әкімші
почта не подтверждена|email not confirmed|пошта расталмаған
без пароля|no password|құпиясөзсіз
Удалить {n}|Delete {n}|{n} жою
Никого не нашли|Nobody found|Ешкім табылмады
Пока никто не зарегистрировался|Nobody has signed up yet|Әзірге ешкім тіркелмеді
Supabase не подключён: показаны аккаунты только этого браузера. Подключение — в js/config.js.|Supabase isn't connected: only accounts from this browser are shown. Connect it in js/config.js.|Supabase қосылмаған: тек осы браузердегі аккаунттар көрсетілген. Қосу — js/config.js файлында.
Supabase · PostgreSQL · таблица public.profiles. Доступ проверяет сама база.|Supabase · PostgreSQL · table public.profiles. Access is checked by the database itself.|Supabase · PostgreSQL · public.profiles кестесі. Қолжетімділікті дерекқордың өзі тексереді.
Обновить|Refresh|Жаңарту
Всего|Total|Барлығы
Сегодня|Today|Бүгін
Поиск|Search|Іздеу
Поиск по нику, почте, телефону или ID|Search by nickname, email, phone or ID|Лақап ат, пошта, телефон немесе ID бойынша іздеу
Почта / телефон|Email / phone|Пошта / телефон
Последний вход|Last sign-in|Соңғы кіру
Действия|Actions|Әрекеттер
В учебном режиме пароль хранится как SHA-256 в этом браузере.|In demo mode the password is stored as SHA-256 in this browser.|Оқу режимінде құпиясөз осы браузерде SHA-256 түрінде сақталады.
Пароль хранится только как хеш bcrypt. В таблице видно лишь его начало — алгоритм и сложность; сам хеш и тем более пароль не выводятся никому.|Passwords are stored only as bcrypt hashes. The table shows just the beginning — the algorithm and cost; the hash itself, let alone the password, is never shown to anyone.|Құпиясөз тек bcrypt хеші түрінде сақталады. Кестеде тек оның басы — алгоритм мен күрделілігі көрінеді; хештің өзі, ал құпиясөз мүлдем ешкімге көрсетілмейді.
Удалить пользователя?|Delete this user?|Пайдаланушыны жою керек пе?
Аккаунт «{n}» будет удалён из базы вместе с профилем. Отменить это нельзя.|The account “{n}” will be deleted from the database together with its profile. This can't be undone.|«{n}» аккаунты профилімен бірге дерекқордан жойылады. Мұны қайтару мүмкін емес.
Пользователь удалён|User deleted|Пайдаланушы жойылды
Не удалось удалить — попробуйте позже|Couldn't delete — try again later|Жою мүмкін болмады — кейінірек көріңіз
База обновлена|Database refreshed|Дерекқор жаңартылды
Таблица сохранена|Table saved|Кесте сақталды
# --- игры: словарь Пятибуквицы, кнопки Назад и Заново ---
Заново|Restart|Қайта бастау
Новое слово, попытки обнуляются|New word, attempts are reset|Жаңа сөз, әрекеттер нөлденеді
Такого слова нет в словаре|There's no such word in the dictionary|Сөздікте мұндай сөз жоқ
Словарь не загрузился — обновите страницу|The dictionary didn't load — refresh the page|Сөздік жүктелмеді — бетті жаңартыңыз
Новая игра: время и очки обнуляются|New game: time and points are reset|Жаңа ойын: уақыт пен ұпай нөлденеді
`;
