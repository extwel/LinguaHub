package kz.kaznaru.capstone;

import static kz.kaznaru.capstone.MoneyAssertions.assertMoney;
import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertNull;
import static org.junit.jupiter.api.Assertions.assertThrows;
import static org.junit.jupiter.api.Assertions.assertTrue;

import java.lang.reflect.Method;
import java.util.Arrays;
import java.util.List;
import java.util.Optional;

import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;

import kz.kaznaru.capstone.domain.Cart;
import kz.kaznaru.capstone.domain.Course;
import kz.kaznaru.capstone.domain.Discount;
import kz.kaznaru.capstone.domain.DiscountType;
import kz.kaznaru.capstone.domain.LanguageCourse;
import kz.kaznaru.capstone.domain.Money;
import kz.kaznaru.capstone.service.CartService;

// FIX-05: скидка применяется только по промокоду
class PromoCodeTest {

    private CartService cartService;

    private Course course(long id, String price) {
        return new LanguageCourse(
                id, "English A1", "English", "Beginner",
                Money.of(price), 40, "English course", true
        );
    }

    @BeforeEach
    void setUp() {
        cartService = new CartService(new Cart());
        cartService.addCourse(course(1, "25000"));
    }

    @Test
    void appliesPercentagePromoCode() {

        cartService.applyPromoCode("WELCOME10");

        assertEquals(DiscountType.PERCENTAGE, cartService.getDiscount().getType());
        assertMoney("2500", cartService.getDiscountAmount());
        assertMoney("22500", cartService.getFinalPrice());
        assertEquals(Optional.of("WELCOME10"), cartService.getAppliedPromoCode());
    }

    @Test
    void appliesSecondPercentagePromoCode() {

        cartService.applyPromoCode("STUDENT15");

        assertMoney("3750", cartService.getDiscountAmount());
        assertMoney("21250", cartService.getFinalPrice());
    }

    @Test
    void appliesFixedPromoCode() {

        cartService.applyPromoCode("SAVE5000");

        assertEquals(DiscountType.FIXED, cartService.getDiscount().getType());
        assertMoney("5000", cartService.getDiscountAmount());
        assertMoney("20000", cartService.getFinalPrice());
    }

    @Test
    void promoCodeIgnoresCaseAndSurroundingSpaces() {

        cartService.applyPromoCode("  welcome10 ");

        assertEquals(Optional.of("WELCOME10"), cartService.getAppliedPromoCode());
        assertMoney("2500", cartService.getDiscountAmount());
    }

    @Test
    void rejectsUnknownPromoCodeWithoutChangingDiscount() {

        IllegalArgumentException exception = assertThrows(
                IllegalArgumentException.class,
                () -> cartService.applyPromoCode("FREE100"));

        assertEquals("Недействительный промокод", exception.getMessage());
        assertNull(cartService.getDiscount());
        assertTrue(cartService.getAppliedPromoCode().isEmpty());
        assertMoney("25000", cartService.getFinalPrice());
    }

    @Test
    void rejectsArbitraryDiscountValueAsPromoCode() {

        // Клиент не может задать скидку числом, как раньше в меню 4
        assertThrows(IllegalArgumentException.class,
                () -> cartService.applyPromoCode("90"));

        assertMoney("0", cartService.getDiscountAmount());
    }

    @Test
    void rejectsBlankPromoCode() {

        assertThrows(IllegalArgumentException.class,
                () -> cartService.applyPromoCode(null));

        assertThrows(IllegalArgumentException.class,
                () -> cartService.applyPromoCode("   "));
    }

    @Test
    void rejectsPromoCodeForEmptyCart() {

        CartService emptyCart = new CartService(new Cart());

        IllegalArgumentException exception = assertThrows(
                IllegalArgumentException.class,
                () -> emptyCart.applyPromoCode("WELCOME10"));

        assertEquals("Корзина пуста", exception.getMessage());
    }

    @Test
    void rejectsFixedPromoCodeLargerThanCartAndKeepsPreviousDiscount() {

        CartService cheapCart = new CartService(new Cart());
        cheapCart.addCourse(course(2, "3000"));
        cheapCart.applyPromoCode("WELCOME10");

        assertThrows(IllegalArgumentException.class,
                () -> cheapCart.applyPromoCode("SAVE5000"));

        assertEquals(Optional.of("WELCOME10"), cheapCart.getAppliedPromoCode());
        assertMoney("300", cheapCart.getDiscountAmount());
    }

    // FIX-12: раньше публичный applyDiscount(Discount) позволял
    // любому коду, кроме консоли, задать произвольную скидку.
    // Теперь скидку можно получить только через промокод.
    @Test
    void cartServiceHasNoPublicMethodAcceptingArbitraryDiscount() {

        List<String> methods = Arrays.stream(CartService.class.getMethods())
                .filter(method -> Arrays.asList(method.getParameterTypes())
                        .contains(Discount.class))
                .map(Method::getName)
                .toList();

        assertEquals(List.of(), methods);
    }

    @Test
    void newPromoCodeReplacesPrevious() {

        cartService.applyPromoCode("WELCOME10");
        cartService.applyPromoCode("SAVE5000");

        assertEquals(Optional.of("SAVE5000"), cartService.getAppliedPromoCode());
        assertMoney("5000", cartService.getDiscountAmount());
    }

    @Test
    void removeDiscountClearsPromoCode() {

        cartService.applyPromoCode("WELCOME10");
        cartService.removeDiscount();

        assertNull(cartService.getDiscount());
        assertTrue(cartService.getAppliedPromoCode().isEmpty());
        assertMoney("25000", cartService.getFinalPrice());
    }

    @Test
    void purchaseUsesPromoCodeDiscountAndClearsIt() {

        cartService.applyPromoCode("WELCOME10");

        assertMoney("22500", cartService.purchaseCourses());
        assertTrue(cartService.getAppliedPromoCode().isEmpty());
        assertNull(cartService.getDiscount());
    }

    @Test
    void promoCodeWorksWithGiftCertificate() {

        cartService.applyPromoCode("SAVE5000");
        cartService.applyGiftCertificate("GIFT5000");

        assertMoney("15000", cartService.getFinalPrice());
    }
}
