package kz.kaznaru.capstone.service;

// M5-02: Command — отмена скидки (меню 5)
public class RemoveDiscountCommand implements CartCommand {

    private final CartService cartService;
    private CartService.PricingState stateBefore;

    public RemoveDiscountCommand(CartService cartService) {

        if (cartService == null) {
            throw new IllegalArgumentException(
                    "Корзина должна быть задана");
        }

        this.cartService = cartService;
    }

    @Override
    public boolean execute() {

        if (cartService.getDiscount() == null) {
            return false;
        }

        stateBefore = cartService.pricingState();
        cartService.removeDiscount();
        return true;
    }

    @Override
    public void undo() {
        cartService.restorePricingState(stateBefore);
    }

    @Override
    public String description() {
        return "отмена скидки";
    }
}
