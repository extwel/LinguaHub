package kz.kaznaru.capstone.domain;

import java.math.BigDecimal;

public class ExamPrepCourse extends Course {

    public ExamPrepCourse(
            long id,
            String title,
            String language,
            String level,
            BigDecimal price,
            int durationHours,
            String description,
            boolean available
    ) {
        super(
                id,
                title,
                language,
                level,
                price,
                durationHours,
                description,
                available
        );
    }
}
