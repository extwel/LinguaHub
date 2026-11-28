package kz.kaznaru.capstone.service;

import java.util.ArrayDeque;
import java.util.Deque;
import java.util.Optional;

/**
 * M5-02: Invoker паттерна Command.
 *
 * Выполняет команды и хранит историю выполненных действий,
 * чтобы отменять их в обратном порядке (последнее — первым).
 */
public class CartCommandHistory {

    private final Deque<CartCommand> history = new ArrayDeque<>();

    public boolean execute(CartCommand command) {

        if (command == null) {
            throw new IllegalArgumentException(
                    "Команда не может быть пустой");
        }

        boolean changed = command.execute();

        // Действие, которое ничего не изменило, отменять не нужно
        if (changed) {
            history.push(command);
        }

        return changed;
    }

    /**
     * Отменяет последнее действие.
     *
     * @return описание отменённого действия
     *         или пустой Optional, если отменять нечего
     */
    public Optional<String> undo() {

        if (history.isEmpty()) {
            return Optional.empty();
        }

        CartCommand command = history.pop();
        String description = command.description();
        command.undo();

        return Optional.of(description);
    }

    public boolean canUndo() {
        return !history.isEmpty();
    }

    public int size() {
        return history.size();
    }

    // Покупку отменить нельзя, поэтому после неё история очищается
    public void clear() {
        history.clear();
    }
}
