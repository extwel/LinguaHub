
package kz.kaznaru.capstone;

import static kz.kaznaru.capstone.MoneyAssertions.assertMoney;

import kz.kaznaru.capstone.domain.*;
import kz.kaznaru.capstone.service.CartService;

import org.junit.jupiter.api.Test;

import static org.junit.jupiter.api.Assertions.*;

class CartCheckoutTest {

    private Course createCourse() {

        return new LanguageCourse(
                1, "English A1", "English", "A1",
                Money.of(25000), 40, "English course", true
        );
    }

    @Test
    void checkoutSummaryWithoutDiscount() {

        CartService service = new CartService(new Cart());

        service.addCourse(createCourse());

        CheckoutSummary summary = service.prepareCheckout();

        assertMoney("25000.0", summary.totalPrice());
        assertMoney("0.0", summary.discountAmount());
        assertMoney("0.0", summary.certificateAmount());
        assertMoney("25000.0", summary.finalPrice());
    }

    @Test
    void checkoutSummaryWithDiscount() {

        CartService service = new CartService(new Cart());

        service.addCourse(createCourse());

        service.applyDiscount(
                new Discount(DiscountType.PERCENTAGE, Money.of(10))
        );

        CheckoutSummary summary = service.prepareCheckout();

        assertMoney("2500.0", summary.discountAmount());
        assertMoney("22500.0", summary.finalPrice());
    }

    @Test
    void checkoutSummaryWithCertificate() {

        CartService service = new CartService(new Cart());

        service.addCourse(createCourse());
        service.applyGiftCertificate("GIFT5000");

        CheckoutSummary summary = service.prepareCheckout();

        assertMoney("5000.0", summary.certificateAmount());
        assertMoney("20000.0", summary.finalPrice());
    }

    @Test
    void checkoutWithDiscountAndCertificate() {

        CartService service = new CartService(new Cart());

        service.addCourse(createCourse());

        service.applyDiscount(
                new Discount(DiscountType.PERCENTAGE, Money.of(10))
        );

        service.applyGiftCertificate("GIFT5000");

        assertMoney(
                "17500.0",
                service.prepareCheckout().finalPrice()
        );

        assertMoney("17500.0", service.purchaseCourses());
    }

    @Test
    void checkoutRegistersPurchasedCourse() {

        CartService service = new CartService(new Cart());

        service.addCourse(createCourse());
        service.purchaseCourses();

        assertTrue(service.isPurchased(1));
        assertTrue(service.getCourses().isEmpty());
    }

    @Test
    void emptyCartCannotBePrepared() {

        CartService service = new CartService(new Cart());

        assertThrows(
                IllegalArgumentException.class,
                service::prepareCheckout
        );
    }

    @Test
    void emptyCartCannotBePurchased() {

        CartService service = new CartService(new Cart());

        assertThrows(
                IllegalArgumentException.class,
                service::purchaseCourses
        );
    }

    @Test
    void checkoutNotifiesObservers() {

        CartService service = new CartService(new Cart());

        service.addCourse(createCourse());
        service.purchaseCourses();

        assertEquals(
                1, service.getEnrollmentNotifications().size()
        );

        assertEquals(
                1, service.getEnrollmentLogs().size()
        );
    }

    @Test
    void nullCartRejected() {

        assertThrows(
                IllegalArgumentException.class,
                () -> new CartService(null)
        );
    }
}
