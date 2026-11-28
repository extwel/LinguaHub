
package kz.kaznaru.capstone;

import kz.kaznaru.capstone.domain.Money;
import static kz.kaznaru.capstone.MoneyAssertions.assertMoney;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertFalse;
import static org.junit.jupiter.api.Assertions.assertThrows;
import static org.junit.jupiter.api.Assertions.assertTrue;
import org.junit.jupiter.api.Test;

import kz.kaznaru.capstone.domain.Cart;
import kz.kaznaru.capstone.domain.Course;
import kz.kaznaru.capstone.domain.Discount;
import kz.kaznaru.capstone.domain.DiscountType;
import kz.kaznaru.capstone.domain.LanguageCourse;
import kz.kaznaru.capstone.service.CartService;

class CartServiceTest {

    @Test
    void shouldAddCourseThroughService() {
        CartService cartService = new CartService(new Cart());

        Course course = new LanguageCourse(
                1, "English A1", "English", "A1",
                Money.of(25000), 40, "Beginner English course", true
        );

        assertTrue(cartService.addCourse(course));
        assertEquals(1, cartService.getCourses().size());
    }

    @Test
    void shouldReturnTotalPriceThroughService() {
        CartService cartService = new CartService(new Cart());

        Course firstCourse = new LanguageCourse(
                1, "English A1", "English", "A1",
                Money.of(25000), 40, "Beginner English course", true
        );

        Course secondCourse = new LanguageCourse(
                2, "English B2", "English", "B2",
                Money.of(35000), 60, "Intermediate English course", true
        );

        cartService.addCourse(firstCourse);
        cartService.addCourse(secondCourse);

        assertMoney("60000.0", cartService.getTotalPrice());
    }

    @Test
    void shouldRejectNullCart() {
        assertThrows(
                IllegalArgumentException.class,
                () -> new CartService(null)
        );
    }

    // US-04: Удаление курса через сервис
    @Test
    void shouldRemoveCourseThroughService() {
        CartService cartService = new CartService(new Cart());

        Course course = new LanguageCourse(
                1, "English A1", "English", "A1",
                Money.of(25000), 40, "Beginner English course", true
        );

        cartService.addCourse(course);

        assertTrue(cartService.removeCourse(1));
        assertTrue(cartService.getCourses().isEmpty());
        assertMoney("0.0", cartService.getTotalPrice());
    }

    // US-04: Проверка отсутствующего курса
    @Test
    void shouldReturnFalseWhenCourseDoesNotExist() {
        CartService cartService = new CartService(new Cart());

        assertFalse(cartService.removeCourse(99));
    }

    // US-07: Проверка итоговой стоимости со скидкой
    @Test
    void shouldCalculateFinalPriceWithDiscount() {
        CartService cartService = new CartService(new Cart());

        Course course = new LanguageCourse(
                1, "English A1", "English", "A1",
                Money.of(25000), 40, "Beginner English course", true
        );

        cartService.addCourse(course);

        cartService.applyDiscount(
                new Discount(DiscountType.PERCENTAGE, Money.of(10))
        );

        assertMoney("25000.0", cartService.getTotalPrice());
        assertMoney("2500.0", cartService.getDiscountAmount());
        assertMoney("22500.0", cartService.getFinalPrice());
    }

    // US-07: Проверка скидки и подарочного сертификата одновременно
    @Test
    void shouldCalculateFinalPriceWithDiscountAndGiftCertificate() {
        CartService cartService = new CartService(new Cart());

        Course course = new LanguageCourse(
                1, "English A1", "English", "A1",
                Money.of(25000), 40, "Beginner English course", true
        );

        cartService.addCourse(course);

        cartService.applyDiscount(
                new Discount(DiscountType.PERCENTAGE, Money.of(10))
        );

        cartService.applyGiftCertificate("GIFT5000");

        assertMoney("25000.0", cartService.getTotalPrice());
        assertMoney("2500.0", cartService.getDiscountAmount());
        assertMoney("5000.0", cartService.getGiftCertificateAmount());
        assertMoney("17500.0", cartService.getFinalPrice());
    }

    // US-07: Итоговая стоимость не может быть отрицательной
    @Test
    void shouldNotAllowNegativeFinalPrice() {
        CartService cartService = new CartService(new Cart());

        Course course = new LanguageCourse(
                1, "English A1", "English", "A1",
                Money.of(25000), 40, "Beginner English course", true
        );

        cartService.addCourse(course);
        cartService.applyGiftCertificate("GIFT50000");

        assertMoney("25000.0", cartService.getGiftCertificateAmount());
        assertMoney("0.0", cartService.getFinalPrice());
    }
}
