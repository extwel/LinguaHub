package kz.kaznaru.capstone.domain;

import java.math.BigDecimal;
import java.util.ArrayList;
import java.util.Collection;
import java.util.List;
import java.util.Optional;

/**
 * M5-01: заказ — неизменяемый объект, который создаётся
 * только через Builder (паттерн Builder, Creational).
 *
 * Заказ состоит из обязательной части (курсы) и необязательных
 * частей (скидка по промокоду, подарочный сертификат).
 * Builder собирает эти части по шагам, а build() проверяет заказ
 * и один раз рассчитывает все суммы.
 */
public final class Order {

    private final List<Course> courses;
    private final String promoCode;
    private final String giftCertificateCode;
    private final BigDecimal totalPrice;
    private final BigDecimal discountAmount;
    private final BigDecimal certificateAmount;
    private final BigDecimal finalPrice;

    // Конструктор закрыт: заказ можно создать только через Builder
    private Order(Builder builder,
                  BigDecimal totalPrice,
                  BigDecimal discountAmount,
                  BigDecimal certificateAmount,
                  BigDecimal finalPrice) {

        this.courses = List.copyOf(builder.courses);
        this.promoCode = builder.promoCode;
        this.giftCertificateCode = builder.giftCertificate == null
                ? null
                : builder.giftCertificate.getCode();
        this.totalPrice = totalPrice;
        this.discountAmount = discountAmount;
        this.certificateAmount = certificateAmount;
        this.finalPrice = finalPrice;
    }

    public static Builder builder() {
        return new Builder();
    }

    public List<Course> courses() {
        return courses;
    }

    public Optional<String> promoCode() {
        return Optional.ofNullable(promoCode);
    }

    public Optional<String> giftCertificateCode() {
        return Optional.ofNullable(giftCertificateCode);
    }

    public BigDecimal totalPrice() {
        return totalPrice;
    }

    public BigDecimal discountAmount() {
        return discountAmount;
    }

    public BigDecimal certificateAmount() {
        return certificateAmount;
    }

    public BigDecimal finalPrice() {
        return finalPrice;
    }

    public static final class Builder {

        private final List<Course> courses = new ArrayList<>();
        private Discount discount;
        private String promoCode;
        private GiftCertificate giftCertificate;

        private Builder() {
        }

        public Builder addCourse(Course course) {

            if (course == null) {
                throw new IllegalArgumentException(
                        "Курс не может быть пустым");
            }

            boolean duplicate = courses.stream()
                    .anyMatch(existing -> existing.getId() == course.getId());

            if (duplicate) {
                throw new IllegalArgumentException(
                        "Курс уже добавлен в заказ");
            }

            courses.add(course);
            return this;
        }

        public Builder addCourses(Collection<Course> coursesToAdd) {

            if (coursesToAdd == null) {
                throw new IllegalArgumentException(
                        "Список курсов не может быть пустым");
            }

            coursesToAdd.forEach(this::addCourse);
            return this;
        }

        /** Скидка без промокода (например, в тестах стратегий). */
        public Builder discount(Discount discount) {
            this.discount = discount;
            this.promoCode = null;
            return this;
        }

        /** Скидка, применённая по промокоду. */
        public Builder promoCode(String code, Discount discount) {

            if (code == null || code.isBlank() || discount == null) {
                throw new IllegalArgumentException(
                        "Промокод и скидка должны быть заданы");
            }

            this.discount = discount;
            this.promoCode = code;
            return this;
        }

        public Builder giftCertificate(GiftCertificate certificate) {
            this.giftCertificate = certificate;
            return this;
        }

        public Order build() {

            if (courses.isEmpty()) {
                throw new IllegalStateException(
                        "Заказ должен содержать хотя бы один курс");
            }

            if (giftCertificate != null && giftCertificate.isUsed()) {
                throw new IllegalStateException(
                        "Сертификат уже использован");
            }

            BigDecimal total = courses.stream()
                    .map(Course::getPrice)
                    .reduce(Money.ZERO, BigDecimal::add);

            BigDecimal discountAmount = calculateDiscount(total);

            BigDecimal discountedTotal =
                    Money.subtractNotBelowZero(total, discountAmount);

            // FIX-10: зачитывается остаток, а не номинал сертификата
            BigDecimal certificateAmount = giftCertificate == null
                    ? Money.ZERO
                    : Money.min(giftCertificate.getBalance(), discountedTotal);

            BigDecimal finalPrice =
                    Money.subtractNotBelowZero(discountedTotal, certificateAmount);

            return new Order(this, total, discountAmount,
                    certificateAmount, finalPrice);
        }

        private BigDecimal calculateDiscount(BigDecimal total) {

            if (discount == null) {
                return Money.ZERO;
            }

            // Фиксированная скидка не больше стоимости заказа:
            // после удаления курса из корзины она могла стать больше суммы.
            if (discount.getType() == DiscountType.FIXED) {
                return Money.min(discount.getValue(), total);
            }

            return discount.calculateDiscount(total);
        }
    }
}
