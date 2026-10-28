import { useCallback, useState } from "react";
import { UserAuth } from "../../../context/AuthContext";
import type { Category } from "../../../types/category";
import type { Expense, ExpenseTab } from "../../../types/expense";
import { getCategoryColor } from "../../../utils/categoryColor";
import { useActionMenu } from "../../../hooks/useActionMenu";
import { isUndefinedCategory } from "../../../utils/category";
import ExpenseItem from "./ExpenseItem";
import "./ExpenseCategorySection.css";

interface ExpenseCategorySectionProps {
    category: Category;
    expenses: Expense[];
    activeTab: ExpenseTab;
    onExpenseDeleted: () => Promise<void>;
    onPaidChange?: (expense: Expense, isPaid: boolean) => void;
    onEdit?: (expense: Expense) => void;
    onEditCategory?: (category: Category) => void;
    onDeleteCategory?: (category: Category) => void;
}

function ExpenseCategorySection({
    category,
    expenses,
    activeTab,
    onPaidChange,
    onExpenseDeleted,
    onEdit,
    onEditCategory,
    onDeleteCategory,
}: ExpenseCategorySectionProps) {
    const [isExpanded, setIsExpanded] = useState(false);
    const { session } = UserAuth();
    const { isMenuOpen, menuRef, toggleMenu, closeMenu } = useActionMenu();

    
    const handleDelete = useCallback(
        async (selectedExpense: Expense) => {
            if (!session) {
                console.error("No session available.");
                return;
            }

            const confirmed = window.confirm(
                `Are you sure you want to delete "${selectedExpense.description}"?`
            );

            if (!confirmed) {
                return;
            }

            try {
                const response = await fetch(
                    `http://localhost:8080/api/expense/${selectedExpense.id}`,
                    {
                        method: "DELETE",
                        headers: {
                            Authorization: `Bearer ${session.access_token}`,
                        },
                    }
                );

                if (!response.ok) {
                    throw new Error("Failed to delete expense.");
                }

                await onExpenseDeleted();
            } catch (err) {
                console.error(err);
            }
        },
        [session, onExpenseDeleted]
    );


    return (
        <section
            className="expense-category-section"
            style={
                {
                    "--category-color": getCategoryColor(category),
                } as React.CSSProperties
            }
        >
            <div className="expense-category-header-row">
                <button
                    type="button"
                    className="expense-category-header"
                    aria-expanded={isExpanded}
                    onClick={() => setIsExpanded((previous) => !previous)}
                >
                    <span className="expense-category-name">
                        <span
                            className="expense-category-color"
                            aria-hidden="true"
                        />

                        {category.name}
                    </span>

                    <span
                        className={`expense-category-chevron ${
                            isExpanded ? "expanded" : ""
                        }`}
                        aria-hidden="true"
                    >
                        ▾
                    </span>
                </button>

                {!isUndefinedCategory(category) && (
                    <div
                        className="expense-item-actions expense-category-actions"
                        ref={menuRef}
                    >
                        <button
                            type="button"
                            className="expense-item-menu-button"
                            aria-label={`Actions for ${category.name} category`}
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
                                aria-label={`Actions for ${category.name} category`}
                            >
                                <button
                                    type="button"
                                    role="menuitem"
                                    onClick={() => {
                                        closeMenu();
                                        onEditCategory?.(category);
                                    }}
                                >
                                    Edit
                                </button>

                                <button
                                    type="button"
                                    role="menuitem"
                                    className="expense-item-delete-action"
                                    onClick={() => {
                                        closeMenu();
                                        onDeleteCategory?.(category);
                                    }}
                                >
                                    Delete
                                </button>
                            </div>
                        )}
                    </div>
                )}
            </div>

            {isExpanded && (
                <div className="expense-category-items">
                    {expenses.length === 0 ? (
                        <p className="expense-category-empty">
                            No expenses in this category.
                        </p>
                    ) : (
                        expenses.map((expense) => (
                            <ExpenseItem
                                key={expense.id}
                                expense={expense}
                                activeTab={activeTab}
                                onPaidChange={onPaidChange}
                                onEdit={onEdit}
                                onDelete={(selectedExpense) => {
                                    handleDelete(selectedExpense);
                                }}

                            />
                        ))
                    )}
                </div>
            )}
        </section>
    );
}

export default ExpenseCategorySection;