/**
 * ExpenseCard.tsx
 *
 * A dashboard card that shows the user's total expenses for a selected
 * date range (This Week, This Month, or a Custom range).
 *
 * How it works:
 *  1. The user picks a range from the dropdown.
 *  2. The component converts that choice into a start/end date (YYYY-MM-DD).
 *  3. It calls the Spring Boot endpoint `GET /api/expense/total/range`
 *     with the user's Supabase access token as a Bearer token.
 *  4. The returned total is displayed formatted as USD currency.
 *
 * The whole card is clickable (intended to open a detailed report), while
 * the controls inside it (dropdown, date inputs) stop click propagation so
 * interacting with them does not trigger navigation.
 */

import type { ExpenseDateRange } from "../../../types/expense";
import { UserAuth } from "../../../context/AuthContext";
import { useEffect, useState } from "react";
import ExpenseDetailsWindow from "./ExpenseDetailsWindow";
import "./ExpenseCard.css";

/**
 * Formats a Date as a `YYYY-MM-DD` string using the user's LOCAL time zone.
 *
 * We build the string manually instead of using `toISOString()` because
 * `toISOString()` converts to UTC, which can shift the date by a day
 * depending on the user's time zone.
 *
 * @param date - The date to format.
 * @returns A string like "2025-03-09".
 */
function formatDate(date: Date): string {
    const year = date.getFullYear();
    // getMonth() is zero-based, so add 1. padStart keeps two digits ("03").
    const month = String(date.getMonth() + 1).padStart(2, "0");
    const day = String(date.getDate()).padStart(2, "0");

    return `${year}-${month}-${day}`;
}

/**
 * Calculates the start and end dates for the preset ranges ("Week"/"Month").
 *
 * - "Week":  Monday of the current week through today.
 * - "Month": the 1st of the current month through today.
 *
 * The end date is always today. "Custom" is handled by the component using
 * the user's date inputs, so it falls through here with start === today.
 *
 * @param dateRange - The selected preset range.
 * @returns An object with `startDate` and `endDate` as `YYYY-MM-DD` strings.
 */
function getDateBounds(dateRange: ExpenseDateRange) {
    const today = new Date();
    // Copy today so modifying `start` doesn't mutate `today`.
    const start = new Date(today);

    if (dateRange === "Week") {
        // JS getDay(): Sunday = 0 ... Saturday = 6.
        // (day + 6) % 7 shifts it so Monday = 0 ... Sunday = 6,
        // giving the number of days since the most recent Monday.
        const daysSinceMonday = (today.getDay() + 6) % 7;
        start.setDate(today.getDate() - daysSinceMonday);
    } else if (dateRange === "Month") {
        // Jump back to the first day of the current month.
        start.setDate(1);
    } else if (dateRange === "Year") {
        // Jump back to the first day of the current year.
        start.setMonth(0, 1);
    }

    return {
        startDate: formatDate(start),
        endDate: formatDate(today),
    };
}

/**
 * ExpenseCard component.
 *
 * Displays the total expense amount for the selected period, with a
 * dropdown to switch between Week, Month, and Custom ranges.
 *
 * Requires an authenticated user (via `UserAuth()` context). When there is
 * no session, the amount is reset to 0 and no request is made.
 */
function ExpenseCard() {
    // Auth session from context; provides the access token for API calls.
    const { session } = UserAuth();

    // ---- State ----------------------------------------------------------

    /** Total expenses returned by the backend for the selected range. */
    const [amount, setAmount] = useState<number>(0);

    /** Currently selected range option. Defaults to the current week. */
    const [dateRange, setDateRange] =
        useState<ExpenseDateRange>("Week");

    /** Custom range inputs (YYYY-MM-DD). Only used when dateRange === "Custom". */
    const [customStartDate, setCustomStartDate] = useState("");
    const [customEndDate, setCustomEndDate] = useState("");

    /** True while a request is in flight. */
    const [loading, setLoading] = useState(false);

    /** User-facing error message; empty string means no error. */
    const [error, setError] = useState("");

    const [isDetailsOpen, setIsDetailsOpen] = useState(false);

    // ---- Data fetching --------------------------------------------------

    /**
     * Fetches the expense total whenever the session or any date selection
     * changes. Performs validation first, then calls the backend.
     */
    useEffect(() => {
        // Not logged in: nothing to fetch, show $0.00.
        if (!session) {
            setAmount(0);
            return;
        }

        // AbortController lets us cancel the request if the inputs change
        // again before it finishes (prevents stale responses overwriting
        // newer ones) or if the component unmounts.
        const controller = new AbortController();

        // Calls the backend end point responsible for calculating the total expenses regardless of the date range.
        const fetchTotalExpenseAmount = async () => {
            setLoading(true);
            setError("");

            try {
                if (!session) {
                    setAmount(0);
                    return;
                }
                const response = await fetch(
                    `http://localhost:8080/api/expense/total`,
                    {
                        method: "GET",
                        headers: {
                            Authorization: `Bearer ${session.access_token}`,
                        },
                        signal: controller.signal,
                    }
                );
                if (!response.ok) {
                    throw new Error("Failed to fetch expense amount.");
                }
                const total: number = await response.json();
                setAmount(total);
            } catch (err) {
                if (err instanceof Error && err.name === "AbortError") {
                    return;
                }
                setError("Could not load expenses.");
            } finally {
                if (!controller.signal.aborted) {
                    setLoading(false);
                }
            }
        }

        if (dateRange === "All") {
            fetchTotalExpenseAmount();
            return;
        }

        // Pick the dates: user-entered for "Custom", computed for presets.
        const { startDate, endDate } =
            dateRange === "Custom"
                ? {
                      startDate: customStartDate,
                      endDate: customEndDate,
                  }
                : getDateBounds(dateRange);

        // Custom range not fully filled in yet: wait for both dates.
        if (!startDate || !endDate) {
            setAmount(0);
            setError("");
            return;
        }

        // Validation: YYYY-MM-DD strings compare correctly as plain strings.
        if (startDate > endDate) {
            setAmount(0);
            setError("Start date must be before end date.");
            return;
        }

        /** Calls the backend and updates amount/loading/error state. */
        async function fetchExpenseAmount() {
            setLoading(true);
            setError("");

            try {
                // Extra guard so TypeScript knows `session` is non-null
                // inside this async closure.
                if (!session) {
                    setAmount(0);
                    return;
                }

                // Send the selected date range to Spring Boot as query params.
                const params = new URLSearchParams({
                    startDate,
                    endDate,
                });

                const response = await fetch(
                    `http://localhost:8080/api/expense/total/range?${params.toString()}`,
                    {
                        method: "GET",
                        headers: {
                            // Supabase JWT, verified by the backend.
                            Authorization: `Bearer ${session.access_token}`,
                        },
                        signal: controller.signal,
                    }
                );

                // fetch() only rejects on network errors, so check HTTP status.
                if (!response.ok) {
                    throw new Error("Failed to fetch expense amount.");
                }

                // The endpoint returns a plain number (the total).
                const total: number = await response.json();
                setAmount(total);
            } catch (err) {
                // An aborted request is expected (a newer request replaced it),
                // so don't show an error for it.
                if (err instanceof Error && err.name === "AbortError") {
                    return;
                }

                setError("Could not load expenses.");
            } finally {
                // Only clear loading if this request wasn't cancelled;
                // otherwise the newer request is responsible for it.
                if (!controller.signal.aborted) {
                    setLoading(false);
                }
            }
        }

        fetchExpenseAmount();

        // Cleanup: cancel the in-flight request when dependencies change
        // or the component unmounts.
        return () => controller.abort();
    }, [
        session,
        dateRange,
        customStartDate,
        customEndDate,
    ]);

    // ---- Event handlers -------------------------------------------------

    /**
     * Called when the card is clicked (or activated via keyboard).
     * Intended to navigate to the detailed expenses report.
     */
    function handleCardClick() {
        setIsDetailsOpen(true);
    }

    // ---- Render ---------------------------------------------------------

    return (
        <>
            {/* The card acts as a button. role/tabIndex/onKeyDown make it
                accessible: focusable and activatable with Enter or Space. */}
            <div
                className="expense-card"
                role="button"
                tabIndex={0}
                onClick={handleCardClick}
                onKeyDown={(event) => {
                    if (event.target !== event.currentTarget) {
                        return;
                    }

                    if (event.key === "Enter" || event.key === " ") {
                        event.preventDefault();
                        handleCardClick();
                    }
                }}
            >
                {/* Header: title + range selector */}
                <div className="expense-card-header">
                    <h2>Expenses</h2>

                    <select
                        id="date-range"
                        name="date-range"
                        value={dateRange}
                        onChange={(event) =>
                            setDateRange(
                                event.target.value as ExpenseDateRange
                            )
                        }
                        onClick={(event) => event.stopPropagation()}
                    >
                        <option value="Week">Week</option>
                        <option value="Month">Month</option>
                        <option value="Year">Year</option>
                        <option value="All">All</option>
                        <option value="Custom">Custom</option>
                    </select>
                </div>

                {/* Custom range date pickers (only shown for "Custom") */}
                {dateRange === "Custom" && (
                    <div
                        className="expense-card-date-inputs"
                        onClick={(event) => event.stopPropagation()}
                    >
                        <label>
                            From
                            <input
                                type="date"
                                value={customStartDate}
                                max={customEndDate || formatDate(new Date())}
                                onChange={(event) =>
                                    setCustomStartDate(event.target.value)
                                }
                            />
                        </label>

                        <label>
                            To
                            <input
                                type="date"
                                value={customEndDate}
                                min={customStartDate || undefined}
                                max={formatDate(new Date())}
                                onChange={(event) =>
                                    setCustomEndDate(event.target.value)
                                }
                            />
                        </label>
                    </div>
                )}

                {/* Total: shows loading state, error, or the formatted amount */}
                <div className="expense-card-total">
                    {loading ? (
                        <p></p>
                    ) : error ? (
                        <p>{error}</p>
                    ) : (
                        <p>
                            {amount.toLocaleString("en-US", {
                                style: "currency",
                                currency: "USD",
                            })}
                        </p>
                    )}
                </div>

                {/* Footer: label for the period + call to action */}
                <p className="expense-card-footer">
                    {dateRange === "Week"
                        ? "This week"
                        : dateRange === "Month"
                        ? "This month"
                        : "Selected period"}
                    {" · "}View report →
                </p>
            </div>

            {/* Render the details modal when the card is clicked */}
            {isDetailsOpen && (
                <ExpenseDetailsWindow
                    amount={amount}
                    dateRange={dateRange}
                    onDateRangeChange={setDateRange}
                    customStartDate={customStartDate}
                    customEndDate={customEndDate}
                    onCustomStartDateChange={setCustomStartDate}
                    onCustomEndDateChange={setCustomEndDate}
                    onClose={() => setIsDetailsOpen(false)}
                />
            )}
        </>
    );
}

export default ExpenseCard;