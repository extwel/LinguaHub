package kz.kaznaru.capstone.domain;

import java.math.BigDecimal;

public class FixedDiscount implements DiscountStrategy {

    @Override
    public BigDecimal calculateDiscount(BigDecimal totalPrice, BigDecimal value) {

        // REFACTOR-01: сравнение сумм через compareTo
        if (value.compareTo(totalPrice) > 0) {
            throw new IllegalArgumentException(
                    "Скидка не может превышать стоимость корзины"
            );
        }

        return Money.normalize(value);
    }
}
