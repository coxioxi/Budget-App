import { useEffect, useState } from "react";
import { UserAuth } from "../../../context/AuthContext";
import type { Category } from "../../../types/category";
import type { CreateExpenseRequest, Expense, ExpenseTab } from "../../../types/expense";
import "./ExpenseForm.css";


interface ExpenseFormProps {
    onClose: () => void;
    onExpenseCreated?: () => Promise<void>;
    activeTab: ExpenseTab;
    // When provided, the form edits this expense instead of creating a new one.
    expense?: Expense;
    onExpenseUpdated?: (updatedExpense: Expense) => void;
}

function ExpenseForm({
    onClose,
    onExpenseCreated,
    activeTab,
    expense: expenseToEdit,
    onExpenseUpdated,
}: ExpenseFormProps) {
    const { session } = UserAuth();

    const isEditing = expenseToEdit !== undefined;

    // An edited expense keeps its own type; a new one takes the tab's type.
    const isFixed = expenseToEdit
        ? expenseToEdit.isFixed
        : activeTab === "Fixed";
    const isCredit = expenseToEdit
        ? expenseToEdit.isCredit
        : activeTab === "Credit Card";
    const showDate = !isFixed && !isCredit;
    const showDueDate = isFixed || isCredit;

    const [description, setDescription] = useState(
        expenseToEdit?.description ?? ""
    );
    const [amount, setAmount] = useState(
        expenseToEdit ? String(expenseToEdit.amount) : ""
    );
    const [categoryId, setCategoryId] = useState(
        expenseToEdit?.category?.id ?? ""
    );
    const [date, setDate] = useState(expenseToEdit?.date ?? "");
    const [dueDate, setDueDate] = useState(expenseToEdit?.dueDate ?? "");

    const [categories, setCategories] = useState<Category[]>([]);
    const [loadingCategories, setLoadingCategories] = useState(true);
    const [categoryError, setCategoryError] = useState("");
    const [error, setError] = useState("");
    const [isSubmitting, setIsSubmitting] = useState(false);

    useEffect(() => {
        const controller = new AbortController();

        async function fetchCategories() {
            if (!session) {
                setCategories([]);
                setCategoryError("Please sign in to load categories.");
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
            } catch (err) {
                if (
                    err instanceof Error &&
                    err.name === "AbortError"
                ) {
                    return;
                }

                setCategoryError("Could not load categories. Please try again.");
            } finally {
                if (!controller.signal.aborted) {
                    setLoadingCategories(false);
                }
            }
        }

        void fetchCategories();

        return () => controller.abort();
    }, [session]);

    const handleSubmit = async (e: React.SubmitEvent<HTMLFormElement>) => {
        e.preventDefault();
        setError("");

        if (!session) {
            setError(
                isEditing
                    ? "Please sign in before editing an expense."
                    : "Please sign in before adding an expense."
            );
            return;
        }

        const parsedAmount = Number(amount);

        if (!Number.isFinite(parsedAmount) || parsedAmount <= 0) {
            setError("Please enter an amount greater than zero.");
            return;
        }

        const expense: CreateExpenseRequest = {
            description: description.trim(),
            amount: parsedAmount,
            category_id: categoryId,
            // Fixed and credit card expenses have no date field, so an edit
            // keeps whatever date is already stored.
            date: showDate ? date || null : expenseToEdit?.date ?? null,
            dueDate: showDueDate ? dueDate || null : null,
            isCredit: isCredit,
            isFixed: isFixed,
            isPaid: expenseToEdit
                ? expenseToEdit.isPaid
                : isFixed || isCredit ? false : true,
        };

        setIsSubmitting(true);
        try {
            const response = await fetch(
                expenseToEdit
                    ? `http://localhost:8080/api/expense/${expenseToEdit.id}`
                    : "http://localhost:8080/api/expense",
                {
                    method: expenseToEdit ? "PATCH" : "POST",
                    headers: {
                        "Content-Type": "application/json",
                        Authorization: `Bearer ${session.access_token}`,
                    },
                    body: JSON.stringify({
                        description: expense.description,
                        amount: expense.amount,
                        categoryId: expense.category_id,
                        date: expense.date,
                        isCredit: expense.isCredit,
                        isPaid: expense.isPaid,
                        isFixed: expense.isFixed,
                        dueDate: expense.dueDate,
                    }),
                }
            );

            if (!response.ok) {
                throw new Error(
                    isEditing
                        ? "Failed to update expense."
                        : "Failed to create expense."
                );
            }

            if (expenseToEdit) {
                // The PATCH endpoint returns the saved expense.
                const updatedExpense: Expense = await response.json();
                onExpenseUpdated?.(updatedExpense);
            } else {
                await onExpenseCreated?.();
            }

            onClose();
        } catch {
            setError(
                isEditing
                    ? "Failed to update expense. Please try again."
                    : "Failed to create expense. Please try again."
            );
        } finally {
            setIsSubmitting(false);
        }
    };

    return (
        <form className="expense-form" onSubmit={handleSubmit}>
            <h2>{isEditing ? "Edit Expense" : "Add Expense"}</h2>

            <label htmlFor="expense-amount">Amount:</label>
            <input
                id="expense-amount"
                type="number"
                name="amount"
                min="0.01"
                step="0.01"
                value={amount}
                onChange={(e) => setAmount(e.target.value)}
                required
            />

            <label htmlFor="expense-description">Description:</label>
            <input
                id="expense-description"
                type="text"
                name="description"
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                maxLength={255}
                required
            />

            <label htmlFor="expense-category">Category:</label>
            <select
                id="expense-category"
                name="category"
                value={categoryId}
                onChange={(e) => setCategoryId(e.target.value)}
                disabled={loadingCategories || categories.length === 0}
                required
            >
                <option value="">
                    {loadingCategories
                        ? "Loading categories..."
                        : "Select a category"}
                </option>

                {categories.map((cat) => (
                    <option key={cat.id} value={cat.id}>
                        {cat.name}
                    </option>
                ))}
            </select>

            {categoryError && (
                <p className="expense-form-error" role="alert">
                    {categoryError}
                </p>
            )}

            {showDate && (
                <>
                    <label htmlFor="expense-date">Date:</label>
                    <input
                        id="expense-date"
                        type="date"
                        name="date"
                        value={date}
                        onChange={(e) => setDate(e.target.value)}
                        required
                    />
                </>
            )}

            {showDueDate && (
                <>
                    <label htmlFor="expense-due-date">Due Date:</label>
                    <input
                        id="expense-due-date"
                        type="date"
                        name="dueDate"
                        value={dueDate}
                        onChange={(e) => setDueDate(e.target.value)}
                        required
                    />
                </>
            )}

            {error && (
                <p className="expense-form-error" role="alert">
                    {error}
                </p>
            )}

            <button
                type="submit"
                disabled={
                    isSubmitting ||
                    loadingCategories ||
                    categories.length === 0
                }
            >
                {isEditing
                    ? isSubmitting ? "Saving..." : "Save Changes"
                    : isSubmitting ? "Adding..." : "Add Expense"}
            </button>
        </form>
    );
}

export default ExpenseForm;
