
package kz.kaznaru.capstone;

import kz.kaznaru.capstone.domain.Money;
import static kz.kaznaru.capstone.MoneyAssertions.assertMoney;

import static org.junit.jupiter.api.Assertions.*;

import java.util.List;

import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;

import kz.kaznaru.capstone.domain.Course;
import kz.kaznaru.capstone.domain.CourseRepository;
import kz.kaznaru.capstone.domain.CourseFactory;
import kz.kaznaru.capstone.domain.LanguageCourseFactory;

public abstract class CourseRepositoryContractTest {

    private CourseRepository repository;

    private final CourseFactory factory =
            new LanguageCourseFactory();

    // Фабричный метод для создания репозитория
    protected abstract CourseRepository createRepository();

    @BeforeEach
    void setUp() {

        repository = createRepository();
    }

    private Course createCourse(
            long id,
            String title,
            boolean available) {

        return factory.createCourse(
                id,
                title,
                "English",
                "A1",
                Money.of(25000),
                40,
                "English course",
                available
        );
    }

    // 1. Сохранение и поиск курса по ID

    @Test
    void savesAndFindsCourseById() {

        Course course =
                createCourse(1, "English A1", true);

        repository.save(course);

        assertTrue(repository.findById(1).isPresent());

        Course found = repository.findById(1).orElseThrow();

        assertEquals(1L, found.getId());
        assertEquals("English A1", found.getTitle());
        assertEquals("English", found.getLanguage());
        assertEquals("A1", found.getLevel());
        assertMoney("25000.0", found.getPrice());
        assertEquals(40, found.getDurationHours());
        assertEquals("English course", found.getDescription());
        assertTrue(found.isAvailable());
    }

    // 2. Поиск несуществующего курса

    @Test
    void returnsEmptyWhenCourseDoesNotExist() {

        repository.save(
                createCourse(1, "English A1", true)
        );

        assertTrue(repository.findById(999).isEmpty());
    }

    // 3. Получение всех сохранённых курсов

    @Test
    void returnsAllSavedCourses() {

        repository.save(
                createCourse(1, "English A1", true)
        );

        repository.save(
                createCourse(2, "English B2", false)
        );

        List<Course> courses = repository.findAll();

        assertEquals(2, courses.size());

        assertEquals(1L, courses.get(0).getId());
        assertEquals(2L, courses.get(1).getId());
    }

    // 4. Сохранение порядка добавления курсов

    @Test
    void preservesInsertionOrder() {

        repository.save(
                createCourse(3, "Third course", true)
        );

        repository.save(
                createCourse(1, "First course", true)
        );

        repository.save(
                createCourse(2, "Second course", true)
        );

        List<Long> ids = repository.findAll()
                .stream()
                .map(Course::getId)
                .toList();

        assertEquals(List.of(3L, 1L, 2L), ids);
    }

    // 5. Получение только доступных курсов

    @Test
    void returnsOnlyAvailableCourses() {

        repository.save(
                createCourse(1, "English A1", true)
        );

        repository.save(
                createCourse(2, "English B2", false)
        );

        repository.save(
                createCourse(3, "English A2", true)
        );

        List<Course> courses =
                repository.findAvailableCourses();

        assertEquals(2, courses.size());

        List<Long> ids = courses.stream()
                .map(Course::getId)
                .toList();

        assertEquals(List.of(1L, 3L), ids);

        assertTrue(
                courses.stream().allMatch(Course::isAvailable)
        );
    }

    // 6. Перезапись курса с одинаковым ID

    @Test
    void replacesCourseWhenSavingSameId() {

        repository.save(
                createCourse(1, "English A1", true)
        );

        repository.save(
                createCourse(1, "English A2", false)
        );

        assertEquals(1, repository.findAll().size());

        Course updated =
                repository.findById(1).orElseThrow();

        assertEquals("English A2", updated.getTitle());

        assertFalse(updated.isAvailable());

        assertTrue(
                repository.findAvailableCourses().isEmpty()
        );
    }

    // 7. Перезапись не изменяет порядок курсов

    @Test
    void preservesOrderWhenReplacingCourse() {

        repository.save(
                createCourse(3, "Third course", true)
        );

        repository.save(
                createCourse(1, "First course", true)
        );

        repository.save(
                createCourse(2, "Second course", true)
        );

        repository.save(
                createCourse(1, "Updated course", false)
        );

        List<Course> courses = repository.findAll();

        List<Long> ids = courses.stream()
                .map(Course::getId)
                .toList();

        assertEquals(3, courses.size());

        assertEquals(List.of(3L, 1L, 2L), ids);

        assertEquals(
                "Updated course",
                courses.get(1).getTitle()
        );
    }

    // 8. Проверка пустого репозитория

    @Test
    void returnsEmptyListsWhenRepositoryIsEmpty() {

        assertTrue(repository.findAll().isEmpty());

        assertTrue(
                repository.findAvailableCourses().isEmpty()
        );

        assertTrue(repository.findById(1).isEmpty());
    }

    // 9. Все курсы недоступны

    @Test
    void returnsEmptyListWhenNoCoursesAreAvailable() {

        repository.save(
                createCourse(1, "English A1", false)
        );

        repository.save(
                createCourse(2, "English B2", false)
        );

        assertEquals(2, repository.findAll().size());

        assertTrue(
                repository.findAvailableCourses().isEmpty()
        );
    }

    // 10. FIX-11: save(null) — понятная ошибка вместо NullPointerException,
    // данные репозитория не меняются

    @Test
    void rejectsNullCourseWithoutChangingData() {

        repository.save(
                createCourse(1, "English A1", true)
        );

        IllegalArgumentException exception = assertThrows(
                IllegalArgumentException.class,
                () -> repository.save(null)
        );

        assertEquals("Курс не может быть null", exception.getMessage());

        assertEquals(1, repository.findAll().size());
        assertTrue(repository.findById(1).isPresent());
    }
}
