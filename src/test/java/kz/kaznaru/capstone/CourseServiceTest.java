package kz.kaznaru.capstone;

import kz.kaznaru.capstone.domain.Money;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertThrows;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;

import kz.kaznaru.capstone.domain.Course;
import kz.kaznaru.capstone.domain.CourseFactory;
import kz.kaznaru.capstone.domain.LanguageCourseFactory;
import kz.kaznaru.capstone.infra.InMemoryCourseRepository;
import kz.kaznaru.capstone.service.CourseService;

class CourseServiceTest {

    private InMemoryCourseRepository repository;
    private CourseService courseService;
    private CourseFactory factory;

    @BeforeEach
    void setUp() {
        repository = new InMemoryCourseRepository();
        courseService = new CourseService(repository);
        factory = new LanguageCourseFactory();

        repository.save(factory.createCourse(
                1, "English A1", "English", "A1",
                Money.of(25000), 40, "Курс английского для начинающих", true));

        repository.save(factory.createCourse(
                2, "English B2", "English", "B2",
                Money.of(45000), 60, "Продвинутый курс английского", false));
    }

    @Test
    void returnsAllCourses() {
        assertEquals(2, courseService.getAllCourses().size());
    }

    @Test
    void returnsOnlyAvailableCourses() {
        assertEquals(1, courseService.getAvailableCourses().size());
        assertEquals("English A1", courseService.getAvailableCourses().get(0).getTitle());
    }

    @Test
    void findsCourseById() {
        Course course = courseService.getCourseById(2);

        assertEquals("English B2", course.getTitle());
    }

    @Test
    void throwsExceptionWhenCourseNotFound() {
        assertThrows(
                IllegalArgumentException.class,
                () -> courseService.getCourseById(999));
    }

    @Test
    void findsCoursesByLanguageAndLevel() {
        var courses = courseService.findCoursesByLanguageAndLevel("English", "A1");

        assertEquals(1, courses.size());
        assertEquals("English A1", courses.get(0).getTitle());
    }

    @Test
    void searchIsCaseInsensitive() {
        var courses = courseService.findCoursesByLanguageAndLevel("english", "a1");

        assertEquals(1, courses.size());
        assertEquals("English A1", courses.get(0).getTitle());
    }

    // FEATURE: уровень CEFR и его название взаимозаменяемы при поиске
    @Test
    void findsCourseByLevelNameWhenStoredAsCefrCode() {
        var courses = courseService.findCoursesByLanguageAndLevel("English", "Beginner");

        assertEquals(1, courses.size());
        assertEquals("English A1", courses.get(0).getTitle());
    }

    @Test
    void findsCourseByCefrCodeWhenStoredAsLevelName() {
        repository.save(factory.createCourse(
                3, "German A2", "German", "Elementary",
                Money.of(33000), 50, "Немецкий для бытовых ситуаций", true));

        var courses = courseService.findCoursesByLanguageAndLevel("German", "a2");

        assertEquals(1, courses.size());
        assertEquals("German A2", courses.get(0).getTitle());
    }

    @Test
    void searchesUnknownLevelByExactName() {
        repository.save(factory.createCourse(
                4, "English C2", "English", "Proficiency",
                Money.of(70000), 90, "Уровень выше C1", true));

        assertEquals(1, courseService
                .findCoursesByLanguageAndLevel("English", "proficiency").size());
        assertEquals(0, courseService
                .findCoursesByLanguageAndLevel("English", "C2").size());
    }

    @Test
    void returnsEmptyListWhenNoCoursesMatch() {
        var courses = courseService.findCoursesByLanguageAndLevel("German", "Beginner");

        assertEquals(0, courses.size());
    }

    @Test
    void returnsEmptyListWhenSearchParametersAreInvalid() {
        var courses = courseService.findCoursesByLanguageAndLevel("", null);

        assertEquals(0, courses.size());
    }
}
