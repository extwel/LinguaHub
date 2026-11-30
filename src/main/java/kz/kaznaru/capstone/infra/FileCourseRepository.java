package kz.kaznaru.capstone.infra;

import java.io.IOException;
import java.io.UncheckedIOException;
import java.nio.charset.StandardCharsets;
import java.nio.file.Files;
import java.nio.file.Path;
import java.nio.file.StandardCopyOption;
import java.util.ArrayList;
import java.util.List;
import java.util.Map;
import java.util.Optional;

import kz.kaznaru.capstone.domain.Course;
import kz.kaznaru.capstone.domain.CourseFactory;
import kz.kaznaru.capstone.domain.CourseRepository;
import kz.kaznaru.capstone.domain.ExamPrepCourse;
import kz.kaznaru.capstone.domain.ExamPrepCourseFactory;
import kz.kaznaru.capstone.domain.LanguageCourse;
import kz.kaznaru.capstone.domain.LanguageCourseFactory;
import kz.kaznaru.capstone.domain.Money;
import kz.kaznaru.capstone.domain.SpeakingCourse;
import kz.kaznaru.capstone.domain.SpeakingCourseFactory;

/**
 * M4-02: второе хранилище курсов — CSV-файл.
 *
 * Реализует тот же интерфейс CourseRepository, что и InMemoryCourseRepository,
 * поэтому CourseService не знает, где хранятся данные.
 * Курсы держатся в памяти, а каждый save() перезаписывает файл,
 * поэтому данные сохраняются после перезапуска приложения.
 */
public class FileCourseRepository implements CourseRepository {

    static final String HEADER =
            "type,id,title,language,level,price,durationHours,description,available";

    private static final int FIELD_COUNT = 9;

    private static final Map<String, CourseFactory> FACTORIES = Map.of(
            "LANGUAGE", new LanguageCourseFactory(),
            "EXAM_PREP", new ExamPrepCourseFactory(),
            "SPEAKING", new SpeakingCourseFactory()
    );

    private final Path file;
    private final InMemoryCourseRepository courses = new InMemoryCourseRepository();

    public FileCourseRepository(Path file) {
        if (file == null) {
            throw new IllegalArgumentException("Путь к файлу курсов не должен быть пустым");
        }
        this.file = file;
        load();
    }

    @Override
    public List<Course> findAll() {
        return courses.findAll();
    }

    @Override
    public Optional<Course> findById(long id) {
        return courses.findById(id);
    }

    @Override
    public List<Course> findAvailableCourses() {
        return courses.findAvailableCourses();
    }

    @Override
    public void save(Course course) {
        // FIX-11: понятная ошибка вместо NullPointerException
        if (course == null) {
            throw new IllegalArgumentException("Курс не может быть null");
        }
        // Проверяем тип до изменения данных, чтобы память и файл не разошлись.
        typeOf(course);
        courses.save(course);
        writeFile();
    }

    private void load() {
        if (!Files.exists(file)) {
            return;
        }

        String content;
        try {
            content = Files.readString(file, StandardCharsets.UTF_8);
        } catch (IOException e) {
            throw new UncheckedIOException("Не удалось прочитать файл курсов: " + file, e);
        }

        // FIX-08: Excel и Блокнот сохраняют UTF-8 с меткой BOM в начале файла
        if (content.startsWith("\uFEFF")) {
            content = content.substring(1);
        }

        List<List<String>> records = parseCsv(content);
        if (records.isEmpty()) {
            return;
        }

        if (!HEADER.equals(String.join(",", records.get(0)))) {
            throw new IllegalStateException("Неверный заголовок файла курсов: " + file);
        }

        for (int i = 1; i < records.size(); i++) {
            courses.save(toCourse(records.get(i), i + 1));
        }
    }

    private void writeFile() {
        StringBuilder csv = new StringBuilder(HEADER).append('\n');
        for (Course course : courses.findAll()) {
            csv.append(toRecord(course)).append('\n');
        }

        try {
            Path parent = file.toAbsolutePath().getParent();
            if (parent != null) {
                Files.createDirectories(parent);
            }
            // Сначала пишем во временный файл, затем подменяем:
            // при сбое записи старые данные не теряются.
            Path temp = file.resolveSibling(file.getFileName() + ".tmp");
            Files.writeString(temp, csv, StandardCharsets.UTF_8);
            Files.move(temp, file, StandardCopyOption.REPLACE_EXISTING);
        } catch (IOException e) {
            throw new UncheckedIOException("Не удалось записать файл курсов: " + file, e);
        }
    }

    private static String typeOf(Course course) {
        if (course instanceof SpeakingCourse) {
            return "SPEAKING";
        }
        if (course instanceof ExamPrepCourse) {
            return "EXAM_PREP";
        }
        if (course instanceof LanguageCourse) {
            return "LANGUAGE";
        }
        throw new IllegalArgumentException(
                "Неизвестный тип курса для файлового хранилища: "
                        + course.getClass().getSimpleName());
    }

    private static String toRecord(Course course) {
        return String.join(",",
                typeOf(course),
                String.valueOf(course.getId()),
                escape(course.getTitle()),
                escape(course.getLanguage()),
                escape(course.getLevel()),
                course.getPrice().toPlainString(),
                String.valueOf(course.getDurationHours()),
                escape(course.getDescription()),
                String.valueOf(course.isAvailable()));
    }

    private Course toCourse(List<String> fields, int recordNumber) {
        if (fields.size() != FIELD_COUNT) {
            throw corrupted(recordNumber, "ожидалось " + FIELD_COUNT + " полей");
        }

        CourseFactory factory = FACTORIES.get(fields.get(0));
        if (factory == null) {
            throw corrupted(recordNumber, "неизвестный тип курса " + fields.get(0));
        }

        try {
            return factory.createCourse(
                    Long.parseLong(fields.get(1)),
                    fields.get(2),
                    fields.get(3),
                    fields.get(4),
                    Money.of(fields.get(5)),
                    Integer.parseInt(fields.get(6)),
                    fields.get(7),
                    parseBoolean(fields.get(8)));
        } catch (IllegalArgumentException e) {
            // NumberFormatException тоже является IllegalArgumentException.
            throw corrupted(recordNumber, e.getMessage());
        }
    }

    private static boolean parseBoolean(String value) {
        if ("true".equals(value)) {
            return true;
        }
        if ("false".equals(value)) {
            return false;
        }
        throw new IllegalArgumentException("ожидалось true или false: " + value);
    }

    private IllegalStateException corrupted(int recordNumber, String reason) {
        return new IllegalStateException(
                "Повреждённая запись №" + recordNumber + " в файле " + file + ": " + reason);
    }

    /** Поле с запятой, кавычкой или переносом строки берётся в кавычки, кавычки удваиваются. */
    static String escape(String value) {
        if (value.contains(",") || value.contains("\"")
                || value.contains("\n") || value.contains("\r")) {
            return "\"" + value.replace("\"", "\"\"") + "\"";
        }
        return value;
    }

    /** Разбирает CSV: поля в кавычках могут содержать запятые, кавычки и переносы строк. */
    static List<List<String>> parseCsv(String content) {
        List<List<String>> records = new ArrayList<>();
        List<String> fields = new ArrayList<>();
        StringBuilder field = new StringBuilder();
        boolean inQuotes = false;
        boolean recordStarted = false;

        for (int i = 0; i < content.length(); i++) {
            char c = content.charAt(i);

            if (inQuotes) {
                if (c == '"' && i + 1 < content.length() && content.charAt(i + 1) == '"') {
                    field.append('"');
                    i++;
                } else if (c == '"') {
                    inQuotes = false;
                } else {
                    field.append(c);
                }
            } else if (c == '"') {
                inQuotes = true;
                recordStarted = true;
            } else if (c == ',') {
                fields.add(field.toString());
                field.setLength(0);
                recordStarted = true;
            } else if (c == '\n' || c == '\r') {
                if (c == '\r' && i + 1 < content.length() && content.charAt(i + 1) == '\n') {
                    i++;
                }
                if (recordStarted) {
                    fields.add(field.toString());
                    records.add(fields);
                    fields = new ArrayList<>();
                    field.setLength(0);
                    recordStarted = false;
                }
            } else {
                field.append(c);
                recordStarted = true;
            }
        }

        if (inQuotes) {
            throw new IllegalStateException("Файл курсов повреждён: незакрытая кавычка");
        }
        if (recordStarted) {
            fields.add(field.toString());
            records.add(fields);
        }
        return records;
    }
}
