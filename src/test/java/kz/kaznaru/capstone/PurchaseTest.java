package kz.kaznaru.capstone;

import java.math.BigDecimal;

import kz.kaznaru.capstone.domain.Money;
import static kz.kaznaru.capstone.MoneyAssertions.assertMoney;

import static org.junit.jupiter.api.Assertions.*;

import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;

import kz.kaznaru.capstone.domain.Cart;
import kz.kaznaru.capstone.domain.Course;
import kz.kaznaru.capstone.domain.Discount;
import kz.kaznaru.capstone.domain.DiscountType;
import kz.kaznaru.capstone.domain.LanguageCourse;
import kz.kaznaru.capstone.service.CartService;

class PurchaseTest {

    private CartService cartService;
    private Course firstCourse;
    private Course secondCourse;

    @BeforeEach
    void setUp() {

        cartService = new CartService(new Cart());

        firstCourse = new LanguageCourse(
                1, "English A1", "English", "Beginner",
                Money.of(25000), 40, "English course", true
        );

        secondCourse = new LanguageCourse(
                2, "English B2", "English", "Upper-Intermediate",
                Money.of(45000), 60, "English course", true
        );
    }

    @Test
    void shouldPurchaseCourse() {

        cartService.addCourse(firstCourse);

        BigDecimal paid = cartService.purchaseCourses();

        assertMoney("25000.0", paid);
        assertTrue(cartService.isPurchased(1));
        assertEquals(1,
                cartService.getPurchasedCourses().size());
    }

    @Test
    void shouldPurchaseMultipleCourses() {

        cartService.addCourse(firstCourse);
        cartService.addCourse(secondCourse);

        assertMoney("70000.0",
                cartService.purchaseCourses());

        assertEquals(2,
                cartService.getPurchasedCourses().size());

        assertTrue(cartService.isPurchased(1));
        assertTrue(cartService.isPurchased(2));
    }

    @Test
    void shouldClearCartAfterPurchase() {

        cartService.addCourse(firstCourse);

        cartService.purchaseCourses();

        assertTrue(cartService.getCourses().isEmpty());
        assertMoney("0.0", cartService.getTotalPrice());
    }

    @Test
    void shouldRejectEmptyCart() {

        assertThrows(IllegalArgumentException.class,
                cartService::purchaseCourses);

        assertTrue(
                cartService.getPurchasedCourses().isEmpty());
    }

    @Test
    void shouldRejectAlreadyPurchasedCourse() {

        cartService.addCourse(firstCourse);
        cartService.purchaseCourses();

        assertThrows(IllegalArgumentException.class,
                () -> cartService.addCourse(firstCourse));
    }

    @Test
    void shouldPurchaseWithDiscountAndCertificate() {

        cartService.addCourse(firstCourse);

        cartService.applyDiscount(
                new Discount(DiscountType.PERCENTAGE, Money.of(10)));

        cartService.applyGiftCertificate("GIFT5000");

        assertMoney("17500.0",
                cartService.purchaseCourses());

        assertTrue(cartService.isPurchased(1));
    }

    @Test
    void shouldResetDiscountAfterPurchase() {

        cartService.addCourse(firstCourse);

        cartService.applyDiscount(
                new Discount(DiscountType.FIXED, Money.of(5000)));

        cartService.purchaseCourses();

        assertNull(cartService.getDiscount());
        assertMoney("0.0",
                cartService.getDiscountAmount());
    }

    @Test
    void shouldResetCertificateAfterPurchase() {

        cartService.addCourse(firstCourse);
        cartService.applyGiftCertificate("GIFT5000");

        cartService.purchaseCourses();

        cartService.addCourse(secondCourse);

        assertMoney("0.0",
                cartService.getGiftCertificateAmount());

        assertMoney("45000.0",
                cartService.getFinalPrice());

        // FIX-03 (B6): списанный сертификат — ошибка состояния
        assertThrows(IllegalStateException.class,
                () -> cartService.applyGiftCertificate("GIFT5000"));
    }

    @Test
    void shouldKeepPreviouslyPurchasedCourses() {

        cartService.addCourse(firstCourse);
        cartService.purchaseCourses();

        cartService.addCourse(secondCourse);
        cartService.purchaseCourses();

        assertEquals(2,
                cartService.getPurchasedCourses().size());
    }

    @Test
    void shouldAllowZeroPricePurchase() {

        cartService.addCourse(firstCourse);

        cartService.applyGiftCertificate("GIFT50000");

        assertMoney("0.0",
                cartService.purchaseCourses());

        assertTrue(cartService.isPurchased(1));
        assertTrue(cartService.getCourses().isEmpty());
    }

    @Test
    void shouldProtectPurchasedCoursesList() {

        cartService.addCourse(firstCourse);
        cartService.purchaseCourses();

        assertThrows(UnsupportedOperationException.class,
                () -> cartService.getPurchasedCourses().clear());
    }

    @Test
    void shouldRejectInvalidCoursePrice() {

        // REFACTOR-01: с BigDecimal цена не может быть NaN,
        // а отсутствующая или отрицательная цена отклоняется
        // ещё при создании курса и не попадает в корзину.
        assertThrows(IllegalArgumentException.class,
                () -> new LanguageCourse(
                        3, "Invalid course", "English", "Beginner",
                        null, 40, "Test course", true
                ));

        assertThrows(IllegalArgumentException.class,
                () -> new LanguageCourse(
                        3, "Invalid course", "English", "Beginner",
                        Money.of(-1), 40, "Test course", true
                ));

        assertTrue(cartService.getPurchasedCourses().isEmpty());
        assertTrue(cartService.getCourses().isEmpty());
    }
}
