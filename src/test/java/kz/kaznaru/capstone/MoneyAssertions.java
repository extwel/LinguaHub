package kz.kaznaru.capstone;

import static org.junit.jupiter.api.Assertions.assertEquals;

import java.math.BigDecimal;

import kz.kaznaru.capstone.domain.Money;

/**
 * REFACTOR-01: проверка денежных сумм в тестах.
 *
 * Ожидаемое значение приводится к правилам Money (2 знака, HALF_UP),
 * а сравнение выполняется через equals: так тест проверяет
 * и значение, и то, что сумма нормализована до тиынов (scale = 2).
 */
final class MoneyAssertions {

    private MoneyAssertions() {
    }

    static void assertMoney(String expected, BigDecimal actual) {
        assertEquals(Money.of(expected), actual,
                () -> "Ожидалось " + expected + " KZT, получено " + actual);
    }
}
