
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

    // FIX-10: частичный зачёт уменьшает остаток, а не гасит сертификат
    @Test
    void shouldRedeemOnlyPartOfBalance() {

        GiftCertificate certificate =
                new GiftCertificate("TEST10000", Money.of(10000));

        assertMoney("10000.0", certificate.getBalance());

        certificate.redeem(Money.of(6000));

        assertFalse(certificate.isUsed());
        assertMoney("4000.0", certificate.getBalance());
        assertMoney("10000.0", certificate.getAmount());

        certificate.redeem(Money.of(4000));

        assertTrue(certificate.isUsed());
        assertMoney("0.0", certificate.getBalance());

        assertThrows(IllegalStateException.class,
                () -> certificate.redeem(Money.of(1)));
    }

    @Test
    void shouldRejectInvalidRedeemAmountAndKeepBalance() {

        GiftCertificate certificate =
                new GiftCertificate("TEST1000", Money.of(1000));

        assertThrows(IllegalArgumentException.class,
                () -> certificate.redeem(null));

        assertThrows(IllegalArgumentException.class,
                () -> certificate.redeem(Money.ZERO));

        assertThrows(IllegalArgumentException.class,
                () -> certificate.redeem(Money.of(-100)));

        assertThrows(IllegalArgumentException.class,
                () -> certificate.redeem(Money.of("1000.01")));

        assertMoney("1000.0", certificate.getBalance());
        assertFalse(certificate.isUsed());
    }

    @Test
    void shouldUseWholeRemainingBalance() {

        GiftCertificate certificate =
                new GiftCertificate("TEST1000", Money.of(1000));

        certificate.redeem(Money.of(300));
        certificate.use();

        assertTrue(certificate.isUsed());
        assertMoney("0.0", certificate.getBalance());
    }

    @Test
    void shouldNotRedeemCertificateWhenPaymentIsRejected() {

        CartService failingService = new CartService(
                new Cart(), amount -> false);

        failingService.addCourse(createSecondCourse());
        failingService.applyGiftCertificate("GIFT10000");

        assertThrows(IllegalArgumentException.class,
                failingService::purchaseCourses);

        // Сертификат по-прежнему покрывает полный номинал
        assertMoney("10000.0",
                failingService.getGiftCertificateAmount());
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

    // FIX-10: сертификат 50000 на заказ 25000 списывается
    // только на 25000, остаток можно потратить на следующий заказ.
    // Раньше сертификат после такой покупки считался использованным целиком.
    @Test
    void shouldKeepCertificateRemainderAfterZeroPricePurchase() {

        cartService.applyGiftCertificate("GIFT50000");

        assertMoney("0.0",
                cartService.purchaseCourses());

        assertTrue(cartService.isPurchased(1));

        cartService.addCourse(createSecondCourse());

        assertDoesNotThrow(
                () -> cartService.applyGiftCertificate("GIFT50000")
        );

        assertMoney("25000.0",
                cartService.getGiftCertificateAmount());

        assertMoney("20000.0",
                cartService.purchaseCourses());

        cartService.addCourse(new LanguageCourse(
                3, "English C1", "English", "Advanced",
                Money.of(30000), 60, "English course", true
        ));

        // FIX-03 (B6): полностью списанный сертификат — ошибка состояния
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
