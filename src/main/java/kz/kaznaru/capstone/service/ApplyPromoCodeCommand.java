package kz.kaznaru.capstone.service;

// M5-02: Command — применение промокода
public class ApplyPromoCodeCommand implements CartCommand {

    private final CartService cartService;
    private final String code;
    private CartService.PricingState stateBefore;
    private String appliedCode;

    public ApplyPromoCodeCommand(CartService cartService, String code) {

        if (cartService == null) {
            throw new IllegalArgumentException(
                    "Корзина должна быть задана");
        }

        this.cartService = cartService;
        this.code = code;
    }

    @Override
    public boolean execute() {
        stateBefore = cartService.pricingState();

        // Недействительный промокод выбрасывает исключение,
        // и команда не попадает в историю
        cartService.applyPromoCode(code);
        appliedCode = cartService.getAppliedPromoCode().orElse(code);
        return true;
    }

    @Override
    public void undo() {
        // Возвращается предыдущая скидка (или её отсутствие)
        cartService.restorePricingState(stateBefore);
    }

    @Override
    public String description() {
        return "применение промокода " + appliedCode;
    }
}
