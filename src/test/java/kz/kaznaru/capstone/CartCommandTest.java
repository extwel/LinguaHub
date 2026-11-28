package kz.kaznaru.capstone;

import static kz.kaznaru.capstone.MoneyAssertions.assertMoney;
import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertFalse;
import static org.junit.jupiter.api.Assertions.assertNull;
import static org.junit.jupiter.api.Assertions.assertThrows;
import static org.junit.jupiter.api.Assertions.assertTrue;

import java.util.List;
import java.util.Optional;

import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;

import kz.kaznaru.capstone.domain.Cart;
import kz.kaznaru.capstone.domain.Course;
import kz.kaznaru.capstone.domain.LanguageCourse;
import kz.kaznaru.capstone.domain.Money;
import kz.kaznaru.capstone.service.AddCourseCommand;
import kz.kaznaru.capstone.service.ApplyPromoCodeCommand;
import kz.kaznaru.capstone.service.CartCommandHistory;
import kz.kaznaru.capstone.service.CartService;
import kz.kaznaru.capstone.service.RemoveCourseCommand;
import kz.kaznaru.capstone.service.RemoveDiscountCommand;

// M5-02: паттерн Command — отмена действий корзины
class CartCommandTest {

    private CartService cartService;
    private CartCommandHistory history;

    private final Course englishA1 = course(1, "English A1", "25000");
    private final Course englishB2 = course(2, "English B2", "45000");

    private static Course course(long id, String title, String price) {
        return new LanguageCourse(
                id, title, "English", "Beginner",
                Money.of(price), 40, "English course", true
        );
    }

    private List<Long> courseIds() {
        return cartService.getCourses().stream()
                .map(Course::getId)
                .toList();
    }

    @BeforeEach
    void setUp() {
        cartService = new CartService(new Cart());
        history = new CartCommandHistory();
    }

    @Test
    void addCourseCanBeUndone() {

        assertTrue(history.execute(new AddCourseCommand(cartService, englishA1)));
        assertEquals(List.of(1L), courseIds());

        assertEquals(Optional.of("добавление курса «English A1»"), history.undo());
        assertTrue(cartService.getCourses().isEmpty());
        assertFalse(history.canUndo());
    }

    @Test
    void unchangedActionIsNotRecorded() {

        history.execute(new AddCourseCommand(cartService, englishA1));

        // Повторное добавление не меняет корзину
        assertFalse(history.execute(new AddCourseCommand(cartService, englishA1)));

        // Удаление отсутствующего курса не меняет корзину
        assertFalse(history.execute(new RemoveCourseCommand(cartService, 99)));

        // Отмена скидки, когда скидки нет
        assertFalse(history.execute(new RemoveDiscountCommand(cartService)));

        assertEquals(1, history.size());
    }

    @Test
    void removeCourseCanBeUndone() {

        cartService.addCourse(englishA1);
        cartService.addCourse(englishB2);

        assertTrue(history.execute(new RemoveCourseCommand(cartService, 1)));
        assertEquals(List.of(2L), courseIds());

        assertEquals(Optional.of("удаление курса «English A1»"), history.undo());
        assertTrue(courseIds().containsAll(List.of(1L, 2L)));
        assertMoney("70000", cartService.getTotalPrice());
    }

    @Test
    void undoRemovingLastCourseRestoresGiftCertificate() {

        cartService.addCourse(englishA1);
        cartService.applyGiftCertificate("GIFT5000");

        // FIX-01: удаление последнего курса отвязывает сертификат без списания
        history.execute(new RemoveCourseCommand(cartService, 1));
        assertMoney("0", cartService.getGiftCertificateAmount());

        history.undo();

        assertMoney("5000", cartService.getGiftCertificateAmount());
        assertMoney("20000", cartService.getFinalPrice());
    }

    @Test
    void applyPromoCodeCanBeUndone() {

        cartService.addCourse(englishA1);

        history.execute(new ApplyPromoCodeCommand(cartService, "welcome10"));
        assertMoney("22500", cartService.getFinalPrice());

        assertEquals(Optional.of("применение промокода WELCOME10"), history.undo());
        assertNull(cartService.getDiscount());
        assertTrue(cartService.getAppliedPromoCode().isEmpty());
        assertMoney("25000", cartService.getFinalPrice());
    }

    @Test
    void undoPromoCodeRestoresPreviousPromoCode() {

        cartService.addCourse(englishA1);

        history.execute(new ApplyPromoCodeCommand(cartService, "WELCOME10"));
        history.execute(new ApplyPromoCodeCommand(cartService, "SAVE5000"));
        assertMoney("20000", cartService.getFinalPrice());

        history.undo();

        assertEquals(Optional.of("WELCOME10"), cartService.getAppliedPromoCode());
        assertMoney("22500", cartService.getFinalPrice());
    }

    @Test
    void invalidPromoCodeIsNotRecorded() {

        cartService.addCourse(englishA1);

        assertThrows(IllegalArgumentException.class,
                () -> history.execute(new ApplyPromoCodeCommand(cartService, "FREE100")));

        assertFalse(history.canUndo());
    }

    @Test
    void removeDiscountCanBeUndone() {

        cartService.addCourse(englishA1);
        history.execute(new ApplyPromoCodeCommand(cartService, "STUDENT15"));

        assertTrue(history.execute(new RemoveDiscountCommand(cartService)));
        assertMoney("25000", cartService.getFinalPrice());

        assertEquals(Optional.of("отмена скидки"), history.undo());
        assertEquals(Optional.of("STUDENT15"), cartService.getAppliedPromoCode());
        assertMoney("21250", cartService.getFinalPrice());
    }

    @Test
    void undoRunsInReverseOrder() {

        history.execute(new AddCourseCommand(cartService, englishA1));
        history.execute(new AddCourseCommand(cartService, englishB2));
        history.execute(new ApplyPromoCodeCommand(cartService, "WELCOME10"));
        history.execute(new RemoveCourseCommand(cartService, 1));

        assertEquals(4, history.size());
        assertMoney("40500", cartService.getFinalPrice());

        assertEquals(Optional.of("удаление курса «English A1»"), history.undo());
        assertMoney("63000", cartService.getFinalPrice());

        assertEquals(Optional.of("применение промокода WELCOME10"), history.undo());
        assertMoney("70000", cartService.getFinalPrice());

        assertEquals(Optional.of("добавление курса «English B2»"), history.undo());
        assertEquals(List.of(1L), courseIds());

        assertEquals(Optional.of("добавление курса «English A1»"), history.undo());
        assertTrue(cartService.getCourses().isEmpty());

        assertEquals(Optional.empty(), history.undo());
    }

    @Test
    void undoWithEmptyHistoryDoesNothing() {

        assertEquals(Optional.empty(), history.undo());
        assertFalse(history.canUndo());
        assertEquals(0, history.size());
    }

    @Test
    void clearRemovesHistoryAfterPurchase() {

        history.execute(new AddCourseCommand(cartService, englishA1));
        cartService.purchaseCourses();
        history.clear();

        assertFalse(history.canUndo());
        assertTrue(cartService.isPurchased(1));
    }

    @Test
    void rejectsInvalidArguments() {

        assertThrows(IllegalArgumentException.class, () -> history.execute(null));
        assertThrows(IllegalArgumentException.class,
                () -> new AddCourseCommand(null, englishA1));
        assertThrows(IllegalArgumentException.class,
                () -> new AddCourseCommand(cartService, null));
        assertThrows(IllegalArgumentException.class,
                () -> new RemoveCourseCommand(null, 1));
        assertThrows(IllegalArgumentException.class,
                () -> new ApplyPromoCodeCommand(null, "WELCOME10"));
        assertThrows(IllegalArgumentException.class,
                () -> new RemoveDiscountCommand(null));
    }
}
