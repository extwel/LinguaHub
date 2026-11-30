package kz.kaznaru.capstone.service;

import java.util.List;
import java.util.Optional;

import kz.kaznaru.capstone.domain.CefrLevel;
import kz.kaznaru.capstone.domain.Course;
import kz.kaznaru.capstone.domain.CourseRepository;

public class CourseService {

    private final CourseRepository courseRepository;

    public CourseService(CourseRepository courseRepository) {
        this.courseRepository = courseRepository;
    }

    public List<Course> getAllCourses() {
        return courseRepository.findAll();
    }

    public List<Course> getAvailableCourses() {
        return courseRepository.findAvailableCourses();
    }

    public Course getCourseById(long id) {
        return courseRepository.findById(id)
                .orElseThrow(() -> new IllegalArgumentException("Курс с таким ID не найден"));
    }

    // US-02: Search courses by language and level
    public List<Course> findCoursesByLanguageAndLevel(
            String language,
            String level) {
        if (language == null || language.isBlank()
                || level == null || level.isBlank()) {
            return List.of();
        }

        // FEATURE: уровень можно ввести кодом CEFR (B2) или названием
        Optional<CefrLevel> cefrLevel = CefrLevel.find(level);

        return courseRepository.findAll().stream()
                .filter(course -> course.getLanguage()
                        .equalsIgnoreCase(language.trim()))
                .filter(course -> cefrLevel
                        .map(wanted -> wanted.matches(course.getLevel()))
                        .orElseGet(() -> course.getLevel()
                                .equalsIgnoreCase(level.trim())))
                .toList();
    }
}
