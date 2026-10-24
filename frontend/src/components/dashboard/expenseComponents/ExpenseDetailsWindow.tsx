
import { useCallback, useEffect, useState } from "react";
import { UserAuth } from "../../../context/AuthContext";
import type { Category } from "../../../types/category";
import type {Expense, ExpenseDateRange, ExpenseTab } from "../../../types/expense";
import ExpenseCategorySection from "./ExpenseCategorySection";
import "./ExpenseDetailsWindow.css";
import ExpenseForm from "./ExpenseForm";

interface ExpenseDetailsWindowProps {
    amount: number;
    dateRange: ExpenseDateRange;
    onDateRangeChange: (range: ExpenseDateRange) => void;
    customStartDate: string;
    customEndDate: string;
    onCustomStartDateChange: (date: string) => void;
    onCustomEndDateChange: (date: string) => void;
    onClose: () => void;
}

const tabs: ExpenseTab[] = ["Non-Fixed", "Fixed", "Credit Card"];

function getRangeLabel(dateRange: ExpenseDateRange): string {
    switch (dateRange) {
        case "Week":
            return "This week";
        case "Month":
            return "This month";
        case "Year":
            return "This year";
        case "All":
            return "All time";
        case "Custom":
            return "Selected period";
        default:
            return dateRange;
    }
}

function ExpenseDetailsWindow({
    amount,
    dateRange,
    onDateRangeChange,
    customStartDate,
    customEndDate,
    onCustomStartDateChange,
    onCustomEndDateChange,
    onClose,
}: ExpenseDetailsWindowProps) {
    const { session } = UserAuth();

    const [activeTab, setActiveTab] = useState<ExpenseTab>("Non-Fixed");
    const [categories, setCategories] = useState<Category[]>([]);
    const [expenses, setExpenses] = useState<Expense[]>([]);
    const [loadingCategories, setLoadingCategories] = useState(true);
    const [categoryError, setCategoryError] = useState("");
    const [loadingExpenses, setLoadingExpenses] = useState(true);
    const [expenseError, setExpenseError] = useState("");
    const [showExpenseForm, setShowExpenseForm] = useState(false);

    useEffect(() => {
        const controller = new AbortController();

        async function fetchCategories() {
            if (!session) {
                setCategories([]);
                setLoadingCategories(false);
                return;
            }

            setLoadingCategories(true);
            setCategoryError("");

            try {
                const response = await fetch(
                    "http://localhost:8080/api/category",
                    {
                        method: "GET",
                        headers: {
                            Authorization: `Bearer ${session.access_token}`,
                        },
                        signal: controller.signal,
                    }
                );

                if (!response.ok) {
                    throw new Error("Failed to fetch categories.");
                }

                const data: Category[] = await response.json();
                setCategories(data);
            } catch (error) {
                if (
                    error instanceof Error &&
                    error.name === "AbortError"
                ) {
                    return;
                }

                setCategoryError("Could not load categories.");
            } finally {
                if (!controller.signal.aborted) {
                    setLoadingCategories(false);
                }
            }
        }

        void fetchCategories();

        return () => controller.abort();
    }, [session]);

    const fetchExpenses = useCallback(
        async (signal?: AbortSignal): Promise<void> => {
            if (!session) {
                setExpenses([]);
                setLoadingExpenses(false);
                return;
            }

            setLoadingExpenses(true);
            setExpenseError("");

            try {
                const response = await fetch(
                    "http://localhost:8080/api/expense",
                    {
                        method: "GET",
                        headers: {
                            Authorization: `Bearer ${session.access_token}`,
                        },
                        signal,
                    }
                );

                if (!response.ok) {
                    throw new Error("Failed to fetch expenses.");
                }

                const data: Expense[] = await response.json();
                setExpenses(data);
            } catch (error) {
                if (
                    error instanceof Error &&
                    error.name === "AbortError"
                ) {
                    return;
                }

                setExpenseError("Could not load expenses.");
            } finally {
                if (!signal?.aborted) {
                    setLoadingExpenses(false);
                }
            }
        },
        [session]
    );

    
    const handlePaidChange = useCallback(
        async (expense: Expense, isPaid: boolean): Promise<void> => {
            if (!session) {
                return;
            }

            const response = await fetch(
                `http://localhost:8080/api/expense/${expense.id}`,
                {
                    method: "PATCH",
                    headers: {
                        "Content-Type": "application/json",
                        Authorization: `Bearer ${session.access_token}`,
                    },
                    body: JSON.stringify({ 
                        amount: expense.amount,
                        description: expense.description,
                        isFixed: expense.isFixed,
                        isCredit: expense.isCredit,
                        dueDate: expense.dueDate,
                        categoryId: expense.category.id,
                        id: expense.id,
                        isPaid 
                    }),
                }
            );

            if (!response.ok) {
                throw new Error("Failed to update expense payment status.");
            }

            setExpenses((previousExpenses) =>
                previousExpenses.map((currentExpense) =>
                    currentExpense.id === expense.id
                        ? { ...currentExpense, isPaid }
                        : currentExpense
                )
            );
        },
        [session]
    );


    useEffect(() => {
        const controller = new AbortController();

        void fetchExpenses(controller.signal);

        return () => controller.abort();
    }, [fetchExpenses]);

    const refreshExpenses = useCallback(async () => {
        await fetchExpenses();
    }, [fetchExpenses]);

    // Close the window when Escape is pressed.
    useEffect(() => {
        function handleKeyDown(event: KeyboardEvent) {
            if (event.key === "Escape") {
                onClose();
            }
        }

        window.addEventListener("keydown", handleKeyDown);

        return () => {
            window.removeEventListener("keydown", handleKeyDown);
        };
    }, [onClose]);

    const filteredExpenses = expenses.filter((expense) => {
        switch (activeTab) {
            case "Non-Fixed":
                return !expense.isFixed && !expense.isCredit;

            case "Fixed":
                return expense.isFixed && !expense.isCredit;

            case "Credit Card":
                return expense.isCredit;

            default:
                return true;
        }
    });

    return (
        <div
            className="expense-details-overlay"
            onMouseDown={(event) => {
                // Only clicks directly on the backdrop close the window.
                if (event.target === event.currentTarget) {
                    onClose();
                }
            }}
        >
            <section
                className="expense-details-window"
                role="dialog"
                aria-modal="true"
                aria-labelledby="expense-details-title"
            >
                <header className="expense-details-summary">
                    <div>
                        <p className="expense-details-eyebrow">
                            {getRangeLabel(dateRange)}
                        </p>

                        <h2 id="expense-details-title">
                            Total expenses
                        </h2>

                        <p className="expense-details-amount">
                            {amount.toLocaleString("en-US", {
                                style: "currency",
                                currency: "USD",
                            })}
                        </p>
                    </div>

                    <div className="expense-details-date-range">
                        <label htmlFor="expense-details-date-range">
                            Date range
                        </label>

                        <select
                            id="expense-details-date-range"
                            value={dateRange}
                            onChange={(event) =>
                                onDateRangeChange(
                                    event.target.value as ExpenseDateRange
                                )
                            }
                        >
                            <option value="Week">Week</option>
                            <option value="Month">Month</option>
                            <option value="Year">Year</option>
                            <option value="All">All</option>
                            <option value="Custom">Custom</option>
                        </select>
                    </div>

                    {dateRange === "Custom" && (
                        <div className="expense-details-custom-dates">
                            <label>
                                From
                                <input
                                    type="date"
                                    value={customStartDate}
                                    max={customEndDate || new Date().toLocaleDateString("en-CA")}
                                    onChange={(event) =>
                                        onCustomStartDateChange(event.target.value)
                                    }
                                />
                            </label>

                            <label>
                                To
                                <input
                                    type="date"
                                    value={customEndDate}
                                    min={customStartDate || undefined}
                                    max={new Date().toLocaleDateString("en-CA")}
                                    onChange={(event) =>
                                        onCustomEndDateChange(event.target.value)
                                    }
                                />
                            </label>
                        </div>
                    )}
                </header>

                <div className="expense-details-divider" />

                <nav
                    className="expense-details-tabs"
                    aria-label="Expense types"
                    role="tablist"
                >
                    {tabs.map((tab) => (
                        <button
                            key={tab}
                            type="button"
                            role="tab"
                            id={`expense-tab-${tab}`}
                            aria-selected={activeTab === tab}
                            aria-controls="expense-tab-panel"
                            className={`expense-details-tab ${
                                activeTab === tab ? "active" : ""
                            }`}
                            onClick={() => setActiveTab(tab)}
                        >
                            {tab}
                        </button>
                    ))}
                </nav>

                <section
                    id="expense-tab-panel"
                    className="expense-details-content"
                    role="tabpanel"
                    aria-labelledby={`expense-tab-${activeTab}`}
                >
                    <header className="expense-tab-content-header">
                        <div>
                            <h3>{activeTab} expenses</h3>
                            <p>Browse expenses by category</p>
                        </div>

                        <button
                            type="button"
                            className="expense-add-button"
                            aria-label={`Add ${activeTab.toLowerCase()} expense`}
                            onClick={() => setShowExpenseForm(true)}
                        >
                            +
                        </button>

                        {showExpenseForm && (
                            <div
                                className="form-backdrop"
                                onMouseDown={(event) => {
                                    if (event.target === event.currentTarget) {
                                        setShowExpenseForm(false);
                                    }
                                }}
                            >
                                <div onMouseDown={(event) => event.stopPropagation()}>
                                    <ExpenseForm
                                        activeTab={activeTab}
                                        onClose={() => setShowExpenseForm(false)}
                                        onExpenseCreated={refreshExpenses}
                                    />
                                </div>
                            </div>
                        )}
                    </header>

                    {loadingCategories || loadingExpenses ? (
                        <p className="expense-details-message">
                            Loading expenses and categories...
                        </p>
                    ) : categoryError ? (
                        <p className="expense-details-error">
                            {categoryError}
                        </p>
                    ) : expenseError ? (
                        <p className="expense-details-error">
                            {expenseError}
                        </p>
                    ) : categories.length === 0 ? (
                        <p className="expense-details-message">
                            No categories found.
                        </p>
                    ) : (
                        <div className="expense-category-list">
                            {categories.map((category) => {
                                const categoryExpenses = filteredExpenses.filter(
                                (expense) => expense.category?.id === category.id
                            );

                                return (
                                    <ExpenseCategorySection
                                        key={category.id}
                                        category={category}
                                        expenses={categoryExpenses}
                                        activeTab={activeTab}
                                        onPaidChange={handlePaidChange}
                                        onExpenseDeleted={refreshExpenses}
                                    />
                                );
                            })}
                        </div>
                    )}
                </section>
            </section>
        </div>
    );
}

export default ExpenseDetailsWindow;
