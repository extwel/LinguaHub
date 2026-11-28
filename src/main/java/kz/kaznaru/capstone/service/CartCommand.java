package kz.kaznaru.capstone.service;

/**
 * M5-02: паттерн Command (Behavioral).
 *
 * Действие с корзиной оформлено как объект-команда,
 * который умеет выполнить действие и отменить его.
 */
public interface CartCommand {

    /**
     * Выполняет действие.
     *
     * @return true, если состояние корзины изменилось
     *         (только такие команды попадают в историю)
     */
    boolean execute();

    /** Отменяет действие, выполненное в execute(). */
    void undo();

    /** Описание действия для сообщения об отмене. */
    String description();
}
