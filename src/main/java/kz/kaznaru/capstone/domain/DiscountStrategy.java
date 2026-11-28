package kz.kaznaru.capstone.domain;

import java.math.BigDecimal;

public interface DiscountStrategy {

    // REFACTOR-01: денежные суммы в BigDecimal
    BigDecimal calculateDiscount(BigDecimal totalPrice, BigDecimal value);
}
