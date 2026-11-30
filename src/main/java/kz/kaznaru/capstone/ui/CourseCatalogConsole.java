
package kz.kaznaru.capstone.ui;

import java.math.BigDecimal;
import java.text.NumberFormat;
import java.util.List;
import java.util.Locale;

import kz.kaznaru.capstone.domain.CefrLevel;
import kz.kaznaru.capstone.domain.Course;
import kz.kaznaru.capstone.service.CourseService;

public class CourseCatalogConsole {

    private final CourseService courseService;

    private static final NumberFormat PRICE_FORMAT =
            NumberFormat.getNumberInstance(Locale.US);

    public CourseCatalogConsole(CourseService courseService) {
        this.courseService = courseService;
    }

    private String formatPrice(BigDecimal price) {
        return PRICE_FORMAT.format(price) + " KZT";
    }

    // FEATURE: рядом с названием уровня показываем код CEFR — «Elementary (A2)»
    private String formatLevel(String level) {
        return CefrLevel.find(level)
                .filter(cefr -> !cefr.name().equalsIgnoreCase(level.trim()))
                .map(cefr -> level + " (" + cefr.name() + ")")
                .orElse(level);
    }

    public void displayCatalog() {
        List<Course> courses = courseService.getAllCourses();

        System.out.println("\n========== LinguaHub ==========");
        System.out.println("        Каталог курсов");
        System.out.println("==============================");

        if (courses.isEmpty()) {
            System.out.println("Каталог курсов пока пуст.");
            return;
        }

        for (Course course : courses) {
            System.out.println("\nID: " + course.getId());
            System.out.println("Название: " + course.getTitle());
            System.out.println("Язык: " + course.getLanguage());
            System.out.println("Уровень: " + formatLevel(course.getLevel()));
            System.out.println("Цена: " + formatPrice(course.getPrice()));
            System.out.println("Длительность: " + course.getDurationHours() + " часов");
            System.out.println("Статус: " + (course.isAvailable() ? "Доступен" : "Недоступен"));
        }

        System.out.println("\n==============================");
    }

    public void displayCourseDetails(long courseId) {
        Course course = courseService.getCourseById(courseId);

        System.out.println("\n======= Информация о курсе =======");
        System.out.println("Название: " + course.getTitle());
        System.out.println("Язык: " + course.getLanguage());
        System.out.println("Уровень: " + formatLevel(course.getLevel()));
        System.out.println("Цена: " + formatPrice(course.getPrice()));
        System.out.println("Длительность: " + course.getDurationHours() + " часов");
        System.out.println("Описание: " + course.getDescription());
        System.out.println("Статус: " + (course.isAvailable() ? "Доступен для покупки" : "Покупка недоступна"));
        System.out.println("=================================");
    }

    public void searchCourses(String language, String level) {
        List<Course> courses = courseService.findCoursesByLanguageAndLevel(language, level);

        System.out.println("\n======= Результаты поиска =======");

        if (courses.isEmpty()) {
            System.out.println("Курсы по заданным параметрам не найдены.");
            return;
        }

        for (Course course : courses) {
            System.out.println("\nID: " + course.getId());
            System.out.println("Название: " + course.getTitle());
            System.out.println("Язык: " + course.getLanguage());
            System.out.println("Уровень: " + formatLevel(course.getLevel()));
            System.out.println("Цена: " + formatPrice(course.getPrice()));
            System.out.println("Длительность: " + course.getDurationHours() + " часов");
            System.out.println("Статус: " + (course.isAvailable() ? "Доступен" : "Недоступен"));
        }

        System.out.println("\n================================");
    }
}
