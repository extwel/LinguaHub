package kz.kaznaru.capstone;

import java.io.ByteArrayInputStream;
import java.io.ByteArrayOutputStream;
import java.io.InputStream;
import java.io.PrintStream;
import java.nio.charset.StandardCharsets;
import java.nio.file.Files;
import java.nio.file.Path;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertFalse;
import static org.junit.jupiter.api.Assertions.assertTrue;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.io.TempDir;

class AppTest {

    @Test
    void shouldHandleCartDiscountAndPurchaseOperations() throws Exception {

        InputStream originalIn = System.in;
        PrintStream originalOut = System.out;

        ByteArrayOutputStream output = new ByteArrayOutputStream();

        String input = String.join("\n",
                "English",
                "Beginner",

                // US-03: Добавление курса
                "1", "1",

                // Повторное добавление
                "1", "1",

                // Некорректный ID
                "1", "abc",

                // Несуществующий курс
                "1", "99",

                // Добавление недоступного курса
                "1", "4",

                // Просмотр корзины
                "2",

                // US-05 / FIX-05: процентная скидка по промокоду
                "4", "WELCOME10",
                "2",

                // FIX-05: старый ввод «тип + размер» больше не работает:
                // "1" воспринимается как неизвестный промокод
                "4", "1",

                // Неизвестный промокод
                "4", "FREE100",

                // Фиксированная скидка по промокоду (регистр не важен)
                "4", " save5000 ",
                "2",

                // Отмена скидки
                "5",
                "2",

                // US-04: Удаление курса
                "3", "1",

                // Удаление отсутствующего курса
                "3", "99",

                // Скидка на пустую корзину
                "4",

                // Отмена скидки
                "5",

                // Покупка с пустой корзиной
                "7",

                // US-08: Пустой список купленных курсов
                "8",

                // Добавляем курс снова
                "1", "1",

                // US-07: Сначала отменяем покупку
                "7", "0",

                // Проверяем сохранение корзины
                "2",

                // US-08: Подтверждаем покупку
                "7", "1",

                // Проверяем купленные курсы
                "8",

                // Проверяем очистку корзины
                "2",

                // Попытка повторной покупки
                "1", "1",

                // Завершение программы
                "0"
        ) + "\n";

        try {
            System.setIn(new ByteArrayInputStream(
                    input.getBytes(StandardCharsets.UTF_8)
            ));

            System.setOut(new PrintStream(output, true, "UTF-8"));

            App.main(new String[0]);

        } finally {
            System.setIn(originalIn);
            System.setOut(originalOut);
        }

        String result = output.toString("UTF-8");

        // US-03
        assertTrue(result.contains("Курс успешно добавлен"));
        assertTrue(result.contains("уже находится в корзине"));

        // US-04
        assertTrue(result.contains("Курс успешно удалён"));

        // US-05 / FIX-05
        assertTrue(result.contains(
                "Скидка успешно применена по промокоду WELCOME10"));
        assertTrue(result.contains("Скидка: 2,500 KZT"));
        assertTrue(result.contains("Промокод: WELCOME10"));
        assertEquals(2, countOccurrences(result,
                "Ошибка: Недействительный промокод"), result);
        assertTrue(result.contains(
                "Скидка успешно применена по промокоду SAVE5000"));
        assertTrue(result.contains("Промокод: SAVE5000"));
        assertTrue(result.contains("Скидка отменена"));

        // FIX-05: клиент не может выбрать тип и размер скидки
        assertFalse(result.contains("Выберите тип скидки"));
        assertFalse(result.contains("Введите процент скидки"));

        // US-07
        assertTrue(result.contains("Корзина пуста"));
        assertTrue(result.contains(
                "======= Подтверждение покупки ======="));
        assertTrue(result.contains("ИТОГО К ОПЛАТЕ"));
        assertTrue(result.contains("Покупка отменена"));
        assertTrue(result.contains("Покупка успешно подтверждена"));

        // US-08
        assertTrue(result.contains(
                "У вас пока нет купленных курсов"));

        assertTrue(result.contains(
                "Вы успешно зарегистрированы на курсах"));

        assertTrue(result.contains("Корзина очищена"));

        assertTrue(result.contains("Мои курсы"));

        assertTrue(result.contains("Название: English A1"));

        assertTrue(result.contains("Статус: Вы зарегистрированы"));

        assertTrue(result.contains("Корзина пока пуста"));

        assertTrue(result.contains("Вы уже купили этот курс"));

        // Завершение программы
        assertTrue(result.contains(
                "Спасибо за использование LinguaHub"));
    }

    // FIX-03 (B6): IllegalStateException для использованного сертификата
    // не должен завершать консольное приложение.
    @Test
    void shouldReportUsedCertificateWithoutStoppingApplication() throws Exception {

        InputStream originalIn = System.in;
        PrintStream originalOut = System.out;

        ByteArrayOutputStream output = new ByteArrayOutputStream();

        String input = String.join("\n",
                "English",
                "Beginner",

                // Добавление курса
                "1", "1",

                // Сертификат, который уже использован
                "6", "USED1000",

                // Приложение продолжает работу: действующий сертификат
                "6", "GIFT5000",

                // Покупка
                "7", "1",

                // Повторное использование списанного сертификата
                "1", "2",
                "6", "GIFT5000",

                "0"
        ) + "\n";

        try {
            System.setIn(new ByteArrayInputStream(
                    input.getBytes(StandardCharsets.UTF_8)
            ));

            System.setOut(new PrintStream(output, true, "UTF-8"));

            App.main(new String[0]);

        } finally {
            System.setIn(originalIn);
            System.setOut(originalOut);
        }

        String result = output.toString("UTF-8");

        assertEquals(2, countOccurrences(result,
                "Ошибка: Сертификат уже использован"), result);

        assertTrue(result.contains("Сертификат успешно применён"), result);

        assertTrue(result.contains("Покупка успешно подтверждена"), result);

        assertTrue(result.contains(
                "Спасибо за использование LinguaHub"), result);
    }

    // M5-02: пункт меню «Отменить последнее действие» (Command)
    @Test
    void shouldUndoLastCartActions() throws Exception {

        InputStream originalIn = System.in;
        PrintStream originalOut = System.out;

        ByteArrayOutputStream output = new ByteArrayOutputStream();

        String input = String.join("\n",
                "English",
                "Beginner",

                // Отмена при пустой истории
                "11",

                // Добавление курса и промокод
                "1", "1",
                "4", "WELCOME10",

                // Отмена промокода, затем добавления курса
                "11",
                "11",
                "2",

                // Покупка очищает историю
                "1", "1",
                "7", "1",
                "11",

                "0"
        ) + "\n";

        try {
            System.setIn(new ByteArrayInputStream(
                    input.getBytes(StandardCharsets.UTF_8)
            ));

            System.setOut(new PrintStream(output, true, "UTF-8"));

            App.main(new String[0]);

        } finally {
            System.setIn(originalIn);
            System.setOut(originalOut);
        }

        String result = output.toString("UTF-8");

        assertTrue(result.contains("11. Отменить последнее действие"), result);
        assertTrue(result.contains(
                "Отменено: применение промокода WELCOME10"), result);
        assertTrue(result.contains(
                "Отменено: добавление курса «English A1»"), result);
        assertTrue(result.contains("Корзина пока пуста"), result);
        assertTrue(result.contains("Покупка успешно подтверждена"), result);

        // В начале и после покупки отменять нечего
        assertEquals(2, countOccurrences(result,
                "Нет действий для отмены."), result);
    }

    // FIX-06: повторное завершение урока после COMPLETED
    // не завершает приложение
    @Test
    void shouldReportLessonCompletionAfterCourseIsCompleted() throws Exception {

        String result = runApplication(new String[0], String.join("\n",
                "English",
                "Beginner",

                // Покупка курса
                "1", "1",
                "7", "1",

                // Прохождение всех пяти уроков
                "9", "1",
                "1", "1",
                "1", "2",
                "1", "3",
                "1", "4",
                "1", "5",

                // Повторное завершение урока в состоянии COMPLETED
                "1", "1",

                // Приложение продолжает работу
                "0",
                "0"
        ) + "\n");

        assertTrue(result.contains("Поздравляем! Вы завершили курс!"), result);
        assertTrue(result.contains(
                "Ошибка: Обучение недоступно в текущем состоянии: COMPLETED"), result);
        assertTrue(result.contains("Спасибо за использование LinguaHub"), result);
    }

    // FIX-06: ошибки запуска выводятся сообщением, а не stack trace
    @Test
    void shouldReportInvalidStartupArguments() throws Exception {

        String unknownMode = runApplication(new String[]{"database"}, "");

        assertTrue(unknownMode.contains(
                "Ошибка запуска: Неизвестный режим: database"), unknownMode);
        assertTrue(unknownMode.contains(
                "Использование: [memory] | file [путь к CSV-файлу]"), unknownMode);
        assertFalse(unknownMode.contains("LinguaHub"), unknownMode);

        String tooManyArguments = runApplication(
                new String[]{"memory", "extra.csv"}, "");

        assertTrue(tooManyArguments.contains("Ошибка запуска:"), tooManyArguments);
    }

    @Test
    void shouldReportCorruptedDataFile(@TempDir Path tempDir) throws Exception {

        Path file = tempDir.resolve("courses.csv");
        Files.writeString(file, "garbage\n", StandardCharsets.UTF_8);

        String result = runApplication(
                new String[]{"file", file.toString()}, "");

        assertTrue(result.contains(
                "Ошибка запуска: Неверный заголовок файла курсов"), result);
        assertTrue(result.contains("Использование:"), result);
    }

    // FIX-07: конец ввода в любом месте не завершает приложение
    // со stack trace
    @Test
    void shouldFinishGracefullyWhenInputEnds() throws Exception {

        // Ввод закончился сразу после запуска
        String atStartup = runApplication(new String[0], "");

        assertTrue(atStartup.contains("Ввод завершён"), atStartup);

        // Ввод закончился в главном меню
        String inMainMenu = runApplication(new String[0],
                "English\nBeginner\n");

        assertTrue(inMainMenu.contains("Ввод завершён"), inMainMenu);

        // Ввод закончился внутри меню курса
        String inCourseMenu = runApplication(new String[0], String.join("\n",
                "English", "Beginner",
                "1", "1",
                "7", "1",
                "9", "1") + "\n");

        assertTrue(inCourseMenu.contains("Прогресс курса"), inCourseMenu);
        assertTrue(inCourseMenu.contains("Ввод завершён"), inCourseMenu);
    }

    // FIX-07: пробелы по краям не мешают выбору пунктов меню и ID
    @Test
    void shouldIgnoreSurroundingSpacesInInput() throws Exception {

        String result = runApplication(new String[0], String.join("\n",
                "English", "Beginner",
                " 1 ", " 1 ",
                "  2",
                "0 "
        ) + "\n");

        assertTrue(result.contains("Курс успешно добавлен в корзину"), result);
        assertTrue(result.contains("Итого к оплате: 25,000 KZT"), result);
        assertFalse(result.contains("Неизвестная команда"), result);
        assertFalse(result.contains("Ошибка"), result);
        assertTrue(result.contains("Спасибо за использование LinguaHub"), result);
    }

    // FIX-07: меню 5 не сообщает об отмене несуществующей скидки
    @Test
    void shouldReportWhenThereIsNoDiscountToRemove() throws Exception {

        String result = runApplication(new String[0], String.join("\n",
                "English", "Beginner",
                "1", "1",
                "5",
                "4", "WELCOME10",
                "5",
                "0"
        ) + "\n");

        assertEquals(1, countOccurrences(result,
                "Скидка не была применена."), result);
        assertEquals(1, countOccurrences(result,
                "Скидка отменена."), result);
    }

    // FIX-09, FIX-13: консоль сообщает о сброшенном промокоде
    @Test
    void shouldReportPromoCodeResetAfterRemovingCourse() throws Exception {

        String result = runApplication(new String[0], String.join("\n",
                "English", "Beginner",
                "1", "1",
                "1", "2",
                "4", "WELCOME10",
                "3", "2",
                "3", "1",
                "0"
        ) + "\n");

        // После удаления одного из двух курсов промокод остаётся
        assertEquals(1, countOccurrences(result,
                "Промокод WELCOME10 отменён: он не подходит к новой сумме корзины."),
                result);
    }

    // FIX-07: ошибка записи файла данных при запуске
    @Test
    void shouldReportUnwritableDataFile(@TempDir Path tempDir) throws Exception {

        // Родитель пути — обычный файл, создать каталог нельзя
        Path regularFile = tempDir.resolve("not-a-directory.txt");
        Files.writeString(regularFile, "x", StandardCharsets.UTF_8);

        String result = runApplication(new String[]{
                "file", regularFile.resolve("courses.csv").toString()}, "");

        assertTrue(result.contains(
                "Ошибка запуска: Не удалось записать файл курсов"), result);
        assertTrue(result.contains("Использование:"), result);
    }

    private static String runApplication(String[] args, String input)
            throws Exception {

        InputStream originalIn = System.in;
        PrintStream originalOut = System.out;

        ByteArrayOutputStream output = new ByteArrayOutputStream();

        try {
            System.setIn(new ByteArrayInputStream(
                    input.getBytes(StandardCharsets.UTF_8)
            ));

            System.setOut(new PrintStream(output, true, "UTF-8"));

            App.main(args);

        } finally {
            System.setIn(originalIn);
            System.setOut(originalOut);
        }

        return output.toString("UTF-8");
    }

    private static int countOccurrences(String text, String fragment) {

        int count = 0;
        int index = text.indexOf(fragment);

        while (index >= 0) {
            count++;
            index = text.indexOf(fragment, index + fragment.length());
        }

        return count;
    }

    // FIX-08: сертификат в консоли выдаётся на русское имя по умолчанию
    @Test
    void shouldIssueCertificateWithDefaultStudentName() throws Exception {

        String result = runApplication(new String[0], String.join("\n",
                "English", "Beginner",
                "1", "1",
                "7", "1",
                "9", "1",
                "1", "1", "1", "2", "1", "3", "1", "4", "1", "5",
                "0",
                "10", "1",
                "0"
        ) + "\n");

        assertTrue(result.contains("Имя студента: Студент LinguaHub"), result);
        assertFalse(result.contains("Student Name"), result);
    }
}
