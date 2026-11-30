# User Stories

Проект: LinguaHub

Десять пользовательских историй описывают основной сценарий приложения:
от поиска курса до сертификата о завершении.
У каждой истории есть критерии приёмки в формате Given / When / Then
и ссылки на автоматические тесты, которые их проверяют.

Исходные тексты историй и первоначальные критерии находятся в
GitHub Issues #1–#10 (milestone M1). Здесь критерии переписаны
в проверяемом виде и приведены в соответствие с текущим поведением
(например, скидка применяется только по промокоду, FIX-05).

## Как читать формат

- **Given** (дано) — начальное состояние.
- **When** (когда) — действие пользователя.
- **Then** (тогда) — ожидаемый результат, который можно проверить.

## Сводная таблица

| ID | История | Issue | Основные тесты |
|---|---|---|---|
| US-01 | Просмотр доступных курсов | [#1](https://github.com/extwel/LinguaHub/issues/1) | CourseCatalogConsoleTest, CourseServiceTest |
| US-02 | Поиск по языку и уровню | [#2](https://github.com/extwel/LinguaHub/issues/2) | CourseServiceTest, CefrLevelTest, CourseCatalogConsoleTest |
| US-03 | Добавление курса в корзину | [#3](https://github.com/extwel/LinguaHub/issues/3) | CartTest, CartServiceTest |
| US-04 | Удаление курса из корзины | [#4](https://github.com/extwel/LinguaHub/issues/4) | CartTest, CartServiceTest, CartCommandTest |
| US-05 | Скидка на покупку (промокод) | [#5](https://github.com/extwel/LinguaHub/issues/5) | PromoCodeTest, DiscountStrategyTest |
| US-06 | Подарочный сертификат | [#6](https://github.com/extwel/LinguaHub/issues/6) | GiftCertificateTest |
| US-07 | Итоговая цена покупки | [#7](https://github.com/extwel/LinguaHub/issues/7) | CartServiceTest, CartCheckoutTest, OrderBuilderTest |
| US-08 | Покупка и регистрация | [#8](https://github.com/extwel/LinguaHub/issues/8) | PurchaseTest, PaymentAdapterTest |
| US-09 | Отслеживание прогресса | [#9](https://github.com/extwel/LinguaHub/issues/9) | CourseProgressServiceTest, CourseProgressTest, LessonIteratorTest |
| US-10 | Сертификат о завершении | [#10](https://github.com/extwel/LinguaHub/issues/10) | CertificateServiceTest, EndToEndTest |

---

## US-01: Просмотр доступных языковых курсов

**Как** обучающийся, **я хочу** просмотреть доступные языковые курсы,
**чтобы** выбрать курс, который соответствует моим интересам и целям обучения.

Приоритет: высокий. Реализация: меню при запуске, `CourseCatalogConsole`.

**Критерии приёмки**

1. **Given** в каталоге есть курсы,
   **When** приложение показывает каталог,
   **Then** для каждого курса выводятся ID, название, язык, уровень, цена,
   длительность и статус.
2. **Given** в каталоге есть курс,
   **When** пользователь открывает сведения о курсе,
   **Then** отображаются описание и статус «Доступен для покупки».
3. **Given** курс помечен как недоступный (например, IELTS Preparation),
   **When** пользователь смотрит каталог или сведения о курсе,
   **Then** курс показан со статусом «Недоступен», а добавить его в корзину нельзя.
4. **Given** каталог пуст,
   **When** пользователь открывает каталог,
   **Then** выводится сообщение «Каталог курсов пока пуст».

Тесты: `CourseCatalogConsoleTest` (displaysCourseCatalog, displaysCourseDetails,
displaysUnavailableCourseDetails, displaysMessageWhenCatalogIsEmpty),
`CourseServiceTest` (returnsAllCourses, returnsOnlyAvailableCourses).

---

## US-02: Поиск курсов по языку и уровню

**Как** пользователь, **я хочу** искать курсы по языку и уровню сложности,
**чтобы** быстро находить подходящие мне курсы.

Приоритет: высокий. Реализация: `CourseService.findCoursesByLanguageAndLevel`.

**Критерии приёмки**

1. **Given** в каталоге есть курс English A1,
   **When** пользователь вводит язык `English` и уровень `A1` (или `Beginner`),
   **Then** в результатах поиска находится English A1.
2. **Given** в каталоге есть курс German B1,
   **When** пользователь вводит `german` и `b1` в другом регистре и с пробелами,
   **Then** курс находится: регистр и пробелы не важны.
3. **Given** уровень курса хранится названием (Upper-Intermediate),
   **When** пользователь вводит код CEFR `B2`,
   **Then** курс находится: код и название уровня взаимозаменяемы.
4. **Given** курсов с такими параметрами нет,
   **When** пользователь ищет по ним,
   **Then** выводится «Курсы по заданным параметрам не найдены».
5. **Given** язык или уровень не заданы (пустая строка),
   **When** выполняется поиск,
   **Then** результат пустой, ошибки нет.

Тесты: `CourseServiceTest` (findsCoursesByLanguageAndLevel, searchIsCaseInsensitive,
findsCourseByLevelNameWhenStoredAsCefrCode, returnsEmptyListWhenNoCoursesMatch,
returnsEmptyListWhenSearchParametersAreInvalid), `CefrLevelTest`,
`CourseCatalogConsoleTest` (displaysMessageWhenSearchReturnsNoCourses).

---

## US-03: Добавить курс в корзину

**Как** пользователь, **я хочу** добавлять выбранные курсы в корзину,
**чтобы** собрать нужные мне курсы перед покупкой.

Приоритет: высокий. Реализация: `Cart`, `CartService.addCourse`.

**Критерии приёмки**

1. **Given** корзина пуста, а курс доступен,
   **When** пользователь добавляет курс,
   **Then** курс есть в корзине, общая стоимость равна цене курса.
2. **Given** курс уже в корзине,
   **When** пользователь добавляет его ещё раз,
   **Then** дубликат не создаётся, количество курсов не меняется.
3. **Given** курс недоступен для покупки,
   **When** пользователь добавляет его в корзину,
   **Then** выводится ошибка, корзина не меняется.
4. **Given** курс уже куплен,
   **When** пользователь добавляет его в корзину,
   **Then** выводится «Вы уже купили этот курс».

Тесты: `CartTest` (shouldAddCourseToCart, shouldNotAddDuplicateCourse,
shouldNotAddUnavailableCourse, shouldCalculateTotalPrice), `CartServiceTest`
(shouldAddCourseThroughService), `PurchaseTest` (shouldRejectAlreadyPurchasedCourse).

---

## US-04: Удалить курс из корзины

**Как** пользователь, **я хочу** удалять курсы из корзины,
**чтобы** изменять свой выбор перед покупкой.

Приоритет: средний. Реализация: `CartService.removeCourse`, команда
`RemoveCourseCommand` (отмена действия — меню 11).

**Критерии приёмки**

1. **Given** в корзине два курса,
   **When** пользователь удаляет один,
   **Then** удалённый курс исчез из корзины, стоимость пересчитана.
2. **Given** в корзине нет курса с указанным ID,
   **When** пользователь пытается его удалить,
   **Then** выводится «Такого курса нет в корзине», корзина не меняется.
3. **Given** в корзине один курс, применён промокод и сертификат,
   **When** пользователь удаляет курс (корзина стала пустой),
   **Then** промокод и сертификат сбрасываются, сертификат не списывается (FIX-01, FIX-09).
4. **Given** применён фиксированный промокод SAVE5000, а после удаления
   сумма корзины стала меньше 5000,
   **When** пользователь удаляет курс,
   **Then** промокод сбрасывается и консоль сообщает об этом (FIX-13).
5. **Given** курс удалён,
   **When** пользователь выбирает «Отменить последнее действие»,
   **Then** курс и промокод возвращаются в корзину.

Тесты: `CartTest` (shouldRemoveCourseFromCart, shouldRecalculateTotalPriceAfterRemoval),
`CartServiceTest` (shouldRemoveCourseThroughService), `PromoCodeTest`
(emptyingCartResetsPromoCode, removingCourseResetsFixedPromoCodeLargerThanRemainingCart,
undoRemovingLastCourseRestoresPromoCode), `CartCommandTest`.

---

## US-05: Применить скидку на покупку курса

**Как** пользователь, **я хочу** применять скидки при покупке курсов,
**чтобы** уменьшать итоговую стоимость заказа.

Приоритет: высокий. Реализация: `CartService.applyPromoCode`, Strategy
(`PercentageDiscount`, `FixedDiscount`). Скидку задаёт система, клиент вводит
только промокод (FIX-05, FIX-12): WELCOME10 (10%), STUDENT15 (15%), SAVE5000 (5 000 ₸).

**Критерии приёмки**

1. **Given** в корзине курс за 25 000 ₸,
   **When** пользователь применяет `WELCOME10`,
   **Then** скидка 2 500 ₸, к оплате 22 500 ₸.
2. **Given** в корзине курс за 25 000 ₸,
   **When** пользователь применяет `SAVE5000`,
   **Then** скидка 5 000 ₸, к оплате 20 000 ₸.
3. **Given** любой регистр и пробелы в коде,
   **When** пользователь вводит ` welcome10 `,
   **Then** промокод принят.
4. **Given** промокода не существует или строка пустая,
   **When** пользователь вводит его,
   **Then** выводится ошибка, прежняя скидка не меняется.
5. **Given** корзина пуста,
   **When** пользователь применяет промокод,
   **Then** выводится «Корзина пуста».
6. **Given** SAVE5000 и корзина дешевле 5 000 ₸,
   **When** пользователь применяет этот промокод,
   **Then** промокод отклоняется: скидка не может превышать стоимость корзины.
7. **Given** клиент хочет скидку произвольного размера,
   **When** он вводит число вместо промокода,
   **Then** скидка не применяется; публичного метода с произвольной скидкой нет.

Тесты: `PromoCodeTest` (appliesPercentagePromoCode, appliesFixedPromoCode,
promoCodeIgnoresCaseAndSurroundingSpaces, rejectsUnknownPromoCodeWithoutChangingDiscount,
rejectsPromoCodeForEmptyCart, rejectsFixedPromoCodeLargerThanCartAndKeepsPreviousDiscount,
rejectsArbitraryDiscountValueAsPromoCode, cartServiceHasNoPublicMethodAcceptingArbitraryDiscount),
`DiscountStrategyTest`.

---

## US-06: Использовать подарочный сертификат

**Как** пользователь, **я хочу** использовать подарочный сертификат при оплате курсов,
**чтобы** уменьшить сумму, которую мне необходимо заплатить.

Приоритет: средний. Реализация: `CartService.applyGiftCertificate`, `GiftCertificate`.
Коды: GIFT5000, GIFT10000, GIFT50000; USED1000 — уже использован (для демонстрации).

**Критерии приёмки**

1. **Given** в корзине курс за 25 000 ₸,
   **When** пользователь вводит `GIFT5000`,
   **Then** сертификат на 5 000 ₸ применён, к оплате 20 000 ₸.
2. **Given** номинал сертификата больше стоимости заказа,
   **When** пользователь применяет `GIFT50000` к заказу на 25 000 ₸,
   **Then** зачитывается 25 000 ₸, итог 0 ₸: цена не бывает отрицательной.
3. **Given** код неизвестен или пуст,
   **When** пользователь его вводит,
   **Then** выводится «Недействительный сертификат», цена не меняется.
4. **Given** сертификат уже использован (`USED1000`),
   **When** пользователь его вводит,
   **Then** выводится «Сертификат уже использован» (`IllegalStateException`, FIX-03).
5. **Given** сертификат уже применён к заказу,
   **When** пользователь пытается применить второй,
   **Then** выводится ошибка «Сертификат уже применён к заказу».
6. **Given** сертификат применён, но покупка ещё не выполнена или оплата отклонена,
   **When** пользователь смотрит сертификат,
   **Then** он не списан (FIX-01).
7. **Given** сертификат на 50 000 ₸ покрыл заказ на 25 000 ₸,
   **When** покупка выполнена,
   **Then** списаны только 25 000 ₸, остаток 25 000 ₸ доступен в следующем заказе (FIX-10).

Тесты: `GiftCertificateTest` (shouldApplyValidCertificate, shouldRejectInvalidCertificate,
shouldRejectUsedCertificate, shouldNotAllowNegativeFinalPrice, shouldNotApplyCertificateTwice,
shouldNotConsumeCertificateBeforePurchase, shouldNotConsumeCertificateAfterFailedPayment,
shouldRedeemOnlyPartOfBalance, shouldKeepCertificateRemainderAfterZeroPricePurchase).

---

## US-07: Расчёт окончательной цены покупки

**Как** пользователь, **я хочу** видеть итоговую стоимость покупки с учётом выбранных курсов,
скидок и подарочного сертификата, **чтобы** знать, сколько мне нужно заплатить.

Приоритет: высокий. Реализация: `Order` и `Order.Builder` (Builder), `Money` (BigDecimal).

**Критерии приёмки**

1. **Given** в корзине курсы за 25 000 ₸ и 45 000 ₸,
   **When** пользователь смотрит корзину,
   **Then** сумма курсов равна 70 000 ₸.
2. **Given** применён `WELCOME10`,
   **When** пересчитывается заказ,
   **Then** из суммы вычитается 10%.
3. **Given** применены промокод и сертификат,
   **When** пересчитывается заказ,
   **Then** сначала вычитается скидка, потом сертификат: 25 000 − 2 500 − 5 000 = 17 500 ₸.
4. **Given** скидка и сертификат вместе больше суммы,
   **When** считается итог,
   **Then** итоговая стоимость равна 0 ₸, не отрицательна.
5. **Given** перед подтверждением покупки,
   **When** пользователь открывает оформление,
   **Then** показываются сумма, скидка, сертификат и «Итого к оплате».
6. **Given** суммы в тенге с копейками (тиыны),
   **When** считается процент,
   **Then** округление выполняется до 2 знаков (HALF_UP) без ошибок `double`.

Тесты: `CartServiceTest` (shouldCalculateFinalPriceWithDiscount,
shouldCalculateFinalPriceWithDiscountAndGiftCertificate, shouldNotAllowNegativeFinalPrice),
`CartCheckoutTest`, `OrderBuilderTest`, `MoneyTest`.

---

## US-08: Покупка курсов и регистрация

**Как** пользователь, **я хочу** подтверждать покупку выбранных курсов,
**чтобы** получить доступ к обучению.

Приоритет: высокий. Реализация: `CartService.purchaseCourses`, Adapter
(`PaymentAdapter` → `LegacyPaymentSystem`), Observer (уведомление и журнал).
Платежи симулируются.

**Критерии приёмки**

1. **Given** в корзине курсы и оплата проходит,
   **When** пользователь подтверждает покупку,
   **Then** курсы попадают в «Мои курсы», корзина пуста, скидка и сертификат сброшены.
2. **Given** корзина пуста,
   **When** пользователь пытается купить,
   **Then** выводится «Корзина пуста», покупка не выполняется.
3. **Given** платёжная система отклонила оплату,
   **When** пользователь подтверждает покупку,
   **Then** выводится «Оплата отклонена», покупка не регистрируется, корзина не очищается,
   уведомление об успешной покупке не отправляется.
4. **Given** итог к оплате равен 0 ₸ благодаря сертификату,
   **When** пользователь подтверждает покупку,
   **Then** покупка выполняется, платёжный процессор не вызывается.
5. **Given** покупка успешна,
   **When** она завершена,
   **Then** для каждого курса отправлено уведомление и записан журнал (Observer).
6. **Given** курс уже куплен ранее,
   **When** он оказался в заказе,
   **Then** покупка отклоняется.

Тесты: `PurchaseTest` (shouldPurchaseCourse, shouldClearCartAfterPurchase,
shouldRejectEmptyCart, shouldAllowZeroPricePurchase, shouldRejectAlreadyPurchasedCourse),
`PaymentAdapterTest`, `EnrollmentObserverTest`, `GiftCertificateTest`
(shouldNotConsumeCertificateAfterFailedPayment).

---

## US-09: Отслеживание хода курса

**Как** пользователь, **я хочу** отслеживать прогресс прохождения курса,
**чтобы** знать, сколько материала я уже изучил.

Приоритет: средний. Реализация: `CourseProgress`, `CourseProgressService`,
Iterator (`LessonIterator`), Proxy (`CourseAccessProxy`), State (`Enrollment`).

**Критерии приёмки**

1. **Given** курс куплен,
   **When** пользователь открывает его в меню «Отслеживать прогресс»,
   **Then** показаны пять уроков, выполненные и оставшиеся.
2. **Given** урок не пройден,
   **When** пользователь завершает урок,
   **Then** прогресс обновляется: число оставшихся уроков уменьшается, растёт процент.
3. **Given** урок уже завершён,
   **When** пользователь завершает его повторно,
   **Then** повторного зачёта нет.
4. **Given** курс не куплен,
   **When** пользователь пытается открыть его или завершить урок,
   **Then** доступ запрещён и операция не доходит до реального сервиса (Proxy).
5. **Given** завершён последний урок,
   **When** прогресс сохранён,
   **Then** состояние регистрации становится COMPLETED, дальнейшее завершение уроков невозможно (State).

Тесты: `CourseProgressServiceTest`, `CourseProgressTest`, `LessonIteratorTest`,
`CourseAccessProxyTest`, `EnrollmentStateTest`, `ProxyStateCombinationTest`.

---

## US-10: Получение сертификата об окончании курса

**Как** пользователь, **я хочу** получать сертификат после завершения курса,
**чтобы** подтвердить свои достижения.

Приоритет: средний. Реализация: `CertificateService`, `CompletionCertificate`.
Сертификат обучения не нужно путать с подарочным сертификатом (US-06).

**Критерии приёмки**

1. **Given** курс куплен и завершены все пять уроков,
   **When** пользователь запрашивает сертификат,
   **Then** выдаётся сертификат с названием курса и именем студента.
2. **Given** осталось хотя бы одно незавершённое задание,
   **When** пользователь запрашивает сертификат,
   **Then** выводится «Сначала завершите все уроки курса».
3. **Given** курс не куплен,
   **When** пользователь запрашивает сертификат,
   **Then** выводится «Вы не приобрели этот курс».
4. **Given** сертификат уже выдан,
   **When** пользователь запрашивает его повторно,
   **Then** возвращается тот же сертификат.
5. **Given** курс куплен, но ещё не открыт,
   **When** пользователь запрашивает сертификат,
   **Then** состояние регистрации не меняется (FIX-08).
6. **Given** имя студента пустое или `null`,
   **When** создаётся сертификат,
   **Then** выбрасывается ошибка.

Тесты: `CertificateServiceTest` (shouldIssueCertificateAfterCompletion,
shouldRejectIncompleteCourse, shouldRejectUnpurchasedCourse, shouldReturnExistingCertificate,
shouldNotStartCourseWhenCertificateRequestedBeforeOpening), `EndToEndTest`
(полный путь: поиск → корзина → покупка → уроки → сертификат).

---

## Связь с этапами и паттернами

| История | Паттерны, которые её поддерживают |
|---|---|
| US-01, US-02 | Factory Method (создание курсов), Repository (источник данных) |
| US-03, US-04 | Command (отмена действий корзины) |
| US-05 | Strategy (расчёт скидки) |
| US-07 | Builder (сборка заказа) |
| US-08 | Adapter (оплата), Observer (уведомления) |
| US-09 | Iterator (обход уроков), Proxy (доступ), State (жизненный цикл) |
| US-10 | Proxy + State (комбинация) |
