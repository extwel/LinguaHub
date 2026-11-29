package kz.kaznaru.capstone.service;

import java.util.ArrayList;
import java.util.HashMap;
import java.util.List;
import java.util.Map;

import kz.kaznaru.capstone.domain.Course;
import kz.kaznaru.capstone.domain.CourseAccess;
import kz.kaznaru.capstone.domain.CourseProgress;
import kz.kaznaru.capstone.domain.Enrollment;
import kz.kaznaru.capstone.domain.Lesson;

public class CourseProgressService implements CourseAccess {

    private final Map<Long, CourseProgress> progressMap =
            new HashMap<>();

    private final Map<Long, Enrollment> enrollments =
            new HashMap<>();

    public CourseProgressService() {
    }

    @Override
    public CourseProgress openCourse(Course course) {

        if (course == null) {
            throw new IllegalArgumentException(
                    "Курс не может быть null");
        }

        CourseProgress progress = progressMap.computeIfAbsent(
                course.getId(),
                id -> new CourseProgress(id, createLessons(course))
        );

        enrollments.computeIfAbsent(course.getId(), id -> {

            Enrollment enrollment = new Enrollment();
            enrollment.activate();

            return enrollment;
        });

        return progress;
    }

    // FIX-08: проверка без открытия курса и без изменения состояния
    public boolean hasProgress(long courseId) {
        return progressMap.containsKey(courseId);
    }

    public CourseProgress getProgress(long courseId) {

        CourseProgress progress = progressMap.get(courseId);

        if (progress == null) {
            throw new IllegalArgumentException(
                    "Прогресс курса не найден");
        }

        return progress;
    }

    public String getEnrollmentStatus(long courseId) {

        Enrollment enrollment = enrollments.get(courseId);

        if (enrollment == null) {
            throw new IllegalArgumentException(
                    "Регистрация не найдена");
        }

        return enrollment.getStatus();
    }

    @Override
    public boolean completeLesson(long courseId, long lessonId) {

        Enrollment enrollment = enrollments.get(courseId);

        if (enrollment == null) {
            throw new IllegalStateException(
                    "Сначала необходимо открыть курс");
        }

        if (!enrollment.canContinueLearning()) {
            throw new IllegalStateException(
                    "Обучение недоступно в текущем состоянии: "
                            + enrollment.getStatus());
        }

        CourseProgress progress = getProgress(courseId);

        boolean completed = progress.completeLesson(lessonId);

        if (completed && progress.getRemainingCount() == 0) {
            enrollment.complete();
        }

        return completed;
    }

    private List<Lesson> createLessons(Course course) {

        List<Lesson> lessons = new ArrayList<>();

        String[] lessonTitles = {
                "Введение в курс",
                "Основы и базовые понятия",
                "Практические упражнения",
                "Углублённое изучение",
                "Итоговый урок"
        };

        for (int i = 0; i < lessonTitles.length; i++) {
            lessons.add(new Lesson(i + 1, lessonTitles[i]));
        }

        return lessons;
    }
}
