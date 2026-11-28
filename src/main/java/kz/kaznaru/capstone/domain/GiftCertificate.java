package kz.kaznaru.capstone.domain;

import java.math.BigDecimal;

public class GiftCertificate {

    private final String code;
    private final BigDecimal amount;
    private boolean used;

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
        this.used = false;
    }

    public String getCode() {
        return code;
    }

    public BigDecimal getAmount() {
        return amount;
    }

    public boolean isUsed() {
        return used;
    }

    public void use() {
        // FIX-03 (B6): повторное использование — ошибка состояния
        // сертификата, а не входных данных.
        if (used) {
            throw new IllegalStateException(
                    "Сертификат уже использован");
        }

        used = true;
    }
}
