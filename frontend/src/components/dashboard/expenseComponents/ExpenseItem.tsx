
import { useEffect, useRef, useState } from "react";
import "./ExpenseItem.css";
import type { Expense } from "../../../types/expense";

interface ExpenseItemProps {
    expense: Expense;
    onEdit?: (expense: Expense) => void;
    onDelete?: (expense: Expense) => void;
}

function formatDisplayDate(date: string): string {
    // Parse date-only values in local time to avoid timezone shifts.
    const parsedDate = new Date(`${date}T00:00:00`);

    if (Number.isNaN(parsedDate.getTime())) {
        return date;
    }

    return parsedDate.toLocaleDateString("en-US", {
        month: "short",
        day: "numeric",
        year: "numeric",
    });
}

function ExpenseItem({
    expense,
    onEdit,
    onDelete,
}: ExpenseItemProps) {
    const [isMenuOpen, setIsMenuOpen] = useState(false);
    const menuRef = useRef<HTMLDivElement>(null);

    const showDueDate = expense.is_fixed || expense.is_credit;

    useEffect(() => {
        if (!isMenuOpen) {
            return;
        }

        function handleOutsideClick(event: MouseEvent) {
            if (
                menuRef.current &&
                event.target instanceof Node &&
                !menuRef.current.contains(event.target)
            ) {
                setIsMenuOpen(false);
            }
        }

        function handleEscape(event: KeyboardEvent) {
            if (event.key === "Escape") {
                setIsMenuOpen(false);
            }
        }

        document.addEventListener("mousedown", handleOutsideClick);
        document.addEventListener("keydown", handleEscape);

        return () => {
            document.removeEventListener("mousedown", handleOutsideClick);
            document.removeEventListener("keydown", handleEscape);
        };
    }, [isMenuOpen]);

    function handleEdit() {
        setIsMenuOpen(false);
        onEdit?.(expense);
    }

    function handleDelete() {
        setIsMenuOpen(false);
        onDelete?.(expense);
    }

    return (
        <article className="expense-item">
            <div className="expense-item-main">
                <span className="expense-item-amount">
                    {Number(expense.amount).toLocaleString("en-US", {
                        style: "currency",
                        currency: "USD",
                    })}
                </span>

                <span className="expense-item-description">
                    {expense.description}
                </span>

                <time
                    className="expense-item-date"
                    dateTime={expense.date}
                >
                    {formatDisplayDate(expense.date)}
                </time>

                {showDueDate && expense.dueDate && (
                    <span className="expense-item-due-date">
                        Due {formatDisplayDate(expense.dueDate)}
                    </span>
                )}
            </div>

            <div
                className="expense-item-actions"
                ref={menuRef}
                onClick={(event) => event.stopPropagation()}
                onMouseDown={(event) => event.stopPropagation()}
            >
                <button
                    type="button"
                    className="expense-item-menu-button"
                    aria-label={`Actions for ${expense.description}`}
                    aria-haspopup="menu"
                    aria-expanded={isMenuOpen}
                    onClick={() => setIsMenuOpen((open) => !open)}
                >
                    ⋮
                </button>

                {isMenuOpen && (
                    <div
                        className="expense-item-menu"
                        role="menu"
                        aria-label={`Actions for ${expense.description}`}
                    >
                        <button
                            type="button"
                            role="menuitem"
                            onClick={handleEdit}
                        >
                            Edit
                        </button>

                        <button
                            type="button"
                            role="menuitem"
                            className="expense-item-delete-action"
                            onClick={handleDelete}
                        >
                            Delete
                        </button>
                    </div>
                )}
            </div>
        </article>
    );
}

export default ExpenseItem;
