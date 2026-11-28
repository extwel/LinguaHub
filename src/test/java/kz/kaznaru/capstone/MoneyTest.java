package kz.kaznaru.capstone;

import static kz.kaznaru.capstone.MoneyAssertions.assertMoney;
import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertFalse;
import static org.junit.jupiter.api.Assertions.assertNotEquals;
import static org.junit.jupiter.api.Assertions.assertThrows;
import static org.junit.jupiter.api.Assertions.assertTrue;

import java.math.BigDecimal;

import org.junit.jupiter.api.Test;

import kz.kaznaru.capstone.domain.Cart;
import kz.kaznaru.capstone.domain.Discount;
import kz.kaznaru.capstone.domain.DiscountType;
import kz.kaznaru.capstone.domain.LanguageCourseFactory;
import kz.kaznaru.capstone.domain.Money;

// REFACTOR-01: денежные суммы в BigDecimal
class MoneyTest {

    @Test
    void doubleLosesPrecisionButMoneyDoesNot() {

        // Причина рефакторинга: double не хранит 0.1 и 0.2 точно
        assertNotEquals(0.3, 0.1 + 0.2);

        assertMoney("0.30", Money.of("0.1").add(Money.of("0.2")));
    }

    @Test
    void cartTotalIsExact() {

        Cart cart = new Cart();
        LanguageCourseFactory factory = new LanguageCourseFactory();

        cart.addCourse(factory.createCourse(1, "A", "English", "A1",
                Money.of("0.10"), 1, "Course A", true));
        cart.addCourse(factory.createCourse(2, "B", "English", "A1",
                Money.of("0.20"), 1, "Course B", true));

        assertMoney("0.30", cart.getTotalPrice());
    }

    @Test
    void normalizesToTwoDecimalPlacesWithHalfUp() {

        assertEquals(2, Money.of(25000).scale());
        assertEquals(new BigDecimal("25000.00"), Money.of(25000));

        assertEquals(new BigDecimal("1.01"), Money.of("1.005"));
        assertEquals(new BigDecimal("1.00"), Money.of("1.004"));
        assertEquals(new BigDecimal("-1.01"), Money.of("-1.005"));
    }

    @Test
    void zeroHasMoneyScale() {

        assertEquals(new BigDecimal("0.00"), Money.ZERO);
    }

    @Test
    void parsesTrimmedText() {

        assertEquals(new BigDecimal("25000.00"), Money.of(" 25000.0 "));
    }

    @Test
    void rejectsInvalidAmounts() {

        assertThrows(IllegalArgumentException.class, () -> Money.of(null));
        assertThrows(IllegalArgumentException.class, () -> Money.of(" "));
        assertThrows(IllegalArgumentException.class, () -> Money.of("abc"));
        assertThrows(IllegalArgumentException.class, () -> Money.normalize(null));
    }

    @Test
    void comparesAmountsByValueNotScale() {

        // equals учитывает масштаб, поэтому суммы сравниваются через compareTo
        assertNotEquals(new BigDecimal("10.0"), new BigDecimal("10.00"));

        assertEquals(new BigDecimal("10.0"),
                Money.min(new BigDecimal("10.0"), new BigDecimal("10.00")));

        assertTrue(Money.isPositive(Money.of("0.01")));
        assertFalse(Money.isPositive(Money.ZERO));
        assertTrue(Money.isNegative(Money.of("-0.01")));
        assertFalse(Money.isNegative(Money.ZERO));
    }

    @Test
    void subtractionNeverGoesBelowZero() {

        assertMoney("0", Money.subtractNotBelowZero(Money.of(100), Money.of(150)));
        assertMoney("50", Money.subtractNotBelowZero(Money.of(150), Money.of(100)));
    }

    @Test
    void percentageDiscountIsRoundedHalfUp() {

        Discount discount = new Discount(DiscountType.PERCENTAGE, Money.of(15));

        // 15% от 333.33 = 49.9995 -> 50.00
        assertMoney("50.00", discount.calculateDiscount(Money.of("333.33")));

        // 10% от 0.05 = 0.005 -> 0.01
        assertMoney("0.01",
                new Discount(DiscountType.PERCENTAGE, Money.of(10))
                        .calculateDiscount(Money.of("0.05")));
    }
}
