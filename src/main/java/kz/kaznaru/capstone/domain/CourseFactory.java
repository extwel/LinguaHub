package kz.kaznaru.capstone.domain;

import java.math.BigDecimal;

public abstract class CourseFactory {

    public abstract Course createCourse(
            long id,
            String title,
            String language,
            String level,
            BigDecimal price,
            int durationHours,
            String description,
            boolean available
    );
}
