package kz.kaznaru.capstone.domain;

import java.math.BigDecimal;

public class PercentageDiscount implements DiscountStrategy {

    private static final BigDecimal HUNDRED = BigDecimal.valueOf(100);

    // REFACTOR-01: результат округляется до тиынов по правилу Money
    @Override
    public BigDecimal calculateDiscount(BigDecimal totalPrice, BigDecimal value) {
        return Money.normalize(
                totalPrice.multiply(value).divide(HUNDRED, Money.SCALE, Money.ROUNDING)
        );
    }
}
