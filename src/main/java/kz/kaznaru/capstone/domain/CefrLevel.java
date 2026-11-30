package kz.kaznaru.capstone.domain;

import java.util.Arrays;
import java.util.Locale;
import java.util.Optional;

/**
 * FEATURE: уровни владения языком по шкале CEFR (A1–C1).
 *
 * В каталоге уровень курса хранится названием (Beginner, Elementary…).
 * Enum связывает название с кодом, поэтому курс можно найти
 * и по коду («B2»), и по названию («Upper-Intermediate»).
 */
public enum CefrLevel {

    A1("Beginner"),
    A2("Elementary"),
    B1("Intermediate"),
    B2("Upper-Intermediate"),
    C1("Advanced");

    private final String levelName;

    CefrLevel(String levelName) {
        this.levelName = levelName;
    }

    public String getLevelName() {
        return levelName;
    }

    /** Уровень курса совпадает с этим уровнем по коду или по названию. */
    public boolean matches(String courseLevel) {
        return courseLevel != null
                && (name().equalsIgnoreCase(courseLevel.trim())
                || levelName.equalsIgnoreCase(courseLevel.trim()));
    }

    /** Находит уровень по коду («a2») или названию («Elementary»). */
    public static Optional<CefrLevel> find(String value) {
        if (value == null) {
            return Optional.empty();
        }

        String normalized = value.trim().toUpperCase(Locale.ROOT);

        return Arrays.stream(values())
                .filter(level -> level.name().equals(normalized)
                        || level.levelName.toUpperCase(Locale.ROOT).equals(normalized))
                .findFirst();
    }
}
