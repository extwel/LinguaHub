
package kz.kaznaru.capstone.service;

import java.math.BigDecimal;
import java.util.List;
import java.util.Map;
import java.util.HashMap;
import java.util.ArrayList;
import java.util.Locale;
import java.util.Optional;

import kz.kaznaru.capstone.domain.*;

public class CartService {

    private final Cart cart;
    private Discount discount;

    // M3-01: Adapter
    private final PaymentProcessor paymentProcessor;

    private final Map<String, GiftCertificate> certificates =
            new HashMap<>();

    private GiftCertificate appliedCertificate;

    // FIX-05: скидка применяется только по промокоду из этого набора.
    // Каждому промокоду соответствует Discount со своей стратегией (Strategy).
    private final Map<String, Discount> promoCodes =
            new HashMap<>();

    private String appliedPromoCode;

    private final List<Course> purchasedCourses =
            new ArrayList<>();

    // Observer
    private final Enrollment enrollment =
            new Enrollment();

    private final EnrollmentNotification notification =
            new EnrollmentNotification();

    private final EnrollmentLogger logger =
            new EnrollmentLogger();

    public CartService(Cart cart) {

        this(
                cart,
                new PaymentAdapter(
                        new LegacyPaymentSystem()
                )
        );
    }

    public CartService(
            Cart cart,
            PaymentProcessor paymentProcessor) {

        if (cart == null) {
            throw new IllegalArgumentException(
                    "Корзина не может быть пустой");
        }

        if (paymentProcessor == null) {
            throw new IllegalArgumentException(
                    "Платёжный процессор не может быть null");
        }

        this.cart = cart;
        this.paymentProcessor = paymentProcessor;

        enrollment.addObserver(notification);
        enrollment.addObserver(logger);

        certificates.put("GIFT5000",
                new GiftCertificate("GIFT5000", Money.of(5000)));

        certificates.put("GIFT10000",
                new GiftCertificate("GIFT10000", Money.of(10000)));

        certificates.put("GIFT50000",
                new GiftCertificate("GIFT50000", Money.of(50000)));

        GiftCertificate usedCertificate =
                new GiftCertificate("USED1000", Money.of(1000));

        usedCertificate.use();

        certificates.put("USED1000", usedCertificate);

        promoCodes.put("WELCOME10",
                new Discount(DiscountType.PERCENTAGE, Money.of(10)));

        promoCodes.put("STUDENT15",
                new Discount(DiscountType.PERCENTAGE, Money.of(15)));

        promoCodes.put("SAVE5000",
                new Discount(DiscountType.FIXED, Money.of(5000)));
    }

    public boolean addCourse(Course course) {

        if (course != null && isPurchased(course.getId())) {
            throw new IllegalArgumentException(
                    "Вы уже купили этот курс");
        }

        return cart.addCourse(course);
    }

    public boolean removeCourse(long courseId) {

        boolean removed = cart.removeCourse(courseId);

        // FIX-01: если корзина опустела,
        // отменяем применение сертификата без списания.
        // FIX-09: скидка по промокоду тоже сбрасывается,
        // иначе SAVE5000 от дорогого курса обнулит дешёвый.
        if (removed && cart.getCourses().isEmpty()) {
            appliedCertificate = null;
            discount = null;
            appliedPromoCode = null;
        } else if (removed && fixedDiscountExceedsCart()) {
            // FIX-13: после удаления курса фиксированная скидка
            // стала больше суммы корзины. Такой промокод нельзя
            // было бы применить заново, поэтому он сбрасывается.
            discount = null;
            appliedPromoCode = null;
        }

        return removed;
    }

    private boolean fixedDiscountExceedsCart() {
        return discount != null
                && discount.getType() == DiscountType.FIXED
                && discount.getValue().compareTo(cart.getTotalPrice()) > 0;
    }

    // FIX-12: метод закрыт. Раньше он был публичным, и любой код,
    // кроме консоли, мог задать произвольную скидку в обход FIX-05.
    // Discount приходит только из набора промокодов.
    private void applyDiscount(Discount discount) {

        // Проверка, что скидка подходит к сумме корзины
        // (фиксированная скидка не больше стоимости)
        discount.calculateDiscount(cart.getTotalPrice());
        this.discount = discount;
    }

    // FIX-05: клиент вводит только промокод,
    // размер и тип скидки задаёт система.
    public void applyPromoCode(String code) {

        if (code == null || code.isBlank()) {
            throw new IllegalArgumentException(
                    "Введите промокод");
        }

        String normalizedCode =
                code.trim().toUpperCase(Locale.ROOT);

        Discount promoDiscount =
                promoCodes.get(normalizedCode);

        if (promoDiscount == null) {
            throw new IllegalArgumentException(
                    "Недействительный промокод");
        }

        if (cart.getCourses().isEmpty()) {
            throw new IllegalArgumentException(
                    "Корзина пуста");
        }

        applyDiscount(promoDiscount);
        this.appliedPromoCode = normalizedCode;
    }

    public Optional<String> getAppliedPromoCode() {
        return Optional.ofNullable(appliedPromoCode);
    }

    public void removeDiscount() {
        this.discount = null;
        this.appliedPromoCode = null;
    }

    public Discount getDiscount() {
        return discount;
    }

    // M5-02: состояние скидки, промокода и сертификата.
    // Команды запоминают его перед действием и восстанавливают при undo().
    // Методы package-private: доступны командам из пакета service,
    // но не консоли.
    record PricingState(
            Discount discount,
            String promoCode,
            GiftCertificate certificate) {
    }

    PricingState pricingState() {
        return new PricingState(discount, appliedPromoCode, appliedCertificate);
    }

    void restorePricingState(PricingState state) {
        this.discount = state.discount();
        this.appliedPromoCode = state.promoCode();

        // Списанный сертификат вернуть нельзя (FIX-01, FIX-03)
        GiftCertificate certificate = state.certificate();
        this.appliedCertificate =
                certificate != null && !certificate.isUsed()
                        && !cart.getCourses().isEmpty()
                        ? certificate
                        : null;
    }

    // M5-01: заказ собирается через Builder по шагам:
    // курсы -> скидка (промокод) -> подарочный сертификат.
    // Все суммы рассчитываются в одном месте — Order.Builder.build().
    private Order buildOrder() {

        Order.Builder builder = Order.builder()
                .addCourses(cart.getCourses());

        if (discount != null && appliedPromoCode != null) {
            builder.promoCode(appliedPromoCode, discount);
        } else if (discount != null) {
            builder.discount(discount);
        }

        return builder
                .giftCertificate(appliedCertificate)
                .build();
    }

    // Для пустой корзины заказа нет, суммы равны нулю
    private Optional<Order> currentOrder() {

        if (cart.getCourses().isEmpty()) {
            return Optional.empty();
        }

        return Optional.of(buildOrder());
    }

    // REFACTOR-01: денежные суммы в BigDecimal
    public BigDecimal getDiscountAmount() {

        return currentOrder()
                .map(Order::discountAmount)
                .orElse(Money.ZERO);
    }

    public BigDecimal getDiscountedTotalPrice() {

        return currentOrder()
                .map(order -> Money.subtractNotBelowZero(
                        order.totalPrice(),
                        order.discountAmount()))
                .orElse(Money.ZERO);
    }

    public void applyGiftCertificate(String code) {

        if (code == null || code.isBlank()) {
            throw new IllegalArgumentException(
                    "Введите код сертификата");
        }

        GiftCertificate certificate = certificates.get(
                code.trim().toUpperCase(Locale.ROOT)
        );

        if (certificate == null) {
            throw new IllegalArgumentException(
                    "Недействительный сертификат");
        }

        // FIX-03 (B6): код верный, но сертификат уже использован —
        // это ошибка состояния, а не входных данных.
        if (certificate.isUsed()) {
            throw new IllegalStateException(
                    "Сертификат уже использован");
        }

        if (cart.getCourses().isEmpty()) {
            throw new IllegalArgumentException(
                    "Корзина пуста");
        }

        if (appliedCertificate != null) {
            throw new IllegalArgumentException(
                    "Сертификат уже применён к заказу");
        }

        if (!Money.isPositive(getDiscountedTotalPrice())) {
            throw new IllegalArgumentException(
                    "Заказ уже не требует оплаты");
        }

        // FIX-01: применяем сертификат без списания.
        // Списание выполняется только в purchaseCourses().
        appliedCertificate = certificate;
    }

    public BigDecimal getGiftCertificateAmount() {

        return currentOrder()
                .map(Order::certificateAmount)
                .orElse(Money.ZERO);
    }

    public BigDecimal getFinalPrice() {

        return currentOrder()
                .map(Order::finalPrice)
                .orElse(Money.ZERO);
    }

    public boolean isPurchased(long courseId) {

        return purchasedCourses.stream()
                .anyMatch(course -> course.getId() == courseId);
    }

    public List<Course> getPurchasedCourses() {
        return List.copyOf(purchasedCourses);
    }

    // AUDIT-02: подготовка заказа без лишнего Facade
    // M5-01: заказ создаётся через Builder
    public Order prepareCheckout() {

        if (getCourses().isEmpty()) {
            throw new IllegalArgumentException(
                    "Корзина пуста"
            );
        }

        return buildOrder();
    }

    public BigDecimal purchaseCourses() {

        if (cart.getCourses().isEmpty()) {
            throw new IllegalArgumentException(
                    "Нельзя купить курсы: корзина пуста");
        }

        for (Course course : cart.getCourses()) {

            if (!course.isAvailable()) {
                throw new IllegalArgumentException(
                        "Курс недоступен для покупки");
            }

            if (isPurchased(course.getId())) {
                throw new IllegalArgumentException(
                        "Курс уже куплен");
            }

            if (Money.isNegative(course.getPrice())) {

                throw new IllegalArgumentException(
                        "Некорректная стоимость курса");
            }
        }

        // M5-01: суммы берутся из одного собранного заказа
        Order order = buildOrder();

        BigDecimal finalPrice = order.finalPrice();

        if (Money.isNegative(finalPrice)) {
            throw new IllegalArgumentException(
                    "Некорректная стоимость заказа");
        }

        BigDecimal certificateAmount =
                order.certificateAmount();

        // M3-01: оплата через Adapter
        if (Money.isPositive(finalPrice)
                && !paymentProcessor.pay(finalPrice)) {

            throw new IllegalArgumentException(
                    "Оплата отклонена. Покупка не выполнена");
        }

        // FIX-01: списываем сертификат только
        // после успешной оплаты заказа.
        // Если сертификат не уменьшил стоимость,
        // он остаётся неиспользованным.
        // FIX-10: списывается только зачтённая сумма,
        // остаток можно потратить в следующем заказе.
        if (appliedCertificate != null
                && Money.isPositive(certificateAmount)) {

            appliedCertificate.redeem(certificateAmount);
        }

        List<Course> coursesToPurchase =
                new ArrayList<>(cart.getCourses());

        purchasedCourses.addAll(coursesToPurchase);

        for (Course course : coursesToPurchase) {
            cart.removeCourse(course.getId());
        }

        discount = null;

        appliedPromoCode = null;
        appliedCertificate = null;

        // Observer: уведомление после успешной покупки
        for (Course course : coursesToPurchase) {
            enrollment.notifyObservers(course);
        }

        return finalPrice;
    }

    // Observer: получение уведомлений
    public List<String> getEnrollmentNotifications() {
        return notification.getNotifications();
    }

    // Observer: получение журнала
    public List<String> getEnrollmentLogs() {
        return logger.getLogs();
    }

    public List<Course> getCourses() {
        return cart.getCourses();
    }

    public BigDecimal getTotalPrice() {
        return cart.getTotalPrice();
    }
}
