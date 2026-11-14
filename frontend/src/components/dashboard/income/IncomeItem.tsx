import type { Income } from "../../../types/income";
import { useEffect, useRef, useState } from "react";
import { UserAuth } from "../../../context/AuthContext";
import IncomeEditForm from "./IncomeEditForm";
import "../../shared/modal.css";

/**
 * Props for the IncomeItem component.
 */
interface IncomeItemProps {
    /** The income record to display. */
    income: Income;

    /**
     * Callback invoked after the income has been updated or deleted, so the
     * parent can refresh its list. Also passed through to `IncomeEditForm`.
     */
    onIncomeUpdated: () => Promise<void>;
}

/**
 * IncomeItem
 *
 * Displays a single income entry (source, frequency, date, and amount) and
 * lets the user edit or delete it through a dropdown menu.
 *
 * Responsibilities:
 * - Renders the income's source, frequency, date, and amount
 * - Renders a "three dots" button that toggles an options dropdown
 *   containing "Edit" and "Delete"
 * - Closes the dropdown when the user clicks outside of it
 * - Displays `IncomeEditForm` in a modal overlay when "Edit" is chosen
 * - Deletes the income via the API (after a confirmation prompt) when
 *   "Delete" is chosen
 * - Notifies the parent via `onIncomeUpdated` after a successful update or
 *   delete
 * - Displays an error message if deletion fails
 *
 * Requirements:
 * - Must be rendered inside an `AuthContext` provider, since it relies on
 *   `UserAuth()` to access the current session
 * - Typically rendered as part of a list by `IncomeCard`, which supplies
 *   `onIncomeUpdated` to refresh the list after changes
 *
 * @example
 * ```tsx
 * <IncomeItem income={income} onIncomeUpdated={refreshIncomes} />
 * ```
 */
function IncomeItem({ income, onIncomeUpdated }: IncomeItemProps) {
    /**
     * The current auth session. Its `access_token` is sent as a Bearer token
     * on API requests.
     */
    const { session } = UserAuth();

    /** Whether the Edit/Delete options dropdown is visible. */
    const [showDropdown, setShowDropdown] = useState(false);

    /** Whether the update-income modal is visible. */
    const [showUpdateIncomeForm, setShowUpdateIncomeForm] = useState(false);

    /** Error message set when deletion fails. Empty when no error. */
    const [error, setError] = useState("");

    /**
     * Ref to the dropdown container (button + menu). Used to detect clicks
     * outside of the dropdown so it can be closed.
     */
    const dropdownRef = useRef<HTMLDivElement>(null);

    /**
     * Closes the dropdown when the user presses the mouse outside of it.
     *
     * Attaches a `mousedown` listener to the document on mount and removes
     * it on unmount.
     */
    useEffect(() => {
        const handleClickOutside = (event: MouseEvent) => {
            if (
                dropdownRef.current &&
                !dropdownRef.current.contains(event.target as Node)
            ) {
                setShowDropdown(false);
            }
        };

        document.addEventListener("mousedown", handleClickOutside);

        return () => {
            document.removeEventListener("mousedown", handleClickOutside);
        };
    }, []);

    /**
     * Handles the "Edit" option.
     *
     * Closes the dropdown and opens the update-income modal.
     */
    const handleEdit = () => {
        setShowDropdown(false);
        setShowUpdateIncomeForm(true);
    };

    /**
     * Handles the "Delete" option.
     *
     * Asks the user to confirm, then sends
     * `DELETE http://localhost:8080/api/income/:id` with the session's access
     * token as a Bearer token in the `Authorization` header. On success,
     * closes the dropdown and refreshes the parent's list via
     * `onIncomeUpdated`. On failure, sets an error message.
     *
     * Returns early, without making a request, if:
     * - there is no session (an error message is set), or
     * - the user cancels the confirmation prompt.
     */
    const handleDelete = async () => {
        if (!session) {
            setError("You must be signed in to delete income.");
            return;
        }

        const confirmed = window.confirm(
            `Are you sure you want to delete "${income.source}"?`
        );

        if (!confirmed) {
            return;
        }

        try {
            setError("");

            const response = await fetch(
                `http://localhost:8080/api/income/${income.id}`,
                {
                    method: "DELETE",
                    headers: {
                        Authorization: `Bearer ${session.access_token}`
                    }
                }
            );

            if (!response.ok) {
                throw new Error("Failed to delete income.");
            }

            setShowDropdown(false);
            await onIncomeUpdated();
        } catch {
            setError("Failed to delete income. Please try again.");
        }
    };

    return (
        <div className="income-item">
            {/* Error message, shown only when a delete has failed */}
            {error && <p role="alert">{error}</p>}

            {/* Income details */}
            <div>
                <h3>{income.source}</h3>

                <p>
                    {income.frequency} · {income.date}
                </p>
            </div>

            {/* Amount and dropdown menu */}
            <div className="income-item-actions">
                <span>${income.amount}</span>

                {/* Dropdown container; ref is used for click-outside detection */}
                <div className="income-dropdown-container" ref={dropdownRef}>
                    {/* Toggles the options dropdown */}
                    <button
                        type="button"
                        className="three-dots"
                        aria-label="Income options"
                        aria-expanded={showDropdown}
                        onClick={() => setShowDropdown((previous) => !previous)}
                    >
                        ⋮
                    </button>

                    {/* Options: Edit opens the update modal, Delete removes the income */}
                    {showDropdown && (
                        <div className="income-dropdown">
                            <button
                                type="button"
                                onClick={handleEdit}
                            >
                                Edit
                            </button>

                            <button
                                type="button"
                                className="delete-option"
                                onClick={handleDelete}
                            >
                                Delete
                            </button>
                        </div>
                    )}
                </div>

                {/*
                  Update form modal: full-screen backdrop containing the form.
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
                            <IncomeEditForm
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