
package kz.kaznaru.capstone;

import java.io.UncheckedIOException;
import java.math.BigDecimal;
import java.nio.file.Path;
import java.text.NumberFormat;
import java.util.List;
import java.util.Locale;
import java.util.Optional;
import java.util.Scanner;

import kz.kaznaru.capstone.domain.Cart;
import kz.kaznaru.capstone.domain.CefrLevel;
import kz.kaznaru.capstone.domain.Order;
import kz.kaznaru.capstone.domain.CompletionCertificate;
import kz.kaznaru.capstone.domain.Course;
import kz.kaznaru.capstone.domain.CourseAccess;
import kz.kaznaru.capstone.domain.CourseFactory;
import kz.kaznaru.capstone.domain.CourseProgress;
import kz.kaznaru.capstone.domain.CourseRepository;
import kz.kaznaru.capstone.domain.ExamPrepCourseFactory;
import kz.kaznaru.capstone.domain.LanguageCourseFactory;
import kz.kaznaru.capstone.domain.Lesson;
import kz.kaznaru.capstone.domain.Money;

import kz.kaznaru.capstone.infra.InMemoryCourseRepository;
import kz.kaznaru.capstone.infra.FileCourseRepository;

import kz.kaznaru.capstone.service.AddCourseCommand;
import kz.kaznaru.capstone.service.ApplyPromoCodeCommand;
import kz.kaznaru.capstone.service.CartCommandHistory;
import kz.kaznaru.capstone.service.CartService;
import kz.kaznaru.capstone.service.CertificateService;
import kz.kaznaru.capstone.service.CourseAccessProxy;
import kz.kaznaru.capstone.service.CourseProgressService;
import kz.kaznaru.capstone.service.CourseService;
import kz.kaznaru.capstone.service.RemoveCourseCommand;
import kz.kaznaru.capstone.service.RemoveDiscountCommand;

import kz.kaznaru.capstone.ui.CourseCatalogConsole;

public class App {

    private static final NumberFormat PRICE_FORMAT =
            NumberFormat.getNumberInstance(Locale.US);

    // M4-03: путь к файловому хранилищу по умолчанию
    private static final Path DEFAULT_DATA_PATH =
            Path.of("data", "courses.csv");

    // FIX-08: имя в сертификате по умолчанию (консоль не запрашивает имя)
    private static final String DEFAULT_STUDENT_NAME = "Студент LinguaHub";

    private static String formatPrice(BigDecimal price) {
        return PRICE_FORMAT.format(price) + " KZT";
    }

    // M4-03: выбор реализации Repository
    static CourseRepository createRepository(String[] args) {

        String mode = args.length == 0
                ? "memory"
                : args[0].toLowerCase(Locale.ROOT);

        switch (mode) {

            case "memory":

                if (args.length > 1) {
                    throw new IllegalArgumentException(
                            "Режим memory не принимает путь к файлу");
                }

                return new InMemoryCourseRepository();

            case "file":

                if (args.length > 2) {
                    throw new IllegalArgumentException(
                            "Использование: file [путь к CSV-файлу]");
                }

                return new FileCourseRepository(
                        resolveFilePath(args)
                );

            default:

                throw new IllegalArgumentException(
                        "Неизвестный режим: " + mode
                                + ". Используйте memory или file");
        }
    }

    // M4-03: определение пути к файлу
    static Path resolveFilePath(String[] args) {

        if (args.length < 2) {
            return DEFAULT_DATA_PATH;
        }

        if (args[1].isBlank()) {
            throw new IllegalArgumentException(
                    "Путь к файлу не должен быть пустым");
        }

        return Path.of(args[1]);
    }

    // M4-03: заполнение только пустого хранилища
    static void seedCoursesIfEmpty(
            CourseRepository repository) {

        if (!repository.findAll().isEmpty()) {
            return;
        }

        CourseFactory languageFactory =
                new LanguageCourseFactory();

        CourseFactory examFactory =
                new ExamPrepCourseFactory();

        repository.save(languageFactory.createCourse(
                1, "English A1", "English", "Beginner",
                Money.of(25000), 40,
                "Базовый курс английского языка для начинающих.",
                true
        ));

        repository.save(languageFactory.createCourse(
                2, "English B2", "English", "Upper-Intermediate",
                Money.of(45000), 60,
                "Курс английского языка для продвинутого уровня.",
                true
        ));

        repository.save(languageFactory.createCourse(
                3, "German A1", "German", "Beginner",
                Money.of(30000), 45,
                "Начальный курс немецкого языка.",
                true
        ));

        repository.save(examFactory.createCourse(
                4, "IELTS Preparation", "English", "Advanced",
                Money.of(60000), 80,
                "Подготовка к международному экзамену IELTS.",
                false
        ));

        repository.save(new kz.kaznaru.capstone.domain.SpeakingCourseFactory().createCourse(5, "English Speaking B1", "English", "Intermediate", Money.of(35000), 50, "Курс разговорного английского языка.", true));

        // FEATURE: курсы французского и японского языков
        repository.save(languageFactory.createCourse(
                6, "French A1", "French", "Beginner",
                Money.of(32000), 45,
                "Начальный курс французского языка.",
                true
        ));

        repository.save(languageFactory.createCourse(
                7, "Japanese A1", "Japanese", "Beginner",
                Money.of(40000), 50,
                "Начальный курс японского языка: кана и первые фразы.",
                true
        ));

        // FEATURE: полная линейка уровней A1–C1 для каждого языка
        // (Factory Method: новые курсы создаёт та же LanguageCourseFactory)
        saveLanguageCourse(repository, languageFactory, 8, "English", CefrLevel.A2,
                30000, 50, "Английский для уверенного общения в повседневных ситуациях.");
        saveLanguageCourse(repository, languageFactory, 9, "English", CefrLevel.C1,
                52000, 70, "Свободный английский: академические тексты, дискуссии и презентации.");

        saveLanguageCourse(repository, languageFactory, 10, "German", CefrLevel.A2,
                33000, 50, "Немецкий для бытовых ситуаций: покупки, транспорт, работа.");
        saveLanguageCourse(repository, languageFactory, 11, "German", CefrLevel.B1,
                37000, 55, "Самостоятельный немецкий: письма, рассказы и обсуждение планов.");
        saveLanguageCourse(repository, languageFactory, 12, "German", CefrLevel.B2,
                42000, 60, "Немецкий для учёбы и работы: аргументация и деловая переписка.");
        saveLanguageCourse(repository, languageFactory, 13, "German", CefrLevel.C1,
                48000, 70, "Свободный немецкий: сложные тексты, доклады и переговоры.");

        saveLanguageCourse(repository, languageFactory, 14, "French", CefrLevel.A2,
                35000, 50, "Французский для поездок и повседневного общения.");
        saveLanguageCourse(repository, languageFactory, 15, "French", CefrLevel.B1,
                39000, 55, "Самостоятельный французский: рассказы, мнения и письма.");
        saveLanguageCourse(repository, languageFactory, 16, "French", CefrLevel.B2,
                44000, 60, "Французский для учёбы и работы: дискуссии и эссе.");
        saveLanguageCourse(repository, languageFactory, 17, "French", CefrLevel.C1,
                50000, 70, "Свободный французский: литература, пресса и публичные выступления.");

        saveLanguageCourse(repository, languageFactory, 18, "Japanese", CefrLevel.A2,
                44000, 60, "Японский для повседневных ситуаций: базовые кандзи и вежливая речь.");
        saveLanguageCourse(repository, languageFactory, 19, "Japanese", CefrLevel.B1,
                49000, 65, "Самостоятельный японский: чтение несложных текстов и беседа.");
        saveLanguageCourse(repository, languageFactory, 20, "Japanese", CefrLevel.B2,
                55000, 70, "Японский для учёбы и работы: кэйго и деловая переписка.");
        saveLanguageCourse(repository, languageFactory, 21, "Japanese", CefrLevel.C1,
                62000, 80, "Свободный японский: пресса, доклады и сложные кандзи.");
    }

    // Название курса строится из языка и кода уровня: «German B1»
    private static void saveLanguageCourse(
            CourseRepository repository,
            CourseFactory factory,
            long id,
            String language,
            CefrLevel level,
            long price,
            int durationHours,
            String description) {

        repository.save(factory.createCourse(
                id, language + " " + level.name(), language, level.getLevelName(),
                Money.of(price), durationHours, description, true
        ));
    }

    // FIX-07: ввод закончился (Ctrl+Z / Ctrl+D или конец входного потока)
    private static final class InputClosedException extends RuntimeException {

        private InputClosedException() {
            super("Ввод завершён");
        }
    }

    // FIX-07: чтение строки без падения при конце ввода;
    // пробелы по краям не влияют на выбор пунктов меню и ID
    static String readLine(Scanner scanner) {

        if (!scanner.hasNextLine()) {
            throw new InputClosedException();
        }

        return scanner.nextLine().trim();
    }

    // FIX-06: ошибки параметров запуска и повреждённого файла данных
    // выводятся понятным сообщением, а не stack trace.
    // FIX-07: сюда же входит начальное заполнение — запись
    // в файл данных может завершиться ошибкой ввода-вывода.
    static CourseRepository createRepositoryOrReport(String[] args) {

        try {
            CourseRepository repository = createRepository(args);

            // M4-03: начальное заполнение пустого хранилища
            seedCoursesIfEmpty(repository);

            return repository;

        } catch (IllegalArgumentException
                 | IllegalStateException
                 | UncheckedIOException e) {

            System.out.println("Ошибка запуска: " + e.getMessage());
            System.out.println(
                    "Использование: [memory] | file [путь к CSV-файлу]");
            return null;
        }
    }

    public static void main(String[] args) {

        // M4-03: выбор Repository параметром запуска
        CourseRepository repository =
                createRepositoryOrReport(args);

        if (repository == null) {
            return;
        }

        CourseService courseService =
                new CourseService(repository);

        CourseCatalogConsole catalogConsole =
                new CourseCatalogConsole(courseService);

        Cart cart = new Cart();

        CartService cartService =
                new CartService(cart);

        // M5-02: Command — история действий корзины для отмены
        CartCommandHistory cartHistory =
                new CartCommandHistory();

        CourseProgressService progressService =
                new CourseProgressService();

        // M3-03: Proxy
        CourseAccess courseAccess =
                new CourseAccessProxy(
                        cartService, progressService);

        CertificateService certificateService =
                new CertificateService(cartService, progressService);

        Scanner scanner = new Scanner(System.in);

        // FIX-07: конец ввода завершает работу без stack trace
        try {

            catalogConsole.displayCatalog();

            System.out.println("\n--- Поиск курса ---");

            System.out.print("Введите язык курса (English, German, French, Japanese): ");
            String language = readLine(scanner);

            System.out.print("Введите уровень курса (A1, A2, B1, B2, C1): ");
            String level = readLine(scanner);

            catalogConsole.searchCourses(language, level);

            boolean running = true;

            while (running) {

                System.out.println("\n========== Корзина ==========");
                System.out.println("1. Добавить курс в корзину");
                System.out.println("2. Посмотреть корзину");
                System.out.println("3. Удалить курс из корзины");
                System.out.println("4. Применить промокод");
                System.out.println("5. Отменить скидку");
                System.out.println("6. Применить подарочный сертификат");
                System.out.println("7. Оформить покупку");
                System.out.println("8. Мои курсы");
                System.out.println("9. Отслеживать прогресс курса");
                System.out.println("10. Получить сертификат");
                System.out.println("11. Отменить последнее действие");
                System.out.println("0. Завершить работу");
                System.out.println("=============================");
                System.out.print("Выберите действие: ");

                String choice = readLine(scanner);

                switch (choice) {

                    // US-03
                    case "1":
                        try {
                            System.out.print("Введите ID курса: ");

                            long courseId =
                                    Long.parseLong(readLine(scanner));

                            Course course =
                                    courseService.getCourseById(courseId);

                            boolean added =
                                    cartHistory.execute(
                                            new AddCourseCommand(cartService, course));

                            if (added) {
                                System.out.println(
                                        "Курс успешно добавлен в корзину!");
                            } else {
                                System.out.println(
                                        "Этот курс уже находится в корзине.");
                            }

                        } catch (NumberFormatException e) {
                            System.out.println(
                                    "Ошибка: введите корректный ID.");
                        } catch (IllegalArgumentException e) {
                            System.out.println(
                                    "Ошибка: " + e.getMessage());
                        }

                        break;

                    // Просмотр корзины
                    case "2":

                        System.out.println(
                                "\n======= Ваша корзина =======");

                        if (cartService.getCourses().isEmpty()) {

                            System.out.println("Корзина пока пуста.");

                        } else {

                            for (Course course : cartService.getCourses()) {

                                System.out.println(
                                        course.getId() + ". "
                                                + course.getTitle() + " - "
                                                + formatPrice(course.getPrice())
                                );
                            }

                            System.out.println("----------------------------");

                            System.out.println(
                                    "Первоначальная цена: "
                                            + formatPrice(
                                                    cartService.getTotalPrice())
                            );

                            System.out.println(
                                    "Скидка: "
                                            + formatPrice(
                                                    cartService.getDiscountAmount())
                            );


                            // FIX-05: показываем применённый промокод

                            cartService.getAppliedPromoCode().ifPresent(code ->

                                    System.out.println("Промокод: " + code));

                            System.out.println(
                                    "Подарочный сертификат: "
                                            + formatPrice(
                                                    cartService.getGiftCertificateAmount())
                            );

                            System.out.println(
                                    "Итого к оплате: "
                                            + formatPrice(
                                                    cartService.getFinalPrice())
                            );
                        }

                        break;

                    // US-04
                    case "3":

                        try {

                            System.out.print(
                                    "Введите ID курса для удаления: ");

                            long courseId =
                                    Long.parseLong(readLine(scanner));

                            Optional<String> promoBefore =
                                    cartService.getAppliedPromoCode();

                            boolean removed =
                                    cartHistory.execute(
                                            new RemoveCourseCommand(cartService, courseId));

                            if (removed) {

                                System.out.println(
                                        "Курс успешно удалён из корзины!");

                                // FIX-09, FIX-13: сообщаем, что промокод сброшен
                                if (promoBefore.isPresent()
                                        && cartService.getAppliedPromoCode().isEmpty()) {
                                    System.out.println(
                                            "Промокод " + promoBefore.get()
                                                    + " отменён: он не подходит к новой сумме корзины.");
                                }

                                System.out.println(
                                        "Итого: "
                                                + formatPrice(
                                                        cartService.getFinalPrice())
                                );

                            } else {

                                System.out.println(
                                        "Такого курса нет в корзине.");
                            }

                        } catch (NumberFormatException e) {

                            System.out.println(
                                    "Ошибка: введите корректный ID.");
                        }

                        break;

                    // US-05
                    case "4":

                        try {

                            if (cartService.getCourses().isEmpty()) {

                                System.out.println(
                                        "Сначала добавьте курс в корзину.");

                                break;
                            }

                            // FIX-05: клиент вводит только промокод,
                            // тип и размер скидки задаёт система
                            System.out.print("Введите промокод: ");

                            String promoCode = readLine(scanner);

                            cartHistory.execute(
                                    new ApplyPromoCodeCommand(cartService, promoCode));

                            System.out.println(
                                    "Скидка успешно применена по промокоду "
                                            + cartService.getAppliedPromoCode()
                                                    .orElse(promoCode.trim())
                                            + "!");

                            System.out.println(
                                    "Размер скидки: "
                                            + formatPrice(
                                                    cartService.getDiscountAmount())
                            );

                            System.out.println(
                                    "Итого к оплате: "
                                            + formatPrice(
                                                    cartService.getFinalPrice())
                            );

                        } catch (IllegalArgumentException e) {

                            System.out.println(
                                    "Ошибка: " + e.getMessage());
                        }

                        break;

                    // Отмена скидки
                    case "5":

                        boolean discountRemoved = cartHistory.execute(
                                new RemoveDiscountCommand(cartService));

                        // FIX-07: без скидки не сообщаем о её отмене
                        System.out.println(discountRemoved
                                ? "Скидка отменена."
                                : "Скидка не была применена.");

                        System.out.println(
                                "Итого: "
                                        + formatPrice(
                                                cartService.getFinalPrice())
                        );

                        break;

                    // US-06
                    case "6":

                        try {

                            System.out.print(
                                    "Введите код подарочного сертификата: ");

                            String code = readLine(scanner);

                            cartService.applyGiftCertificate(code);

                            System.out.println(
                                    "Сертификат успешно применён!");

                            System.out.println(
                                    "Сумма сертификата: "
                                            + formatPrice(
                                                    cartService.getGiftCertificateAmount())
                            );

                            System.out.println(
                                    "Итого к оплате: "
                                            + formatPrice(
                                                    cartService.getFinalPrice())
                            );

                        } catch (IllegalArgumentException
                                 | IllegalStateException e) {

                            System.out.println(
                                    "Ошибка: " + e.getMessage());
                        }

                        break;

                    // US-07, US-08
                    case "7":

                        if (cartService.getCourses().isEmpty()) {

                            System.out.println(
                                    "Корзина пуста. Добавьте курс перед покупкой.");

                            break;
                        }

                        try {

                            // AUDIT-02: прямая работа с CartService
                            Order summary =
                                    cartService.prepareCheckout();

                            System.out.println(
                                    "\n======= Подтверждение покупки =======");

                            System.out.println(
                                    "Первоначальная стоимость: "
                                            + formatPrice(summary.totalPrice())
                            );

                            System.out.println(
                                    "Скидка: "
                                            + formatPrice(summary.discountAmount())
                            );

                            System.out.println(
                                    "Подарочный сертификат: "
                                            + formatPrice(summary.certificateAmount())
                            );

                            System.out.println("------------------------------------");

                            System.out.println(
                                    "ИТОГО К ОПЛАТЕ: "
                                            + formatPrice(summary.finalPrice())
                            );

                            System.out.println("------------------------------------");

                            System.out.print(
                                    "Подтвердить покупку? (1 - Да, 0 - Нет): ");

                            String confirmation = readLine(scanner);

                            if (confirmation.equals("1")) {

                                BigDecimal paid =
                                        cartService.purchaseCourses();

                                // M5-02: покупку отменить нельзя
                                cartHistory.clear();

                                System.out.println(
                                        "Покупка успешно подтверждена!");

                                System.out.println(
                                        "Сумма покупки: " + formatPrice(paid));

                                System.out.println(
                                        "Вы успешно зарегистрированы на курсах!");

                                System.out.println("Корзина очищена.");

                            } else {

                                System.out.println("Покупка отменена.");
                            }

                        } catch (IllegalArgumentException
                                 | IllegalStateException e) {

                            System.out.println(
                                    "Ошибка: " + e.getMessage());
                        }

                        break;

                    // US-08: Мои курсы
                    case "8":

                        System.out.println(
                                "\n========== Мои курсы ==========");

                        if (cartService.getPurchasedCourses().isEmpty()) {

                            System.out.println(
                                    "У вас пока нет купленных курсов.");

                        } else {

                            for (Course course :
                                    cartService.getPurchasedCourses()) {

                                System.out.println(
                                        "ID: " + course.getId());

                                System.out.println(
                                        "Название: " + course.getTitle());

                                System.out.println(
                                        "Язык: " + course.getLanguage());

                                System.out.println(
                                        "Уровень: " + course.getLevel());

                                System.out.println(
                                        "Статус: Вы зарегистрированы");

                                System.out.println("----------------------------");
                            }
                        }

                        break;

                    // US-09: Отслеживание прогресса курса
                    case "9":

                        List<Course> purchasedCourses =
                                cartService.getPurchasedCourses();

                        if (purchasedCourses.isEmpty()) {

                            System.out.println(
                                    "Сначала приобретите курс.");

                            break;
                        }

                        System.out.println(
                                "\n======= Выберите курс =======");

                        for (Course course : purchasedCourses) {

                            System.out.println(
                                    course.getId() + ". "
                                            + course.getTitle());
                        }

                        System.out.print("Введите ID курса: ");

                        try {

                            long courseId =
                                    Long.parseLong(readLine(scanner));

                            Course selectedCourse =
                                    courseService.getCourseById(courseId);

                            // M3-03: открытие курса через Proxy
                            CourseProgress progress =
                                    courseAccess.openCourse(selectedCourse);

                            boolean courseMenu = true;

                            while (courseMenu) {

                                System.out.println(
                                        "\n======= " + selectedCourse.getTitle()
                                                + " =======");

                                System.out.println(
                                        "Завершено уроков: "
                                                + progress.getCompletedCount());

                                System.out.println(
                                        "Осталось уроков: "
                                                + progress.getRemainingCount());

                                System.out.printf(
                                        Locale.US,
                                        "Прогресс курса: %.1f%%%n",
                                        progress.getCompletionPercentage());

                                System.out.println("\nСписок уроков:");

                                // M3-02: Iterator
                                for (Lesson lesson : progress) {

                                    boolean completed =
                                            progress.getCompletedLessonIds()
                                                    .contains(lesson.getId());

                                    System.out.println(
                                            lesson.getId() + ". "
                                                    + lesson.getTitle()
                                                    + (completed
                                                    ? " [Завершён]"
                                                    : " [Не завершён]")
                                    );
                                }

                                System.out.println(
                                        "\n1. Отметить урок завершённым");

                                System.out.println(
                                        "0. Вернуться в главное меню");

                                System.out.print("Выберите действие: ");

                                String progressChoice = readLine(scanner);

                                if (progressChoice.equals("1")) {

                                    System.out.print("Введите ID урока: ");

                                    try {

                                        long lessonId =
                                                Long.parseLong(readLine(scanner));

                                        // M3-03: завершение урока через Proxy
                                        boolean completed =
                                                courseAccess.completeLesson(
                                                        courseId, lessonId);

                                        if (completed) {

                                            System.out.println(
                                                    "Урок успешно завершён!");

                                        } else {

                                            System.out.println(
                                                    "Этот урок уже завершён.");
                                        }

                                        if (progress.getCompletionPercentage()
                                                == 100.0) {

                                            System.out.println(
                                                    "Поздравляем! Вы завершили курс!");
                                        }

                                    } catch (NumberFormatException e) {

                                        System.out.println(
                                                "Ошибка: введите корректный ID урока.");

                                    // FIX-06: State запрещает завершение урока
                                    // вне ACTIVE (например, после COMPLETED).
                                    // Контракт State не меняется: консоль
                                    // только сообщает об ошибке и продолжает работу.
                                    } catch (IllegalArgumentException
                                             | IllegalStateException e) {

                                        System.out.println(
                                                "Ошибка: " + e.getMessage());
                                    }

                                } else if (progressChoice.equals("0")) {

                                    courseMenu = false;

                                } else {

                                    System.out.println(
                                            "Неизвестная команда.");
                                }
                            }

                        } catch (NumberFormatException e) {

                            System.out.println(
                                    "Ошибка: введите корректный ID курса.");

                        } catch (IllegalArgumentException e) {

                            System.out.println(
                                    "Ошибка: " + e.getMessage());
                        }

                        break;

                    // US-10: Получение сертификата
                    case "10":

                        List<Course> purchasedCoursesForCert =
                                cartService.getPurchasedCourses();

                        if (purchasedCoursesForCert.isEmpty()) {

                            System.out.println(
                                    "Сначала приобретите курс.");

                            break;
                        }

                        System.out.println(
                                "\n======= Выберите курс для получения сертификата =======");

                        for (Course course : purchasedCoursesForCert) {

                            System.out.println(
                                    course.getId() + ". "
                                            + course.getTitle());
                        }

                        System.out.print("Введите ID курса: ");

                        try {

                            long courseId =
                                    Long.parseLong(readLine(scanner));

                            CompletionCertificate certificate =
                                    certificateService.issueCertificate(
                                            courseId, DEFAULT_STUDENT_NAME);

                            System.out.println(
                                    "Поздравляем! Вы получили сертификат о завершении курса.");

                            System.out.println(
                                    "Имя студента: "
                                            + certificate.getStudentName());

                            System.out.println(
                                    "Название курса: "
                                            + certificate.getCourseName());

                        } catch (NumberFormatException e) {

                            System.out.println(
                                    "Ошибка: введите корректный ID курса.");

                        } catch (IllegalArgumentException e) {

                            System.out.println(
                                    "Ошибка: " + e.getMessage());
                        }

                        break;

                    // M5-02: Command — отмена последнего действия корзины
                    case "11":

                        Optional<String> undone = cartHistory.undo();

                        if (undone.isPresent()) {

                            System.out.println(
                                    "Отменено: " + undone.get());

                            System.out.println(
                                    "Итого: "
                                            + formatPrice(
                                                    cartService.getFinalPrice())
                            );

                        } else {

                            System.out.println(
                                    "Нет действий для отмены.");
                        }

                        break;

                    case "0":

                        running = false;

                        System.out.println(
                                "Спасибо за использование LinguaHub!");

                        break;

                    default:

                        System.out.println(
                                "Неизвестная команда. Попробуйте снова.");
                }
            }

        } catch (InputClosedException e) {

            System.out.println(
                    "\nВвод завершён. Спасибо за использование LinguaHub!");
        }

        scanner.close();
    }
}
