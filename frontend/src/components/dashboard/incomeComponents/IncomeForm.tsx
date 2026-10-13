import { useState } from "react";
import { UserAuth } from "../../../context/AuthContext";
import type { CreateIncomeRequest } from "../../../types/Income";
import type { IncomeFrequency } from "../../../types/Income";

/**
 * Props for the IncomeForm component.
 */
interface incomeFormProps{
    /** Callback that closes the form (hides the parent's modal). */
    onClose: () => void;

    /**
     * Callback invoked after an income is successfully created, so the
     * parent can refresh its list.
     */
    onIncomeCreated: () => Promise<void>;
}

/**
 * IncomeForm
 *
 * Form for creating a new income entry. Collects the source, amount,
 * frequency, and date, then submits them to the backend API.
 *
 * Responsibilities:
 * - Manages the state of each form field
 * - Sends `POST /api/income` with the session's access token
 * - Calls `onIncomeCreated` to refresh the parent's list, then `onClose`
 *   to dismiss the form, after a successful submission
 * - Stores an error message if the submission fails
 *
 * Requirements:
 * - Must be rendered inside an `AuthContext` provider, since it relies on
 *   `UserAuth()` to access the current session
 * - Typically rendered inside a modal by `IncomeCard`
 *
 * Notes:
 * - `error` is set on failure but is not currently rendered anywhere in
 *   the UI
 * - `showIncomeForm` (and the submit button's `onClick` that sets it) has
 *   no effect on rendering; visibility is controlled by the parent
 *
 * @example
 * ```tsx
 * <IncomeForm
 *     onClose={() => setShowIncomeForm(false)}
 *     onIncomeCreated={refreshIncomes}
 * />
 * ```
 */
const IncomeForm = ({ onClose, onIncomeCreated }: incomeFormProps) => {
    /**
     * The current auth session. Its `access_token` is sent as a Bearer token
     * on API requests.
     */
    const { session } = UserAuth();

    /**
     * Unused visibility flag. The parent component controls whether this
     * form is shown, so this state does not affect rendering.
     */
    const [showIncomeForm, setShowIncomeForm] = useState(false);

    /** Error message set when form submission fails. Empty when no error. */
    const [error, setError] = useState("");

    /** Controlled value of the "Source" text input (e.g. "Salary"). */
    const [source, setSource] = useState("");

    /**
     * Controlled value of the "Amount" input. Stored as a string while
     * editing and converted to a number on submit.
     */
    const [amount, setAmount] = useState("");

    /** Controlled value of the "Frequency" select. Defaults to "MONTHLY". */
    const [frequency, setFrequency] = useState<IncomeFrequency>("MONTHLY");

    /** Controlled value of the "Date" input, as a `YYYY-MM-DD` string. */
    const [date, setDate] = useState("");

    /**
     * Creates a new income by sending it to the API.
     *
     * Sends `POST http://localhost:8080/api/income` with a JSON body and the
     * session's access token as a Bearer token in the `Authorization` header.
     *
     * If there is no session, the function returns without making a request
     * and without throwing.
     *
     * @param income - The income data to create (source, amount, frequency,
     * and date).
     * @throws {Error} "Failed to create income" if the response status is
     * not OK.
     */
    const createIncome = async (income: CreateIncomeRequest) => {
        if(!session)
            return;

        const response = await fetch("http://localhost:8080/api/income", {
            method: "POST",
            body: JSON.stringify({
                source: income.source,
                amount: income.amount,
                frequency: income.frequency,
                date: income.date
            }),
            headers: {
                "Content-Type": "application/json",
                Authorization: `Bearer ${session.access_token}`
            }    
        });

        if (!response.ok) {
            throw new Error("Failed to create income");
        }
    }; 

    /**
     * Handles form submission.
     *
     * Prevents the default browser submit, builds an income object from the
     * current field values (converting `amount` to a number), and creates it.
     * On success, refreshes the parent's list via `onIncomeCreated` and closes
     * the form via `onClose`. On failure, sets an error message.
     *
     * @param e - The form submit event.
     */
    const handleSubmit = async (e: React.SubmitEvent<HTMLFormElement>) => {
        e.preventDefault()

        try {
        const income = {
            source,
            amount: Number(amount),
            frequency,
            date
        };

        await createIncome(income);
        await onIncomeCreated();
        onClose();
        } catch {
            setError("Failed to create income. Please try again.");
        }
    };

    return (
        <form className="income-form" onSubmit={handleSubmit}>
            <h2>Add Income</h2>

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
                onChange={(e) => setFrequency(e.target.value as IncomeFrequency)}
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

            {/* Submits the form; the onClick has no visible effect (see notes above) */}
            <button type="submit" onClick={() => setShowIncomeForm(false)}>Add Income</button>
        </form>
    );
};

export default IncomeForm;