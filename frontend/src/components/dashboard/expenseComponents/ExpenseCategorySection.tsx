import { useState } from "react";
import type { Category } from "../../../types/category";
import type { Expense } from "../../../types/expense";
import ExpenseItem from "./ExpenseItem";
import "./ExpenseCategorySection.css";

interface ExpenseCategorySectionProps {
    category: Category;
    expenses: Expense[];
}

function ExpenseCategorySection({
    category,
    expenses,
}: ExpenseCategorySectionProps) {
    const [isExpanded, setIsExpanded] = useState(false);

    return (
        <section className="expense-category-section">
            <button
                type="button"
                className="expense-category-header"
                aria-expanded={isExpanded}
                onClick={() => setIsExpanded((previous) => !previous)}
            >
                <span className="expense-category-name">
                    <span
                        className="expense-category-color"
                        style={{ backgroundColor: category.color }}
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
                                onEdit={(selectedExpense) => {
                                    console.log(
                                        "Prepare to edit:",
                                        selectedExpense.id
                                    );
                                }}
                                onDelete={(selectedExpense) => {
                                    console.log(
                                        "Prepare to delete:",
                                        selectedExpense.id
                                    );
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