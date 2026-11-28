package kz.kaznaru.capstone.service;

import kz.kaznaru.capstone.domain.Course;

// M5-02: Command — удаление курса из корзины
public class RemoveCourseCommand implements CartCommand {

    private final CartService cartService;
    private final long courseId;
    private Course removedCourse;
    private CartService.PricingState stateBefore;

    public RemoveCourseCommand(CartService cartService, long courseId) {

        if (cartService == null) {
            throw new IllegalArgumentException(
                    "Корзина должна быть задана");
        }

        this.cartService = cartService;
        this.courseId = courseId;
    }

    @Override
    public boolean execute() {

        // Запоминаем курс, чтобы вернуть его при отмене
        removedCourse = cartService.getCourses().stream()
                .filter(course -> course.getId() == courseId)
                .findFirst()
                .orElse(null);

        if (removedCourse == null) {
            return false;
        }

        stateBefore = cartService.pricingState();
        return cartService.removeCourse(courseId);
    }

    @Override
    public void undo() {
        cartService.addCourse(removedCourse);
        cartService.restorePricingState(stateBefore);
    }

    @Override
    public String description() {
        return "удаление курса «" + removedCourse.getTitle() + "»";
    }
}
