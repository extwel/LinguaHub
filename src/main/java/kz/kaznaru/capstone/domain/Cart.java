package kz.kaznaru.capstone.domain;

import java.math.BigDecimal;
import java.util.ArrayList;
import java.util.Collections;
import java.util.List;

public class Cart {

    private final List<Course> courses = new ArrayList<>();

    public boolean addCourse(Course course) {
        if (course == null) {
            throw new IllegalArgumentException("Курс не может быть пустым");
        }

        if (!course.isAvailable()) {
            throw new IllegalArgumentException("Этот курс недоступен для покупки");
        }

        boolean alreadyExists = courses.stream()
                .anyMatch(existingCourse -> existingCourse.getId() == course.getId());

        if (alreadyExists) {
            return false;
        }

        courses.add(course);
        return true;
    }

    // US-04: Удаление курса из корзины
    public boolean removeCourse(long courseId) {
        return courses.removeIf(course -> course.getId() == courseId);
    }

    public List<Course> getCourses() {
        return Collections.unmodifiableList(courses);
    }

    // REFACTOR-01: сумма в BigDecimal без ошибок округления double
    public BigDecimal getTotalPrice() {
        return courses.stream()
                .map(Course::getPrice)
                .reduce(Money.ZERO, BigDecimal::add);
    }
}
