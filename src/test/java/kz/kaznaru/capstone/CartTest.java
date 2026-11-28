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
import kz.kaznaru.capstone.domain.LanguageCourse;

class CartTest {

    @Test
    void shouldAddCourseToCart() {
        Cart cart = new Cart();

        Course course = new LanguageCourse(
                1, "English A1", "English", "A1",
                Money.of(25000), 40, "Beginner English course", true
        );

        assertTrue(cart.addCourse(course));
        assertEquals(1, cart.getCourses().size());
    }

    @Test
    void shouldNotAddDuplicateCourse() {
        Cart cart = new Cart();

        Course course = new LanguageCourse(
                1, "English A1", "English", "A1",
                Money.of(25000), 40, "Beginner English course", true
        );

        assertTrue(cart.addCourse(course));
        assertFalse(cart.addCourse(course));

        assertEquals(1, cart.getCourses().size());
    }

    @Test
    void shouldCalculateTotalPrice() {
        Cart cart = new Cart();

        Course firstCourse = new LanguageCourse(
                1, "English A1", "English", "A1",
                Money.of(25000), 40, "Beginner English course", true
        );

        Course secondCourse = new LanguageCourse(
                2, "English B2", "English", "B2",
                Money.of(35000), 60, "Intermediate English course", true
        );

        cart.addCourse(firstCourse);
        cart.addCourse(secondCourse);

        assertMoney("60000.0", cart.getTotalPrice());
    }

    @Test
    void shouldNotAddUnavailableCourse() {
        Cart cart = new Cart();

        Course course = new LanguageCourse(
                1, "English A1", "English", "A1",
                Money.of(25000), 40, "Beginner English course", false
        );

        assertThrows(
                IllegalArgumentException.class,
                () -> cart.addCourse(course)
        );

        assertEquals(0, cart.getCourses().size());
    }

    // US-04: Проверка удаления курса
    @Test
    void shouldRemoveCourseFromCart() {
        Cart cart = new Cart();

        Course course = new LanguageCourse(
                1, "English A1", "English", "A1",
                Money.of(25000), 40, "Beginner English course", true
        );

        cart.addCourse(course);

        assertTrue(cart.removeCourse(1));
        assertTrue(cart.getCourses().isEmpty());
        assertMoney("0.0", cart.getTotalPrice());
    }

    // US-04: Удаление несуществующего курса
    @Test
    void shouldNotRemoveNonExistingCourse() {
        Cart cart = new Cart();

        Course course = new LanguageCourse(
                1, "English A1", "English", "A1",
                Money.of(25000), 40, "Beginner English course", true
        );

        cart.addCourse(course);

        assertFalse(cart.removeCourse(99));
        assertEquals(1, cart.getCourses().size());
        assertMoney("25000.0", cart.getTotalPrice());
    }

    // US-04: Пересчёт стоимости после удаления
    @Test
    void shouldRecalculateTotalPriceAfterRemoval() {
        Cart cart = new Cart();

        Course firstCourse = new LanguageCourse(
                1, "English A1", "English", "A1",
                Money.of(25000), 40, "Beginner English course", true
        );

        Course secondCourse = new LanguageCourse(
                2, "English B2", "English", "B2",
                Money.of(45000), 60, "Intermediate English course", true
        );

        cart.addCourse(firstCourse);
        cart.addCourse(secondCourse);

        assertMoney("70000.0", cart.getTotalPrice());

        assertTrue(cart.removeCourse(1));

        assertMoney("45000.0", cart.getTotalPrice());
        assertEquals(1, cart.getCourses().size());
        assertEquals(2L, cart.getCourses().get(0).getId());
    }
}
