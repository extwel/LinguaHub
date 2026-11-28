package kz.kaznaru.capstone.domain;

import java.math.BigDecimal;
import java.math.RoundingMode;

/**
 * REFACTOR-01: единые правила работы с денежными суммами (тенге).
 *
 * Денежные суммы хранятся в BigDecimal, а не в double:
 * double не может точно представить многие десятичные дроби
 * (например, 0.1 + 0.2 != 0.3), а ошибки округления в деньгах недопустимы.
 *
 * Все суммы приводятся к 2 знакам после запятой (тиыны)
 * с округлением HALF_UP. Правило задано в одном месте.
 */
public final class Money {

    public static final int SCALE = 2;

    public static final RoundingMode ROUNDING = RoundingMode.HALF_UP;

    public static final BigDecimal ZERO = BigDecimal.ZERO.setScale(SCALE);

    private Money() {
    }

    public static BigDecimal of(long amount) {
        return normalize(BigDecimal.valueOf(amount));
    }

    public static BigDecimal of(String amount) {
        if (amount == null || amount.isBlank()) {
            throw new IllegalArgumentException("Сумма не может быть пустой");
        }

        try {
            return normalize(new BigDecimal(amount.trim()));
        } catch (NumberFormatException e) {
            throw new IllegalArgumentException("Некорректная сумма: " + amount, e);
        }
    }

    public static BigDecimal normalize(BigDecimal amount) {
        if (amount == null) {
            throw new IllegalArgumentException("Сумма не может быть пустой");
        }

        return amount.setScale(SCALE, ROUNDING);
    }

    public static boolean isNegative(BigDecimal amount) {
        return amount.signum() < 0;
    }

    public static boolean isPositive(BigDecimal amount) {
        return amount.signum() > 0;
    }

    public static BigDecimal min(BigDecimal first, BigDecimal second) {
        return first.compareTo(second) <= 0 ? first : second;
    }

    /** Разность, но не меньше нуля: итоговая цена не может быть отрицательной. */
    public static BigDecimal subtractNotBelowZero(BigDecimal amount, BigDecimal subtrahend) {
        BigDecimal result = amount.subtract(subtrahend);
        return result.signum() < 0 ? ZERO : normalize(result);
    }
}
