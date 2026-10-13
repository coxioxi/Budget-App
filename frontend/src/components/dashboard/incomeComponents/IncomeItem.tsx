import type { Income } from "../../../types/Income";
import { useState } from "react";
import IncomeUpdateForm from "./IncomeUpdateForm";


/**
 * Props for the IncomeItem component.
 */
interface IncomeItemProps {
    /** The income record to display. */
    income: Income;

    /**
     * Callback invoked after the income has been updated, so the parent can
     * refresh its list. Passed through to `IncomeUpdateForm`.
     */
    onIncomeUpdated: () => Promise<void>;
}

/**
 * IncomeItem
 *
 * Displays a single income entry (source, frequency, date, and amount) and
 * lets the user edit it through a modal update form.
 *
 * Responsibilities:
 * - Renders the income's source, frequency, date, and amount
 * - Renders a "three dots" button that opens the update form
 * - Displays `IncomeUpdateForm` in a modal overlay while editing
 * - Notifies the parent via `onIncomeUpdated` after a successful update
 *
 * Requirements:
 * - Typically rendered as part of a list by `IncomeCard`, which supplies
 *   `onIncomeUpdated` to refresh the list after changes
 *
 * @example
 * ```tsx
 * <IncomeItem income={income} onIncomeUpdated={refreshIncomes} />
 * ```
 */
function IncomeItem({ income, onIncomeUpdated }: IncomeItemProps) {
    /** Whether the update-income modal is visible. */
    const [showUpdateIncomeForm, setShowUpdateIncomeForm] = useState(false);

    return (
        <div className="income-item">
            {/* Left side: income source and its frequency/date details */}
            <div>
                <h3>{income.source}</h3>

                <p>
                    {income.frequency} · {income.date}
                </p>
            </div>

            {/* Right side: amount, edit button, and update modal */}
            <div>
                <span>${income.amount}</span>

                {/* Opens the update form for this income */}
                <button
                    className="three-dots"
                    onClick={() => setShowUpdateIncomeForm(true)}
                >
                    ⋮
                </button>

                {/*
                  Modal: full-screen backdrop containing the update form.
                  - Clicking the backdrop closes the form.
                  - Clicks inside the form are stopped from propagating so
                    that interacting with the form does not close it.
                */}
                {showUpdateIncomeForm && (
                    <div
                        className="form-backdrop"
                        onClick={() => setShowUpdateIncomeForm(false)}
                    >
                        <div onClick={(e) => e.stopPropagation()}>
                            <IncomeUpdateForm
                                income={income}
                                onClose={() => setShowUpdateIncomeForm(false)}
                                onIncomeUpdated={onIncomeUpdated}
                            />
                        </div>
                    </div>
                )}
            </div>
        </div>
    );
}

export default IncomeItem;