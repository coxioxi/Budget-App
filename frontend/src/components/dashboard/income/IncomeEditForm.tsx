import { useState } from "react";
import { UserAuth } from "../../../context/AuthContext";
import type { Income, IncomeFrequency } from "../../../types/income";

/**
 * Props for the IncomeUpdateForm component.
 *
 * Note: this interface is named `IncomeFormProps`, which is also the
 * conventional name used by `IncomeForm`. Consider renaming it to
 * `IncomeUpdateFormProps` to avoid confusion.
 */
interface IncomeFormProps {
    /** The existing income record being edited. Used to prefill the form. */
    income: Income;

    /** Callback that closes the form (hides the parent's modal). */
    onClose: () => void;

    /**
     * Callback invoked after the income is successfully updated, so the
     * parent can refresh its list.
     */
    onIncomeUpdated: () => Promise<void>;
}

/**
 * IncomeUpdateForm
 *
 * Form for editing an existing income entry. Prefills the source, amount,
 * frequency, and date from the given income, then submits any changes to
 * the backend API.
 *
 * Responsibilities:
 * - Manages the state of each form field, initialized from `income`
 * - Sends `PATCH /api/income/:id` with the session's access token
 * - Calls `onIncomeUpdated` to refresh the parent's list, then `onClose`
 *   to dismiss the form, after a successful submission
 * - Displays an error message if the update fails
 *
 * Requirements:
 * - Must be rendered inside an `AuthContext` provider, since it relies on
 *   `UserAuth()` to access the current session
 * - Typically rendered inside a modal by `IncomeItem`
 *
 * Notes:
 * - Field state is initialized from `income` only once, when the component
 *   mounts. If the `income` prop changes while the form stays mounted, the
 *   fields will not update.
 *
 * @example
 * ```tsx
 * <IncomeUpdateForm
 *     income={income}
 *     onClose={() => setShowUpdateIncomeForm(false)}
 *     onIncomeUpdated={onIncomeUpdated}
 * />
 * ```
 */
const IncomeUpdateForm = ({income, onClose, onIncomeUpdated}: IncomeFormProps) => {
    
    /**
     * The current auth session. Its `access_token` is sent as a Bearer token
     * on API requests.
     */
    const { session } = UserAuth();

    /** Error message set when form submission fails. Empty when no error. */
    const [error, setError] = useState("");

    /** Controlled value of the "Source" text input. Prefilled from `income`. */
    const [source, setSource] = useState(income.source);

    /**
     * Controlled value of the "Amount" input. Stored as a string while
     * editing and converted to a number on submit. Prefilled from `income`.
     */
    const [amount, setAmount] = useState(String(income.amount));

    /** Controlled value of the "Frequency" select. Prefilled from `income`. */
    const [frequency, setFrequency] = useState<IncomeFrequency>(income.frequency);

    /** Controlled value of the "Date" input (`YYYY-MM-DD`). Prefilled from `income`. */
    const [date, setDate] = useState(income.date);

    /**
     * Updates an existing income by sending the changes to the API.
     *
     * Sends `PATCH http://localhost:8080/api/income/:id` with a JSON body and
     * the session's access token as a Bearer token in the `Authorization`
     * header.
     *
     * @param updatedIncome - The income with its updated values. The `id`
     * identifies which income to update.
     * @returns A promise resolving to the updated income returned by the API.
     * @throws {Error} "You must be signed in to update income." if there is
     * no active session.
     * @throws {Error} "Failed to update income" if the response status is
     * not OK.
     */
    const updateIncome = async (updatedIncome: Income): Promise<Income> => {
        if (!session) {
            throw new Error("You must be signed in to update income.");
        }

        const response = await fetch(
            `http://localhost:8080/api/income/${updatedIncome.id}`,
            {
                method: "PATCH",
                body: JSON.stringify({
                    source: updatedIncome.source,
                    amount: updatedIncome.amount,
                    frequency: updatedIncome.frequency,
                    date: updatedIncome.date
                }),
                headers: {
                    "Content-Type": "application/json",
                    Authorization: `Bearer ${session.access_token}`
                }
            }
        );

        if (!response.ok) {
            throw new Error("Failed to update income");
        }

        return response.json();
    };

    /**
     * Handles form submission.
     *
     * Prevents the default browser submit, clears any previous error, builds
     * an updated income from the current field values (converting `amount` to
     * a number and keeping the original `id`), and sends the update. On
     * success, refreshes the parent's list via `onIncomeUpdated` and closes
     * the form via `onClose`. On failure, sets an error message.
     *
     * @param e - The form submit event.
     */
    const handleSubmit = async (
        e: React.SubmitEvent<HTMLFormElement>) => {
        e.preventDefault();
        setError("");

        try {
            const updatedIncome: Income = {
                id: income.id,
                source,
                amount: Number(amount),
                frequency,
                date
            };

            await updateIncome(updatedIncome);
            await onIncomeUpdated();
            onClose();
        } catch {
            setError("Failed to update income. Please try again.");
        }
    };

    return (
        <form className="income-form" onSubmit={handleSubmit}>
            <h2>Update Income</h2>

            {/* Error message, shown only when an update has failed */}
            {error && <p role="alert">{error}</p>}

            {/* Source: where the income comes from (e.g. employer) */}
            <label htmlFor="source">Source:</label>
            <input
                id="source"
                type="text"
                name="source"
                value={source}
                onChange={(e) => setSource(e.target.value)}
                required
            />

            {/* Amount: income amount per pay period */}
            <label htmlFor="amount">Amount:</label>
            <input
                id="amount"
                type="number"
                name="amount"
                value={amount}
                onChange={(e) => setAmount(e.target.value)}
                required
            />

            {/* Frequency: how often the income is received */}
            <label htmlFor="frequency">Frequency:</label>
            <select
                id="frequency"
                name="frequency"
                value={frequency}
                onChange={(e) =>
                    setFrequency(e.target.value as IncomeFrequency)
                }
                required
            >
                <option value="ONCE">Once</option>
                <option value="WEEKLY">Weekly</option>
                <option value="BIWEEKLY">Biweekly</option>
                <option value="MONTHLY">Monthly</option>
            </select>

            {/* Date: the date the income is received */}
            <label htmlFor="date">Date:</label>
            <input
                id="date"
                type="date"
                name="date"
                value={date}
                onChange={(e) => setDate(e.target.value)}
                required
            />

            {/* Submits the update */}
            <button type="submit">Update Income</button>
        </form>
    );
};

export default IncomeUpdateForm;