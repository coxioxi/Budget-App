import type { Income } from "../../../types/income";
import { UserAuth } from "../../../context/AuthContext";
import { useEffect, useState } from "react";
import IncomeItem from "./IncomeItem";
import IncomeForm from "./IncomeForm";
import "../../shared/modal.css";
import "./IncomeCard.css";

/**
 * IncomeCard
 *
 * Container component that displays the authenticated user's income entries
 * and allows them to add new ones.
 *
 * Responsibilities:
 * - Fetches the user's incomes from the backend API using their auth session
 * - Renders a header with an "add" button
 * - Shows an empty-state message when there are no incomes
 * - Renders one `IncomeItem` per income
 * - Displays `IncomeForm` in a modal overlay when the "+" button is clicked
 * - Refreshes the list after an income is created or updated
 *
 * Requirements:
 * - Takes no props
 * - Must be rendered inside an `AuthContext` provider, since it relies on
 *   `UserAuth()` to access the current session
 *
 * @example
 * ```tsx
 * function Dashboard() {
 *     return <IncomeCard />;
 * }
 * ```
 */
function IncomeCard() {
    /**
     * The current auth session. Its `access_token` is sent as a Bearer token
     * on API requests. If there is no session (user not signed in), no
     * request is made.
     */
    const { session } = UserAuth();

    /** The list of incomes currently displayed. */
    const [incomes, setIncomes] = useState<Income[]>([]);

    /** Whether the add-income modal is visible. */
    const [showIncomeForm, setShowIncomeForm] = useState(false);

    /**
     * Fetches the current user's incomes from the API.
     *
     * Sends `GET /api/income` with the session's access token as a Bearer
     * token in the `Authorization` header.
     *
     * @returns A promise resolving to the user's incomes, or an empty array
     * if there is no active session.
     * @throws {Error} "Failed to fetch incomes" if the response status is
     * not OK.
     */
    const getIncomes = async (): Promise<Income[]> => {
        if (!session) {
            return [];
        }

        const response = await fetch("http://localhost:8080/api/income", {
            method: "GET",
            headers: {
                Authorization: `Bearer ${session.access_token}`
            }
        });

        if (!response.ok) {
            throw new Error("Failed to fetch incomes");
        }

        return response.json();
    };

    /**
     * Re-fetches incomes and updates the `incomes` state.
     *
     * Passed to child components as a callback so the list stays in sync
     * after an income is created or updated.
     *
     * Note: errors are not caught here, so a failed fetch results in an
     * unhandled promise rejection.
     */
    const refreshIncomes = async () => {
        const data = await getIncomes();
        setIncomes(data);
    };

    /**
     * Loads incomes on mount and whenever `session` changes (e.g. after
     * login). Errors are logged to the console and the existing list is left
     * unchanged on failure.
     */
    useEffect(() => {
        const fetchIncomes = async () => {
            try {
                const data = await getIncomes();
                setIncomes(data);
            } catch (error) {
                console.error("Failed to fetch incomes:", error);
            }
        };

        fetchIncomes();
    }, [session]);

    return (
        <div className="income-card">
            {/* Header: title and button that opens the add-income form */}
            <div className="income-card-header">
                <h2>Income</h2>

                <button
                    className="add-income-button"
                    onClick={() => setShowIncomeForm(true)}
                >
                    +
                </button>
            </div>

            {/*
              Modal: full-screen backdrop containing the income form.
              - Clicking the backdrop closes the form.
              - Clicks inside the form are stopped from propagating so that
                interacting with the form does not close it.
            */}
            {showIncomeForm && (
                <div
                    className="form-backdrop"
                    onClick={() => setShowIncomeForm(false)}
                >
                    <div onClick={(e) => e.stopPropagation()}>
                        <IncomeForm
                            onClose={() => setShowIncomeForm(false)}
                            onIncomeCreated={refreshIncomes}
                        />
                    </div>
                </div>
            )}

            {/* List: empty-state message, or one IncomeItem per income */}
            <div className="income-list">
                {incomes.length === 0 ? (
                    <p>Add an income to get started</p>
                ) : (
                    incomes.map((income) => (
                        <IncomeItem
                            key={income.id}
                            income={income}
                            onIncomeUpdated={refreshIncomes}
                        />
                    ))
                )}
            </div>
        </div>
    );
}

export default IncomeCard;