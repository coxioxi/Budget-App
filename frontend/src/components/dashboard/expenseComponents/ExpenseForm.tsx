import { useEffect, useState } from "react";
import { UserAuth } from "../../../context/AuthContext";
import type { Category } from "../../../types/category";
import type { CreateExpenseRequest, ExpenseTab } from "../../../types/expense";
import "./ExpenseForm.css";


interface ExpenseFormProps {
    onClose: () => void;
    onExpenseCreated: () => Promise<void>;
    activeTab: ExpenseTab;
}

function ExpenseForm({
    onClose,
    onExpenseCreated,
    activeTab,
}: ExpenseFormProps) {
    const { session } = UserAuth();

    const [description, setDescription] = useState("");
    const [amount, setAmount] = useState("");
    const [categoryId, setCategoryId] = useState("");
    const [date, setDate] = useState("");
    const [dueDate, setDueDate] = useState("");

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
        const isFixed = activeTab === "Fixed";
        const isCredit = activeTab === "Credit Card";

        e.preventDefault();
        setError("");

        if (!session) {
            setError("Please sign in before adding an expense.");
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
            date: date,
            dueDate:
                isFixed || isCredit
                    ? dueDate || null
                    : null,
            isCredit: isCredit,
            isFixed: isFixed,
            isPaid: isFixed || isCredit ? false : true,
        };

        setIsSubmitting(true);
        try {
            const response = await fetch(
                "http://localhost:8080/api/expense",
                {
                    method: "POST",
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
                throw new Error("Failed to create expense.");
            }
            
            await onExpenseCreated();
            onClose();
        } catch {
            setError("Failed to create expense. Please try again.");
        } finally {
            setIsSubmitting(false);
        }
    };

    return (
        <form className="expense-form" onSubmit={handleSubmit}>
            <h2>Add Expense</h2>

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

            <label htmlFor="expense-date">Date:</label>
            <input
                id="expense-date"
                type="date"
                name="date"
                value={date}
                onChange={(e) => setDate(e.target.value)}
                required
            />

            {(activeTab === "Fixed" || activeTab === "Credit Card") && (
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
                {isSubmitting ? "Adding..." : "Add Expense"}
            </button>
        </form>
    );
}

export default ExpenseForm;
