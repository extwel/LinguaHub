
package kz.kaznaru.capstone;

import kz.kaznaru.capstone.domain.Money;
import static kz.kaznaru.capstone.MoneyAssertions.assertMoney;

import static org.junit.jupiter.api.Assertions.*;

import java.io.ByteArrayInputStream;
import java.io.ByteArrayOutputStream;
import java.io.InputStream;
import java.io.PrintStream;

import java.nio.charset.StandardCharsets;
import java.nio.file.Files;
import java.nio.file.Path;

import java.util.List;

import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.io.TempDir;

import kz.kaznaru.capstone.domain.CefrLevel;
import kz.kaznaru.capstone.domain.Course;
import kz.kaznaru.capstone.domain.CourseRepository;
import kz.kaznaru.capstone.domain.LanguageCourseFactory;

import kz.kaznaru.capstone.infra.InMemoryCourseRepository;
import kz.kaznaru.capstone.infra.FileCourseRepository;
import kz.kaznaru.capstone.service.CourseService;

class RepositorySelectionTest {

    @TempDir
    Path tempDir;

    private Course createCustomCourse() {

        return new LanguageCourseFactory().createCourse(
                1,
                "Custom English Course",
                "English",
                "Beginner",
                Money.of(15000),
                30,
                "Custom course description",
                true
        );
    }

    // 1. По умолчанию используется memory

    @Test
    void shouldUseMemoryRepositoryByDefault() {

        CourseRepository repository =
                App.createRepository(new String[0]);

        assertInstanceOf(
                InMemoryCourseRepository.class,
                repository
        );
    }

    // 2. Явный выбор memory

    @Test
    void shouldSelectMemoryRepository() {

        CourseRepository repository =
                App.createRepository(
                        new String[]{"memory"}
                );

        assertInstanceOf(
                InMemoryCourseRepository.class,
                repository
        );
    }

    // 3. Выбор файлового хранилища

    @Test
    void shouldSelectFileRepository() {

        Path file = tempDir.resolve("courses.csv");

        CourseRepository repository =
                App.createRepository(
                        new String[]{
                                "file",
                                file.toString()
                        }
                );

        assertInstanceOf(
                FileCourseRepository.class,
                repository
        );
    }

    // 4. Путь к файлу по умолчанию

    @Test
    void shouldUseDefaultFilePath() {

        Path path = App.resolveFilePath(
                new String[]{"file"}
        );

        assertEquals(
                Path.of("data", "courses.csv"),
                path
        );
    }

    // 5. Неизвестный режим

    @Test
    void shouldRejectUnknownRepositoryMode() {

        assertThrows(
                IllegalArgumentException.class,
                () -> App.createRepository(
                        new String[]{"database"}
                )
        );
    }

    // 6. Лишний параметр в memory

    @Test
    void shouldRejectFilePathInMemoryMode() {

        assertThrows(
                IllegalArgumentException.class,
                () -> App.createRepository(
                        new String[]{
                                "memory",
                                "courses.csv"
                        }
                )
        );
    }

    // 7. Лишние параметры в file

    @Test
    void shouldRejectTooManyFileArguments() {

        assertThrows(
                IllegalArgumentException.class,
                () -> App.createRepository(
                        new String[]{
                                "file",
                                "courses.csv",
                                "extra"
                        }
                )
        );
    }

    // 8. Пустой путь к файлу

    @Test
    void shouldRejectBlankFilePath() {

        assertThrows(
                IllegalArgumentException.class,
                () -> App.createRepository(
                        new String[]{
                                "file",
                                ""
                        }
                )
        );
    }

    // 9. Начальное заполнение memory Repository

    @Test
    void shouldSeedEmptyMemoryRepository() {

        CourseRepository repository =
                App.createRepository(
                        new String[]{"memory"}
                );

        assertTrue(repository.findAll().isEmpty());

        App.seedCoursesIfEmpty(repository);

        List<Course> courses =
                repository.findAll();

        assertEquals(21, courses.size());

        assertEquals(
                "English A1",
                repository.findById(1)
                        .orElseThrow()
                        .getTitle()
        );

        assertEquals(
                "English Speaking B1",
                repository.findById(5)
                        .orElseThrow()
                        .getTitle()
        );

        App.seedCoursesIfEmpty(repository);

        assertEquals(21, repository.findAll().size());
    }

    // 9a. Курсы французского и японского языков

    @Test
    void shouldSeedFrenchAndJapaneseCourses() {

        CourseRepository repository =
                App.createRepository(
                        new String[]{"memory"}
                );

        App.seedCoursesIfEmpty(repository);

        Course french = repository.findById(6).orElseThrow();

        assertEquals("French A1", french.getTitle());
        assertEquals("French", french.getLanguage());
        assertEquals("Beginner", french.getLevel());
        assertMoney("32000", french.getPrice());
        assertTrue(french.isAvailable());

        Course japanese = repository.findById(7).orElseThrow();

        assertEquals("Japanese A1", japanese.getTitle());
        assertEquals("Japanese", japanese.getLanguage());
        assertEquals("Beginner", japanese.getLevel());
        assertMoney("40000", japanese.getPrice());
        assertTrue(japanese.isAvailable());
    }

    // 9c. FEATURE: у каждого языка есть доступный курс каждого уровня A1–C1

    @Test
    void shouldSeedFullCefrLineForEveryLanguage() {

        CourseRepository repository =
                App.createRepository(
                        new String[]{"memory"}
                );

        App.seedCoursesIfEmpty(repository);

        CourseService courseService = new CourseService(repository);

        for (String language : List.of("English", "German", "French", "Japanese")) {
            for (CefrLevel level : CefrLevel.values()) {

                boolean available = courseService
                        .findCoursesByLanguageAndLevel(language, level.name())
                        .stream()
                        .anyMatch(Course::isAvailable);

                assertTrue(available, language + " " + level);
            }
        }

        Course germanB2 = repository.findById(12).orElseThrow();

        assertEquals("German B2", germanB2.getTitle());
        assertEquals("Upper-Intermediate", germanB2.getLevel());
        assertMoney("42000", germanB2.getPrice());
    }

    @Test
    void shouldFindAndBuyCourseByCefrCodeInConsole() {

        String result = runApplication(
                new String[]{"memory"},
                String.join("\n",
                        "Japanese", "c1",
                        "1", "21",
                        "7", "1",
                        "0"
                ) + "\n"
        );

        assertTrue(result.contains("Japanese C1"), result);
        assertTrue(result.contains("Уровень: Advanced (C1)"), result);
        assertTrue(result.contains("Покупка успешно подтверждена"), result);
        assertFalse(result.contains("Курсы по заданным параметрам не найдены"), result);
        assertFalse(result.contains("Ошибка:"), result);
    }

    // 9b. Новые курсы находятся поиском и покупаются через консоль

    @Test
    void shouldFindAndBuyFrenchAndJapaneseCoursesInConsole() {

        String french = runApplication(
                new String[]{"memory"},
                String.join("\n",
                        "French", "Beginner",
                        "1", "6",
                        "7", "1",
                        "0"
                ) + "\n"
        );

        assertTrue(french.contains("French A1"), french);
        assertTrue(french.contains("Курс успешно добавлен"), french);
        assertTrue(french.contains("Покупка успешно подтверждена"), french);
        assertFalse(french.contains("Ошибка:"), french);

        String japanese = runApplication(
                new String[]{"memory"},
                String.join("\n",
                        "Japanese", "Beginner",
                        "1", "7",
                        "7", "1",
                        "0"
                ) + "\n"
        );

        assertTrue(japanese.contains("Japanese A1"), japanese);
        assertTrue(japanese.contains("Курс успешно добавлен"), japanese);
        assertTrue(japanese.contains("Покупка успешно подтверждена"), japanese);
        assertFalse(japanese.contains("Ошибка:"), japanese);
    }

    // 10. Существующие данные не перезаписываются

    @Test
    void shouldNotOverwriteExistingFileCourses() {

        Path file = tempDir.resolve("custom.csv");

        String[] args = {
                "file",
                file.toString()
        };

        CourseRepository repository =
                App.createRepository(args);

        repository.save(createCustomCourse());

        CourseRepository reopened =
                App.createRepository(args);

        App.seedCoursesIfEmpty(reopened);

        assertEquals(1, reopened.findAll().size());

        Course course =
                reopened.findById(1).orElseThrow();

        assertEquals(
                "Custom English Course",
                course.getTitle()
        );

        assertMoney("15000.0", course.getPrice());
    }

    // 11. Сохранение курсов после перезапуска

    @Test
    void shouldPersistSeedCoursesAfterRestart() {

        Path file = tempDir.resolve("courses.csv");

        String[] args = {
                "file",
                file.toString()
        };

        CourseRepository firstRepository =
                App.createRepository(args);

        App.seedCoursesIfEmpty(firstRepository);

        assertTrue(Files.exists(file));

        assertEquals(
                21,
                firstRepository.findAll().size()
        );

        CourseRepository secondRepository =
                App.createRepository(args);

        assertEquals(
                21,
                secondRepository.findAll().size()
        );

        App.seedCoursesIfEmpty(secondRepository);

        assertEquals(
                21,
                secondRepository.findAll().size()
        );

        assertEquals(
                "English Speaking B1",
                secondRepository.findById(5)
                        .orElseThrow()
                        .getTitle()
        );
    }

    // 12. Полный сценарий в memory-режиме

    @Test
    void shouldRunFullScenarioInMemoryMode() {

        String result = runApplication(
                new String[]{"memory"},
                fullScenarioInput()
        );

        assertSuccessfulScenario(result);
    }

    // 13. Полный сценарий в file-режиме

    @Test
    void shouldRunFullScenarioInFileMode() {

        Path file = tempDir.resolve("courses.csv");

        String[] args = {
                "file",
                file.toString()
        };

        String result = runApplication(
                args,
                fullScenarioInput()
        );

        assertSuccessfulScenario(result);

        assertTrue(Files.exists(file));

        String restartedResult = runApplication(
                args,
                String.join("\n",
                        "English",
                        "Beginner",
                        "0"
                ) + "\n"
        );

        assertTrue(
                restartedResult.contains("English A1")
        );

        assertTrue(
                restartedResult.contains(
                        "Спасибо за использование LinguaHub"
                )
        );

        CourseRepository reopened =
                App.createRepository(args);

        assertEquals(21, reopened.findAll().size());
    }

    // Полный пользовательский сценарий

    private String fullScenarioInput() {

        return String.join("\n",

                // Поиск курса
                "English",
                "Beginner",

                // Добавление курса
                "1", "1",

                // Покупка
                "7", "1",

                // Открытие курса
                "9", "1",

                // Завершение пяти уроков
                "1", "1",
                "1", "2",
                "1", "3",
                "1", "4",
                "1", "5",

                // Возврат в главное меню
                "0",

                // Получение сертификата
                "10", "1",

                // Выход из приложения
                "0"

        ) + "\n";
    }

    // Запуск приложения с подменой ввода

    private String runApplication(
            String[] args,
            String input) {

        InputStream originalIn = System.in;
        PrintStream originalOut = System.out;

        ByteArrayOutputStream output =
                new ByteArrayOutputStream();

        try (PrintStream printStream =
                     new PrintStream(
                             output,
                             true,
                             StandardCharsets.UTF_8
                     )) {

            System.setIn(
                    new ByteArrayInputStream(
                            input.getBytes(
                                    StandardCharsets.UTF_8
                            )
                    )
            );

            System.setOut(printStream);

            App.main(args);

        } finally {

            System.setIn(originalIn);
            System.setOut(originalOut);
        }

        return output.toString(
                StandardCharsets.UTF_8
        );
    }

    // Проверка полного пользовательского сценария

    private void assertSuccessfulScenario(
            String result) {

        assertTrue(
                result.contains("Каталог курсов"),
                result
        );

        assertTrue(
                result.contains("Курс успешно добавлен"),
                result
        );

        assertTrue(
                result.contains(
                        "Покупка успешно подтверждена"
                ),
                result
        );

        assertTrue(
                result.contains("Урок успешно завершён"),
                result
        );

        assertTrue(
                result.contains("Прогресс курса: 100.0%"),
                result
        );

        assertTrue(
                result.contains(
                        "Поздравляем! Вы завершили курс!"
                ),
                result
        );

        assertTrue(
                result.contains(
                        "Вы получили сертификат о завершении курса"
                ),
                result
        );

        assertTrue(
                result.contains(
                        "Спасибо за использование LinguaHub"
                ),
                result
        );

        assertFalse(
                result.contains("Ошибка:"),
                result
        );
    }
}
