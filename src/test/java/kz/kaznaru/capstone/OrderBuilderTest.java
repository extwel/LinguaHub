package kz.kaznaru.capstone;

import static kz.kaznaru.capstone.MoneyAssertions.assertMoney;
import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertThrows;
import static org.junit.jupiter.api.Assertions.assertTrue;

import java.lang.reflect.Modifier;
import java.util.List;
import java.util.Optional;

import org.junit.jupiter.api.Test;

import kz.kaznaru.capstone.domain.Cart;
import kz.kaznaru.capstone.domain.Course;
import kz.kaznaru.capstone.domain.Discount;
import kz.kaznaru.capstone.domain.DiscountType;
import kz.kaznaru.capstone.domain.GiftCertificate;
import kz.kaznaru.capstone.domain.LanguageCourse;
import kz.kaznaru.capstone.domain.Money;
import kz.kaznaru.capstone.domain.Order;
import kz.kaznaru.capstone.service.CartService;

// M5-01: паттерн Builder — пошаговое создание заказа
class OrderBuilderTest {

    private static Course course(long id, String price) {
        return new LanguageCourse(
                id, "Course " + id, "English", "Beginner",
                Money.of(price), 40, "English course", true
        );
    }

    private static Discount percent(int value) {
        return new Discount(DiscountType.PERCENTAGE, Money.of(value));
    }

    private static Discount fixed(int value) {
        return new Discount(DiscountType.FIXED, Money.of(value));
    }

    @Test
    void buildsOrderWithCoursesOnly() {

        Order order = Order.builder()
                .addCourse(course(1, "25000"))
                .addCourse(course(2, "45000"))
                .build();

        assertEquals(2, order.courses().size());
        assertMoney("70000", order.totalPrice());
        assertMoney("0", order.discountAmount());
        assertMoney("0", order.certificateAmount());
        assertMoney("70000", order.finalPrice());
        assertTrue(order.promoCode().isEmpty());
        assertTrue(order.giftCertificateCode().isEmpty());
    }

    @Test
    void buildsOrderStepByStepWithAllOptionalParts() {

        Order order = Order.builder()
                .addCourses(List.of(course(1, "25000"), course(2, "45000")))
                .promoCode("WELCOME10", percent(10))
                .giftCertificate(new GiftCertificate("GIFT5000", Money.of(5000)))
                .build();

        assertMoney("70000", order.totalPrice());
        assertMoney("7000", order.discountAmount());
        assertMoney("5000", order.certificateAmount());
        assertMoney("58000", order.finalPrice());
        assertEquals(Optional.of("WELCOME10"), order.promoCode());
        assertEquals(Optional.of("GIFT5000"), order.giftCertificateCode());
    }

    @Test
    void orderOfStepsDoesNotChangeResult() {

        GiftCertificate certificate =
                new GiftCertificate("GIFT5000", Money.of(5000));

        Order first = Order.builder()
                .addCourse(course(1, "25000"))
                .promoCode("SAVE5000", fixed(5000))
                .giftCertificate(certificate)
                .build();

        Order second = Order.builder()
                .giftCertificate(certificate)
                .promoCode("SAVE5000", fixed(5000))
                .addCourse(course(1, "25000"))
                .build();

        assertEquals(first.finalPrice(), second.finalPrice());
        assertMoney("15000", second.finalPrice());
    }

    @Test
    void discountWithoutPromoCode() {

        Order order = Order.builder()
                .addCourse(course(1, "25000"))
                .discount(percent(20))
                .build();

        assertMoney("5000", order.discountAmount());
        assertTrue(order.promoCode().isEmpty());
    }

    @Test
    void fixedDiscountIsLimitedByOrderTotal() {

        Order order = Order.builder()
                .addCourse(course(1, "3000"))
                .discount(fixed(5000))
                .build();

        assertMoney("3000", order.discountAmount());
        assertMoney("0", order.finalPrice());
    }

    @Test
    void certificateIsLimitedByDiscountedTotalAndPriceNeverNegative() {

        Order order = Order.builder()
                .addCourse(course(1, "25000"))
                .promoCode("WELCOME10", percent(10))
                .giftCertificate(new GiftCertificate("GIFT50000", Money.of(50000)))
                .build();

        assertMoney("2500", order.discountAmount());
        assertMoney("22500", order.certificateAmount());
        assertMoney("0", order.finalPrice());
    }

    @Test
    void buildRequiresAtLeastOneCourse() {

        IllegalStateException exception = assertThrows(
                IllegalStateException.class,
                () -> Order.builder().discount(percent(10)).build());

        assertEquals("Заказ должен содержать хотя бы один курс",
                exception.getMessage());
    }

    @Test
    void rejectsInvalidParts() {

        Order.Builder builder = Order.builder().addCourse(course(1, "25000"));

        assertThrows(IllegalArgumentException.class,
                () -> builder.addCourse(null));

        assertThrows(IllegalArgumentException.class,
                () -> builder.addCourse(course(1, "25000")));

        assertThrows(IllegalArgumentException.class,
                () -> builder.addCourses(null));

        assertThrows(IllegalArgumentException.class,
                () -> builder.promoCode(" ", percent(10)));

        assertThrows(IllegalArgumentException.class,
                () -> builder.promoCode("WELCOME10", null));
    }

    @Test
    void rejectsUsedGiftCertificate() {

        GiftCertificate used =
                new GiftCertificate("USED1000", Money.of(1000));
        used.use();

        Order.Builder builder = Order.builder()
                .addCourse(course(1, "25000"))
                .giftCertificate(used);

        assertThrows(IllegalStateException.class, builder::build);
    }

    // FIX-10: частично использованный сертификат зачитывается по остатку
    @Test
    void usesRemainingBalanceOfPartiallyRedeemedCertificate() {

        GiftCertificate certificate =
                new GiftCertificate("GIFT5000", Money.of(5000));
        certificate.redeem(Money.of(3000));

        Order order = Order.builder()
                .addCourse(course(1, "25000"))
                .giftCertificate(certificate)
                .build();

        assertMoney("2000", order.certificateAmount());
        assertMoney("23000", order.finalPrice());
    }

    @Test
    void builtOrderIsImmutable() {

        Order.Builder builder = Order.builder().addCourse(course(1, "25000"));

        Order order = builder.build();

        // Изменение builder после build() не влияет на созданный заказ
        builder.addCourse(course(2, "45000"));

        assertEquals(1, order.courses().size());
        assertMoney("25000", order.totalPrice());

        assertThrows(UnsupportedOperationException.class,
                () -> order.courses().add(course(3, "30000")));
    }

    @Test
    void orderCanBeCreatedOnlyThroughBuilder() {

        boolean hasPublicConstructor = java.util.Arrays.stream(
                        Order.class.getDeclaredConstructors())
                .anyMatch(constructor ->
                        Modifier.isPublic(constructor.getModifiers()));

        assertTrue(!hasPublicConstructor);
        assertTrue(Modifier.isFinal(Order.class.getModifiers()));
    }

    @Test
    void cartServicePreparesOrderThroughBuilder() {

        CartService cartService = new CartService(new Cart());
        cartService.addCourse(course(1, "25000"));
        cartService.applyPromoCode("WELCOME10");
        cartService.applyGiftCertificate("GIFT5000");

        Order order = cartService.prepareCheckout();

        assertEquals(1, order.courses().size());
        assertEquals(Optional.of("WELCOME10"), order.promoCode());
        assertEquals(Optional.of("GIFT5000"), order.giftCertificateCode());
        assertMoney("25000", order.totalPrice());
        assertMoney("2500", order.discountAmount());
        assertMoney("5000", order.certificateAmount());
        assertMoney("17500", order.finalPrice());

        // Суммы корзины совпадают с суммами собранного заказа
        assertEquals(order.finalPrice(), cartService.getFinalPrice());
        assertEquals(order.discountAmount(), cartService.getDiscountAmount());
        assertEquals(order.certificateAmount(), cartService.getGiftCertificateAmount());
    }

    @Test
    void emptyCartHasZeroAmounts() {

        CartService cartService = new CartService(new Cart());

        assertMoney("0", cartService.getFinalPrice());
        assertMoney("0", cartService.getDiscountAmount());
        assertMoney("0", cartService.getGiftCertificateAmount());
        assertThrows(IllegalArgumentException.class, cartService::prepareCheckout);
    }
}
