
package kz.kaznaru.capstone;

import kz.kaznaru.capstone.domain.Money;
import static kz.kaznaru.capstone.MoneyAssertions.assertMoney;

import static org.junit.jupiter.api.Assertions.*;

import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;

import kz.kaznaru.capstone.domain.Cart;
import kz.kaznaru.capstone.domain.Course;
import kz.kaznaru.capstone.domain.Discount;
import kz.kaznaru.capstone.domain.DiscountType;
import kz.kaznaru.capstone.domain.GiftCertificate;
import kz.kaznaru.capstone.domain.LanguageCourse;
import kz.kaznaru.capstone.domain.PaymentAdapter;
import kz.kaznaru.capstone.domain.LegacyPaymentSystem;
import kz.kaznaru.capstone.service.CartService;

class GiftCertificateTest {

    private CartService cartService;

    private Course createFirstCourse() {

        return new LanguageCourse(
                1, "English A1", "English", "Beginner",
                Money.of(25000), 40, "English course", true
        );
    }

    private Course createSecondCourse() {

        return new LanguageCourse(
                2, "English B2", "English", "Upper-Intermediate",
                Money.of(45000), 60, "English course", true
        );
    }

    @BeforeEach
    void setUp() {

        cartService = new CartService(new Cart());

        cartService.addCourse(createFirstCourse());
    }

    @Test
    void shouldCreateCertificate() {

        GiftCertificate certificate =
                new GiftCertificate("TEST1000", Money.of(1000));

        assertEquals("TEST1000", certificate.getCode());

        assertMoney("1000.0", certificate.getAmount());

        assertFalse(certificate.isUsed());
    }

    @Test
    void shouldRejectInvalidCertificateData() {

        assertThrows(IllegalArgumentException.class,
                () -> new GiftCertificate("", Money.of(1000)));

        assertThrows(IllegalArgumentException.class,
                () -> new GiftCertificate("TEST", Money.of(-1000)));
    }

    @Test
    void shouldMarkCertificateAsUsed() {

        GiftCertificate certificate =
                new GiftCertificate("TEST1000", Money.of(1000));

        certificate.use();

        assertTrue(certificate.isUsed());

        // FIX-03 (B6): повторное использование — ошибка состояния
        IllegalStateException exception =
                assertThrows(IllegalStateException.class,
                        certificate::use);

        assertEquals("Сертификат уже использован",
                exception.getMessage());

        assertTrue(certificate.isUsed());
    }

    @Test
    void shouldApplyValidCertificate() {

        cartService.applyGiftCertificate("GIFT5000");

        assertMoney("5000.0",
                cartService.getGiftCertificateAmount());

        assertMoney("20000.0",
                cartService.getFinalPrice());
    }

    @Test
    void shouldRejectInvalidCertificate() {

        assertThrows(IllegalArgumentException.class,
                () -> cartService.applyGiftCertificate("INVALID"));

        assertMoney("25000.0",
                cartService.getFinalPrice());
    }

    @Test
    void shouldRejectUsedCertificate() {

        // FIX-03 (B6): код существует, но сертификат уже использован
        assertThrows(IllegalStateException.class,
                () -> cartService.applyGiftCertificate("USED1000"));

        assertMoney("0.0",
                cartService.getGiftCertificateAmount());

        assertMoney("25000.0",
                cartService.getFinalPrice());
    }

    @Test
    void shouldKeepIllegalArgumentForInvalidCertificateInput() {

        // FIX-03 (B6): ошибки входных данных остаются IllegalArgumentException
        assertThrows(IllegalArgumentException.class,
                () -> cartService.applyGiftCertificate(""));

        assertThrows(IllegalArgumentException.class,
                () -> cartService.applyGiftCertificate("INVALID"));

        CartService emptyCartService = new CartService(new Cart());

        assertThrows(IllegalArgumentException.class,
                () -> emptyCartService.applyGiftCertificate("GIFT5000"));
    }

    @Test
    void shouldNotApplyCertificateTwice() {

        cartService.applyGiftCertificate("GIFT5000");

        assertThrows(IllegalArgumentException.class,
                () -> cartService.applyGiftCertificate("GIFT5000"));

        assertMoney("20000.0",
                cartService.getFinalPrice());
    }

    @Test
    void shouldNotAllowNegativeFinalPrice() {

        cartService.applyGiftCertificate("GIFT50000");

        assertMoney("0.0",
                cartService.getFinalPrice());

        assertMoney("25000.0",
                cartService.getGiftCertificateAmount());
    }

    @Test
    void shouldWorkTogetherWithDiscount() {

        cartService.applyDiscount(
                new Discount(DiscountType.PERCENTAGE, Money.of(10)));

        cartService.applyGiftCertificate("GIFT5000");

        assertMoney("2500.0",
                cartService.getDiscountAmount());

        assertMoney("17500.0",
                cartService.getFinalPrice());
    }

    @Test
    void shouldRejectCertificateForEmptyCart() {

        CartService emptyCartService =
                new CartService(new Cart());

        assertThrows(IllegalArgumentException.class,
                () -> emptyCartService.applyGiftCertificate("GIFT5000"));
    }

    @Test
    void shouldRejectEmptyCode() {

        assertThrows(IllegalArgumentException.class,
                () -> cartService.applyGiftCertificate(""));

        assertThrows(IllegalArgumentException.class,
                () -> cartService.applyGiftCertificate(null));
    }

    @Test
    void shouldRecalculatePriceAfterCourseRemoval() {

        cartService.applyGiftCertificate("GIFT5000");

        cartService.removeCourse(1);

        assertMoney("0.0",
                cartService.getFinalPrice());
    }

    @Test
    void shouldRecalculatePriceAfterDiscountRemoval() {

        cartService.applyDiscount(
                new Discount(DiscountType.FIXED, Money.of(5000)));

        cartService.applyGiftCertificate("GIFT5000");

        assertMoney("15000.0",
                cartService.getFinalPrice());

        cartService.removeDiscount();

        assertMoney("20000.0",
                cartService.getFinalPrice());
    }

    @Test
    void shouldRejectSecondCertificate() {

        cartService.applyGiftCertificate("GIFT5000");

        assertThrows(IllegalArgumentException.class,
                () -> cartService.applyGiftCertificate("GIFT10000"));
    }

    @Test
    void shouldLimitFixedDiscountAfterCourseRemoval() {

        cartService.applyDiscount(
                new Discount(DiscountType.FIXED, Money.of(5000)));

        cartService.removeCourse(1);

        assertMoney("0.0",
                cartService.getDiscountAmount());

        assertMoney("0.0",
                cartService.getFinalPrice());
    }

    // FIX-01: новые регрессионные тесты

    @Test
    void shouldNotConsumeCertificateBeforePurchase() {

        cartService.applyGiftCertificate("GIFT5000");

        // Удаляем курс до покупки
        cartService.removeCourse(1);

        // Добавляем курс заново
        cartService.addCourse(createFirstCourse());

        // Сертификат должен оставаться доступным
        assertDoesNotThrow(
                () -> cartService.applyGiftCertificate("GIFT5000")
        );

        assertMoney("20000.0",
                cartService.getFinalPrice());
    }

    @Test
    void shouldNotConsumeCertificateAfterCheckoutPreview() {

        cartService.applyGiftCertificate("GIFT5000");

        // Предварительное подтверждение заказа
        cartService.prepareCheckout();

        // Пользователь не подтверждает покупку
        assertFalse(cartService.isPurchased(1));

        cartService.removeCourse(1);

        cartService.addCourse(createFirstCourse());

        assertDoesNotThrow(
                () -> cartService.applyGiftCertificate("GIFT5000")
        );

        assertMoney("5000.0",
                cartService.getGiftCertificateAmount());
    }

    @Test
    void shouldConsumeCertificateAfterSuccessfulPurchase() {

        cartService.applyGiftCertificate("GIFT5000");

        assertMoney("20000.0",
                cartService.purchaseCourses());

        assertTrue(cartService.isPurchased(1));

        cartService.addCourse(createSecondCourse());

        // FIX-03 (B6): списанный сертификат — ошибка состояния
        IllegalStateException exception =
                assertThrows(
                        IllegalStateException.class,
                        () -> cartService.applyGiftCertificate("GIFT5000")
                );

        assertEquals(
                "Сертификат уже использован",
                exception.getMessage()
        );
    }

    @Test
    void shouldNotConsumeCertificateAfterFailedPayment() {

        CartService failingService = new CartService(
                new Cart(),
                new PaymentAdapter(
                        new LegacyPaymentSystem(false)
                )
        );

        failingService.addCourse(createFirstCourse());

        failingService.applyGiftCertificate("GIFT5000");

        assertThrows(
                IllegalArgumentException.class,
                failingService::purchaseCourses
        );

        assertFalse(failingService.isPurchased(1));

        assertEquals(1,
                failingService.getCourses().size());

        assertMoney("5000.0",
                failingService.getGiftCertificateAmount());

        // Отменяем неуспешный заказ
        failingService.removeCourse(1);

        failingService.addCourse(createFirstCourse());

        // Сертификат не должен быть списан
        assertDoesNotThrow(
                () -> failingService.applyGiftCertificate("GIFT5000")
        );
    }

    @Test
    void shouldConsumeCertificateForZeroPricePurchase() {

        cartService.applyGiftCertificate("GIFT50000");

        assertMoney("0.0",
                cartService.purchaseCourses());

        assertTrue(cartService.isPurchased(1));

        cartService.addCourse(createSecondCourse());

        // FIX-03 (B6): списанный сертификат — ошибка состояния
        IllegalStateException exception = assertThrows(
                IllegalStateException.class,
                () -> cartService.applyGiftCertificate("GIFT50000")
        );

        assertEquals("Сертификат уже использован",
                exception.getMessage());
    }

    @Test
    void shouldNotConsumeCertificateWhenDiscountCoversOrder() {

        cartService.applyGiftCertificate("GIFT5000");

        cartService.applyDiscount(
                new Discount(
                        DiscountType.PERCENTAGE,
                        Money.of(100)
                )
        );

        assertMoney("0.0",
                cartService.getGiftCertificateAmount());

        assertMoney("0.0",
                cartService.purchaseCourses());

        assertTrue(cartService.isPurchased(1));

        cartService.addCourse(createSecondCourse());

        // Сертификат не участвовал в оплате,
        // поэтому его можно использовать снова
        assertDoesNotThrow(
                () -> cartService.applyGiftCertificate("GIFT5000")
        );

        assertMoney("40000.0",
                cartService.getFinalPrice());
    }

    @Test
    void shouldNotConsumeCertificateAfterEmptyCartPurchase() {

        cartService.applyGiftCertificate("GIFT5000");

        cartService.removeCourse(1);

        assertThrows(
                IllegalArgumentException.class,
                cartService::purchaseCourses
        );

        cartService.addCourse(createFirstCourse());

        assertDoesNotThrow(
                () -> cartService.applyGiftCertificate("GIFT5000")
        );
    }
}
