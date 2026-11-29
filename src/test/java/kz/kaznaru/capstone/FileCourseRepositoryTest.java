package kz.kaznaru.capstone;

import kz.kaznaru.capstone.domain.Money;
import static kz.kaznaru.capstone.MoneyAssertions.assertMoney;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertFalse;
import static org.junit.jupiter.api.Assertions.assertInstanceOf;
import static org.junit.jupiter.api.Assertions.assertThrows;
import static org.junit.jupiter.api.Assertions.assertTrue;

import java.io.IOException;
import java.nio.charset.StandardCharsets;
import java.nio.file.Files;
import java.nio.file.Path;
import java.util.List;

import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.io.TempDir;

import kz.kaznaru.capstone.domain.Course;
import kz.kaznaru.capstone.domain.ExamPrepCourse;
import kz.kaznaru.capstone.domain.ExamPrepCourseFactory;
import kz.kaznaru.capstone.domain.LanguageCourse;
import kz.kaznaru.capstone.domain.LanguageCourseFactory;
import kz.kaznaru.capstone.domain.SpeakingCourse;
import kz.kaznaru.capstone.domain.SpeakingCourseFactory;
import kz.kaznaru.capstone.infra.FileCourseRepository;

class FileCourseRepositoryTest {

    private static final String HEADER =
            "type,id,title,language,level,price,durationHours,description,available";

    @TempDir
    Path tempDir;

    private Path dataFile() {
        return tempDir.resolve("courses.csv");
    }

    private Course languageCourse(long id, String title, boolean available) {
        return new LanguageCourseFactory().createCourse(
                id, title, "English", "Beginner", Money.of(25000), 40,
                "Базовый курс английского языка.", available);
    }

    private void writeData(String content) throws IOException {
        Files.writeString(dataFile(), content, StandardCharsets.UTF_8);
    }

    @Test
    void startsEmptyWhenFileDoesNotExist() {
        FileCourseRepository repository = new FileCourseRepository(dataFile());

        assertTrue(repository.findAll().isEmpty());
        assertFalse(Files.exists(dataFile()));
    }

    @Test
    void createsFileOnFirstSave() {
        FileCourseRepository repository = new FileCourseRepository(dataFile());

        repository.save(languageCourse(1, "English A1", true));

        assertTrue(Files.exists(dataFile()));
    }

    @Test
    void createsMissingParentDirectories() {
        Path nested = tempDir.resolve("data").resolve("store").resolve("courses.csv");
        FileCourseRepository repository = new FileCourseRepository(nested);

        repository.save(languageCourse(1, "English A1", true));

        assertTrue(Files.exists(nested));
    }

    @Test
    void keepsCoursesAfterRestart() {
        FileCourseRepository first = new FileCourseRepository(dataFile());
        first.save(languageCourse(1, "English A1", true));
        first.save(languageCourse(2, "English B2", false));

        // Новый экземпляр на том же файле имитирует перезапуск приложения.
        FileCourseRepository restarted = new FileCourseRepository(dataFile());

        assertEquals(2, restarted.findAll().size());
        assertEquals("English A1", restarted.findAll().get(0).getTitle());
        assertEquals("English B2", restarted.findAll().get(1).getTitle());
        assertEquals(1, restarted.findAvailableCourses().size());
    }

    @Test
    void restoresAllCourseFields() {
        Course original = languageCourse(7, "English A1", true);
        new FileCourseRepository(dataFile()).save(original);

        Course loaded = new FileCourseRepository(dataFile()).findById(7).orElseThrow();

        assertEquals(original.getId(), loaded.getId());
        assertEquals(original.getTitle(), loaded.getTitle());
        assertEquals(original.getLanguage(), loaded.getLanguage());
        assertEquals(original.getLevel(), loaded.getLevel());
        assertEquals(original.getPrice(), loaded.getPrice());
        assertEquals(original.getDurationHours(), loaded.getDurationHours());
        assertEquals(original.getDescription(), loaded.getDescription());
        assertEquals(original.isAvailable(), loaded.isAvailable());
    }

    @Test
    void restoresCourseTypesThroughFactories() {
        FileCourseRepository repository = new FileCourseRepository(dataFile());
        repository.save(languageCourse(1, "English A1", true));
        repository.save(new ExamPrepCourseFactory().createCourse(
                2, "IELTS Preparation", "English", "Advanced", Money.of(60000), 80,
                "Подготовка к IELTS.", false));
        repository.save(new SpeakingCourseFactory().createCourse(
                3, "English Speaking B1", "English", "Intermediate", Money.of(35000), 50,
                "Разговорный английский.", true));

        FileCourseRepository restarted = new FileCourseRepository(dataFile());

        assertInstanceOf(LanguageCourse.class, restarted.findById(1).orElseThrow());
        assertInstanceOf(ExamPrepCourse.class, restarted.findById(2).orElseThrow());
        assertInstanceOf(SpeakingCourse.class, restarted.findById(3).orElseThrow());
    }

    @Test
    void persistsReplacementOfCourseWithSameId() {
        FileCourseRepository repository = new FileCourseRepository(dataFile());
        repository.save(languageCourse(1, "English A1", true));
        repository.save(languageCourse(1, "English A2", false));

        FileCourseRepository restarted = new FileCourseRepository(dataFile());

        assertEquals(1, restarted.findAll().size());
        assertEquals("English A2", restarted.findById(1).orElseThrow().getTitle());
        assertFalse(restarted.findById(1).orElseThrow().isAvailable());
    }

    @Test
    void preservesSpecialCharactersInTextFields() {
        String title = "English, \"Pro\" A1";
        String description = "Строка 1, с запятой\nСтрока 2 с \"кавычками\"";
        new FileCourseRepository(dataFile()).save(new LanguageCourseFactory().createCourse(
                1, title, "English", "Beginner", Money.of("25000.5"), 40, description, true));

        Course loaded = new FileCourseRepository(dataFile()).findById(1).orElseThrow();

        assertEquals(title, loaded.getTitle());
        assertEquals(description, loaded.getDescription());
        assertMoney("25000.5", loaded.getPrice());
    }

    @Test
    void writesHumanReadableCsvWithHeader() throws IOException {
        new FileCourseRepository(dataFile()).save(languageCourse(1, "English A1", true));

        List<String> lines = Files.readAllLines(dataFile(), StandardCharsets.UTF_8);

        assertEquals(HEADER, lines.get(0));
        assertEquals(
                // REFACTOR-01: цена пишется как BigDecimal с 2 знаками
                "LANGUAGE,1,English A1,English,Beginner,25000.00,40,"
                        + "Базовый курс английского языка.,true",
                lines.get(1));
    }

    @Test
    void readsFileWithWindowsLineEndings() throws IOException {
        writeData(HEADER + "\r\n"
                + "LANGUAGE,1,English A1,English,Beginner,25000.0,40,Описание,true\r\n");

        FileCourseRepository repository = new FileCourseRepository(dataFile());

        assertEquals("English A1", repository.findById(1).orElseThrow().getTitle());
    }

    // REFACTOR-01: файлы, записанные до перехода на BigDecimal, читаются
    @Test
    void readsPriceWrittenInOldDoubleFormat() throws IOException {
        writeData(HEADER + "\n"
                + "LANGUAGE,1,English A1,English,Beginner,25000.0,40,Описание,true\n"
                + "LANGUAGE,2,English B2,English,Beginner,1234.5,40,Описание,true\n");

        FileCourseRepository repository = new FileCourseRepository(dataFile());

        assertMoney("25000.00", repository.findById(1).orElseThrow().getPrice());
        assertMoney("1234.50", repository.findById(2).orElseThrow().getPrice());
    }

    @Test
    void rejectsInvalidPrice() throws IOException {
        writeData(HEADER + "\nLANGUAGE,1,English A1,English,Beginner,abc,40,Описание,true\n");

        assertThrows(IllegalStateException.class,
                () -> new FileCourseRepository(dataFile()));
    }

    @Test
    void treatsEmptyFileAsEmptyRepository() throws IOException {
        writeData("");

        assertTrue(new FileCourseRepository(dataFile()).findAll().isEmpty());
    }

    @Test
    void rejectsFileWithWrongHeader() throws IOException {
        writeData("id,title\n1,English A1\n");

        assertThrows(IllegalStateException.class,
                () -> new FileCourseRepository(dataFile()));
    }

    @Test
    void rejectsRecordWithMissingFields() throws IOException {
        writeData(HEADER + "\nLANGUAGE,1,English A1\n");

        IllegalStateException error = assertThrows(IllegalStateException.class,
                () -> new FileCourseRepository(dataFile()));
        assertTrue(error.getMessage().contains("№2"));
    }

    @Test
    void rejectsUnknownCourseType() throws IOException {
        writeData(HEADER + "\nVIDEO,1,English A1,English,Beginner,25000.0,40,Описание,true\n");

        assertThrows(IllegalStateException.class,
                () -> new FileCourseRepository(dataFile()));
    }

    @Test
    void rejectsInvalidNumber() throws IOException {
        writeData(HEADER + "\nLANGUAGE,abc,English A1,English,Beginner,25000.0,40,Описание,true\n");

        assertThrows(IllegalStateException.class,
                () -> new FileCourseRepository(dataFile()));
    }

    @Test
    void rejectsInvalidBoolean() throws IOException {
        writeData(HEADER + "\nLANGUAGE,1,English A1,English,Beginner,25000.0,40,Описание,yes\n");

        assertThrows(IllegalStateException.class,
                () -> new FileCourseRepository(dataFile()));
    }

    @Test
    void rejectsRecordViolatingCourseRules() throws IOException {
        writeData(HEADER + "\nLANGUAGE,1,English A1,English,Beginner,-5.0,40,Описание,true\n");

        assertThrows(IllegalStateException.class,
                () -> new FileCourseRepository(dataFile()));
    }

    // FIX-04 (B7): запись с id <= 0 в файле считается повреждённой
    @Test
    void rejectsRecordWithNonPositiveId() throws IOException {
        writeData(HEADER + "\nLANGUAGE,0,English A1,English,Beginner,25000.0,40,Описание,true\n");

        IllegalStateException error = assertThrows(IllegalStateException.class,
                () -> new FileCourseRepository(dataFile()));
        assertTrue(error.getMessage().contains("ID курса должен быть положительным"));
    }

    @Test
    void rejectsUnclosedQuote() throws IOException {
        writeData(HEADER + "\nLANGUAGE,1,\"English A1,English,Beginner,25000.0,40,Описание,true\n");

        assertThrows(IllegalStateException.class,
                () -> new FileCourseRepository(dataFile()));
    }

    @Test
    void rejectsUnknownCourseSubclassWithoutChangingData() {
        FileCourseRepository repository = new FileCourseRepository(dataFile());
        Course unknown = new Course(1, "Custom", "English", "Beginner",
                Money.of(1000), 10, "Неизвестный тип.", true) { };

        assertThrows(IllegalArgumentException.class, () -> repository.save(unknown));
        assertTrue(repository.findAll().isEmpty());
        assertFalse(Files.exists(dataFile()));
    }

    @Test
    void rejectsNullPath() {
        assertThrows(IllegalArgumentException.class,
                () -> new FileCourseRepository(null));
    }

    // FIX-08: файл, сохранённый в Excel или Блокноте с UTF-8 BOM,
    // загружается, а при записи BOM не добавляется
    @Test
    void loadsFileWithUtf8ByteOrderMark() throws IOException {
        writeData("\uFEFF" + HEADER + "\n"
                + "LANGUAGE,1,English A1,English,Beginner,25000,40,Базовый курс.,true\n");

        FileCourseRepository repository = new FileCourseRepository(dataFile());

        assertEquals(1, repository.findAll().size());
        assertEquals("English A1", repository.findById(1).orElseThrow().getTitle());

        repository.save(languageCourse(2, "English B2", true));

        String saved = Files.readString(dataFile(), StandardCharsets.UTF_8);
        assertTrue(saved.startsWith(HEADER), saved);
        assertEquals(2, new FileCourseRepository(dataFile()).findAll().size());
    }
}
