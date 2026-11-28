package kz.kaznaru.capstone.domain;

import java.math.BigDecimal;

public abstract class Course {
    private final long id;
    private final String title;
    private final String language;
    private final String level;
    private final BigDecimal price;
    private final int durationHours;
    private final String description;
    private final boolean available;

    public Course(
            long id,
            String title,
            String language,
            String level,
            BigDecimal price,
            int durationHours,
            String description,
            boolean available
    ) {
        // FIX-04 (B7): id курса должен быть положительным, как в Lesson
        if (id <= 0) {
            throw new IllegalArgumentException("ID курса должен быть положительным");
        }

        if (title == null || title.isBlank()) {
            throw new IllegalArgumentException("Название курса не должно быть пустым");
        }

        if (language == null || language.isBlank()) {
            throw new IllegalArgumentException("Язык курса не должен быть пустым");
        }

        if (level == null || level.isBlank()) {
            throw new IllegalArgumentException("Уровень курса не должен быть пустым");
        }

        // REFACTOR-01: цена хранится в BigDecimal с масштабом 2
        if (price == null) {
            throw new IllegalArgumentException("Цена не должна быть пустой");
        }

        if (Money.isNegative(price)) {
            throw new IllegalArgumentException("Цена не может быть отрицательной");
        }

        if (durationHours <= 0) {
            throw new IllegalArgumentException("Длительность курса должна быть больше нуля");
        }

        if (description == null || description.isBlank()) {
            throw new IllegalArgumentException("Описание курса не должно быть пустым");
        }

        this.id = id;
        this.title = title;
        this.language = language;
        this.level = level;
        this.price = Money.normalize(price);
        this.durationHours = durationHours;
        this.description = description;
        this.available = available;
    }

    public long getId() {
        return id;
    }

    public String getTitle() {
        return title;
    }

    public String getLanguage() {
        return language;
    }

    public String getLevel() {
        return level;
    }

    public BigDecimal getPrice() {
        return price;
    }

    public int getDurationHours() {
        return durationHours;
    }

    public String getDescription() {
        return description;
    }

    public boolean isAvailable() {
        return available;
    }
}
