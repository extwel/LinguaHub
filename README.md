# LinguaHub

> Capstone project — Application Design Based on Patterns
> (Design Patterns), 4th year, Information Systems.

## Team

- Ayan — extwel
- Aniyar — Aniyar1

## Domain

LinguaHub — онлайн-рынок языковых курсов,
позволяющий пользователям просматривать,
приобретать и проходить языковые курсы.

Пользователи могут применять скидки,
использовать подарочные сертификаты,
отслеживать прогресс обучения и получать
сертификаты после завершения курса.

## Technologies

- Java 17
- Maven
- JUnit 5
- ArchUnit
- JaCoCo
- Git and GitHub
- GitHub Actions
- Mermaid UML

## Quick start

Запуск на чистом компьютере занимает около 1 минуты
(первая сборка скачивает зависимости Maven).

### Requirements

| Tool  | Version   | Проверка        |
| ----- | --------- | --------------- |
| JDK   | 17 или новее | `java -version` |
| Maven | 3.8 или новее | `mvn -version`  |
| Git   | любая     | `git --version` |

Нужен доступ к интернету для первой загрузки
зависимостей Maven. Базы данных и других сервисов не требуется.

### 1. Clone

    git clone https://github.com/extwel/LinguaHub.git
    cd LinguaHub

### 2. Build and verification

    mvn clean verify

Ожидаемый результат: `BUILD SUCCESS`, все тесты проходят,
отчёт о покрытии — `target/site/jacoco/index.html`.

### 3. Run

    mvn exec:java "-Dexec.mainClass=kz.kaznaru.capstone.App"

После запуска приложение показывает каталог курсов
и просит ввести язык и уровень для поиска
(например, `English` и `Beginner`), затем открывает главное меню.
Уровень можно ввести кодом CEFR (`A1`, `A2`, `B1`, `B2`, `C1`)
или названием (`Beginner`, `Elementary`, `Intermediate`,
`Upper-Intermediate`, `Advanced`). Для каждого языка — English,
German, French, Japanese — есть курсы всех уровней от A1 до C1.

Короткий демонстрационный сценарий:

| Шаг | Ввод | Результат |
| --- | ---- | --------- |
| 1 | `English`, `Beginner` | Поиск курса |
| 2 | `1`, `1` | Курс English A1 в корзине |
| 3 | `4`, `WELCOME10` | Скидка 10% по промокоду |
| 4 | `6`, `GIFT5000` | Подарочный сертификат |
| 5 | `7`, `1` | Покупка: 25 000 − 2 500 − 5 000 = 17 500 KZT |
| 6 | `9`, `1`, затем `1` и номер урока | Прохождение уроков |
| 7 | `10`, `1` | Сертификат о завершении (после всех уроков) |
| 8 | `0` | Выход |

Если в консоли Windows кириллица отображается
неправильно, перед запуском выполните `chcp 65001`.

### Repository selection

Приложение поддерживает две реализации CourseRepository:

| Mode   | Repository               | Storage            |
| ------ | ------------------------ | ------------------ |
| memory | InMemoryCourseRepository | Оперативная память |
| file   | FileCourseRepository     | CSV-файл           |

Выбор реализации выполняется в App (Composition Root).
Пакет service не зависит от конкретного хранилища.

### Memory mode

Запуск по умолчанию:

    mvn exec:java "-Dexec.mainClass=kz.kaznaru.capstone.App"

Явный выбор режима memory:

    mvn exec:java "-Dexec.mainClass=kz.kaznaru.capstone.App" "-Dexec.args=memory"

После перезапуска начальный каталог создаётся заново.

### File mode

Запуск с файловым хранилищем:

    mvn exec:java "-Dexec.mainClass=kz.kaznaru.capstone.App" "-Dexec.args=file"

Путь к файлу по умолчанию:

    data/courses.csv

Запуск с пользовательским путём:

    mvn exec:java "-Dexec.mainClass=kz.kaznaru.capstone.App" "-Dexec.args=file data/custom-courses.csv"

Начальные курсы добавляются только в пустое хранилище.

При повторном запуске каталог загружается из CSV-файла.
Существующие данные не перезаписываются.

Каталог с уровнями A1–C1 (21 курс) появился в v1.0.4.
Файл, созданный более ранней версией, содержит прежние 7 курсов
и не дополняется автоматически. Чтобы получить новый каталог,
удалите `data/courses.csv` (или свой файл данных) перед запуском:
приложение создаст его заново.

Файлы данных исключены из Git через .gitignore.

### Persistence scope

FileCourseRepository сохраняет каталог курсов.

Корзина, покупки, прогресс обучения и сертификаты
по-прежнему хранятся в оперативной памяти.

Основной пользовательский сценарий работает
в обоих режимах в рамках одной сессии приложения.

### Repository testing

CourseRepositoryContractTest определяет общий контракт
для реализаций Repository.

RepositorySelectionTest проверяет выбор режима,
начальное заполнение, сохранение данных и полный
пользовательский сценарий в обоих режимах.

    mvn "-Dtest=RepositorySelectionTest" test

Полная проверка:

    mvn clean verify


## Functionality

| ID    | User Story                            |
| ----- | ------------------------------------- |
| US-01 | Просмотр каталога курсов              |
| US-02 | Поиск курсов по языку и уровню        |
| US-03 | Добавление курса в корзину            |
| US-04 | Удаление курса из корзины             |
| US-05 | Применение скидки по промокоду        |
| US-06 | Использование подарочных сертификатов |
| US-07 | Подтверждение покупки                 |
| US-08 | Покупка курса и регистрация           |
| US-09 | Отслеживание прогресса обучения       |
| US-10 | Получение сертификата                 |

Скидка применяется только по промокоду (меню 4):

| Промокод  | Скидка    |
| --------- | --------- |
| WELCOME10 | 10%       |
| STUDENT15 | 15%       |
| SAVE5000  | 5 000 KZT |

Подарочные сертификаты (меню 6): GIFT5000, GIFT10000, GIFT50000.

Пункт меню 11 «Отменить последнее действие» отменяет
добавление или удаление курса, применение промокода
и отмену скидки (паттерн Command). После покупки
история действий очищается.

## Architecture

Проект использует многослойную архитектуру — Layered Architecture.

- domain — классы предметной области и интерфейсы.
- service — бизнес-логика приложения.
- infra — реализация репозиториев и хранение данных.
- ui — компоненты консольного интерфейса.
- App — точка входа и связывание компонентов.

### Architecture diagram

~~~mermaid
flowchart TD
    App["App — Composition Root<br/>main(), выбор Repository, консольное меню"]
    UI["ui<br/>CourseCatalogConsole"]
    Service["service<br/>CourseService, CartService, CourseProgressService,<br/>CertificateService, CourseAccessProxy, команды корзины"]
    Infra["infra<br/>InMemoryCourseRepository, FileCourseRepository"]
    Domain["domain<br/>Course, Cart, Order, Discount, Enrollment, Money,<br/>интерфейсы CourseRepository, PaymentProcessor, CourseAccess"]

    App --> UI
    App --> Service
    App --> Infra
    App --> Domain
    UI --> Service
    UI --> Domain
    Service --> Domain
    Infra --> Domain
~~~

### Class diagram

Диаграммы классов разделены на семь частей,
по одной на группу паттернов, для удобства чтения.
На каждой диаграмме показаны поля и методы из кода;
`(...)` обозначает восемь параметров курса:
id, title, language, level, price, durationHours,
description, available.

#### 1. Course Catalog — Factory Method и Repository

Новый тип курса добавляется через отдельный
подкласс Course и соответствующую фабрику.
App выбирает реализацию CourseRepository
параметром запуска (memory или file).

~~~mermaid
classDiagram
    direction TB

    class App {
        +main(String[] args) void
        ~createRepository(String[] args) CourseRepository
        ~seedCoursesIfEmpty(CourseRepository repository) void
    }

    class CourseCatalogConsole {
        -CourseService courseService
        +displayCatalog() void
        +displayCourseDetails(long courseId) void
        +searchCourses(String language, String level) void
    }

    class CourseService {
        -CourseRepository courseRepository
        +getAllCourses() List~Course~
        +getAvailableCourses() List~Course~
        +getCourseById(long id) Course
        +findCoursesByLanguageAndLevel(String language, String level) List~Course~
    }

    class CourseRepository {
        <<interface>>
        +findAll() List~Course~
        +findById(long id) Optional~Course~
        +findAvailableCourses() List~Course~
        +save(Course course) void
    }

    class InMemoryCourseRepository {
        -Map~Long,Course~ courses
        +findAll() List~Course~
        +findById(long id) Optional~Course~
        +findAvailableCourses() List~Course~
        +save(Course course) void
    }

    class FileCourseRepository {
        -Path file
        -InMemoryCourseRepository courses
        +findAll() List~Course~
        +findById(long id) Optional~Course~
        +findAvailableCourses() List~Course~
        +save(Course course) void
        -load() void
        -writeFile() void
    }

    class Course {
        <<abstract>>
        -long id
        -String title
        -String language
        -String level
        -BigDecimal price
        -int durationHours
        -String description
        -boolean available
        +getId() long
        +getTitle() String
        +getLanguage() String
        +getLevel() String
        +getPrice() BigDecimal
        +getDurationHours() int
        +getDescription() String
        +isAvailable() boolean
    }

    class LanguageCourse {
        +LanguageCourse(...)
    }
    class ExamPrepCourse {
        +ExamPrepCourse(...)
    }
    class SpeakingCourse {
        +SpeakingCourse(...)
    }

    class CourseFactory {
        <<abstract>>
        +createCourse(id, title, language, level, price, durationHours, description, available)* Course
    }
    class LanguageCourseFactory {
        +createCourse(...) Course
    }
    class ExamPrepCourseFactory {
        +createCourse(...) Course
    }
    class SpeakingCourseFactory {
        +createCourse(...) Course
    }

    Course <|-- LanguageCourse
    Course <|-- ExamPrepCourse
    Course <|-- SpeakingCourse

    CourseFactory <|-- LanguageCourseFactory
    CourseFactory <|-- ExamPrepCourseFactory
    CourseFactory <|-- SpeakingCourseFactory

    LanguageCourseFactory ..> LanguageCourse : creates
    ExamPrepCourseFactory ..> ExamPrepCourse : creates
    SpeakingCourseFactory ..> SpeakingCourse : creates

    CourseRepository <|.. InMemoryCourseRepository
    CourseRepository <|.. FileCourseRepository
    FileCourseRepository --> InMemoryCourseRepository : кэш в памяти
    FileCourseRepository ..> CourseFactory : восстанавливает тип курса
    CourseRepository ..> Course

    CourseService --> CourseRepository
    CourseCatalogConsole --> CourseService

    App ..> CourseCatalogConsole : creates
    App ..> CourseService : creates
    App ..> CourseRepository : memory или file
    App ..> CourseFactory : начальный каталог
~~~

#### 2. Cart, promo codes and discounts — Strategy

Скидка применяется только по промокоду.
Каждому промокоду соответствует Discount
с процентной или фиксированной стратегией.
Денежные суммы хранятся в BigDecimal; класс Money
задаёт общие правила: 2 знака (тиыны), округление
HALF_UP, сравнение через compareTo.

~~~mermaid
classDiagram
    direction TB

    class App {
        +main(String[] args) void
    }

    class CartService {
        -Cart cart
        -Discount discount
        -String appliedPromoCode
        -GiftCertificate appliedCertificate
        -Map~String,Discount~ promoCodes
        -Map~String,GiftCertificate~ certificates
        +addCourse(Course course) boolean
        +removeCourse(long courseId) boolean
        +applyPromoCode(String code) void
        -applyDiscount(Discount discount) void
        +removeDiscount() void
        +getAppliedPromoCode() Optional~String~
        +applyGiftCertificate(String code) void
        +getTotalPrice() BigDecimal
        +getDiscountAmount() BigDecimal
        +getGiftCertificateAmount() BigDecimal
        +getFinalPrice() BigDecimal
    }

    class Cart {
        -List~Course~ courses
        +addCourse(Course course) boolean
        +removeCourse(long courseId) boolean
        +getCourses() List~Course~
        +getTotalPrice() BigDecimal
    }

    class Course {
        <<abstract>>
        +getId() long
        +getPrice() BigDecimal
        +isAvailable() boolean
    }

    class Discount {
        -DiscountType type
        -BigDecimal value
        -DiscountStrategy strategy
        +getType() DiscountType
        +getValue() BigDecimal
        +calculateDiscount(BigDecimal totalPrice) BigDecimal
    }

    class DiscountType {
        <<enumeration>>
        PERCENTAGE
        FIXED
    }

    class DiscountStrategy {
        <<interface>>
        +calculateDiscount(BigDecimal totalPrice, BigDecimal value) BigDecimal
    }

    class PercentageDiscount {
        +calculateDiscount(BigDecimal totalPrice, BigDecimal value) BigDecimal
    }

    class FixedDiscount {
        +calculateDiscount(BigDecimal totalPrice, BigDecimal value) BigDecimal
    }

    class GiftCertificate {
        -String code
        -BigDecimal amount
        -boolean used
        +getCode() String
        +getAmount() BigDecimal
        +isUsed() boolean
        +use() void
    }

    class Money {
        <<utility>>
        +int SCALE$
        +RoundingMode ROUNDING$
        +BigDecimal ZERO$
        +of(long amount)$ BigDecimal
        +of(String amount)$ BigDecimal
        +normalize(BigDecimal amount)$ BigDecimal
        +min(BigDecimal first, BigDecimal second)$ BigDecimal
        +subtractNotBelowZero(BigDecimal amount, BigDecimal subtrahend)$ BigDecimal
    }

    App --> CartService
    CartService --> Cart
    Cart o-- Course : contains
    CartService --> Discount : промокоды
    CartService --> GiftCertificate : сертификаты

    Discount --> DiscountType
    Discount --> DiscountStrategy
    DiscountStrategy <|.. PercentageDiscount
    DiscountStrategy <|.. FixedDiscount

    Cart ..> Money
    Discount ..> Money
    PercentageDiscount ..> Money : HALF_UP
~~~

#### 3. Order — Builder

Заказ создаётся только через Order.Builder:
курсы → промокод → подарочный сертификат → build().
build() проверяет заказ и в одном месте
рассчитывает все суммы. CartService выступает
в роли Director.

~~~mermaid
classDiagram
    direction LR

    class CartService {
        -buildOrder() Order
        +prepareCheckout() Order
        +purchaseCourses() BigDecimal
    }

    class Order {
        <<final>>
        -List~Course~ courses
        -String promoCode
        -String giftCertificateCode
        -BigDecimal totalPrice
        -BigDecimal discountAmount
        -BigDecimal certificateAmount
        -BigDecimal finalPrice
        -Order(Builder builder, ...)
        +builder()$ Builder
        +courses() List~Course~
        +promoCode() Optional~String~
        +giftCertificateCode() Optional~String~
        +totalPrice() BigDecimal
        +discountAmount() BigDecimal
        +certificateAmount() BigDecimal
        +finalPrice() BigDecimal
    }

    class Builder["Order.Builder"] {
        -List~Course~ courses
        -Discount discount
        -String promoCode
        -GiftCertificate giftCertificate
        +addCourse(Course course) Builder
        +addCourses(Collection~Course~ courses) Builder
        +discount(Discount discount) Builder
        +promoCode(String code, Discount discount) Builder
        +giftCertificate(GiftCertificate certificate) Builder
        +build() Order
        -calculateDiscount(BigDecimal total) BigDecimal
    }

    class Course {
        <<abstract>>
        +getId() long
        +getPrice() BigDecimal
    }

    class Discount {
        +getType() DiscountType
        +calculateDiscount(BigDecimal totalPrice) BigDecimal
    }

    class GiftCertificate {
        +getCode() String
        +getAmount() BigDecimal
        +isUsed() boolean
    }

    CartService ..> Builder : director
    Builder ..> Order : build()
    Order ..> Builder : вложенный класс
    Builder --> Course
    Builder --> Discount
    Builder --> GiftCertificate
    Order o-- Course
~~~

#### 4. Undo cart actions — Command

Действия корзины (меню 1, 3, 4, 5) выполняются
как команды. CartCommandHistory хранит историю,
пункт меню 11 отменяет последнее действие.
Перед действием команда запоминает состояние
скидки, промокода и сертификата (PricingState)
и восстанавливает его при отмене.

~~~mermaid
classDiagram
    direction TB

    class App {
        +main(String[] args) void
    }

    class CartCommandHistory {
        -Deque~CartCommand~ history
        +execute(CartCommand command) boolean
        +undo() Optional~String~
        +canUndo() boolean
        +size() int
        +clear() void
    }

    class CartCommand {
        <<interface>>
        +execute() boolean
        +undo() void
        +description() String
    }

    class AddCourseCommand {
        -CartService cartService
        -Course course
        -PricingState stateBefore
        +execute() boolean
        +undo() void
        +description() String
    }

    class RemoveCourseCommand {
        -CartService cartService
        -long courseId
        -Course removedCourse
        -PricingState stateBefore
        +execute() boolean
        +undo() void
        +description() String
    }

    class ApplyPromoCodeCommand {
        -CartService cartService
        -String code
        -String appliedCode
        -PricingState stateBefore
        +execute() boolean
        +undo() void
        +description() String
    }

    class RemoveDiscountCommand {
        -CartService cartService
        -PricingState stateBefore
        +execute() boolean
        +undo() void
        +description() String
    }

    class CartService {
        +addCourse(Course course) boolean
        +removeCourse(long courseId) boolean
        +applyPromoCode(String code) void
        +removeDiscount() void
        ~pricingState() PricingState
        ~restorePricingState(PricingState state) void
    }

    class PricingState {
        <<record>>
        Discount discount
        String promoCode
        GiftCertificate certificate
    }

    App --> CartCommandHistory : invoker, меню 11
    App ..> CartCommand : меню 1, 3, 4, 5

    CartCommandHistory o-- CartCommand : стек истории
    CartCommand <|.. AddCourseCommand
    CartCommand <|.. RemoveCourseCommand
    CartCommand <|.. ApplyPromoCodeCommand
    CartCommand <|.. RemoveDiscountCommand

    AddCourseCommand --> CartService : receiver
    RemoveCourseCommand --> CartService : receiver
    ApplyPromoCodeCommand --> CartService : receiver
    RemoveDiscountCommand --> CartService : receiver

    CartService ..> PricingState : creates
~~~

#### 5. Payment and notifications — Adapter и Observer

CartService использует PaymentProcessor как целевой
интерфейс. PaymentAdapter переводит сумму из тенге
в тиыны и передаёт запрос учебной LegacyPaymentSystem,
а её числовой код результата преобразует в boolean.

После успешной покупки Enrollment уведомляет
наблюдателей. При отклонении оплаты покупка
не регистрируется, корзина сохраняется,
уведомления не отправляются.

~~~mermaid
classDiagram
    direction TB

    class CartService {
        -PaymentProcessor paymentProcessor
        -Enrollment enrollment
        -List~Course~ purchasedCourses
        +purchaseCourses() BigDecimal
        +isPurchased(long courseId) boolean
        +getPurchasedCourses() List~Course~
        +getEnrollmentNotifications() List~String~
        +getEnrollmentLogs() List~String~
    }

    class PaymentProcessor {
        <<interface>>
        +pay(BigDecimal amount) boolean
    }

    class PaymentAdapter {
        -LegacyPaymentSystem legacyPaymentSystem
        +pay(BigDecimal amount) boolean
    }

    class LegacyPaymentSystem {
        +int SUCCESS$
        +int DECLINED$
        +int INVALID_AMOUNT$
        -boolean paymentAvailable
        +processPayment(long amountInTiyn) int
    }

    class Enrollment {
        -List~EnrollmentObserver~ observers
        +addObserver(EnrollmentObserver observer) void
        +removeObserver(EnrollmentObserver observer) void
        +notifyObservers(Course course) void
    }

    class EnrollmentObserver {
        <<interface>>
        +update(Course course) void
    }

    class EnrollmentNotification {
        -List~String~ notifications
        +update(Course course) void
        +getNotifications() List~String~
    }

    class EnrollmentLogger {
        -List~String~ logs
        +update(Course course) void
        +getLogs() List~String~
    }

    CartService --> PaymentProcessor : target
    PaymentProcessor <|.. PaymentAdapter
    PaymentAdapter --> LegacyPaymentSystem : adaptee, тенге в тиыны

    CartService --> Enrollment : subject
    Enrollment o-- EnrollmentObserver : notifies
    EnrollmentObserver <|.. EnrollmentNotification
    EnrollmentObserver <|.. EnrollmentLogger
~~~

#### 6. Course progress — Proxy и Iterator

CourseAccessProxy проверяет покупку курса и только
после этого делегирует операции CourseProgressService.
CourseProgress реализует Iterable, а LessonIterator —
Iterator: консоль обходит уроки без доступа
к внутреннему списку.

~~~mermaid
classDiagram
    direction TB

    class App {
        +main(String[] args) void
    }

    class CourseAccess {
        <<interface>>
        +openCourse(Course course) CourseProgress
        +completeLesson(long courseId, long lessonId) boolean
    }

    class CourseAccessProxy {
        -CartService cartService
        -CourseAccess realAccess
        -checkAccess(long courseId) void
        +openCourse(Course course) CourseProgress
        +completeLesson(long courseId, long lessonId) boolean
    }

    class CourseProgressService {
        -Map~Long,CourseProgress~ progressMap
        -Map~Long,Enrollment~ enrollments
        +openCourse(Course course) CourseProgress
        +getProgress(long courseId) CourseProgress
        +getEnrollmentStatus(long courseId) String
        +completeLesson(long courseId, long lessonId) boolean
    }

    class CartService {
        +isPurchased(long courseId) boolean
        +getPurchasedCourses() List~Course~
    }

    class CourseProgress {
        -long courseId
        -List~Lesson~ lessons
        -List~Long~ completedLessonIds
        +iterator() Iterator~Lesson~
        +getLessons() List~Lesson~
        +completeLesson(long lessonId) boolean
        +getCompletedLessons() List~Lesson~
        +getRemainingLessons() List~Lesson~
        +getCompletionPercentage() double
    }

    class Lesson {
        -long id
        -String title
        +getId() long
        +getTitle() String
    }

    class Iterable~Lesson~ {
        <<interface>>
        +iterator() Iterator~Lesson~
    }

    class Iterator~Lesson~ {
        <<interface>>
        +hasNext() boolean
        +next() Lesson
    }

    class LessonIterator {
        -List~Lesson~ lessons
        -int position
        +hasNext() boolean
        +next() Lesson
    }

    App --> CourseAccess : client
    CourseAccess <|.. CourseAccessProxy : proxy
    CourseAccess <|.. CourseProgressService : real subject
    CourseAccessProxy --> CartService : проверка покупки
    CourseAccessProxy --> CourseAccess : делегирует

    CourseProgressService --> CourseProgress
    CourseProgress o-- Lesson
    Iterable~Lesson~ <|.. CourseProgress
    Iterator~Lesson~ <|.. LessonIterator
    CourseProgress ..> LessonIterator : creates
~~~

#### 7. Enrollment state and certificates — State

Enrollment делегирует поведение текущему состоянию.
Методы EnrollmentState по умолчанию запрещают
переход (IllegalStateException), каждое состояние
переопределяет только разрешённые операции.
CertificateService выдаёт сертификат, если курс
куплен и все уроки завершены.

~~~mermaid
classDiagram
    direction TB

    class CourseProgressService {
        -Map~Long,Enrollment~ enrollments
        +openCourse(Course course) CourseProgress
        +completeLesson(long courseId, long lessonId) boolean
        +getEnrollmentStatus(long courseId) String
    }

    class Enrollment {
        -EnrollmentState state
        ~setState(EnrollmentState state) void
        +getState() EnrollmentState
        +getStatus() String
        +canContinueLearning() boolean
        +activate() void
        +complete() void
        +cancel() void
    }

    class EnrollmentState {
        <<interface>>
        +getName() String
        +canContinueLearning() boolean
        +activate(Enrollment enrollment) void
        +complete(Enrollment enrollment) void
        +cancel(Enrollment enrollment) void
    }

    class PendingState {
        +getName() String
        +activate(Enrollment enrollment) void
        +cancel(Enrollment enrollment) void
    }

    class ActiveState {
        +getName() String
        +canContinueLearning() boolean
        +complete(Enrollment enrollment) void
    }

    class CompletedState {
        +getName() String
    }

    class CancelledState {
        +getName() String
    }

    class CertificateService {
        -CartService cartService
        -CourseProgressService progressService
        -Map~Long,CompletionCertificate~ certificates
        +issueCertificate(long courseId, String studentName) CompletionCertificate
        +hasCertificate(long courseId) boolean
        +getCertificate(long courseId) CompletionCertificate
    }

    class CompletionCertificate {
        -String studentName
        -String courseName
        -LocalDate issueDate
        +getStudentName() String
        +getCourseName() String
        +getIssueDate() LocalDate
    }

    class CartService {
        +getPurchasedCourses() List~Course~
    }

    CourseProgressService --> Enrollment : по курсу
    Enrollment --> EnrollmentState : context
    EnrollmentState <|.. PendingState
    EnrollmentState <|.. ActiveState
    EnrollmentState <|.. CompletedState
    EnrollmentState <|.. CancelledState

    CertificateService --> CartService : курс куплен?
    CertificateService --> CourseProgressService : уроки завершены?
    CertificateService --> CompletionCertificate : creates
~~~

### State diagram

~~~mermaid
stateDiagram-v2
    [*] --> PENDING

    PENDING --> ACTIVE : activate
    PENDING --> CANCELLED : cancel

    ACTIVE --> COMPLETED : complete

    COMPLETED --> [*]
    CANCELLED --> [*]
~~~

Регистрация создаётся в состоянии PENDING.

При первом открытии курса CourseProgressService
активирует регистрацию, переводя её в ACTIVE.

Состояние ACTIVE позволяет завершать уроки.

После завершения всех уроков состояние изменяется
на COMPLETED.

В состоянии COMPLETED дальнейшее выполнение
операций завершения уроков запрещено.

Просмотр завершённого курса и получение
сертификата остаются доступными.

CANCELLED является терминальным состоянием.
В текущем консольном интерфейсе отдельная
операция отмены регистрации не предусмотрена.

### Proxy and State collaboration

Proxy и State решают разные, дополняющие
друг друга задачи:

- **Proxy (CourseAccessProxy)** проверяет,
  приобретён ли курс пользователем.

- Если курс не куплен, операция отклоняется
  и запрос не передаётся реальному сервису.

- **State (Enrollment)** управляет состоянием
  регистрации и определяет возможность
  продолжения обучения.

- После успешной проверки Proxy делегирует
  запрос CourseProgressService.

- CourseProgressService проверяет
  Enrollment.canContinueLearning()
  перед завершением урока.

- После завершения последнего урока сервис
  переводит регистрацию в COMPLETED.

- Последующие попытки завершить урок
  блокируются проверкой состояния.

Таким образом, Proxy отвечает за проверку
покупки и доступ к курсу, а State — за правила
обучения на разных этапах регистрации.

### Combination diagram

~~~mermaid
flowchart TD
    App["App"]
    Proxy["CourseAccessProxy"]
    Purchase{"Курс приобретён?"}
    Service["CourseProgressService"]
    Enrollment["Enrollment"]
    State{"canContinueLearning()"}
    Complete["Завершить урок"]
    Last{"Последний урок?"}
    Finished["COMPLETED"]
    Active["ACTIVE"]
    Denied["Доступ запрещён"]
    Blocked["Операция запрещена"]

    App --> Proxy
    Proxy --> Purchase

    Purchase -->|Нет| Denied
    Purchase -->|Да| Service

    Service --> Enrollment
    Enrollment --> State

    State -->|Нет| Blocked
    State -->|Да| Complete

    Complete --> Last
    Last -->|Да| Finished
    Last -->|Нет| Active
~~~

Диаграмма описывает совместную работу Proxy
и State при операции завершения урока.

Реализация:
[M3-04 — Combination PR #68](https://github.com/extwel/LinguaHub/pull/68).

Отдельный тест комбинации:
`ProxyStateCombinationTest`.

Тест проверяет пять сценариев:

- Запрет доступа к неприобретённому курсу.
- Открытие приобретённого курса в состоянии ACTIVE.
- Завершение урока в состоянии ACTIVE.
- Переход в COMPLETED после последнего урока.
- Запрет дальнейшего завершения уроков после COMPLETED.

## Implemented patterns

| Pattern        | Category   | Purpose                                       | Test                   |
| -------------- | ---------- | --------------------------------------------- | ---------------------- |
| Factory Method | Creational | Создание различных типов курсов через фабрики | CourseFactoryTest      |
| Strategy       | Behavioral | Различные алгоритмы скидок                    | DiscountStrategyTest   |
| Observer       | Behavioral | Уведомления и журналирование после покупки    | EnrollmentObserverTest |
| State          | Behavioral | Управление состояниями регистрации            | EnrollmentStateTest    |
| Adapter        | Structural | Адаптация интерфейса платёжной системы        | PaymentAdapterTest     |
| Iterator       | Behavioral | Последовательный обход уроков курса           | LessonIteratorTest     |
| Proxy          | Structural | Контроль доступа к приобретённым курсам       | CourseAccessProxyTest  |
| Builder        | Creational | Пошаговое создание заказа (Order)             | OrderBuilderTest       |
| Command        | Behavioral | Отмена действий корзины                       | CartCommandTest        |

Всего реализовано девять GoF-паттернов.
Builder и Command добавлены в M5 по замечанию
преподавателя ([ADR-0007](docs/adr/0007-teacher-review-corrections.md)).

| Category   | Count |
| ---------- | ----: |
| Creational |     2 |
| Structural |     2 |
| Behavioral |     5 |
| Total      |     9 |

### Pattern Combination

| Combination   | Purpose                                                      | Test                      |
| ------------- | ------------------------------------------------------------ | ------------------------- |
| Proxy + State | Проверка приобретения курса и допустимости операций обучения | ProxyStateCombinationTest |

Комбинация не считается отдельным десятым
GoF-паттерном.

### Extension Point — Factory Method

В рамках M3-05 продемонстрирована расширяемость
архитектуры через существующий Factory Method.

В проект добавлен новый тип курса SpeakingCourse
и фабрика SpeakingCourseFactory.

SpeakingCourseFactory наследуется от CourseFactory
и переопределяет метод createCourse(),
создавая объект SpeakingCourse.

SpeakingCourse наследуется от Course.

Новый тип регистрируется в существующем каталоге
и использует уже реализованные компоненты:

- CourseRepository.
- CourseService.
- CartService.
- DiscountStrategy.
- PaymentAdapter.
- CourseAccessProxy.
- LessonIterator.
- EnrollmentState.
- CertificateService.

Новый курс:

| Property  | Value               |
| --------- | ------------------- |
| ID        | 5                   |
| Title     | English Speaking B1 |
| Language  | English             |
| Level     | Intermediate        |
| Price     | 35000 KZT           |
| Duration  | 50 hours            |
| Available | true                |

#### Extension Point diagram

~~~mermaid
classDiagram
    direction TB

    class CourseFactory {
        <<abstract>>
        +createCourse(id, title, language, level, price, durationHours, description, available)* Course
    }

    class LanguageCourseFactory {
        +createCourse(...) Course
    }

    class ExamPrepCourseFactory {
        +createCourse(...) Course
    }

    class SpeakingCourseFactory {
        <<new in M3-05>>
        +createCourse(...) Course
    }

    class Course {
        <<abstract>>
        -long id
        -String title
        -BigDecimal price
        +getId() long
        +getTitle() String
        +getPrice() BigDecimal
    }

    class LanguageCourse {
        +LanguageCourse(...)
    }

    class ExamPrepCourse {
        +ExamPrepCourse(...)
    }

    class SpeakingCourse {
        <<new in M3-05>>
        +SpeakingCourse(...)
    }

    CourseFactory <|-- LanguageCourseFactory
    CourseFactory <|-- ExamPrepCourseFactory
    CourseFactory <|-- SpeakingCourseFactory

    Course <|-- LanguageCourse
    Course <|-- ExamPrepCourse
    Course <|-- SpeakingCourse

    LanguageCourseFactory ..> LanguageCourse : creates
    ExamPrepCourseFactory ..> ExamPrepCourse : creates
    SpeakingCourseFactory ..> SpeakingCourse : creates
~~~

#### Evidence of Extension Point

Реализация выполнена в отдельном Pull Request.

[M3-05 — Extension Point PR #69](https://github.com/extwel/LinguaHub/pull/69).

| File                       | Status   | Added lines | Deleted lines |
| -------------------------- | -------- | ----------: | ------------: |
| App.java                   | Modified |           1 |             0 |
| SpeakingCourse.java        | New      |          27 |             0 |
| SpeakingCourseFactory.java | New      |          28 |             0 |
| ExtensionPointTest.java    | New      |         321 |             0 |
| Total                      | 4 files  |         377 |             0 |

В существующем App.java добавлена ровно одна строка:

~~~java
repository.save(new kz.kaznaru.capstone.domain.SpeakingCourseFactory().createCourse(5, "English Speaking B1", "English", "Intermediate", 35000, 50, "Курс разговорного английского языка.", true));
~~~

Другие существующие файлы не изменены.

Для добавления нового типа не потребовалось
изменять базовый класс Course, абстрактную
фабрику CourseFactory, существующие фабрики,
репозиторий или сервисы.

ExtensionPointTest содержит десять тестов,
проверяющих создание, хранение, поиск,
покупку и прохождение нового курса.

Результаты на момент выполнения M3-05:

- ExtensionPointTest: 10/10.
- Всего тестов: 186.
- Failures: 0.
- Errors: 0.
- Skipped: 0.
- ArchitectureTest: 3/3.
- Все пороги JaCoCo выполнены.
- Maven clean verify: BUILD SUCCESS.

Новый тип курса использует общий механизм
формирования уроков. Отдельная программа
разговорных занятий не реализована.

Это демонстрирует принцип Open/Closed Principle:
существующая архитектура позволяет добавлять
новые типы курсов без изменения бизнес-логики.

### Architecture pattern

Repository — отделение бизнес-логики
от конкретного способа хранения данных.

CourseService использует интерфейс
CourseRepository.

FileCourseRepository сохраняет каталог курсов в CSV-файле и восстанавливает его после перезапуска приложения.

InMemoryCourseRepository реализует этот
интерфейс и хранит данные в памяти.

Repository учитывается отдельно
от девяти реализованных GoF-паттернов.

### Rejected patterns

- Abstract Factory — отсутствует необходимость
  создавать семейства связанных объектов.

- Mediator — отсутствует необходимость
  в отдельном посреднике между компонентами.

- Facade — удалён после Pattern Audit,
  поскольку создавал лишний уровень делегирования.

- Composite — каталог и уроки представлены
  плоскими коллекциями, иерархии составных курсов нет.

- Bridge — нет двух независимо развивающихся
  иерархий абстракций и реализаций.

Builder ранее был в этом списке, но в M5 реализован
для заказа (M5-01).

Подробнее:

- [Pattern Register](docs/PATTERN_REGISTER.md)
- [ADR-0001: Technology Stack](docs/adr/0001-technology-stack.md)
- [ADR-0002: Pattern Selection](docs/adr/0002-pattern-selection.md)
- [ADR-0003: Layered Architecture](docs/adr/0003-layered-architecture.md)
- [ADR-0004: Pattern Audit](docs/adr/0004-pattern-audit.md)
- [ADR-0005: Advanced Patterns and Extensibility](docs/adr/0005-advanced-patterns.md)
- [ADR-0006: Second Repository — File Storage (CSV)](docs/adr/0006-file-course-repository.md)
- [ADR-0007: Teacher Review Corrections](docs/adr/0007-teacher-review-corrections.md)

## M2-02 / Main Scenario — Purchase and Learning Lifecycle

Основной сценарий демонстрирует полный
жизненный цикл курса:

1. Просмотр каталога.
2. Выбор курса.
3. Добавление курса в корзину.
4. Применение скидок и подарочного сертификата.
5. Подтверждение покупки.
6. Оплата через Adapter.
7. Регистрация покупки и уведомления Observer.
8. Открытие курса через Proxy.
9. Отображение уроков через Iterator.
10. Завершение уроков и переходы State.
11. Получение сертификата.

CertificateService отдельно проверяет покупку
и завершённость курса.

В текущей реализации CertificateService
использует CartService и CourseProgressService
напрямую, а не через CourseAccessProxy.

### Sequence diagrams

Сценарий разделён на две диаграммы:
покупка и обучение с получением сертификата.

#### Purchase

~~~mermaid
sequenceDiagram
    actor User
    participant App
    participant History as CartCommandHistory
    participant CartService
    participant Cart
    participant Builder as Order.Builder
    participant Adapter as PaymentAdapter
    participant Legacy as LegacyPaymentSystem
    participant Enrollment as Enrollment (Observer)
    participant Observers as EnrollmentNotification / EnrollmentLogger

    User->>App: Меню 1 — добавить курс
    App->>History: execute(AddCourseCommand)
    History->>CartService: addCourse(course)
    CartService->>Cart: addCourse(course)
    Cart-->>CartService: true

    opt Меню 4 — промокод (Strategy)
        User->>App: WELCOME10
        App->>History: execute(ApplyPromoCodeCommand)
        History->>CartService: applyPromoCode("WELCOME10")
    end

    opt Меню 6 — подарочный сертификат
        User->>App: GIFT5000
        App->>CartService: applyGiftCertificate("GIFT5000")
        Note right of CartService: FIX-01: сертификат только применяется, не списывается
    end

    opt Меню 11 — отменить последнее действие (Command)
        User->>App: 11
        App->>History: undo()
        History-->>App: описание отменённого действия
    end

    User->>App: Меню 7 — оформить покупку
    App->>CartService: prepareCheckout()
    CartService->>Builder: addCourses().promoCode().giftCertificate().build()
    Builder-->>CartService: Order (суммы рассчитаны)
    CartService-->>App: Order
    App-->>User: Итого к оплате

    User->>App: 1 — подтвердить
    App->>CartService: purchaseCourses()
    CartService->>Builder: build()
    Builder-->>CartService: Order

    opt Итог больше нуля (Adapter)
        CartService->>Adapter: pay(finalPrice)
        Adapter->>Legacy: processPayment(amountInTiyn)
        Legacy-->>Adapter: SUCCESS или DECLINED
        Adapter-->>CartService: true или false
    end

    alt Оплата отклонена
        CartService-->>App: IllegalArgumentException
        App-->>User: Ошибка, корзина и сертификат сохранены
    else Оплата прошла
        CartService->>CartService: списать сертификат, сохранить покупки, очистить корзину
        loop Для каждого купленного курса
            CartService->>Enrollment: notifyObservers(course)
            Enrollment->>Observers: update(course)
        end
        CartService-->>App: оплаченная сумма
        App->>History: clear()
        App-->>User: Покупка успешно подтверждена
    end
~~~

#### Learning and certificate

~~~mermaid
sequenceDiagram
    actor User
    participant App
    participant Proxy as CourseAccessProxy
    participant CartService
    participant Service as CourseProgressService
    participant Enrollment as Enrollment (State)
    participant Progress as CourseProgress
    participant Iterator as LessonIterator
    participant Certificates as CertificateService

    User->>App: Меню 9 — открыть курс
    App->>Proxy: openCourse(course)
    Proxy->>CartService: isPurchased(courseId)

    alt Курс не куплен
        Proxy-->>App: IllegalArgumentException
        App-->>User: Доступ запрещён
    else Курс куплен
        Proxy->>Service: openCourse(purchasedCourse)
        opt Первое открытие
            Service->>Enrollment: activate()
            Note right of Enrollment: PENDING → ACTIVE
        end
        Service-->>Proxy: CourseProgress
        Proxy-->>App: CourseProgress
    end

    loop Меню обучения
        App->>Progress: for (Lesson lesson : progress)
        Progress->>Iterator: new LessonIterator(lessons)
        loop hasNext()
            App->>Iterator: next()
            Iterator-->>App: Lesson
        end

        User->>App: 1 — завершить урок
        App->>Proxy: completeLesson(courseId, lessonId)
        Proxy->>CartService: isPurchased(courseId)
        Proxy->>Service: completeLesson(courseId, lessonId)
        Service->>Enrollment: canContinueLearning()

        alt ACTIVE
            Service->>Progress: completeLesson(lessonId)
            opt Завершён последний урок
                Service->>Enrollment: complete()
                Note right of Enrollment: ACTIVE → COMPLETED
            end
            Service-->>App: true
            App-->>User: Урок успешно завершён
        else COMPLETED
            Service-->>App: IllegalStateException
            App-->>User: Ошибка: обучение недоступно (FIX-06)
        end
    end

    User->>App: Меню 10 — получить сертификат
    App->>Certificates: issueCertificate(courseId, studentName)
    Certificates->>CartService: getPurchasedCourses()
    Certificates->>Service: openCourse(course)
    Service-->>Certificates: CourseProgress
    Certificates->>Progress: getRemainingLessons()
    Progress-->>Certificates: пустой список
    Certificates-->>App: CompletionCertificate
    App-->>User: Вы получили сертификат о завершении курса
~~~

Диаграммы показывают основной успешный сценарий
и ветки ошибок: отклонённая оплата, некупленный курс,
завершение урока после COMPLETED.

Объект Enrollment, используемый CartService
для уведомления Observer, является отдельным
экземпляром от объектов Enrollment, используемых
CourseProgressService для управления состоянием
регистрации каждого курса.

### Responsibilities

- App — взаимодействие с пользователем
  и координация сценария.

- CourseFactory — создание объектов курсов.

- CartService — корзина, скидки,
  подготовка заказа, оплата и список покупок.

- PaymentProcessor — целевой интерфейс
  платёжной операции.

- PaymentAdapter — преобразование суммы
  и вызов LegacyPaymentSystem.

- LegacyPaymentSystem — учебная симуляция
  обработки платежа в тиынах.

- Order — неизменяемый заказ, создаётся
  через Order.Builder (Builder).

- CartCommand и CartCommandHistory — действия
  корзины с возможностью отмены (Command).

- Money — общие правила денежных сумм (BigDecimal).

- Cart — хранение выбранных курсов.

- DiscountStrategy — алгоритмы расчёта скидок.

- Enrollment — управление регистрацией
  и уведомление наблюдателей.

- CourseAccess — общий интерфейс
  доступа к обучению.

- CourseAccessProxy — проверка приобретения
  курса перед доступом к обучению.

- CourseProgressService — управление
  прогрессом и состоянием регистрации.

- CourseProgress — хранение уроков
  и выполненного прогресса.

- LessonIterator — последовательный
  обход уроков.

- EnrollmentState — определение допустимых
  операций в текущем состоянии регистрации.

- CertificateService — проверка завершения
  курса и выдача сертификатов.

- CourseRepository — доступ к каталогу курсов.

## Pattern Audit

В рамках Checkpoint: Pattern Audit
обнаружены три code smells.

| Code smell           | Decision |
| -------------------- | -------- |
| Middle Man           | Fixed    |
| Large Class          | Deferred |
| Repeated Conditional | Deferred |

Паттерн Facade удалён согласно принципу YAGNI.

App взаимодействует напрямую с CartService.

Рефакторинг выполнен отдельным Pull Request #53.

Результаты рефакторинга:

- Удалён один класс.
- Изменено пять файлов.
- Код и тесты сокращены на 33 строки.
- Maven clean verify: BUILD SUCCESS.
- Все пороги JaCoCo выполнены.

Документация:

- [Pattern Audit](docs/audit.md)
- [Audit ADR](docs/adr/0004-pattern-audit.md)
- [Refactoring PR #53](https://github.com/extwel/LinguaHub/pull/53)

## Testing

Для проверки проекта используются:

- JUnit 5 — функциональное тестирование.
- ArchUnit — проверка архитектурных зависимостей.
- JaCoCo — анализ покрытия кода тестами.

Запуск всех тестов:

    mvn clean test

Полная проверка проекта:

    mvn clean verify

### Pattern tests

| Pattern                    | Test class                |
| -------------------------- | ------------------------- |
| Factory Method             | CourseFactoryTest         |
| Strategy                   | DiscountStrategyTest      |
| Observer                   | EnrollmentObserverTest    |
| State                      | EnrollmentStateTest       |
| Adapter                    | PaymentAdapterTest        |
| Iterator                   | LessonIteratorTest        |
| Proxy                      | CourseAccessProxyTest     |
| Builder                    | OrderBuilderTest          |
| Command                    | CartCommandTest           |
| Combination: Proxy + State | ProxyStateCombinationTest |
| Extension Point            | ExtensionPointTest        |

### Functional tests

Основной сценарий покупки проверяется
в следующих тестах:

- PurchaseTest.
- AppTest.
- CartCheckoutTest.

EndToEndTest проверяет полный сценарий
от поиска курса до получения сертификата.

### Repository tests

| Test class                       | Purpose                                                       | Tests |
| -------------------------------- | ------------------------------------------------------------- | ----: |
| CourseRepositoryContractTest     | Абстрактный общий контракт CourseRepository                   |     — |
| CourseRepositoryTest             | Контракт для InMemoryCourseRepository, включая save(null)     |    10 |
| FileCourseRepositoryContractTest | Контракт для FileCourseRepository, включая save(null)         |    10 |
| FileCourseRepositoryTest         | CSV-формат, сохранение после перезапуска, повреждённые данные, UTF-8 BOM |    24 |
| RepositorySelectionTest          | Выбор режима, начальное заполнение (21 курс, уровни A1–C1 для каждого языка), сценарий в обоих режимах, поиск и покупка по коду уровня |    17 |

Тесты файлового хранилища используют `@TempDir`
и не зависят от базы данных и сети.

### Architecture tests

ArchitectureTest проверяет соблюдение
архитектурных зависимостей между слоями.

Проверяются следующие ограничения:

- Domain не зависит от service, infra и ui.
- Service не зависит от infra и ui.
- UI не зависит от infra.

Правила ArchitectureTest не изменялись с релиза v0.3.
FileCourseRepository находится в infra и зависит только от domain;
выбор реализации выполняется в App (Composition Root).

### Coverage

JaCoCo используется для анализа
покрытия исходного кода.

Минимальный порог покрытия строк — 60%.

Фактическое покрытие релиза v1.0.4
(`mvn clean verify`, отчёт `target/site/jacoco/index.html`):

| Counter      | Covered / Total | Coverage |
| ------------ | --------------: | -------: |
| Lines        |     1248 / 1303 |   95.78% |
| Instructions |     4781 / 4973 |   96.14% |
| Branches     |       448 / 504 |   88.89% |
| Methods      |       262 / 265 |   98.87% |
| Classes      |         48 / 48 |  100.00% |

### Test results

Результаты релиза v1.0.4:

| Metric                           | Result |
| -------------------------------- | -----: |
| Tests                            |    328 |
| Failures                         |      0 |
| Errors                           |      0 |
| Skipped                          |      0 |
| Architecture tests               |    3/3 |
| AppTest                          |    12/12 |
| CourseRepositoryTest             |  10/10 |
| FileCourseRepositoryContractTest |  10/10 |
| FileCourseRepositoryTest         |  24/24 |
| RepositorySelectionTest          |  17/17 |
| CourseFactoryTest                |    8/8 |
| DiscountStrategyTest             |    6/6 |
| EnrollmentObserverTest           |    7/7 |
| EnrollmentStateTest              |  10/10 |
| PaymentAdapterTest               |  18/18 |
| LessonIteratorTest               |    4/4 |
| CourseAccessProxyTest            |  17/17 |
| ProxyStateCombinationTest        |    5/5 |
| ExtensionPointTest               |  10/10 |
| OrderBuilderTest                 |  14/14 |
| CartCommandTest                  |  12/12 |
| PromoCodeTest                    |  21/21 |
| MoneyTest                        |    9/9 |
| GiftCertificateTest              |  27/27 |
| CourseServiceTest                |  11/11 |
| CefrLevelTest                    |    4/4 |
| Analyzed classes                 |     48 |

- Java release: 17.
- JaCoCo coverage checks: passed.
- Maven clean verify: BUILD SUCCESS.
- Время сборки: 14.170 секунды.
- CI (GitHub Actions) на main: success, включая Deliverables check.

Результаты этапа M3 зафиксированы
в [M3 Quality Report](docs/M3-QUALITY-REPORT.md).

## Known limitations

- Платёжная система является учебной симуляцией.
- Каталог курсов поддерживает хранение в памяти и CSV-файле. Остальные пользовательские данные хранятся в оперативной памяти.
- Proxy контролирует операции, выполняемые
  через интерфейс CourseAccess, и не является
  полноценной системой аутентификации.
- Новый SpeakingCourse использует общий
  механизм формирования уроков.
- Имя студента при выдаче сертификата
  в консольном приложении задано заранее.
- Промокоды и подарочные сертификаты заданы
  в коде CartService.
- Отмена действий (Command) работает в пределах
  одной сессии и только до покупки; отменённое
  удаление возвращает курс в конец корзины.

## Releases

- [v0.1 — M1](https://github.com/extwel/LinguaHub/releases/tag/v0.1)
- [v0.2 — M2](https://github.com/extwel/LinguaHub/releases/tag/v0.2)
- [v0.3 — M3: Advanced Patterns](https://github.com/extwel/LinguaHub/releases/tag/v0.3)
- [v0.4 — M4: Architecture](https://github.com/extwel/LinguaHub/releases/tag/v0.4)
- [v0.5 — M5: Teacher Review Corrections](https://github.com/extwel/LinguaHub/releases/tag/v0.5)
- [v1.0 — Final release](https://github.com/extwel/LinguaHub/releases/tag/v1.0)
- [v1.0.1 — Bug fixes](https://github.com/extwel/LinguaHub/releases/tag/v1.0.1)
- [v1.0.2 — French и Japanese](https://github.com/extwel/LinguaHub/releases/tag/v1.0.2)
- [v1.0.3 — Final audit fixes](https://github.com/extwel/LinguaHub/releases/tag/v1.0.3)
- [v1.0.4 — Уровни A1–C1 и исправления расчётов](https://github.com/extwel/LinguaHub/releases/tag/v1.0.4)

Версия v0.2 фиксирует состояние проекта
до рефакторинга Pattern Audit.

Версия v0.3 включает расширенные паттерны,
комбинацию Proxy + State и Extension Point.

Версия v0.4 включает вторую реализацию Repository,
файловое хранилище CSV, выбор режима запуска,
общий контрактный тест и ADR-0006.

Версия v0.5 включает исправления по замечаниям
преподавателя: BigDecimal, промокоды, B6, B7,
паттерны Builder и Command, ADR-0007.

Версия v1.0 — финальный релиз к защите: исправлена
обработка ошибок консоли (FIX-06), README дополнен
инструкцией запуска на чистом компьютере.

Версия v1.0.1 — исправительный релиз: устойчивость
консоли к концу ввода, пробелам и ошибкам файла
(FIX-07), удалён неиспользуемый код шаблона,
исправлены UML-диаграммы.

Версия v1.0.2 добавляет в каталог курсы French A1
и Japanese A1 (Factory Method, без новых классов).

Версия v1.0.3 — исправления итогового аудита (FIX-08):
загрузка CSV с меткой UTF-8 BOM, выдача сертификата
без изменения состояния регистрации, русское имя
в сертификате по умолчанию.

Версия v1.0.4 — уровни A1–C1 для каждого языка (21 курс,
поиск по коду CEFR) и исправления расчётов перед защитой
(FIX-09 — FIX-14): сброс скидки при изменении корзины,
остаток подарочного сертификата, save(null) в репозиториях,
скидка только через промокод, те же правила на сайте.


## M3 — Advanced Patterns

В рамках этапа M3 реализованы:

| Task  | Description                | Pull Request                                          |
| ----- | -------------------------- | ----------------------------------------------------- |
| M3-01 | Adapter                    | [PR #65](https://github.com/extwel/LinguaHub/pull/65) |
| M3-02 | Iterator                   | [PR #66](https://github.com/extwel/LinguaHub/pull/66) |
| M3-03 | Proxy                      | [PR #67](https://github.com/extwel/LinguaHub/pull/67) |
| M3-04 | Combination: Proxy + State | [PR #68](https://github.com/extwel/LinguaHub/pull/68) |
| M3-05 | Extension Point            | [PR #69](https://github.com/extwel/LinguaHub/pull/69) |

Результат реализации:

- Семь GoF-паттернов.
- Все три категории паттернов.
- Отдельный тест каждого нового паттерна.
- Комбинация Proxy и State с отдельным тестом.
- Extension Point через Factory Method.
- Обновлённые архитектурные диаграммы.
- Успешная локальная сборка Maven.
- Сохранение существующей функциональности.

## M4 — Architecture

В рамках этапа M4 добавлено второе хранилище курсов:

| Task   | Description                             | Pull Request                                          |
| ------ | --------------------------------------- | ----------------------------------------------------- |
| FIX-02 | Получение Git-тегов в CI                | [PR #84](https://github.com/extwel/LinguaHub/pull/84) |
| M4-01  | Общий контрактный тест CourseRepository | [PR #85](https://github.com/extwel/LinguaHub/pull/85) |
| M4-02  | FileCourseRepository (CSV)              | [PR #86](https://github.com/extwel/LinguaHub/pull/86) |
| M4-03  | Выбор Repository параметром запуска     | [PR #87](https://github.com/extwel/LinguaHub/pull/87) |
| M4-04  | ADR-0006 и проверка качества            | [PR #88](https://github.com/extwel/LinguaHub/pull/88) |

Результат:

- Второй Repository в infra реализует тот же интерфейс CourseRepository.
- Пакет service не изменялся с релиза v0.3.
- Режим memory / file выбирается параметром запуска (см. Quick start).
- Оба Repository проходят общий CourseRepositoryContractTest.
- В режиме file каталог курсов сохраняется после перезапуска.
- Правила ArchitectureTest не изменены.
- Решение описано в [ADR-0006](docs/adr/0006-file-course-repository.md).

## M5 — Teacher review corrections

После проверки v0.4 преподаватель оставил замечания.
Каждое исправлено отдельным PR с регрессионными тестами:

| Task        | Замечание                               | Решение                                    | Pull Request                                               |
| ----------- | --------------------------------------- | ------------------------------------------ | ---------------------------------------------------------- |
| FIX-03      | B6: повторное использование сертификата | IllegalStateException                      | [PR #97](https://github.com/extwel/LinguaHub/pull/97)      |
| FIX-04      | B7: id курса 0 или отрицательный        | Проверка id > 0 в Course                   | [PR #98](https://github.com/extwel/LinguaHub/pull/98)      |
| REFACTOR-01 | Деньги в double                         | BigDecimal, класс Money (2 знака, HALF_UP) | [PR #99](https://github.com/extwel/LinguaHub/pull/99)      |
| FIX-05      | Клиент сам вводит скидку                | Скидка только по промокоду                 | [PR #100](https://github.com/extwel/LinguaHub/pull/100)    |
| M5-01       | Builder (заказ)                         | Order + Order.Builder                      | [PR #101](https://github.com/extwel/LinguaHub/pull/101)    |
| M5-02       | Command (отмена)                        | CartCommand + CartCommandHistory, меню 11  | [PR #102](https://github.com/extwel/LinguaHub/pull/102)    |
| M5-03       | Pattern Register, ADR                   | Реестр, ADR-0007, README                   | [Issue #96](https://github.com/extwel/LinguaHub/issues/96) |

Замечания о списании сертификата до покупки (FIX-01, PR #72),
Adapter (M3-01, PR #65), количестве ADR, Reflection и тегах
были выполнены ранее.

### Исправления перед защитой (v1.0.4)

| Task      | Замечание                                       | Решение                                            | Pull Request                                            |
| --------- | ----------------------------------------------- | -------------------------------------------------- | ------------------------------------------------------- |
| FIX-09    | Скидка не сбрасывается при пустой корзине       | Промокод сбрасывается вместе с сертификатом        | [PR #123](https://github.com/extwel/LinguaHub/pull/123) |
| FIX-10    | Сертификат списывается целиком                  | Остаток `GiftCertificate.redeem()`                 | [PR #124](https://github.com/extwel/LinguaHub/pull/124) |
| FIX-11    | `save(null)` даёт NullPointerException          | IllegalArgumentException, контрактный тест         | [PR #125](https://github.com/extwel/LinguaHub/pull/125) |
| FIX-12    | `applyDiscount` принимает любую скидку          | Метод закрыт, скидка только по промокоду           | [PR #126](https://github.com/extwel/LinguaHub/pull/126) |
| FIX-13    | Фиксированная скидка больше суммы корзины       | Сброс промокода после удаления курса               | [PR #127](https://github.com/extwel/LinguaHub/pull/127) |
| FEATURE   | Уровни только A1 у трёх языков                  | 21 курс A1–C1, enum CefrLevel                      | [PR #128](https://github.com/extwel/LinguaHub/pull/128) |
| FIX-14    | Сайт не получил FIX-09, FIX-10, FIX-13          | Правила корзины сайта как в Java                   | [PR #129](https://github.com/extwel/LinguaHub/pull/129) |

Результат:

- Девять GoF-паттернов во всех трёх категориях и комбинация Proxy + State.
- Денежные суммы в BigDecimal.
- Скидка только по промокоду.
- Отмена действий корзины.
- Правила ArchitectureTest не изменены.
- Решения описаны в [ADR-0007](docs/adr/0007-teacher-review-corrections.md).

## Team workflow

- One issue per task.
- One feature branch per issue.
- Pull request per branch.
- Automated tests before merge.
- One teammate review before merge.
- No direct commits to main.
