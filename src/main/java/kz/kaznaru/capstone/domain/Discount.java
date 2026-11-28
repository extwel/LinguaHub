package kz.kaznaru.capstone.domain;

import java.math.BigDecimal;

public class Discount {

    private static final BigDecimal MAX_PERCENTAGE = BigDecimal.valueOf(100);

    private final DiscountType type;
    private final BigDecimal value;
    private final DiscountStrategy strategy;

    // REFACTOR-01: размер скидки (процент или сумма в тенге) в BigDecimal
    public Discount(DiscountType type, BigDecimal value) {

        if (type == null) {
            throw new IllegalArgumentException(
                    "Тип скидки не может быть пустым"
            );
        }

        if (value == null || !Money.isPositive(value)) {
            throw new IllegalArgumentException(
                    "Размер скидки должен быть положительным числом"
            );
        }

        if (type == DiscountType.PERCENTAGE
                && value.compareTo(MAX_PERCENTAGE) > 0) {
            throw new IllegalArgumentException(
                    "Процент скидки не может превышать 100%"
            );
        }

        this.type = type;
        this.value = Money.normalize(value);

        this.strategy = switch (type) {
            case PERCENTAGE -> new PercentageDiscount();
            case FIXED -> new FixedDiscount();
        };
    }

    public DiscountType getType() {
        return type;
    }

    public BigDecimal getValue() {
        return value;
    }

    public BigDecimal calculateDiscount(BigDecimal totalPrice) {

        if (totalPrice == null || Money.isNegative(totalPrice)) {
            throw new IllegalArgumentException(
                    "Стоимость не может быть отрицательной"
            );
        }

        return strategy.calculateDiscount(totalPrice, value);
    }
}
