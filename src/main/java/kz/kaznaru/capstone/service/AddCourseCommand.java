package kz.kaznaru.capstone.service;

import kz.kaznaru.capstone.domain.Course;

// M5-02: Command — добавление курса в корзину
public class AddCourseCommand implements CartCommand {

    private final CartService cartService;
    private final Course course;
    private CartService.PricingState stateBefore;

    public AddCourseCommand(CartService cartService, Course course) {

        if (cartService == null || course == null) {
            throw new IllegalArgumentException(
                    "Корзина и курс должны быть заданы");
        }

        this.cartService = cartService;
        this.course = course;
    }

    @Override
    public boolean execute() {
        stateBefore = cartService.pricingState();
        return cartService.addCourse(course);
    }

    @Override
    public void undo() {
        cartService.removeCourse(course.getId());
        cartService.restorePricingState(stateBefore);
    }

    @Override
    public String description() {
        return "добавление курса «" + course.getTitle() + "»";
    }
}
