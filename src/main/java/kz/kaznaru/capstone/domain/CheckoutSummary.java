package kz.kaznaru.capstone.domain;

import java.math.BigDecimal;

// REFACTOR-01: суммы заказа в BigDecimal
public record CheckoutSummary(
        BigDecimal totalPrice,
        BigDecimal discountAmount,
        BigDecimal certificateAmount,
        BigDecimal finalPrice
) {
}
