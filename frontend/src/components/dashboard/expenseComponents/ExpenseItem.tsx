
import { useEffect, useRef, useState } from "react";
import "./ExpenseItem.css";
import type { Expense, ExpenseTab } from "../../../types/expense";

interface ExpenseItemProps {
    expense: Expense;
    onEdit?: (expense: Expense) => void;
    onDelete?: (expense: Expense) => void;
    onPaidChange?: (expense: Expense, isPaid: boolean) => void;
    activeTab: ExpenseTab;
}

const EXPENSE_MENU_EVENT = "expense-menu-open";

function formatDisplayDate(date: string): string {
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

function renderLabeledDate(date?: string | null) {
    if (!date) {
        return "Not set";
    }

    return <time dateTime={date}>{formatDisplayDate(date)}</time>;
}

function ExpenseItem({
    expense,
    onEdit,
    onDelete,
    onPaidChange,
    activeTab,
}: ExpenseItemProps) {
    const [isMenuOpen, setIsMenuOpen] = useState(false);
    const menuRef = useRef<HTMLDivElement>(null);

    const showDueDate = expense.isFixed || expense.isCredit;
    const showPaidCheckbox = activeTab === "Fixed";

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

        function handleOtherMenuOpen() {
            setIsMenuOpen(false);
        }

        document.addEventListener("mousedown", handleOutsideClick);
        document.addEventListener("keydown", handleEscape);
        document.addEventListener(
            EXPENSE_MENU_EVENT,
            handleOtherMenuOpen
        );

        return () => {
            document.removeEventListener("mousedown", handleOutsideClick);
            document.removeEventListener("keydown", handleEscape);
            document.removeEventListener(
                EXPENSE_MENU_EVENT,
                handleOtherMenuOpen
            );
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

    function handleMenuToggle() {
        if (isMenuOpen) {
            setIsMenuOpen(false);
        } else {
            document.dispatchEvent(new Event(EXPENSE_MENU_EVENT));
            setIsMenuOpen(true);
        }
    }

    function handlePaidChange() {
        onPaidChange?.(expense, !expense.isPaid);
    }

    return (
        <article className="expense-item">

            {showPaidCheckbox && (
                    <input
                        type="checkbox"
                        className="expense-item-paid-checkbox"
                        aria-label={`Mark ${expense.description} as paid`}
                        checked={expense.isPaid}
                        onChange={() => onPaidChange?.(expense, !expense.isPaid)}
                    />
                )}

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

                {activeTab === "Fixed" ? (
                    <dl className="expense-item-dates">
                        <div className="expense-item-date-field">
                            <dt>Due date</dt>
                            <dd>{renderLabeledDate(expense.dueDate)}</dd>
                        </div>
                    </dl>
                ) : (
                    <>
                        {expense.date && (
                            <time
                                className="expense-item-date"
                                dateTime={expense.date}
                            >
                                {formatDisplayDate(expense.date)}
                            </time>
                        )}

                        {showDueDate && expense.dueDate && (
                            <span className="expense-item-due-date">
                                Due {formatDisplayDate(expense.dueDate)}
                            </span>
                        )}
                    </>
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
                    onClick={handleMenuToggle}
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
