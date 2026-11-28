package kz.kaznaru.capstone;

import static kz.kaznaru.capstone.MoneyAssertions.assertMoney;

import kz.kaznaru.capstone.domain.*;
import org.junit.jupiter.api.Test;

import static org.junit.jupiter.api.Assertions.*;

class DiscountStrategyTest {

    @Test
    void percentageDiscountWorks() {

        DiscountStrategy strategy = new PercentageDiscount();

        assertMoney(
                "5000.0",
                strategy.calculateDiscount(Money.of(50000), Money.of(10))
        );
    }

    @Test
    void fixedDiscountWorks() {

        DiscountStrategy strategy = new FixedDiscount();

        assertMoney(
                "7000.0",
                strategy.calculateDiscount(Money.of(50000), Money.of(7000))
        );
    }

    @Test
    void fullPercentageDiscountWorks() {

        Discount discount = new Discount(
                DiscountType.PERCENTAGE, Money.of(100)
        );

        assertMoney(
                "50000.0",
                discount.calculateDiscount(Money.of(50000))
        );
    }

    @Test
    void excessiveFixedDiscountRejected() {

        DiscountStrategy strategy = new FixedDiscount();

        assertThrows(
                IllegalArgumentException.class,
                () -> strategy.calculateDiscount(Money.of(5000), Money.of(10000))
        );
    }

    @Test
    void percentageStrategyIntegration() {

        Discount discount = new Discount(
                DiscountType.PERCENTAGE, Money.of(20)
        );

        assertMoney(
                "10000.0",
                discount.calculateDiscount(Money.of(50000))
        );
    }

    @Test
    void fixedStrategyIntegration() {

        Discount discount = new Discount(
                DiscountType.FIXED, Money.of(5000)
        );

        assertMoney(
                "5000.0",
                discount.calculateDiscount(Money.of(50000))
        );
    }
}
