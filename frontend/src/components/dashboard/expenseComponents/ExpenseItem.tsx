
import { useActionMenu } from "../../../hooks/useActionMenu";
import "./ExpenseItem.css";
import type { Expense, ExpenseTab } from "../../../types/expense";
import { isOverdue } from "../../../utils/recurringExpense";
import { getExpenseType } from "../../../utils/expenseType";

interface ExpenseItemProps {
    expense: Expense;
    onEdit?: (expense: Expense) => void;
    onDelete?: (expense: Expense) => void;
    onPaidChange?: (expense: Expense, markAsPaid: boolean) => void;
    activeTab: ExpenseTab;
}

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
    const { isMenuOpen, menuRef, toggleMenu, closeMenu } = useActionMenu();

    const showDueDate = getExpenseType(expense) !== "NON_FIXED";
    const showPaidCheckbox = activeTab === "Fixed";
    // Paid status comes straight from paidDate; null (or missing) is unpaid.
    const hasBeenPaid = expense.paidDate != null;
    const overdue = isOverdue(expense);

    function handleEdit() {
        closeMenu();
        onEdit?.(expense);
    }

    function handleDelete() {
        closeMenu();
        onDelete?.(expense);
    }

    function handlePaidChange() {
        onPaidChange?.(expense, !hasBeenPaid);
    }

    return (
        <article className={`expense-item${overdue ? " overdue" : ""}`}>

            {showPaidCheckbox && (
                    <input
                        type="checkbox"
                        className="expense-item-paid-checkbox"
                        aria-label={`Mark ${expense.description} as paid`}
                        checked={hasBeenPaid}
                        onChange={() => handlePaidChange()}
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

                {overdue && (
                    <span className="expense-item-overdue-badge">Overdue</span>
                )}

                {activeTab === "Fixed" ? (
                    <dl className="expense-item-dates">
                        <div className="expense-item-date-field">
                            <dt>Due date</dt>
                            <dd>{renderLabeledDate(expense.dueDate)}</dd>
                        </div>

                        {expense.paidDate && (
                            <div className="expense-item-date-field">
                                <dt>Paid on</dt>
                                <dd>{renderLabeledDate(expense.paidDate)}</dd>
                            </div>
                        )}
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
                    onClick={toggleMenu}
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
