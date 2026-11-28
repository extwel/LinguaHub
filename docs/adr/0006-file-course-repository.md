# ADR-0006: Second Repository — File Storage (CSV)

## Status

Accepted.

## Date

2026-11-28

## Deciders

LinguaHub Development Team:

- Ayan (extwel)
- Aniyar (Aniyar1)

## Context

До этапа M4 курсы хранились только в оперативной памяти
(`InMemoryCourseRepository`). После перезапуска приложения
каталог создавался заново, а изменения терялись.

Требования M4: Architecture:

- в `infra` есть второй Repository (файл или SQLite через JDBC),
  реализующий тот же интерфейс, что и in-memory;
- при добавлении второго Repository пакет `service` не меняется;
- тип Repository выбирается параметром запуска;
- оба Repository проверяет общий контрактный тест;
- в файловом режиме данные сохраняются после перезапуска;
- тесты не зависят от БД и сети;
- правила `ArchitectureTest` не ослаблены.

Repository в проекте уже был введён на M2 (ADR-0003):
`CourseService` работает только с интерфейсом `CourseRepository`
из пакета `domain`, а реализация подставляется в `App`
(Composition Root).

## Problem

Нужно добавить постоянное хранилище курсов так, чтобы:

1. не менять бизнес-логику и пакет `service`;
2. не добавлять новых библиотек без необходимости;
3. тесты оставались быстрыми и изолированными;
4. файл данных можно было открыть и проверить вручную на защите.

## Decision

Второй Repository — `FileCourseRepository` в пакете `infra`,
хранящий курсы в CSV-файле.

~~~mermaid
classDiagram
    direction LR

    class CourseRepository {
        <<interface>>
        +findAll() List~Course~
        +findById(long id) Optional~Course~
        +findAvailableCourses() List~Course~
        +save(Course course) void
    }

    class InMemoryCourseRepository {
        -Map~Long,Course~ courses
        +save(Course course) void
    }
    class FileCourseRepository {
        -Path file
        -InMemoryCourseRepository courses
        +save(Course course) void
        -load() void
        -writeFile() void
    }

    class CourseService {
        -CourseRepository courseRepository
        +getAllCourses() List~Course~
    }
    class CourseFactory {
        <<abstract>>
        +createCourse(...)* Course
    }

    CourseService --> CourseRepository
    InMemoryCourseRepository ..|> CourseRepository
    FileCourseRepository ..|> CourseRepository
    FileCourseRepository --> InMemoryCourseRepository : кэш в памяти
    FileCourseRepository --> CourseFactory : восстановление типа
~~~

### Implementation rules

- **Тот же интерфейс.** `FileCourseRepository implements CourseRepository`.
  `CourseRepository` и `CourseService` не изменялись.
- **Чтение при запуске.** Конструктор читает файл, если он существует.
  Отсутствующий или пустой файл означает пустое хранилище.
- **Запись при сохранении.** Каждый `save()` обновляет данные в памяти
  и перезаписывает весь файл. Запись идёт во временный файл
  `<имя>.tmp`, затем он заменяет основной: при сбое записи
  старые данные не теряются.
- **Кэш в памяти.** Курсы держатся во внутреннем `InMemoryCourseRepository`,
  поэтому операции поиска и порядок добавления совпадают с in-memory режимом.
- **Формат.** CSV, UTF-8, строка-заголовок:
  `type,id,title,language,level,price,durationHours,description,available`.
  Поля с запятыми, кавычками или переносами строк берутся в кавычки,
  кавычки удваиваются.
- **Тип курса.** `Course` — абстрактный класс, поэтому в файле хранится
  тип: `LANGUAGE`, `EXAM_PREP`, `SPEAKING`. При чтении курс создаётся
  через соответствующую фабрику (`LanguageCourseFactory`,
  `ExamPrepCourseFactory`, `SpeakingCourseFactory`), то есть повторно
  используется Factory Method. Проверки конструктора `Course`
  применяются и к данным из файла.
- **Ошибки данных.** Неверный заголовок, неверное число полей,
  неизвестный тип, некорректное число или boolean, незакрытая кавычка
  дают `IllegalStateException` с номером записи. Ошибки ввода-вывода —
  `UncheckedIOException`. Неизвестный подкласс `Course` не сохраняется,
  данные в памяти и в файле не меняются.

### Repository selection

Тип хранилища выбирается первым аргументом запуска в `App`
(Composition Root), а не в `service` (M4-03, PR #87):

| Arguments            | Repository               | Storage            |
| -------------------- | ------------------------ | ------------------ |
| (нет) или `memory`   | InMemoryCourseRepository | Оперативная память |
| `file`               | FileCourseRepository     | `data/courses.csv` |
| `file <путь>`        | FileCourseRepository     | Указанный CSV-файл |

- `App.createRepository(String[] args)` возвращает интерфейс
  `CourseRepository`; неизвестный режим или лишние аргументы
  дают `IllegalArgumentException`.
- `App.seedCoursesIfEmpty(...)` добавляет начальный каталог
  только в пустое хранилище, поэтому в режиме `file`
  существующие данные не перезаписываются.
- Каталог `data/` исключён из Git через `.gitignore`.

Команды запуска:

    mvn exec:java "-Dexec.mainClass=kz.kaznaru.capstone.App"
    mvn exec:java "-Dexec.mainClass=kz.kaznaru.capstone.App" "-Dexec.args=memory"
    mvn exec:java "-Dexec.mainClass=kz.kaznaru.capstone.App" "-Dexec.args=file"
    mvn exec:java "-Dexec.mainClass=kz.kaznaru.capstone.App" "-Dexec.args=file data/custom-courses.csv"

~~~mermaid
flowchart LR
    Args["args"] --> App["App.createRepository"]
    App -->|"memory (default)"| Mem["InMemoryCourseRepository"]
    App -->|"file [path]"| File["FileCourseRepository"]
    Mem --> Repo["CourseRepository"]
    File --> Repo
    Repo --> Service["CourseService"]
~~~

## Alternatives considered

### SQLite через JDBC

Плюсы: настоящая БД, SQL-запросы, транзакции.

Минусы: новая зависимость `org.xerial:sqlite-jdbc` (нативная библиотека),
SQL-схема и код маппинга. Для каталога из нескольких курсов
это избыточно (YAGNI). Решение команды: не добавлять библиотеку.

### JSON-файл

Плюсы: читаемый формат, вложенные структуры.

Минусы: без библиотеки (Jackson, Gson) пришлось бы писать
собственный парсер JSON; библиотека — новая зависимость.
Плоские данные курса хорошо ложатся в CSV.

### Java-сериализация (`Serializable`)

Плюсы: минимум кода.

Минусы: двоичный файл нельзя проверить вручную; потребовалось бы
изменить классы `domain` (`implements Serializable`); формат хрупкий
при изменении классов.

### Хранение имени класса и создание объекта через reflection

Минусы: файл зависит от имён Java-классов, обходятся фабрики
и их проверки. Явная таблица типов и фабрик проще и безопаснее.

## Consequences

### Positive

- Пакет `service` не изменён: PR #86 содержит только
  `infra/FileCourseRepository.java` и тесты.
- Новых зависимостей нет — только `java.nio`.
- Оба хранилища проходят общий `CourseRepositoryContractTest`
  (M4-01, PR #85): `CourseRepositoryTest` для in-memory
  и `FileCourseRepositoryContractTest` для файла.
- Тесты файлового хранилища используют `@TempDir`
  и не зависят от БД и сети.
- `ArchitectureTest` не изменён: `infra` зависит только от `domain`,
  `service` по-прежнему не знает об `infra`.
- Файл данных читается человеком и может быть проверен вручную.

### Negative

- Каждый `save()` перезаписывает весь файл. Для учебного каталога
  это допустимо, для больших объёмов — нет.
- Нет защиты от одновременной записи из нескольких процессов.
- В файле сохраняется только каталог курсов. Корзина, покупки,
  прогресс обучения и сертификаты остаются в памяти.
- Новый тип курса потребует, кроме фабрики, добавить строку
  в таблицу типов `FileCourseRepository`. Extension Point M3
  (SpeakingCourse, PR #69) это не затрагивает: он уже поддержан.
- Цена хранится как `double`, как и в модели `Course`.

## Verification

- `FileCourseRepositoryTest` — 20 тестов: сохранение после
  перезапуска (новый экземпляр на том же файле), все поля
  и три типа курсов, спецсимволы, окончания строк Windows,
  повреждённые данные.
- `FileCourseRepositoryContractTest` — 9 проверок общего контракта.
- `RepositorySelectionTest` — 13 тестов: выбор режима, путь к файлу,
  начальное заполнение, сохранение после перезапуска, полный
  пользовательский сценарий в режимах memory и file.
- `git diff v0.3..HEAD -- src/main/java/kz/kaznaru/capstone/service`
  пуст: пакет `service` не изменялся с релиза v0.3.
- `ArchitectureTest`, `pom.xml` и `scripts/` не изменялись с v0.3;
  `ArchitectureTest` — 3/3.
- `mvn clean verify` после M4-03 (main `ca211a2`): 238 тестов,
  0 failures/errors/skipped, BUILD SUCCESS, JaCoCo line coverage
  92.11% (934/1014).
- Ручная проверка: после правки CSV-файла и перезапуска в режиме
  `file` приложение показывает изменённые данные — каталог читается
  из файла, а не создаётся заново.

## Related documents

- [ADR-0003: Layered Architecture](0003-layered-architecture.md)
- [ADR-0005: Advanced Patterns and Extensibility](0005-advanced-patterns.md)
- Issues: #79 (M4-01), #80 (M4-02), #81 (M4-03), #82 (M4-04)
- Pull Requests: #85 (контрактный тест), #86 (FileCourseRepository),
  #87 (выбор режима)
