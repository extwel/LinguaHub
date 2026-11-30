package kz.kaznaru.capstone.domain;

import java.math.BigDecimal;

public class GiftCertificate {

    private final String code;
    private final BigDecimal amount;

    // FIX-10: остаток сертификата.
    // При частичном зачёте списывается только зачтённая сумма.
    private BigDecimal balance;

    // REFACTOR-01: номинал сертификата в BigDecimal
    public GiftCertificate(String code, BigDecimal amount) {
        if (code == null || code.isBlank()) {
            throw new IllegalArgumentException("Код не может быть пустым");
        }

        if (amount == null || !Money.isPositive(amount)) {
            throw new IllegalArgumentException("Некорректный номинал");
        }

        this.code = code;
        this.amount = Money.normalize(amount);
        this.balance = this.amount;
    }

    public String getCode() {
        return code;
    }

    /** Номинал сертификата. */
    public BigDecimal getAmount() {
        return amount;
    }

    /** Сумма, которую ещё можно зачесть. */
    public BigDecimal getBalance() {
        return balance;
    }

    /** Сертификат использован, когда остаток равен нулю. */
    public boolean isUsed() {
        return !Money.isPositive(balance);
    }

    /** Списывает весь оставшийся остаток. */
    public void use() {
        // FIX-03 (B6): повторное использование — ошибка состояния
        // сертификата, а не входных данных.
        ensureNotUsed();

        balance = Money.ZERO;
    }

    /** FIX-10: списывает только зачтённую в заказе сумму. */
    public void redeem(BigDecimal value) {
        ensureNotUsed();

        if (value == null || !Money.isPositive(value)) {
            throw new IllegalArgumentException(
                    "Сумма списания должна быть положительной");
        }

        if (value.compareTo(balance) > 0) {
            throw new IllegalArgumentException(
                    "Сумма списания превышает остаток сертификата");
        }

        balance = Money.normalize(balance.subtract(value));
    }

    private void ensureNotUsed() {
        if (isUsed()) {
            throw new IllegalStateException(
                    "Сертификат уже использован");
        }
    }
}
