# ADR-0007: Teacher Review Corrections — Builder, Command, BigDecimal, Promo Codes

## Status

Accepted.

## Date

2026-11-28

## Deciders

LinguaHub Development Team:

- Ayan (extwel)
- Aniyar (Aniyar1)

## Context

После релиза v0.4 преподаватель проверил проект
и оставил замечания:

1. Скидку вводит сам клиент (меню 4) — так быть не должно,
   нужен промокод.
2. Подарочный сертификат списывается до покупки.
3. Денежные суммы не должны храниться в `double` —
   нужно перейти на `BigDecimal`.
4. Нужны паттерны Adapter (оплата), Builder (заказ),
   Command (отмена).
5. Нужны 5 ADR, Reflection обоих студентов, тег v0.2,
   исправленный Pattern Register.
6. B6: при повторном использовании сертификата
   должно выбрасываться `IllegalStateException`.
7. B7: id курса не может быть 0 или отрицательным.

Проверка текущего кода показала, что замечания 2 и 5
и паттерн Adapter уже были выполнены ранее:

| Замечание | Где выполнено |
|---|---|
| 2. Списание сертификата | FIX-01, PR #72 |
| 4. Adapter | M3-01, PR #65 |
| 5. ADR, Reflection, теги, реестр | ADR-0001…0006, `docs/reflection-*.md`, теги v0.1–v0.4, PR #73, #88 |

Остальные замечания решены в M5 (Issues #90–#96).

## Decisions

### Decision 1: B6 — IllegalStateException для использованного сертификата (PR #97)

`IllegalArgumentException` означает некорректные входные данные.
Код использованного сертификата корректен, но объект
находится в неподходящем состоянии, поэтому
`GiftCertificate.use()` и `CartService.applyGiftCertificate()`
выбрасывают `IllegalStateException`.

Ошибки входных данных (пустой или неизвестный код,
пустая корзина) остаются `IllegalArgumentException`.

Консоль обрабатывает оба типа исключений в меню 6 и 7;
без этого приложение завершалось бы со stack trace.

Рассмотренные варианты:

| Вариант | Решение |
|---|---|
| Оставить `IllegalArgumentException` | Отклонён: смешивает ошибку данных и ошибку состояния, вызывающий код не может их различить |
| Собственное исключение `CertificateAlreadyUsedException` | Отклонён: новый тип ради одного случая (YAGNI); стандартное `IllegalStateException` точно описывает ситуацию |
| `IllegalStateException` | **Выбран** |

### Decision 2: B7 — положительный id курса (PR #98)

Конструктор `Course` отклоняет `id <= 0`, как `Lesson`.
Проверка в базовом классе действует для всех типов курсов,
всех фабрик и при чтении из CSV.

Рассмотренные варианты:

| Вариант | Решение |
|---|---|
| Проверка в каждой фабрике | Отклонён: дублирование в трёх фабриках, курс можно создать конструктором в обход фабрики |
| Проверка в `CourseRepository.save()` | Отклонён: некорректный объект всё равно существовал бы до сохранения |
| Проверка в конструкторе `Course` | **Выбран**: инвариант защищён в одном месте, как в `Lesson` |

### Decision 3: BigDecimal для денежных сумм (PR #99)

`double` не может точно хранить многие десятичные дроби
(`0.1 + 0.2 != 0.3`), поэтому в расчётах цен
накапливаются ошибки округления.

Решение:

- Все денежные суммы — `BigDecimal`: цены курсов, корзина,
  скидки, сертификаты, заказ, оплата.
- Класс `domain/Money` задаёт правила в одном месте:
  масштаб 2 (тиыны), округление `HALF_UP`,
  сравнение через `compareTo`, итог не ниже нуля.
- `PaymentAdapter` переводит тенге в тиыны
  без промежуточного `double`.
- CSV-хранилище пишет цену как `25000.00`
  и читает старый формат `25000.0`.

`double` остался только в проценте прогресса обучения —
это не денежная величина.

Рассмотренные альтернативы:

| Вариант | Почему не выбран |
|---|---|
| `long` в тиынах | Неудобно для процентов и вывода; пришлось бы переводить на каждом шаге |
| Value Object `Money` (класс-обёртка) | Больше кода и изменений сигнатур; для учебного проекта достаточно `BigDecimal` + общие правила |
| Оставить `double` с округлением при выводе | Ошибка остаётся в расчётах и при сравнении сумм |

### Decision 4: скидка только по промокоду (PR #100)

Клиент вводит только промокод. Набор промокодов задан
в `CartService`, как и набор подарочных сертификатов:

| Промокод | Скидка | Strategy |
|---|---|---|
| WELCOME10 | 10% | PercentageDiscount |
| STUDENT15 | 15% | PercentageDiscount |
| SAVE5000 | 5 000 KZT | FixedDiscount |

Strategy сохранён: промокод хранит `Discount`
с выбранной стратегией. Раньше стратегию фактически
выбирал клиент в меню, теперь — система.

`CartService.applyDiscount(Discount)` остаётся публичным
для `applyPromoCode()` и тестов Strategy,
но консоль его не вызывает.

> **Обновление (FIX-12, 2026-11-30).** По повторному замечанию
> преподавателя публичный метод оставлял обход FIX-05: любой код,
> кроме консоли, мог задать произвольную скидку. Метод сделан
> `private`, скидка в `CartService` попадает только через
> `applyPromoCode()`. Тесты корзины используют промокоды,
> стратегии проверяются напрямую через `Discount` и `Order.Builder`.

Рассмотренные варианты:

| Вариант | Решение |
|---|---|
| Оставить ввод типа и размера скидки в консоли | Отклонён: клиент сам задаёт себе скидку — замечание преподавателя |
| Отдельный `PromoCodeRepository` в `infra` | Отклонён для текущего объёма (YAGNI): три промокода, в проекте нет администрирования промокодов |
| Набор промокодов в `CartService`, как сертификаты | **Выбран**: единообразно с подарочными сертификатами, минимум изменений |

### Decision 5: Builder для заказа (PR #101)

Проблема: суммы заказа рассчитывались в нескольких
методах `CartService`, а `CheckoutSummary` был набором
из четырёх чисел без проверок.

Решение: неизменяемый `Order` создаётся только через
`Order.Builder`:

~~~mermaid
classDiagram
    direction LR

    class Order {
        <<final>>
        -Order(Builder builder)
        +builder() Builder
        +courses() List~Course~
        +promoCode() Optional~String~
        +giftCertificateCode() Optional~String~
        +totalPrice() BigDecimal
        +discountAmount() BigDecimal
        +certificateAmount() BigDecimal
        +finalPrice() BigDecimal
    }

    class Builder {
        +addCourse(Course) Builder
        +addCourses(Collection) Builder
        +discount(Discount) Builder
        +promoCode(String, Discount) Builder
        +giftCertificate(GiftCertificate) Builder
        +build() Order
    }

    class CartService {
        -buildOrder() Order
        +prepareCheckout() Order
        +purchaseCourses() BigDecimal
    }

    Order *-- Builder
    Builder ..> Order : creates
    CartService ..> Builder : director
~~~

- `build()` проверяет заказ (хотя бы один курс,
  сертификат не использован) и один раз рассчитывает суммы.
- `CartService` берёт суммы из собранного заказа.
- `Order` заменил `CheckoutSummary`: держать два одинаковых
  объекта незачем (тот же принцип, что при удалении Facade
  в ADR-0004).

Builder ранее был в списке Rejected patterns (ADR-0002, ADR-0005):
тогда объекты создавались простыми конструкторами.
С появлением промокодов и сертификатов у заказа появились
необязательные части и единые правила расчёта,
поэтому Builder стал оправдан.

Альтернатива — конструктор `Order` со всеми параметрами
и `null` для необязательных частей: хуже читается
и не даёт одного места проверки.

### Decision 6: Command для отмены действий корзины (PR #102)

Проблема: чтобы отменить действие, консоли пришлось бы
помнить, что сделал пользователь, и для каждого пункта меню
писать обратное действие.

Решение:

~~~mermaid
classDiagram
    direction LR

    class CartCommand {
        <<interface>>
        +execute() boolean
        +undo() void
        +description() String
    }

    class CartCommandHistory {
        -Deque~CartCommand~ history
        +execute(CartCommand) boolean
        +undo() Optional~String~
        +canUndo() boolean
        +clear() void
    }

    class AddCourseCommand {
        -Course course
        +execute() boolean
        +undo() void
    }

    class RemoveCourseCommand {
        -long courseId
        +execute() boolean
        +undo() void
    }

    class ApplyPromoCodeCommand {
        -String code
        +execute() boolean
        +undo() void
    }

    class RemoveDiscountCommand {
        +execute() boolean
        +undo() void
    }

    class CartService {
        ~pricingState() PricingState
        ~restorePricingState(PricingState state) void
    }

    class App {
        +main(String[] args) void
    }

    CartCommand <|.. AddCourseCommand
    CartCommand <|.. RemoveCourseCommand
    CartCommand <|.. ApplyPromoCodeCommand
    CartCommand <|.. RemoveDiscountCommand
    CartCommandHistory o-- CartCommand
    AddCourseCommand --> CartService
    RemoveCourseCommand --> CartService
    ApplyPromoCodeCommand --> CartService
    RemoveDiscountCommand --> CartService
    App --> CartCommandHistory
~~~

- Меню 1, 3, 4, 5 выполняют действия через команды,
  пункт 11 «Отменить последнее действие» вызывает `undo()`.
- В историю попадают только команды, изменившие корзину.
- Команда запоминает состояние скидки, промокода
  и сертификата и восстанавливает его при отмене.
  Методы `pricingState()` / `restorePricingState()`
  в `CartService` package-private: команды из пакета
  `service` их используют, консоль — нет.
  Это вспомогательный механизм `undo()`,
  а не отдельный паттерн.
- После покупки история очищается: покупка необратима.

Альтернатива — хранить копии всей корзины после каждого
действия: проще, но копирует и состояние, которое
действие не меняло (например, приобретённые курсы).

## Consequences

### Positive

- Все замечания преподавателя выполнены, каждое —
  отдельным PR с регрессионными тестами.
- 9 самостоятельных GoF-паттернов во всех трёх категориях
  (Creational 2, Structural 2, Behavioral 5) и комбинация
  Proxy + State.
- Builder входит в обязательный перечень паттернов M3
  (State, Strategy, Builder, Composite/Facade, Proxy/Bridge).
- Денежные расчёты точны; правила округления в одном месте.
- Расчёт сумм заказа в одном месте (`Order.Builder.build()`).
- `ArchitectureTest` не изменялся: новые классы находятся
  в `domain` (Order, Money) и `service` (команды).

### Negative

- Переход на `BigDecimal` изменил сигнатуры публичных
  методов и потребовал изменения 21 тестового класса.
- Промокоды хранятся в коде `CartService`;
  для их изменения без перекомпиляции понадобится
  отдельное хранилище.
- Отмена действий работает в пределах одной сессии
  и только до покупки.
- Отменённое удаление возвращает курс в конец корзины.

## Verification

- `mvn clean verify` на main после PR #102: 293 теста,
  0 failures/errors/skipped, BUILD SUCCESS,
  ArchitectureTest 3/3, JaCoCo line coverage 94.94% (1163/1225).
- Новые тесты: `MoneyTest`, `PromoCodeTest`,
  `OrderBuilderTest`, `CartCommandTest`; регрессионные тесты
  B6 и B7 в `GiftCertificateTest`, `AppTest`, `CourseFactoryTest`,
  `FileCourseRepositoryTest`.

## Related documents

- [Pattern Register](../PATTERN_REGISTER.md)
- [ADR-0002: Pattern Selection](0002-pattern-selection.md)
- [ADR-0004: Pattern Audit](0004-pattern-audit.md)
- [ADR-0005: Advanced Patterns and Extensibility](0005-advanced-patterns.md)
- Issues: #90–#96
- Pull Requests: #97 (B6), #98 (B7), #99 (BigDecimal),
  #100 (промокод), #101 (Builder), #102 (Command)
