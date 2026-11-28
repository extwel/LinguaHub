
package kz.kaznaru.capstone.domain;

import java.math.BigDecimal;

public interface PaymentProcessor {

    // REFACTOR-01: сумма оплаты в тенге (BigDecimal)
    boolean pay(BigDecimal amount);

}
